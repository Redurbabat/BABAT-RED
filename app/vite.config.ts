import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
// base '/react/' + Ausgabe nach Repo-Root /react, damit die React-App
// parallel zur unveränderten Vanilla-App (Root /) ausgeliefert werden kann.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/react/',
  build: {
    outDir: '../react',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Vendor-Code ändert sich selten → eigener Chunk, bleibt im
        // Browser-Cache über Deploys hinweg gültig. MapLibre bleibt bewusst
        // draußen: es lädt weiterhin lazy erst mit der Atlas-Karte.
        manualChunks(id: string) {
          if (/node_modules[\\/](react|react-dom|scheduler|motion|framer-motion)[\\/]/.test(id)) {
            return 'vendor';
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
