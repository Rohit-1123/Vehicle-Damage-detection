import { GoogleGenAI, Type } from '@google/genai';

const MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY = 8 * 1024 * 1024;
const PREFIX = 'data:image/jpeg;base64,';
const SEVERITIES = ['Minor', 'Moderate', 'Severe'];

const SCHEMA = {
  type: Type.OBJECT,
  properties: {
    damages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: 'Type of damage (e.g., Scratch, Dent, Rust, Crack, Broken Glass, Bumper Damage)' },
          severity: { type: Type.STRING, enum: SEVERITIES, description: 'Estimated severity of the damage' },
          confidence: { type: Type.NUMBER, description: 'Confidence score between 0.0 and 1.0' },
          description: { type: Type.STRING, description: 'Brief description of the specific damage instance' },
          box_2d: { type: Type.ARRAY, items: { type: Type.INTEGER }, description: 'Bounding box coordinates [ymin, xmin, ymax, xmax] normalized to a 1000x1000 grid.' },
        },
        required: ['label', 'severity', 'confidence', 'box_2d', 'description'],
      },
    },
    summary: { type: Type.STRING, description: "A professional summary of the vehicle's condition." },
    vehicle_parts_visible: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of vehicle parts visible in the image (e.g., hood, door, bumper)' },
    total_severity_score: { type: Type.INTEGER, description: "An overall score from 0 (perfect) to 100 (totaled) representing the vehicle's damage level." },
  },
  required: ['damages', 'summary', 'vehicle_parts_visible', 'total_severity_score'],
};

const SYSTEM = 'You are a specialized vehicle damage detection AI. Your goal is to produce high-precision, tightly fitted bounding boxes for insurance claims. Minimize false positives and avoid unnecessarily large boxes.';

const PROMPT = `You are an expert car insurance appraiser with a sharp eye for detail.
Analyze the provided car image to detect ALL visible damages.

CRITICAL INSTRUCTION FOR BOUNDING BOXES:
1. Bounding boxes must be TIGHT and PRECISE. Do not include surrounding healthy paint or parts.
2. Avoid oversized boxes. The box should hug the damage closely.
3. If there are multiple small scratches or dents clustered together (within a few centimeters of each other), GROUP them into a SINGLE bounding box labeled as "Cluster of Scratches" or similar.
4. If damages are distinct and separated by healthy areas, mark them separately.
5. Ignore reflections or dirt; focus only on physical damage (scratches, dents, cracks, rust).`;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/** Check the model's JSON before the UI relies on it. Throws if it is not a report. */
export function normalizeReport(raw) {
  if (!raw || !Array.isArray(raw.damages) || !Number.isFinite(raw.total_severity_score)) {
    throw new Error('Gemini returned an unexpected report shape');
  }
  const damages = raw.damages.map((d, i) => {
    const box = d?.box_2d;
    if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)) {
      // Dropping it would hide a damage the model found.
      throw new Error('Gemini returned a damage without a valid box');
    }
    const [y1, x1, y2, x2] = box.map((n) => clamp(n, 0, 1000));
    return {
      id: `damage-${i}`,
      label: String(d.label || 'Damage'),
      severity: SEVERITIES.includes(d.severity) ? d.severity : 'Moderate',
      confidence: clamp(Number(d.confidence) || 0, 0, 1),
      description: String(d.description || ''),
      box_2d: [Math.min(y1, y2), Math.min(x1, x2), Math.max(y1, y2), Math.max(x1, x2)],
    };
  });
  return {
    damages,
    summary: String(raw.summary || ''),
    vehicle_parts_visible: Array.isArray(raw.vehicle_parts_visible) ? raw.vehicle_parts_visible.map(String) : [],
    total_severity_score: Math.round(clamp(raw.total_severity_score, 0, 100)),
  };
}

/** Retry rate limits and server errors, doubling the wait each time. */
export async function withRetry(fn, attempts = 3, delay = 1000) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i >= attempts || !(err?.status === 429 || err?.status >= 500)) throw err;
      await new Promise((r) => setTimeout(r, delay * 2 ** (i - 1)));
    }
  }
}

async function analyze(data) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await withRetry(() => ai.models.generateContent({
    model: MODEL,
    contents: [{ role: 'user', parts: [{ text: PROMPT }, { inlineData: { mimeType: 'image/jpeg', data } }] }],
    config: {
      responseMimeType: 'application/json',
      responseSchema: SCHEMA,
      systemInstruction: SYSTEM,
      httpOptions: { timeout: 60_000 },
    },
  }));
  return normalizeReport(JSON.parse(response.text || 'null'));
}

// ponytail: one in-memory limit for the whole process; use per-user limits once there are real accounts.
const PER_MINUTE = 20;
let recent = [];

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/** POST /api/analyze {image: JPEG data URL}. The Gemini key never leaves this process. */
export async function analyzeHandler(req, res) {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  try {
    if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
    // Requiring JSON makes browsers preflight cross-site calls, which this server never approves.
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'Send JSON.' });
    if (!process.env.GEMINI_API_KEY) return send(500, { error: 'The server has no Gemini API key. Set GEMINI_API_KEY in .env.local and restart.' });

    const body = await readBody(req);
    if (body === null) return send(413, { error: 'That photo is too large.' });
    let image;
    try { image = JSON.parse(body)?.image; } catch { /* handled below */ }
    if (typeof image !== 'string' || !image.startsWith(PREFIX) || image.length < PREFIX.length + 100) {
      return send(400, { error: 'Send one JPEG photo.' });
    }

    const now = Date.now();
    recent = recent.filter((t) => now - t < 60_000);
    if (recent.length >= PER_MINUTE) return send(429, { error: 'Too many inspections right now. Try again in a minute.' });
    recent.push(now);

    return send(200, await analyze(image.slice(PREFIX.length)));
  } catch (err) {
    console.error('Analysis failed:', err?.status ?? '', err?.message ?? err);
    if (res.headersSent) return res.end();
    if (err?.status === 429) return send(429, { error: 'Gemini’s usage limit was reached. Try again in a minute.' });
    if (err?.status === 400 || err?.status === 401 || err?.status === 403) return send(502, { error: 'Gemini refused the request. Check the API key on the server.' });
    return send(502, { error: 'The analysis did not finish. Try again in a minute.' });
  }
}
