import { defineConfig } from "vitest/config";

/* Scout-Umsetzung S-197/S-199: Unit-Test-Ebene für die deterministischen
 * Services. happy-dom liefert localStorage & Co., damit Module importierbar
 * sind, die den dbStore in der Import-Kette haben. Läuft mit `npm test`. */
export default defineConfig({
  test: {
    environment: "happy-dom",
    /* Beide Konventionen: scout legt Tests in __tests__/, welle38 neben den Service.
     * .tsx zusätzlich, damit JSX-Render-Tests für Komponenten möglich sind. */
    include: ["src/**/__tests__/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
  },
});
