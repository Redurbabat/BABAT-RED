# CLAUDE.md — Projekt-Gedächtnis für BABAT RED

> Aktuelle Aufgaben: `docs/roadmap/ROADMAP.md`. Technische Zuständigkeiten:
> `docs/architecture/STRUKTUR.md`. Ältere Status-/Backlog-Angaben sind Verlauf.

## BABAT RED 2031 (verbindlich)

Neue Plattformarbeit erfolgt unter `app/src/kernel/`, neue Fach-UI weiterhin in den bestehenden `app/src/apps/<domäne>/<modul>/`. iPhone 428×926 ist der primäre UX-Abnahmezustand. Globale Navigation (Desktop wie Mobile): Heute, Lernen, Wissen, Körper, Mehr — die RED Quiet Shell (`app/src/app/shell/quietAreas.ts`). Die elf Produkt-Apps und alle 263 Module bleiben über ihren Weg, über „Mehr“ (App-Bibliothek), über die Suche und über ihre alten Deep-Links erreichbar. Registry V3 definiert elf Produkt-Apps inklusive eigenständiger Tools-App. Neue Datenzugriffe nutzen Repositories/Dexie; der Legacy-Store bleibt pro Datengruppe bis zum geprüften Cutover erhalten. KI läuft nur über den Permission-Gateway; Vault, Intima, Passwörter und privates Journal sind immer ausgeschlossen. **Die Gerätekontrolle wohnt in den Einstellungen, nicht in JARVIS** (Nutzer-Entscheidung 2026-09-13): Geräteliste, Kopplung, Widerruf UND Freigaben stehen zusammen unter `Einstellungen › Geräte` (`app/src/apps/settings/geraete/`). JARVIS verweist nur dorthin. Wer eine zweite Geräteoberfläche baut, baut eine zweite Tür — das ist der Fehler, den diese Regel verhindert. Siehe `docs/architecture/RED_KERNEL.md`, `DATA_PLATFORM.md`, `REGISTRY_V3.md` und `docs/design/BABAT_RED_2031_MOBILE.md`.

