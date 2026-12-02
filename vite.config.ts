import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps the build portable: a static folder that works from any path (Vercel, file server, Finder).
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
