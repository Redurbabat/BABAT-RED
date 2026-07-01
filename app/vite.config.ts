import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// base '/react/' + Ausgabe nach Repo-Root /react, damit die React-App
// parallel zur unveränderten Vanilla-App (Root /) ausgeliefert werden kann.
export default defineConfig({
  plugins: [react()],
  base: '/react/',
  build: {
    outDir: '../react',
    emptyOutDir: true,
  },
})
