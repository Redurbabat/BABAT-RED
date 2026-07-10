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
| TQ-W1 | Brain & Notizen: #201 Vorlagen-Galerie sichtbar · #209 Pipe-Tabellen (Renderer + Einfügen-Knopf) · #210 Bild per URL (lazy, Datenschutz-Hinweis) · #215 Vorlagen-Variablen {{datum}}/{{datumLang}}/{{woche}}/{{zeit}} (auch Daily/Weekly) · #217 Suchen&Ersetzen in Notiz · #219 .md-Einzel-Export verdrahtet · #220 Notizen→Papierkorb (KORB_TYPEN `notiz`, 30 Tage) · #221 Vollbild-Lesemodus (Esc/✕, aria-modal) | 8/400 | tsc 0 · oxlint 161 (Baseline, +0) · team-quality.mjs 10/10 · Smoke 32 Tabs + 4 Flows grün |
