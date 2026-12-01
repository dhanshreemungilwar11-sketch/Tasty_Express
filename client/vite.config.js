import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In development, send /api requests to the Express server so the
    // frontend and API look like one site (no CORS setup needed locally).
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
