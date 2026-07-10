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

## Welle 2 (TC-W2) — Shell & Navigation

| # | Verbesserung | Listen-Posten |
|---|--------------|---------------|
| 7 | Go-Shortcuts: `g`+`d/l/w/f/k/r/g/h/u/s` springt in den Bereich (1,5-s-Fenster, feuert nie beim Tippen in Inputs) | B-24 |
| 8 | Modul-Sektion je Domäne einklappbar (Titel = Toggle-Button mit Chevron, `redOs.sektionZu` gemerkt) | B-30 |
| 9 | „Neu hier?"-Punkt an nie geöffneten Modulen (`redOs.besuchteTabs`, Erststart mit Zuletzt-Tabs vorbefüllt) | B-33 |
| 10 | Alt+←/→ = Tab-Verlauf zurück/vor (über die Hash-Router-History) | B-36 |
| 11 | Favoriten-Reihe per Drag&Drop sortierbar (`ordneFavorit` in settings/favoriten.ts) | B-37 |

Kuratiert: B-22 ✅ existiert (ErsteSchritte-Onboarding) · B-38 ✅ existiert (is-collapsed = Icon-only).

**Verifikation W2:** `tsc -b` ✅ · `oxlint` ✅ · Build ✅ · E2E-Smoke 32 Tabs/5 Flows ✅ · W2-Test 11/11 ✅.

**Zähler: 11/400**
