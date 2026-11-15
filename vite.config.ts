import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = resolve("frontend");

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": root,
    },
  },
  root,
  base: "/static/",
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    origin: "http://127.0.0.1:5173",
    cors: true,
    watch: {
      usePolling: true,
    },
  },
  build: {
    manifest: "manifest.json",
    emptyOutDir: true,
    outDir: "dist",
    rollupOptions: {
      input: {
        main: resolve(root, "js/main.tsx"),
      },
    },
  },
});
