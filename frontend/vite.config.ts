import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Matches the backend's PORT setting, for when another program already uses 8080.
const backendPort = process.env.PORT ?? '8080'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': `http://127.0.0.1:${backendPort}`,
    },
  },
})
