import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths work at a domain root (Vercel) and under /repo-name/ (GitHub Pages).
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 5181, strictPort: true },
})
