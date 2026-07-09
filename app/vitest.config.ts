import { defineConfig } from "vitest/config";

/* Eigene, schlanke Config statt vite.config.ts zu erweitern — die App-Build-Config
 * (Chunk-Splitting, Tailwind-Plugin) hat mit dem Test-Runner nichts zu tun.
 * jsdom: mehrere Services (WissenService → database/store.ts) lesen beim Modul-Laden
 * bereits `localStorage` — Unit-Tests brauchen daher eine Browser-ähnliche Umgebung. */
export default defineConfig({
  test: {
    environment: "jsdom",
  },
});
