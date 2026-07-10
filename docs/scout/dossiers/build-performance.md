# Scout-Dossier: Build, Bundle & Performance (S-001…S-022)

> Live-Daten: npm-Registry 2026-07-10. Urteile: ⭐ empfohlen · 👁 beobachten · ❌ nein.
> Ist-Stand: Vite 8 + Vendor-Chunk-Split (`app/vite.config.ts`), esbuild-Minify,
> Leistungs-Monitor (`settings/leistung`) vorhanden, Lazy-Loading je Space in App.tsx.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-001 | vite-plugin-compression2 | 2.5.3 | 2026-03 | MIT | ❌ Vercel komprimiert Auslieferung selbst (Brotli) — Vorkomprimieren bringt hier nichts |
| S-002 | rollup-plugin-visualizer | 7.0.1 | 2026-03 | MIT | ⭐ dev-only: Treemap des Bundles; macht Chunk-Fresser (three/recharts/maplibre) sichtbar, bevor sie live gehen |
| S-003 | size-limit | 12.1.0 | 2026-04 | MIT | ⭐ dev-only: hartes Bundle-Budget als npm-Script — „App-Code < 150 kB" wird prüfbar statt Bauchgefühl |
| S-004 | knip | 6.26.0 | 2026-07 | ISC | ⭐ dev-only: findet toten Code/ungenutzte Exporte — bei 583+ Dateien und Audit-Historie („tote Funktionen entfernt") genau das richtige Werkzeug |
| S-005 | depcheck | 1.4.7 | 2025-08 | MIT | ❌ von knip (S-004) mit abgedeckt — keine zwei Werkzeuge für einen Job |
| S-006 | lightningcss | 1.32.0 | 2026-03 | MPL-2.0 ⚠️ | 👁 Tailwind 4 bringt eigene CSS-Pipeline; erst prüfen, ob überhaupt CSS-Minify-Luft besteht |
| S-007 | comlink | 4.4.2 | 2024-11 | Apache-2.0 | 👁 Worker-RPC für schwere Rechenjobs (Suchindex, Universum-Layout); fertig-stabil, aber erst bei messbarem Main-Thread-Stau |
| S-008 | @builder.io/partytown | 0.10.3 | 2026-06 | MIT | ❌ für Third-Party-Scripts gedacht — BABAT RED hat bewusst keine |
| S-009 | web-vitals | 5.3.0 | 2026-06 | Apache-2.0 | ⭐ klein: LCP/INP/CLS lokal messen und im vorhandenen Leistungs-Monitor anzeigen (keine Telemetrie nach außen!) |
| S-010 | react-intersection-observer | 10.0.3 | 2026-02 | MIT | ❌ nativer `IntersectionObserver` reicht (NachObenKnopf nutzt das Muster schon) |
| S-011 | @formkit/auto-animate | 0.9.0 | 2025-11 | MIT | ❌ `motion` ist bereits installiert — Doppelung |
| S-012 | workbox-build (Stufe 0) | 7.4.1 | 2026-05 | MIT | ⭐ dev-only: generiert beim Build Precache-Liste+Hash in den BESTEHENDEN sw.js — automatisiert den manuellen v91-Bump, ohne Laufzeit-Umbau (Detail: kandidaten.md §7) |
| S-013 | workbox-window | 7.4.1 | 2026-05 | MIT | 👁 „Neue Version verfügbar — neu laden"-Banner; gehört ins selbe SW-Projekt wie S-012, nicht einzeln |

**Prozess-Empfehlungen (keine Pakete):**

| ID | Empfehlung | Begründung |
|---|---|---|
| S-014 | Bundle-Budget in die E2E-Suite: `smoke.mjs` prüft Gesamt-kB von `react/assets/` gegen Schwellwert | Actions laufen im Repo nicht — das lokale E2E ist der einzige verlässliche Wächter |
| S-015 | Lazy-Audit: prüfen, dass ALLE schweren Tabs (three/maplibre/recharts-Views) wirklich `lazy()` sind — three darf nie im Start-Chunk landen | App.tsx lädt Spaces lazy, aber Neubauten schleichen sich gern in den Hauptchunk |
| S-016 | `manualChunks`: eigener Chunk für three/@react-three (nur Explorer3D braucht es) | Vendor-Split existiert (PR #56) — three ist der größte Einzelposten |
| S-017 | Font-Strategie prüfen: System-Fonts oder `font-display: swap` + Preload | Mobile-First-Regel; Fonts sind oft der unsichtbare LCP-Killer |
| S-018 | Minifier-Entscheid: bei esbuild (Vite-Default) bleiben, KEIN terser | Terser spart ~1–3 % für deutlich längere Builds — lohnt hier nicht |
| S-019 | Lighthouse lokal via vorhandenem Playwright-Chromium (Skript in tools/), nicht als CI | Actions-Blockade ist dokumentiert; lokal messbar reicht |
| S-020 | Bild-Kompression vor IndexedDB-Ablage (Dokumente/spaceMedia) → Detail S-135 im Dateien-Dossier | Handy-Fotos ungebremst in IDB = Speicher-Explosion |
| S-021 | `prefers-reduced-motion`-Audit über alle Wow-Effekte (Gargantua/Signatur/Parallax) | Word-Galaxy respektiert es schon — als Pflicht-Checkliste für alle Effekte festschreiben |
| S-022 | **Dossier-Fazit:** dev-only-Trio S-002/S-003/S-004 zuerst (null Produktions-Risiko), dann SW-Stufe-0 (S-012) als eigenes Projekt | Reihenfolge minimiert Risiko fürs Live-System |
