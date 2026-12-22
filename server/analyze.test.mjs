import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { analyzeHandler, normalizeReport, withRetry } from './analyze.mjs';

const damage = { label: 'Dent', severity: 'Severe', confidence: 0.9, description: 'x', box_2d: [100, 200, 300, 400] };
const report = { damages: [damage], summary: 's', vehicle_parts_visible: ['Hood'], total_severity_score: 40 };

test('normalizeReport clamps and orders values', () => {
  const r = normalizeReport({ ...report, total_severity_score: 140, damages: [{ ...damage, confidence: 3, severity: 'Huge', box_2d: [900, 50, -5, 1200] }] });
  assert.equal(r.total_severity_score, 100);
  assert.deepEqual(r.damages[0].box_2d, [0, 50, 900, 1000]);
  assert.equal(r.damages[0].confidence, 1);
  assert.equal(r.damages[0].severity, 'Moderate');
});

test('normalizeReport rejects malformed reports instead of hiding damage', () => {
  assert.throws(() => normalizeReport(null));
  assert.throws(() => normalizeReport({ ...report, damages: undefined }));
  assert.throws(() => normalizeReport({ ...report, damages: [{ ...damage, box_2d: [1, 2] }] }));
});

test('withRetry retries 503 but not 400', async () => {
  let n = 0;
  assert.equal(await withRetry(async () => { if (++n < 3) throw { status: 503 }; return 'ok'; }, 3, 1), 'ok');
  n = 0;
  await assert.rejects(withRetry(async () => { n++; throw { status: 400 }; }, 3, 1));
  assert.equal(n, 1);
});

test('the endpoint rejects bad requests before calling Gemini', async () => {
  process.env.GEMINI_API_KEY = 'test';
  const server = createServer(analyzeHandler).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  const post = (body, type = 'application/json') => fetch(url, { method: 'POST', headers: { 'Content-Type': type }, body });
  try {
    assert.equal((await fetch(url)).status, 405);
    assert.equal((await post('{}', 'text/plain')).status, 415);
    assert.equal((await post('{nope')).status, 400);
    assert.equal((await post(JSON.stringify({ image: 'data:image/png;base64,AAAA' }))).status, 400);
    assert.equal((await post('x'.repeat(9 * 1024 * 1024))).status, 413);
  } finally {
    server.close();
  }
});
