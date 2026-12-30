import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for the EventHub React frontend.
// Keeps the dev server pinned to port 5173 to match the default backend CORS CLIENT_URL.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
