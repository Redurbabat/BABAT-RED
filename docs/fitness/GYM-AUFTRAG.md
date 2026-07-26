# Auftrag — RED Gym: Rotation, Plan, Kalender, Statistik

Bereich: `app/src/apps/health/gym` | Domäne: health | Erstellt: 2026-07-26

Ziel des Nutzers: Körpergewicht auf 68 kg (Ende Jahr), langfristig 75 kg.
5 Trainingstage pro Woche, Push/Pull/Legs als rotierende Reihe.
Alles additiv. Bestehende Logs dürfen nicht verloren gehen.

## Was heute schon steht (nicht neu bauen)

- `GymService.ts` — Logs, `verlaufFuer()`, `bestwert()` (Epley), `gymWochenStatistik()`
- `GymActiveTraining.tsx` — Live-Logging pro Satz, Pausen-Timer, Übungs-Warteschlange
- `GymVerlaufChart.tsx` — 1RM-Verlauf je Übung (Recharts, `chartTheme`)
- `GymDashboard.tsx`, `GymRoutineBuilder.tsx`, Übungskatalog (~40 IDs + AuraGym)
- Körpergewicht liegt in `db.gesundheit.gewicht` mit `gewichtZiel`, `groesse`
- Kalender-Bridge-Muster existiert: `kalender/services/HealthBridgeService.ts`

## Kernprobleme, die dieser Auftrag löst

1. Pläne speichern nur `uebungIds` — keine Sätze, Wiederholungen, Pausen.
   `targetSets = 3` und `setRest(90)` sind in `GymActiveTraining.tsx` fest verdrahtet.
2. Kein Sessions-Begriff: `GymLog` hat nur `datum` + `uebungId`. Man kann nicht
   sagen „am 20. Juli war Pull A".
3. Keine persistente Rotation. `plans[stats.einheiten % plans.length]` läuft über
   alle 7 Pläne und springt wöchentlich zurück, weil `einheiten` nur 7 Tage zählt.
4. Beim Loggen fehlt „letztes Mal" — `verlaufFuer()` existiert, wird nicht genutzt.
5. Körpergewichts-Übungen zählen 0 Volumen (`gewicht × wdh × saetze`, gewicht = 0).

---

## Welle G1 — Datenmodell

Bereich: `database/schema.ts` + `gym/data/trainingsplaene.ts` | Status: offen

- [ ] G1.1 `PlanUebung` einführen, `Trainingsplan` erweitern. `uebungIds` bleibt
      optional erhalten (Rückwärtskompatibilität, alte Pläne weiter lesbar):
      ```ts
      export interface PlanUebung {
        uebungId: string;
        saetze: number;
        wdhVon: number;
        wdhBis: number;
        pauseSek: number;
        /** true = wdhVon/wdhBis sind Sekunden (Plank, Seitplank) */
        zeitBasiert?: boolean;
      }
      ```
      In `Trainingsplan`: `uebungen?: PlanUebung[]` additiv ergänzen.
- [ ] G1.2 `GymLog` erweitern: `sessionId?: string`, `planId?: string`.
      Beide optional — Alt-Logs ohne die Felder bleiben gültig.
- [ ] G1.3 Rotations-Zustand in `redOs.gym` ergänzen, selbstheilend wie `logs`:
      ```ts
      gym?: {
        logs: GymLog[];
        rotation?: { reihenfolge: string[]; position: number };
        wochenZiel?: number;   // Default 5, nicht 3
      };
      ```
- [ ] G1.4 Tests: Sanitizer/Selbstheilung für den neuen Teilbaum.

## Welle G2 — Fehlende Übungen im Katalog

Bereich: `gym/data/uebungen.ts` | Status: offen

Der Plan braucht vier Übungen, die es noch nicht gibt. Format der bestehenden
Einträge übernehmen: 4 Technik-Schritte, 3 typische Fehler, 1 Profi-Tipp,
`muskeln`, `equipment`, `level`.

- [ ] G2.1 `beinstrecker` — Beinstrecker-Maschine, Quadrizeps, Maschine/Kabel
- [ ] G2.2 `ueberkopf_trizeps` — Überkopf-Trizepsstrecken, Maschine/Kabel
- [ ] G2.3 `butterfly` — Butterfly / Cable Crossover, Brust, Maschine/Kabel
- [ ] G2.4 `brustgest_rudern` — Brustgestütztes Rudern, Rücken, Maschine/Kabel
- [ ] G2.5 `uebungen.test.ts`: gepinnte Gesamtzahl mitziehen (nicht Test löschen)

## Welle G3 — Der Trainingsplan als Daten

Bereich: `gym/data/trainingsplaene.ts` | Status: offen

Fünf neue Pläne. Bestehende sieben Pläne bleiben unverändert stehen.

- [ ] G3.1 Die fünf Einheiten anlegen:

