import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://13.53.41.236/',
        // target: 'http://localhost:5001/',
        // target: 'https://unpolluting-hemicranic-ozella.ngrok-free.dev/',
        changeOrigin: true,
        secure: false,
        // headers: {
        //   'ngrok-skip-browser-warning': 'true',
        // },
      },
    },
  },
})
