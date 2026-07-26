# Dauerlauf — Stand

Zuletzt: 2026-07-26 | Branch: `claude/gym-module-analysis-795izi` | sw: app/public/sw.js **v72** — via PR #491 nach main gemergt (Nutzer-Ansage „Main puschen")

## Fertig in diesem Lauf (Session 2026-07-26, „GYM-AUFTRAG.md Wellen G1–G10")
Nutzer-Auftrag (GYM-AUFTRAG.md, aus Garmin-Plan-PDF): Rotation, Plan-Vorgaben, Kalender, Statistik.
Alle 10 Wellen gebaut, je eigener Commit auf `claude/gym-module-analysis-795izi`:
- G1 Datenmodell: `PlanUebung` + `planUebungen()/planUebungIds()`-Normalisierung (uebungIds bleibt lesbar),
  `GymLog.sessionId/planId` additiv, `redOs.gym` = GymState (logs + rotation + wochenZiel), gymInPlace heilt
  logs OHNE rotation/wochenZiel zu verwerfen. Alle uebungIds-Leser (RedGym/GymActiveTraining/Fitness) umgestellt.
- G2 Übungen: neu `ueberkopf_trizeps` + `brustgest_rudern` (Core-Format); `butterfly`/`beinstrecker` als
  AURA_ID_ALIASES (ch5/le3) — Katalog hatte sie schon, Alias statt Duplikat (kein gespaltener Verlauf).
- G3 Pläne: red-pull-a/red-push-a/red-legs/red-pull-b/red-push-b mit Sätzen/Wdh-Bereich/PauseSek aus dem
  Garmin-Plan, Plank zeitBasiert; Validator-Test deckt beide Plan-Formate.
- G4 GymRotationService: DATUMSFREI — Position rückt nur bei Abschluss vor (Pause ⇒ selbe Einheit wartet).
  Standard-Reihe Pull A→Push A→Legs→Pull B→Push B→Legs; ruhetagEmpfohlen (3 Tage Folge), wochenZiel Default 5.
- G5 Live-Training: Sätze/Pause/Wdh-Ziel aus PlanUebung (Fallback 3×90 s), „Letztes Mal: 50 kg × 10, 10, 11",
  Satz-Punkte dynamisch, sessionId+planId je Satz, Abschluss rückt Rotation vor (nur wenn Einheit = anstehende).
- G6 GymProgressionService: alle Sätze der letzten Session ≥ wdhBis → +2,5 kg, sonst gleich; Körpergewicht → +1 Wdh.
  Als überschreibbare Vorbelegung im Gewichtsfeld.
- G7 GymBridgeService (kalender/services): Rotation als VIRTUELLE Events, 14 Tage, wochenZiel je 7-Tage-Block,
  max 3 Trainingstage in Folge; keine echten Einträge (keine Karteileichen).
- G8 GymStatistik (neuer interner Tab): Einheiten/Woche (12 W), Volumen je Muskelgruppe, Gewicht mit 7-Tage-Mittel
  + Ziel-Referenzlinie, Frequenz-Heatmap (MiniHeatmap wiederverwendet, CalendarApp.css mitimportiert).
- G9 Dashboard: Empfehlung aus heutigesTraining() statt `plans[einheiten % länge]`, Wochenziel /5, Karte
  „Als Nächstes" (JETZT/DANN), Pause-Zeile ohne Schuldgefühl-Ton, Ruhetag-Hinweis (blockiert nichts).
- G10: Körpergewichts-Volumen zählt mit aktuellem Körpergewicht (aktuellesKoerpergewicht in GymService),
  saetze-Kommentar im Schema, gewichtPlateauHinweis („Kalorien erhöhen", nicht „mehr trainieren");
  Garmin-Export geprüft → .FIT-Encoder nötig → BACKLOG-500 Ideen-Puffer.
- Verifiziert: tsc/oxlint(src) 0, vitest **2802/2802** (+31), Build, Struktur-Validator, E2E-Smoke **142 Tabs**
  grün, gezielter Gym-Playwright-Lauf **22/22** (Rotation/Statistik/Live/Kalender/Mobile 390px, 0 Exceptions).
- ⚠️ Muster: verlaufFuer-Gruppen = sessionId, Alt-Logs gruppieren über datum; naechstesTraining VOR
  update(rotationVor()) lesen (Store mutiert in place).

---

# Vorheriger Stand (2026-07-25, Branch `team-codec-ultra`)

Zuletzt: 2026-07-25 ~17:45 UTC | sw damals **v71** — Wellen 6–10 KOMPLETT (Backlog v1 fertig) — alles auf main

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
