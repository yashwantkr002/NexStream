import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';
// https://vite.dev/config/
export default defineConfig({
  server:{
    proxy:{
      "/api":"http://127.0.0.1:8000/api/v1",
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
    }),
    tailwindcss(),
  ],
  alias: {
    '@': path.resolve(__dirname, './src'),
  },
})
