import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { visualizer } from 'rollup-plugin-visualizer'
import path from 'path'

// https://vite.dev/config/
// base '/react/' + Ausgabe nach Repo-Root /react, damit die React-App
// parallel zur unveränderten Vanilla-App (Root /) ausgeliefert werden kann.
export default defineConfig({
  // Scout S-002 (dev-only): ANALYZE=1 npm run build → bundle-report.html
  // zeigt als Treemap, welches Paket wie viel Bundle frisst. Kein Effekt
  // auf normale Builds.
  plugins: [
    react(),
    tailwindcss(),
    ...(process.env.ANALYZE
      ? [visualizer({ filename: 'bundle-report.html', gzipSize: true, template: 'treemap' })]
      : []),
  ],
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
