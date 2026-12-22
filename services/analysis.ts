import { DamageReport } from '../types';

/** Decode any image the browser can read and re-encode it as an upright JPEG. */
export async function toJpeg(source: Blob, maxSide: number, quality: number): Promise<string> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(source);
  } catch {
    throw new Error('This file could not be read as a photo. Use a JPG, PNG or WEBP.');
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not prepare the photo.');
  ctx.fillStyle = 'white'; // transparent PNGs would otherwise turn black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}

export async function analyzeVehicleImage(image: string, signal: AbortSignal): Promise<Omit<DamageReport, 'id' | 'date'>> {
  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image }),
      signal,
    });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error('The server could not be reached. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? 'The analysis did not finish. Try again in a minute.');
  return data;
}
