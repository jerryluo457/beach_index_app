import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The frontend talks to FastAPI on :8000. Proxying /api in dev keeps api.js free
// of environment branching — the same relative paths work in dev and behind a
// reverse proxy in production.
export default defineConfig({
  plugins: [react()],

  // GitHub Pages serves project sites from https://<user>.github.io/<repo>/,
  // so every built asset URL needs that prefix. Without it the page loads and
  // then 404s on its own JS and CSS.
  // Only affects `vite build`; the dev server still serves from /.
  base: '/beach_index_app/',

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
