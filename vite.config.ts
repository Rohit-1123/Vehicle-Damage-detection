import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { analyzeHandler } from './server/analyze.mjs';

const api = (): Plugin => {
  const mount = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use('/api/analyze', analyzeHandler);
  };
  return { name: 'analyze-api', configureServer: mount, configurePreviewServer: mount };
};

export default defineConfig(({ mode }) => {
  // Server-side only. Never pass the key to `define`: that prints it into the public bundle.
  const key = loadEnv(mode, process.cwd(), 'GEMINI_').GEMINI_API_KEY;
  if (key) process.env.GEMINI_API_KEY = key;
  return { server: { port: 3000 }, plugins: [react(), api()] };
});
