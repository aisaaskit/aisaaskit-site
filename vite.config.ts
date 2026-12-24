import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiOrigin = process.env.API_ORIGIN || 'http://127.0.0.1:8787'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 4321,
    proxy: {
      '/api': { target: apiOrigin, changeOrigin: true },
      '/e': { target: apiOrigin, changeOrigin: true },
      '/mcp': { target: apiOrigin, changeOrigin: true },
      '/.well-known': { target: apiOrigin, changeOrigin: true },
    },
  },
})
