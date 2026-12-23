import { defineConfig } from 'vite';

// get-windows is ESM-only and contains native .node binaries — must not be bundled
export default defineConfig({
  build: {
    rollupOptions: {
      external: ['get-windows', 'electron-store'],
    },
  },
});
