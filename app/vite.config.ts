import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// MapLibre und die optionale Three.js-Szene sind isolierte Lazy-Module.
// Der Einstieg bleibt deutlich kleiner; oberhalb dieses Budgets ist ein Chunk
// wieder eine echte Regression und soll im Build auffallen.
const LAZY_CHUNK_BUDGET_KB = 1050
const OFFLINE_KERN_MODULE_MARKER = [
  '/apps/health/fitness/',
  '/apps/health/ernaehrung/RedErnaehrung',
  '/apps/health/gym/RedGym',
  '/components/standard/ModulGruppe',
]

/**
 * Der React-SW benötigt die gehashten Dateinamen erst nach dem Rollup-Build.
 * Dieses kleine Manifest hält den Offline-Kern bewusst eng: Einstieg,
 * statische Abhängigkeiten und der Fitness-Lazy-Pfad. Atlas/MapLibre bleiben
 * draußen; Three.js gehört nur deshalb dazu, weil der Offline-Kern den
 * bestehenden Gym-Einstieg ausdrücklich mitführt.
 */
function redOfflineManifest(): Plugin {
  return {
    name: 'red-offline-manifest',
    generateBundle(_options, bundle) {
      const dateien = new Set<string>()
      const zuBesuchen: string[] = []

      for (const output of Object.values(bundle)) {
        if (output.type === 'asset') {
          // CSS und kleine, vom Build referenzierte Assets gehören zur Shell.
          dateien.add(output.fileName)
          continue
        }
        const istOfflineKern = Object.keys(output.modules).some((id) => {
          const normalisiert = id.replaceAll('\\', '/')
          return OFFLINE_KERN_MODULE_MARKER.some((marker) => normalisiert.includes(marker))
        })
        if (output.isEntry || istOfflineKern) zuBesuchen.push(output.fileName)
      }

      while (zuBesuchen.length > 0) {
        const fileName = zuBesuchen.pop()
        if (!fileName || dateien.has(fileName)) continue
        const output = bundle[fileName]
        if (!output || output.type !== 'chunk') continue
        dateien.add(fileName)
        for (const importName of output.imports) zuBesuchen.push(importName)
      }

      this.emitFile({
        type: 'asset',
        fileName: 'precache-manifest.json',
        source: `${JSON.stringify(
          [...dateien].sort().map((fileName) => `/react/${fileName}`),
          null,
          2,
        )}\n`,
      })
    },
  }
}

// https://vite.dev/config/
// base '/react/' + Ausgabe nach Repo-Root /react, damit die React-App
// parallel zur unveränderten Vanilla-App (Root /) ausgeliefert werden kann.
export default defineConfig({
  // Explizit statt process.cwd(): Windows-Worktrees hinter einer Junction
  // behalten so denselben kanonischen Pfad für HTML-Einstieg und Build-Ausgabe.
  root: __dirname,
  plugins: [react(), tailwindcss(), redOfflineManifest()],
  base: '/react/',
  build: {
    outDir: '../react',
    emptyOutDir: true,
    // Das Manifest ist die maschinenlesbare Grundlage fuer Bereichsbudgets
    // und den Lazy-Boundary-Check in CI. Es wird nicht von der App geladen.
    manifest: true,
    chunkSizeWarningLimit: LAZY_CHUNK_BUDGET_KB,
    rollupOptions: {
      output: {
        // Vendor-Code ändert sich selten → eigener Chunk, bleibt im
        // Browser-Cache über Deploys hinweg gültig. MapLibre bleibt bewusst
        // draußen: es lädt weiterhin lazy erst mit der Atlas-Karte.
        manualChunks(id: string) {
          // Motion's optional layout/drag features belong to the route that
          // requests them, not automatically to the initial React vendor chunk.
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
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
