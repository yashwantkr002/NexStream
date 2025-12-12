import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  server:{
    proxy:{
      "/api":"https://youtubebackend-lemon.vercel.app/",
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
    }),
    tailwindcss(),
  ],
})
