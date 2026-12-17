import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps relative asset paths working on GitHub Pages / any sub-path
// server.host exposes the dev server on your local network (shows the Network URL)
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true },
  preview: { host: true },
})
