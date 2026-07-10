# 🔴 TEAM CORE — Verbesserungs-Log (Branch `team/core`)

> 4-Chats-Kolonne (2026-07-10): Team Core baut die 500er-Listen-Bereiche
> **A · Dashboard (1–25) · B · Shell (26–50) · P · KI (376–400) ·
> Q · RED MAX/Code (401–425) · R · Daten/Backup (426–450)** plus Repo-Hygiene.
> Zählweise: 1 Zeile = 1 Verbesserung. Je Welle: tsc + oxlint + Build +
> E2E-Smoke + gezielter Wellen-Test. Kein `react/`-Build auf diesem Branch
> (Build passiert beim finalen Merge). Merge-Reihenfolge: Core → Quality →
> Learning → Apps.

## Welle 1 (TC-W1) — Dashboard-Grundausbau

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 1 | Widget-ErrorBoundary: kaputtes Widget zeigt Fehlerkarte + „Nochmal versuchen" statt leeres Dashboard (`components/FehlerRahmen.tsx`) | A-10 |
| 2 | Widget-Reihenfolge per echtem Drag&Drop im Bearbeiten-Modus (`ordneWidget`-Mutator, ☰-Griff, Zieh-Optik); ↑↓ bleibt für Mobile | A-3 |
| 3 | „Fokus des Tages" pinnen: 1 Aufgabe groß im Heute-Widget, pro Tag, localStorage `redOs.fokusTag` | A-4 |
| 4 | Dashboard-Dichte-Modus kompakt/komfortabel (Chip neben „Anpassen", `redOs.dashDichte`, CSS `.ist-dicht`) | A-5 |
| 5 | Hero-Datum per Klick Deutsch ↔ Kurmancî (`fmtDateKu` in `utils/date.ts`, Standard folgt i18n-Sprache, `redOs.datumKu`) | A-2 |
| 6 | Netzstatus-Chip im Dashboard-Kopf: 🟢 online / 🔴 offline („Daten bleiben lokal") + App-Version | A-18 |

**Verifikation W1:** `tsc -b` ✅ · `oxlint` ✅ (keine neuen Warnungen) ·
`npm run build` ✅ · E2E-Smoke 32 Tabs + 5 Flows ✅ · gezielter W1-Test 11/11 ✅.

**Zähler: 6/400**
