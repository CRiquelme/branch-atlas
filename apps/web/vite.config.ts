import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Preserve max-width media-query syntax for Chromium's responsive layout checks.
  build: { cssMinify: 'esbuild' },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: Number(process.env.WEB_PORT ?? 5273),
    strictPort: true,
    proxy: {
      '/api': process.env.VITE_API_TARGET ?? `http://127.0.0.1:${process.env.API_PORT ?? 3201}`,
    },
  },
});