```ts
/* Redurs 5-Tage-Rotation — Aufbau, 68 kg Ziel */
{
  id: "red-pull-a", name: "Pull A", fokus: "Rücken breit, Bizeps",
  beschreibung: "Zugbewegungen mit Fokus auf Rückenbreite.",
  dauer: "60-70 Min.",
  uebungen: [
    { uebungId: "klimmzug",     saetze: 4, wdhVon: 6,  wdhBis: 10, pauseSek: 150 },
    { uebungId: "rudern_lh",    saetze: 3, wdhVon: 8,  wdhBis: 10, pauseSek: 120 },
    { uebungId: "latzug",       saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  90 },
    { uebungId: "facepull",     saetze: 3, wdhVon: 12, wdhBis: 15, pauseSek:  60 },
    { uebungId: "bizepscurl",   saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  60 },
    { uebungId: "hammercurl",   saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  60 },
  ],
},
{
  id: "red-push-a", name: "Push A", fokus: "Brust schwer, Schulter, Trizeps",
  beschreibung: "Schwere Drückeinheit im unteren Wiederholungsbereich.",
  dauer: "60-70 Min.",
  uebungen: [
    { uebungId: "schraegbank",       saetze: 4, wdhVon: 6,  wdhBis: 8,  pauseSek: 180 },
    { uebungId: "brustpresse",       saetze: 3, wdhVon: 8,  wdhBis: 10, pauseSek: 120 },
    { uebungId: "schulterdruecken",  saetze: 3, wdhVon: 8,  wdhBis: 10, pauseSek: 120 },
    { uebungId: "seitheben",         saetze: 4, wdhVon: 12, wdhBis: 15, pauseSek:  60 },
    { uebungId: "trizepsdruecken",   saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  60 },
    { uebungId: "ueberkopf_trizeps", saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  60 },
  ],
},
{
  id: "red-legs", name: "Legs", fokus: "Beine, Gesäß, Rumpf",
  beschreibung: "Kniebeuge als Anker, dazu Hüfte, Waden und Core.",
  dauer: "65-75 Min.",
  uebungen: [
    { uebungId: "kniebeuge",    saetze: 4, wdhVon: 6,  wdhBis: 8,  pauseSek: 180 },
    { uebungId: "rdl",          saetze: 3, wdhVon: 8,  wdhBis: 10, pauseSek: 150 },
    { uebungId: "beinpresse",   saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek: 120 },
    { uebungId: "beincurl",     saetze: 3, wdhVon: 10, wdhBis: 15, pauseSek:  90 },
    { uebungId: "beinstrecker", saetze: 3, wdhVon: 10, wdhBis: 15, pauseSek:  90 },
    { uebungId: "wadenheben",   saetze: 4, wdhVon: 12, wdhBis: 20, pauseSek:  60 },
    { uebungId: "plank",        saetze: 3, wdhVon: 30, wdhBis: 60, pauseSek: 60, zeitBasiert: true },
  ],
},
{
  id: "red-pull-b", name: "Pull B", fokus: "Rücken dick, Bizeps",
  beschreibung: "Rudervarianten für Rückendicke, höheres Volumen.",
  dauer: "60-70 Min.",
  uebungen: [
    { uebungId: "brustgest_rudern", saetze: 4, wdhVon: 8,  wdhBis: 12, pauseSek: 120 },
    { uebungId: "klimmzug",         saetze: 3, wdhVon: 8,  wdhBis: 10, pauseSek: 150 },
    { uebungId: "kabelrudern",      saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  90 },
    { uebungId: "reverse_fly",      saetze: 3, wdhVon: 12, wdhBis: 15, pauseSek:  60 },
    { uebungId: "bizepscurl",       saetze: 3, wdhVon: 8,  wdhBis: 10, pauseSek:  90 },
    { uebungId: "hammercurl",       saetze: 3, wdhVon: 12, wdhBis: 15, pauseSek:  60 },
  ],
},
{
  id: "red-push-b", name: "Push B", fokus: "Brust Volumen, Schulter, Trizeps",
  beschreibung: "Höhere Wiederholungen, Kurzhantel- und Kabelarbeit.",
  dauer: "60-70 Min.",
  uebungen: [
    { uebungId: "schraegbank",      saetze: 4, wdhVon: 8,  wdhBis: 12, pauseSek: 150 },
    { uebungId: "butterfly",        saetze: 3, wdhVon: 12, wdhBis: 15, pauseSek:  90 },
    { uebungId: "schulterdruecken", saetze: 3, wdhVon: 10, wdhBis: 12, pauseSek:  90 },
    { uebungId: "seitheben",        saetze: 4, wdhVon: 15, wdhBis: 20, pauseSek:  60 },
    { uebungId: "dips",             saetze: 3, wdhVon: 8,  wdhBis: 12, pauseSek: 120 },
    { uebungId: "trizepsdruecken",  saetze: 3, wdhVon: 12, wdhBis: 15, pauseSek:  60 },
  ],
},
```

