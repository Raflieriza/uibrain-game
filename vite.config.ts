import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

const rootDir = import.meta.dirname;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: resolve(rootDir, './frontend'),
  base: '/',
  resolve: {
    alias: {
      '@': resolve(rootDir, './frontend/src'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    // Forward API and health calls to FastAPI during Vite development.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/scores': 'http://127.0.0.1:8000',
      '/health': 'http://127.0.0.1:8000',
    },
  },
  build: {
    outDir: resolve(rootDir, './static/dist'),
    assetsDir: 'assets',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
});