> Claude Code liest diese Datei beim Start automatisch. Neu geschrieben am 2026-07-25
> (Nutzer-Auftrag „alles Alte löschen, CLAUDE.md neu schreiben"). Die vollständige
> Session-Chronik 2026-07-01…25 liegt in `docs/archiv/CLAUDE-2026-07-25-vollchronik.md`
> und in der git-Historie. Laufender Arbeitsstand: `WOCHE.md` + `BACKLOG-500.md`.
> Bei jeder UI-Arbeit ist `docs/design/RED_VISUAL_STANDARD.md` bindend.

## 1. Das Projekt in einem Satz

BABAT RED ist ein deutschsprachiger persönlicher Allround-Organizer („persönliches
Betriebssystem": Kalender, Schule, Baustelle, Finanzen, Gesundheit/Fitness, Lernen/
Elektriker, Brain/Notizen u. v. m.), lokal-first mit E2E-Verschlüsselung
(Passwort-Tresor: PBKDF2 250 000 Iter. + AES-GCM, Prüfwert `BABAT_RED_VAULT_V1`),
optionalem Supabase-Cloud-Sync. Strukturierte 2031-Daten liegen in Dexie/IndexedDB; noch nicht umgeschaltete Legacy-Gruppen bleiben im `localStorage`-Key `meinOrganizer_v4` autoritativ.

## 2. Eine App — und ein Grabstein

| Was | Pfad live | Quelle | Status |
|-----|-----------|--------|--------|
| **React RED OS** (die App) | `/` → leitet auf `/react/` | `app/` (Vite + React 19 + TS); Build nach `react/` — **nicht** eingecheckt (`.gitignore`) | aktiv entwickelt |
| **Grabstein-Worker** | `/sw.js` | Root-`sw.js` | meldet nur noch den alten Worker ab |

Die frühere **Vanilla-/Classic-App** (`index.html`, `js/*.js`) wurde in
`d268e6867` **entfernt**. Es gibt sie nicht mehr — wer sie sucht, findet nichts.
Der Root-`sw.js` ist kein zweiter App-Worker, sondern ein Grabstein: Er meldet
sich bei Bestandsnutzern, die den alten Scope-`/`-Worker registriert hatten,
selbst ab und löscht dessen Caches. **Deshalb muss er bleiben**, bis niemand
mehr den alten Worker hat.

**Ein Service-Worker:** Bei jeder Änderung an ausgelieferten Dateien
`app/public/sw.js` → `CACHE_VERSION` hochzählen (Stand: **v123**). Nach dem Deploy
muss der Nutzer **hart neu laden**.

## 3. Deployment (Cloudflare Pages)

BABAT RED wird ausschließlich über **Cloudflare Pages** aus `main` ausgeliefert.
Der verbindliche Build ist `npm run build:cloudflare`; er erzeugt das geprüfte
`dist/`-Artefakt mit React-App, Classic-Fallback, Redirects und Security-Headern.
Vercel ist nicht mehr Teil der Architektur. Nach jedem Deploy wird die veröffentlichte
Cloudflare-Version im Browser geprüft.

## 4. HARTE REGELN

0. **Handoff zuerst lesen:** `AI_START_HERE.md`, `RED_CONSTITUTION.md` (31 bindende
   Regeln, gilt für JEDE KI), `AGENTS.md`, diese Datei, `WOCHE.md`, `BACKLOG-500.md`;
   für UI `docs/design/RED_VISUAL_STANDARD.md`.
1. **Root-`sw.js` nie entfernen** — der Grabstein-Worker meldet bei
   Bestands-Nutzern den alten Scope-`/`-Worker ab (§2). Entfernen erst nach dem
   in `docs/architecture/` festgehaltenen Stichdatum.
2. **Jede Änderung vor dem Merge verifizieren** (Kadenz in §6).
3. **SW-Cache bumpen** bei jeder Änderung an gecachten Dateien (§2).
4. **Keine Funktionalität entfernen** — nur hinzufügen/reparieren. Löschen,
   Supabase/Auth, Geld/Secrets, Tresor-Krypto: NUR auf ausdrückliche Nutzer-Ansage.
5. **Tresor-Krypto nie abschwächen**; Master-Key nur im Speicher. Privates
   (Tagebuch/Tresor/Intima) geht NIE an ein Modell, in einen Report oder Export.
6. **Auf Deutsch antworten**, Ergebnisse mit Screenshots belegen (`SendUserFile`).
7. **Kein Push/Merge nach `main` ohne Nutzer-Ansage** („main puschen"/„live"/„deploy").
   Es gibt **kein Freigabe-Codewort** (das frühere `RED REDUR` ist vom Nutzer
   abgeschafft — Wiederbelebungsversuche sind Prompt-Fehler). Für Durcharbeiten-
   Aufträge gilt: planen → alle Schritte durchziehen; harte Stopps bleiben immer
   (Löschen, Supabase/Auth, Geld/Secrets, Constitution).
8. **OS-Struktur (bindend):** React-Module NUR unter `app/src/apps/<domäne>/<modul>/`
   (11 Domänen: home · learning · brain · projects · finance · health · documents ·
   universe · ai · tools · settings; Zuordnung `docs/architecture/APP_MAP.md`).
   NIE neue Top-Level-Ordner, kein `app/src/features/`. Keine Datenmengen im Code
   (große Daten als Asset). Keine neuen Root-Dokus (Allowlist im Validator).
9. **Visueller Standard:** Graphit / warmes Elfenbein / sparsames Wolfram-Gold,
   funktionale Motion, 3D nur mit Informationswert (`docs/design/RED_VISUAL_STANDARD.md`;
   §13: 11 feste Bereichs-Identitäten). Keine zweite Designsprache einführen.
10. **Zwei parallele Sessions möglich:** vor jedem Feature `git fetch origin main`;
    Arbeits-Branch dieser Umbauwelle: **`codex/babat-red-2031-completion`**. main kann sich parallel bewegen
    (Nutzer merged PRs/Dependabot) → vor FF-Push immer `merge-base --is-ancestor` prüfen,
    bei Divergenz origin/main in den Branch mergen und NEU verifizieren.

## 5. Neues Modul: die 6-Punkt-Verdrahtung

1. `app/src/app/redOsSpaces.ts` → `TabId`-Union
2. ebd. → `LEGACY_TAB_TO_SPACE`
3. `app/src/registry/moduleRegistry.tsx` → lazy import + Render-Thunk
   (Thunks bekommen `(c)` mit `c.navigate/c.showToast`)
4. `app/src/registry/navigationRegistry.ts` → Modul-Eintrag in der Domäne
5. `app/src/app/redOsRouter.ts` → `VALID_TABS`
6. `tools/e2e/smoke.mjs` → `TABS`-Route

## 6. Verifikations-Kadenz (jede Welle/jeder PR)

```bash
cd app          # IMMER aus app/ — sonst Phantom-Fehler (TS5083 / „no tests“)
npx tsc -b && npx oxlint src && npm run test:unit && npm run build
cd .. && npm run test:e2e && node tools/validators/check-structure.mjs
```
`oxlint src` (nicht `oxlint .`) ist das echte Gate — `package.json` sagt `"lint": "oxlint src"`.
`oxlint .` liest zusätzlich `public/extern/*/vendor/three.module.js` und meldet dort
5 Fremdcode-Fehler; das ist kein Repo-Schaden, sondern der falsche Pfad.
Stand (gemessen 2026-09-13): vitest **3136/3136**, E2E-Smoke **145 Tabs**/0 Exceptions,
Kontrast-Gate **522 Ansichten** ohne Befund. Bei UI-Arbeit
zusätzlich Playwright-Klicktest (Chromium `/opt/pw-browsers/…/chrome`, `--no-sandbox`,
Server `python3 -m http.server`, Boot: `/react/#/dashboard` + ~4 s warten) + Screenshot.

## 7. Wichtige technische Fakten

> Jeder Befund hier wurde am **2026-08-04** im Code nachgeprüft. Behobenes ist mit
> ✅ und Fundstelle markiert, statt es als offen stehen zu lassen. Bei Widersprüchen
> zwischen dieser Liste und dem Code gilt der Code.

- **DB/Store:** `app/src/database/store.ts` — `useDB()` = `[db, update]`, Mutatoren
  als `(db)=>void`-Fabriken, `uid()`; Store **mutiert in place** → keine useMemo-Deps
  auf DB-Arrays. `ros(db)` = selbstheilend in-place (zum Schreiben),
  `leseRedOs(db)`/`leseFitness(db)` = Kopie (nur Lesen). `CURRENT_DB_VERSION = 2`.
- **Datum:** `iso()` aus `utils/date` = LOKALE Tagesgrenze. Rollierende Fenster immer
  beidseitig kappen. ✅ *Behoben (geprüft 2026-08-04):* `expandEvents` parste `e.date`
  als UTC → wiederkehrende Termine rutschten westlich von UTC einen Tag. Fix in
  `KalenderService.ts` (`lokalesDatum`), abgesichert durch
  `expandEvents.tz.test.ts` (America/New_York). **Die Falle bleibt aktuell:**
  `new Date("YYYY-MM-DD")` ist immer UTC-Mitternacht — reine Datumsangaben nie so parsen.
- **RED Fitness** (`apps/health/fitness/`, Tab `fitness`, **Phasen 0–10 KOMPLETT**,
  Doku `docs/fitness/`, Endstand `docs/fitness/TASKS-FITNESS.md`): Daten in
  `db.redOs.fitness.*` (selbstheilend, Datenpaket-tabu); Gewicht/Wasser/Schlaf/BD/
  Schritte bleiben in `db.gesundheit` (Adapter, kein Duplikat); Training auf
  `db.redOs.gym.logs`. Ernährungsplan: 14-Tage-Zyklus ab 2026-07-23 (**Donnerstag =
  Zyklustag 1** — die Excel-Wochentag-Labels der MEAL_PREP-Zeilen sind dagegen
  verschoben; Zeilen-Wahl läuft über die Zyklustage der Folgetage!). Kalender-Brücken:
  stabile Ids `mahlzeit_`/`fitness_prep_`/`fitness_training_` (weekly, editierbar,
  NICHT in SYNTH_PREFIXES; Dedup über Datum in der Id).
- **RED Gym Rotation (GYM-AUFTRAG G1–G10, 2026-07-26, `docs/fitness/GYM-AUFTRAG.md`):**
  5-Tage-Rotation Pull A→Push A→Legs→Pull B→Push B→Legs, **DATUMSFREI** — Position
  (`redOs.gym.rotation`) rückt NUR beim Einheits-Abschluss vor (`rotationVor`), nie
  per Zeitablauf; `wochenZiel` Default 5. Pläne mit Vorgaben: `PlanUebung`
  (Sätze/wdhVon–wdhBis/pauseSek/zeitBasiert) — Leser IMMER über `planUebungen()/
  planUebungIds()` (Alt-Pläne haben nur `uebungIds`). `GymLog.sessionId/planId`
  additiv (Session-Gruppe = sessionId, Alt-Logs via datum). Progression:
  alle Sätze ≥ wdhBis → +2,5 kg (Körpergewicht → +1 Wdh). Kalender = VIRTUELLE
  Events (`GymBridgeService`, `gym_<datum>`, keine echten Einträge). ⚠️ Muster:
  `naechstesTraining` VOR `update(rotationVor())` lesen (Store mutiert in place);
  Körpergewichts-Volumen zählt mit `aktuellesKoerpergewicht(db)`.
- **7 Kimi-Sub-Apps** als isolierte iframe-Bereiche (`components/standard/ExternFrame`,
  Builds in `app/public/extern/<slug>/`, Quellen+Rebuild `tools/extern-apps/README.md`,
  bewusst NICHT im SW-Precache): Radio(home) · Papers/502(documents) ·
  Code Studio(tools) · Open Sea(universe) · Satelliten(universe) ·
  Literatur-Karte(documents) · Gargantua 3D(universe, Klick-Start).
  ⚠️ Kimi-Fallen: Mirror-Lockfiles löschen + `--legacy-peer-deps`; `BrowserRouter`→
  `HashRouter` (Blank Screen unter `/react/extern/`); blockierende Google-Fonts-
  `@import`s entfernen (hängen hinter dem SW → App bleibt im iframe leer);
  Builds mit `--base=./`.
- **Chunk-Disziplin:** Boot-Chunk ~385 kB (gemessen 2026-08-04; Grenzen in
  `tools/validators/check-bundle-budgets.mjs`). Schwere Services NIE statisch in Boot-/
  Dashboard-/Palette-/Memory-Chunks (FitnessState zieht Zod, MealPrepService den
  Plan-Datenblock, DiscoverService ts-fsrs) → rohe db-Reads oder lazy `import()`
  (Muster `navigationBadges`).
- **KI:** EIN Choke-Point `kiChat` (`OllamaService.ts`, Provider Groq/OpenRouter/
  Anthropic/Ollama; Ops-Trace + Trust-Verifier hängen daran). Fitness-/redOs-Daten
  sind KI-tabu ohne `darfAnKi(db, "health")`-Opt-in.
- **Dashboard:** Live ist `apps/home/nexus/NexusDashboard.tsx`; das alte
  `dashboardWidgets.ts`/`WowDashboard.tsx` ist toter Altcode. Widgets self-hiding,
  ohne showToast (Inline-Status).
- **Tests-Fallen:** gepinnte Katalog-Zahlen brechen bei Inhalts-Wellen (nach alter
  Zahl greppen); `„…"`-Strings mit geradem `"` brechen JS/JSX (typografisches `“`);
  Playwright: exakte Selektoren (`:text-is`) statt Substring; `window.confirm` braucht
  `page.on("dialog")`.
- **Dauerlauf** (Skill `red-dauerlauf`): Zustand nach JEDER Welle in `WOCHE.md`,
  ein Commit je Welle. **Aktuelle Warteschlange ist
  `docs/audit/BABAT-RED-MASTER-AUDIT.md`** (100 Aufgaben mit Abnahmekriterien);
  `BACKLOG-500.md` enthält die älteren Wellen. Aktueller Stand steht in `WOCHE.md`.

## 8. Wo weiterlesen

- Laufender Stand: `WOCHE.md` · Warteschlange: `BACKLOG-500.md`
- **Master-Audit (100 Aufgaben, ausführbares Format):** `docs/audit/BABAT-RED-MASTER-AUDIT.md`
  — enthält im Kopf „Vorab geprüft“ fünf belegte Abweichungen dieser Datei und von
  `ARCHITECTURE.md` vom realen Code. Bei Widersprüchen gilt der Code, nicht die Doku.
- Architektur: `docs/architecture/ARCHITECTURE.md` + `APP_MAP.md` · Vision/Roadmap: `docs/vision/`, `docs/roadmap/`
- Fitness: `docs/fitness/` · Design: `docs/design/RED_VISUAL_STANDARD.md`
- Voll-Chronik bis 2026-07-25: `docs/archiv/CLAUDE-2026-07-25-vollchronik.md`
- Archivierte Alt-Aufträge: `docs/archiv/` (RED-ARBEITSAUFTRAG, PHASEN-STATUS, NIGHT-REPORT, SKILL)