- [ ] G3.2 Validator-Test: jede `uebungId` in `uebungen` existiert im Katalog.
      Sonst fällt ein Tippfehler erst im Training auf.

## Welle G4 — Rotations-Engine

Bereich: `gym/services/GymRotationService.ts` (neu) | Status: offen

Wichtig: **datumsfrei.** Die Position rückt nur vor, wenn eine Einheit
abgeschlossen wurde. Damit ist Überspringen automatisch abgedeckt — nach drei
Tagen Pause steht dieselbe Einheit an wie vorher. Kein Nachholen, kein Verfallen.

Standard-Reihenfolge (6 Einträge, wiederholt sich):
`["red-pull-a", "red-push-a", "red-legs", "red-pull-b", "red-push-b", "red-legs"]`

- [ ] G4.1 `heutigesTraining(db): Trainingsplan` — Plan an aktueller Position
- [ ] G4.2 `naechstesTraining(db, n = 1): Trainingsplan` — was danach kommt
      (für „morgen kommt Push A")
- [ ] G4.3 `rotationVor(): (db: DB) => void` — Position += 1, modulo Länge.
      Wird beim Abschluss einer Einheit aufgerufen, nicht beim Start.
- [ ] G4.4 `ruhetagEmpfohlen(db): boolean` — true, wenn an den letzten 3
      Kalendertagen jeweils geloggt wurde. Reiner Hinweis, keine Sperre.
- [ ] G4.5 `tageSeitLetztemTraining(db): number` — für die „Willkommen zurück"-Zeile
- [ ] G4.6 Tests: leere DB, Position am Array-Ende, 5 Tage Pause,
      drei Einheiten in Folge → `ruhetagEmpfohlen` true

## Welle G5 — Live-Training nutzt die Plan-Werte

Bereich: `gym/components/GymActiveTraining.tsx` | Status: offen

- [ ] G5.1 `targetSets` und Pausenzeit aus `PlanUebung` lesen statt fest 3 / 90 s.
      Fallback auf 3 / 90 s, wenn ein Plan noch nur `uebungIds` hat.
- [ ] G5.2 Wdh-Eingabe mit `wdhVon` vorbelegen, Zielbereich anzeigen („Ziel 6–10").
- [ ] G5.3 **Letztes Mal einblenden.** Über dem Eingabefeld, aus `verlaufFuer()`:
      „Letztes Mal: 45 kg × 8, 8, 7". Ohne das trainiert er blind — höchste
      Wirkung im ganzen Auftrag bei geringem Aufwand.
- [ ] G5.4 Satz-Fortschrittspunkte dynamisch (aktuell fest `[0, 1, 2]`).
- [ ] G5.5 `sessionId` (einmal per `uid()` beim Start) und `planId` an
      `addGymLog` durchreichen.
- [ ] G5.6 Beim Abschluss `rotationVor()` aufrufen und anzeigen, was als
      Nächstes kommt: „Erledigt. Als Nächstes: Push A."

## Welle G6 — Progressions-Vorschlag

Bereich: `gym/services/GymProgressionService.ts` (neu) | Status: offen

- [ ] G6.1 `naechsteLast(db, plan, uebungId): { gewicht: number; grund: string }`.
      Regel: hat er in der letzten Session dieser Übung in **allen** Sätzen
      `wdhBis` erreicht → +2,5 kg vorschlagen. Sonst gleiches Gewicht.
      Bei Körpergewichts-Übungen (gewicht = 0) stattdessen +1 Wdh.
- [ ] G6.2 Im Live-Training als Vorschlagswert im Gewichtsfeld, überschreibbar.
- [ ] G6.3 Tests: alle Sätze am oberen Ende, ein Satz darunter, erste Session
      überhaupt, Körpergewichts-Übung

## Welle G7 — Kalender-Anbindung

Bereich: `kalender/services/GymBridgeService.ts` (neu) | Status: offen

Muster genau wie `HealthBridgeService.healthDatesAsEvents` — virtuelle Events,
die aus dem Zustand abgeleitet werden. **Keine echten Events schreiben**, sonst
entstehen Karteileichen, wenn er eine Einheit verschiebt.

- [ ] G7.1 `gymPlanAsEvents(db): KalenderEvent[]` — die nächsten 14 Tage,
      ID-Präfix `gym_`, Titel `Gym · Pull A`, `catId` wie Health.
      Ruhetage erzeugen kein Event.
- [ ] G7.2 In `kalender/components/KalenderView.tsx` neben
      `...healthDatesAsEvents(db)` einhängen (dort ~Zeile 200).
- [ ] G7.3 Tests: leere Rotation, Position mitten im Zyklus

## Welle G8 — Statistik und Diagramme

Bereich: `gym/components/GymStatistik.tsx` (neu) | Status: offen

- [ ] G8.1 Balkendiagramm „Einheiten pro Woche", letzte 12 Wochen.
      Recharts + `chartTheme`, Muster von `GymVerlaufChart.tsx`.
      Zählt eindeutige `sessionId` bzw. `datum` bei Alt-Logs.
- [ ] G8.2 Volumen pro Muskelgruppe pro Woche. Die Daten sind da: `muskeln[]`
      und `gruppe` je Übung. Zeigt, ob die Rotation wirklich gleichmässig verteilt.
- [ ] G8.3 Körpergewichts-Verlauf aus `db.gesundheit.gewicht` mit gleitendem
      7-Tage-Mittel plus `gewichtZiel` als Referenzlinie. Tageswerte schwanken
      zu stark, um daraus etwas zu lesen — deshalb das Mittel.
- [ ] G8.4 Streak/Frequenz-Heatmap. `kalender/components/MiniHeatmap.tsx`
      existiert und kann als Vorlage dienen.

## Welle G9 — Dashboard umbauen

Bereich: `gym/components/GymDashboard.tsx` | Status: offen

- [ ] G9.1 `recommendedPlan = plans[stats.einheiten % plans.length]` ersetzen
      durch `heutigesTraining(db)`.
- [ ] G9.2 Wochenziel aus `redOs.gym.wochenZiel` (Default 5) statt fest 3 —
      betrifft `weeklyProgress` und die Anzeige `/3`.
- [ ] G9.3 Neue Karte „Als Nächstes": heute + morgen aus der Rotation.
- [ ] G9.4 Nach Pause: „3 Tage Pause — heute steht Pull A an." Kein
      Schuldgefühl-Ton, nur die Information.
- [ ] G9.5 Bei `ruhetagEmpfohlen` einen Hinweis zeigen, aber das Starten
      nicht blockieren.

## Welle G10 — Bugfixes und Verknüpfung

Status: offen

- [ ] G10.1 **Körpergewichts-Volumen.** In `gymWochenStatistik` bei `gewicht = 0`
      das aktuelle Körpergewicht aus `db.gesundheit.gewicht` einsetzen. Sonst
      zählen Klimmzüge und Dips null Arbeitsvolumen.
- [ ] G10.2 `saetze` in `GymLog`: wird beim Live-Logging immer als 1 geschrieben
      (ein Log = ein Satz). Kommentar im Schema klarstellen, damit niemand
      später doppelt multipliziert.
- [ ] G10.3 Auswertung Gewicht × Ernährung: liegt das 7-Tage-Mittel des
      Körpergewichts zwei Wochen flach, Hinweis „Kalorien erhöhen" — nicht
      „mehr trainieren". Das ist für das 68-kg-Ziel der eigentliche Hebel.
      Kalorien-Ist kommt aus `apps/health/fitness` / `ernaehrung`.
- [ ] G10.4 Garmin-Export prüfen: `tools/` auf vorhandene Exportwege ansehen.
      Wenn ohne Aufwand möglich, Plan als Workout-JSON exportieren. Sonst
      ans Backlog-Ende und hier nicht blockieren.

---

## Reihenfolge

G1 → G2 → G3 → G4 → G5 → G6 → G7 → G8 → G9 → G10.

G1 bis G3 sind Fundament, danach ist die Reihenfolge frei. Wenn die Zeit für
alles nicht reicht: **G1, G3, G5.3 und G5.1 haben die grösste Wirkung.** Damit
stimmen Sätze, Wiederholungen und Pausen, und er sieht beim Loggen seine
letzte Leistung. Der Rest ist Komfort.

## Verifikation je Welle

Immer aus `app/` heraus, sonst TS5083:

```bash
cd app
npx tsc -b
npx oxlint .
npm run test:unit
npm run build
node ../tools/validators/check-structure.mjs
```

UI-Wellen (G5, G8, G9): Playwright-Renderdurchlauf, Prüfung auf Exceptions,
Screenshot fürs Protokoll. Danach `app/public/sw.js` bumpen, sonst sieht der
Nutzer alte Dateien.

Gepinnte Zahlen in Tests brechen bei G2 und G3 (Übungs- und Planzahl). Nach der
alten Gesamtzahl greppen und mitziehen, Test nicht löschen.

## Harte Stopps

- Kein Merge nach `main`, kein Deploy — Vercel deployt `main` automatisch.
- Nichts löschen. `uebungIds` bleibt erhalten, alte Pläne bleiben stehen,
  bestehende Logs werden nicht migriert, sondern über optionale Felder ergänzt.
- Ein Commit je Welle, `WOCHE.md` und Chronik nach jeder Welle schreiben.
