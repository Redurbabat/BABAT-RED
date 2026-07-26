# Dauerlauf — Stand

Zuletzt: 2026-07-25 ~17:45 UTC | Branch: `team-codec-ultra` | sw: app/public/sw.js **v71** — Wellen 6–10 KOMPLETT (Backlog v1 fertig) — ALLES auf main

## Fertig in diesem Lauf (Session 2026-07-25, „Weiter ohne Pause verbesser es")
- Welle 1 (Extern-Feinschliff: Vollbild, Offline-Banner, Werkzeugkasten, `tools/e2e/test-extern.mjs` 16/16) — commit 200b8397c
- Welle 2 (Fitness-Dashboard-Widget, Phase 9a) — commit b80e0fe80
- Welle 3 (Fitness-Rezepte in RED-Memory-Suche, Phase 9b) — commit 5490b0cd5
- Welle 4 (Fitness-Views in der Befehlspalette, Phase 9c; lazy, Boot-Chunk +1,2 kB) — nach Welle-3-Push
- Welle 5 (Ein-Klick-Erinnerungen Prep So+Mi / Wiegen täglich, Phase 9d) — nach Welle 4
- main auf d7b825a48 (FF nach Einzug des PR-#490-Merge-Commits; Baum identisch zum verifizierten Stand)
- Alle verifiziert: tsc/oxlint 0, vitest 2772/2772, Build, E2E 142 Tabs, Struktur grün.

## Davor in derselben Session (Kontext)
- Fitness Phasen 6–8 (Meal Prep · Fortschritt · Training) mit je adversarialer Review-Welle.
- `main` per FF auf 39a1a2b5d deployt (= bis Fitness Phase 8) — Nutzer-Ansage lag vor.
- 7 Kimi-Sub-Apps als iframe-Bereiche integriert (b7afa13bf + b3fa901f7):
  Radio · Papers(502) · Code Studio · Open Sea · Satelliten · Literatur-Karte · Gargantua 3D.

## Als Nächstes
BACKLOG-500 v1 ist KOMPLETT (Wellen 1–10 inkl. iPhone-Icons + Fortschritts-Fotos). Nächster Lauf: neues Backlog aus Ideen-Puffer + docs/roadmap befüllen (Lauf 0).

## Wo ich genau stand
Wellen 9.2 + 10 komplett committet + gepusht, Arbeitsbaum sauber. Keine halbe Welle offen.

## Blockiert / für Redur
- Nichts: main = Branch (Wellen 1–10 + Repo-Aufräumen + neue CLAUDE.md live). Hard-Reload nötig (SW v71); fürs neue iPhone-Icon die Home-Bildschirm-App neu hinzufügen.
- Kern-Kalender-Befunde (expandEvents-UTC-Drift, Kategorie-Filter vs neue Kategorien)
  warten als eigene PRs — siehe docs/fitness/TASKS-FITNESS.md.

## Gelernt (Fallen für die nächste Session)
- vitest/tsc IMMER aus `app/` (cwd-Drift → TS5083/„no tests“).
- Kimi-Zips: Lockfiles zeigen auf `npm.mirrors.msh.team` → löschen, `--legacy-peer-deps`;
  `BrowserRouter` bricht unter `/react/extern/` (→ HashRouter); blockierende
  Google-Fonts-`@import`s aus dem CSS entfernen (hängen hinter dem SW → App bleibt leer).
- Dashboard-/Memory-Chunks: NIE FitnessState/MealPrepService statisch importieren
  (zieht Zod bzw. den Ernährungsplan-Datenblock) — rohe db-Reads oder lazy import.
- JSX/Test-Strings: „…"-Konstrukte mit geradem `"` brechen den String — typografisches `“` nutzen.
