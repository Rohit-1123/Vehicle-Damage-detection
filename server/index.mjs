// Production server: serves the built site from dist/ and the analysis API.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeHandler } from './analyze.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
try { process.loadEnvFile(path.join(root, '.env.local')); } catch { /* hosts set real environment variables */ }

const dist = path.join(root, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };

createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (url === '/api/analyze') return await analyzeHandler(req, res);
    const file = path.join(dist, url === '/' ? 'index.html' : url);
    if (!file.startsWith(dist + path.sep)) throw new Error('outside dist');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}).listen(Number(process.env.PORT) || 3000, process.env.HOST || '127.0.0.1', function () {
  console.log(`AutoSpector AI on http://${this.address().address}:${this.address().port}`);
});
