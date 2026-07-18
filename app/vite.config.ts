import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// MapLibre und die optionale Three.js-Szene sind isolierte Lazy-Module.
// Der Einstieg bleibt deutlich kleiner; oberhalb dieses Budgets ist ein Chunk
// wieder eine echte Regression und soll im Build auffallen.
const LAZY_CHUNK_BUDGET_KB = 1050

// https://vite.dev/config/
// base '/react/' + Ausgabe nach Repo-Root /react, damit die React-App
// parallel zur unveränderten Vanilla-App (Root /) ausgeliefert werden kann.
export default defineConfig({
  // Explizit statt process.cwd(): Windows-Worktrees hinter einer Junction
  // behalten so denselben kanonischen Pfad für HTML-Einstieg und Build-Ausgabe.
  root: __dirname,
  plugins: [react(), tailwindcss()],
  base: '/react/',
  build: {
    outDir: '../react',
    emptyOutDir: true,
    chunkSizeWarningLimit: LAZY_CHUNK_BUDGET_KB,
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
