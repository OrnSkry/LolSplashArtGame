import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Base configurable pour GitHub Pages : définir VITE_BASE_PATH lors du build
// si le repo est publié sous https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/',
})
