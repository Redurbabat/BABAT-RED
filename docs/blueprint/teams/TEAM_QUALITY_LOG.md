# 🧪 TEAM QUALITY — Zähl-Log

> Revier: Bugfixes (Querschnitt), E2E (`tools/e2e/`), Performance, A11y, Mobile,
> Design-Feinschliff, Brain/Universum. Arbeitsauftrag: 500er-Liste Bereiche I/J/S/T,
> RED-ARBEITSAUFTRAG Teil B Block 1+4, Bug-Sweep, kuratierte A11y-Verbesserungen.
> Je Welle: `npx tsc -b` + `npx oxlint .` + Build + `tools/e2e/team-quality.mjs` + Smoke.
>
> ⚠️ Hinweis für den Merge: dieses Team committet **nie** `react/` (Build-Output).
> Beim Merge nach main: `cd app && npm run build` + `react/` mitcommitten + `sw.js`-Cache bumpen.

| Welle | Posten | Zähler | Verifikation |
|-------|--------|--------|--------------|
| TQ-W6 | Universum-Rest: #232 Knoten-Kappe einstellbar (baueUniversum(db, faktor), Dichte-Chips wenig/normal/dicht) · #235 Realm Tag/Nacht-Übersteuerung (auto/☀️/🌙, redOs.realmZeit) · #250 Palette je Welt gemerkt (redOs.graphPaletteJeStil) · #233 als ✅ existiert kuratiert (Hub-Labels werden gezeichnet) | 33/400 | tsc 0 · oxlint 161 (+0) · team-quality.mjs 28/28 · Smoke grün |
| TQ-W4 | Design & Personalisierung: #476 Palette-Hover-Live-Vorschau (Hover/Fokus zeigt, Verlassen stellt zurück) · #485 Boot-Screen personalisiert (Gruß nach Tageszeit + „Heute: X Termine · Y Aufgaben") · #486 EmptyState-CSS-Illustration (Orbit-Ring, kein Asset) · #489 Toast-Position oben/unten (Einstellungen → Darstellung, neuer settings/toastPosition.ts) · #494 TiltCard nur bei echtem Hover+feinem Pointer (Touch-Bug: klebender Kipp-Zustand) | 29/400 | tsc 0 · oxlint 161 (+0) · team-quality.mjs 25/25 · Smoke grün |
| TQ-W3 | Performance/A11y/Mobile: #454 Such-Debounce (NEU hooks/useDebounce, LexisView Wörterbuch+Basis) · #457 Chunk-Analyse-Skript (tools/perf/chunk-analyse.mjs — größter Chunk maplibre 264 kB gzip) · #463 iOS-Safari-Checkliste (docs/testing/) · #466 console.error/warn-Sammler (Opt-in-Schalter im Fehler-Log, zirkulär-sicher) · #467 Boot-Marker performance.mark + Startzeit-Karte im Leistungs-Panel (Historie 7, Ampel) · #471 Toast auf safe-area-inset-bottom + role=status (A11y) · #473 Mobile-390px-E2E-Durchlauf (10 Tabs, Überlauf-Check) · #469 als ✅ existiert kuratiert (StrictMode aktiv) | 24/400 | tsc 0 · oxlint 161 (+0) · team-quality.mjs 22/22 · Smoke grün |
| TQ-W2 | Universum & Welten: #226 Legende-Toggle (gemerkt) · #227 Fokus-Historie ↩ Zurück (Stack 20, "" = Übersicht) · #231 📸 Canvas→PNG (NEU `ladeBlobHerunter` in utils/portabel, Obsidian-Export mit umgestellt) · #237 Metro-Linienfarben aus spaceRegistry (EINE Farbquelle) · #241 Singularity-Erklär-Karte · #243 Metro respektiert reduced-motion (statisches Bild statt Dauer-rAF — war die letzte Welt ohne) · #246 Doppelklick = Fokus+Öffnen (robust via letzter-Klick-Fallback) · #247 Such-Trefferliste seitlich (Top 8, Klick fliegt hin) | 16/400 | tsc 0 · oxlint 161 (+0) · team-quality.mjs 18/18 · Smoke grün |
| TQ-W1 | Brain & Notizen: #201 Vorlagen-Galerie sichtbar · #209 Pipe-Tabellen (Renderer + Einfügen-Knopf) · #210 Bild per URL (lazy, Datenschutz-Hinweis) · #215 Vorlagen-Variablen {{datum}}/{{datumLang}}/{{woche}}/{{zeit}} (auch Daily/Weekly) · #217 Suchen&Ersetzen in Notiz · #219 .md-Einzel-Export verdrahtet · #220 Notizen→Papierkorb (KORB_TYPEN `notiz`, 30 Tage) · #221 Vollbild-Lesemodus (Esc/✕, aria-modal) | 8/400 | tsc 0 · oxlint 161 (Baseline, +0) · team-quality.mjs 10/10 · Smoke 32 Tabs + 4 Flows grün |
