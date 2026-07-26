import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

function port(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Invalid port value: "${value}"`);
  }
  return parsed;
}

// Frontend dev/preview port, and the API server the /api proxy forwards to.
const devPort = port(process.env.PORT, 5173);
const apiPort = port(process.env.API_PORT, 8080);
const apiTarget = process.env.API_URL || `http://127.0.0.1:${apiPort}`;
const basePath = process.env.BASE_PATH || '/';

export default defineConfig({
  base: basePath,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port: devPort,
    strictPort: true,
    host: '0.0.0.0',
    proxy: {
      // The chat endpoint is a Server-Sent Events stream, so buffering must be
      // off for tokens to arrive incrementally.
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: devPort,
    host: '0.0.0.0',
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
    },
  },
});
