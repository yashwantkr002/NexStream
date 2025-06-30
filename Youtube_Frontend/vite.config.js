import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  server:{
    proxy:{
      "/api":"https://youtube-l87h.onrender.com",
      // "api":"https://rcr14g0x-8000.inc1.devtunnels.ms/",
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
    }),
    tailwindcss(),
    require('tailwind-scrollbar-hide'),
  ],
})
