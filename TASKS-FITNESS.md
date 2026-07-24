# Aufgabenliste — RED Fitness (TASKS-FITNESS.md)

> **Zweck:** Fortschritts-Checkliste für den Bau des nativen Moduls **RED Fitness** in BABAT RED. Spiegelt den IMPLEMENTATION-PLAN (Phasen 0–10). Jede Aufgabe ist konkret und überprüfbar (Datei/Export/Test genannt). Phase 0 ist erledigt, der Rest offen.
>
> **Branch:** `feature/red-fitness` (abgezweigt von der aktuellen Arbeits-Branch-Spitze `claude/babat-red-redesign-r7gwsm`, damit der Ernährungsplan-Seed `apps/health/ernaehrung` enthalten ist — dieser ist auf `main` noch nicht gemergt; Rebase/Neuaufsetzen auf `origin/main` möglich, sobald der Ernährungsplan gemergt ist)
>
> **Bindende Regel:** Nur **additiv**, **keine Regression** an Vanilla oder bestehender React-App, **kein Merge nach `main` ohne ausdrückliche Nutzer-Freigabe**. Verifikations-Kadenz je Phase: `cd app && npx tsc -b && npx oxlint . && npx vitest run` (0 Fehler/grün) → `npx vite build` → `react/`-Build + `sw.js`-Bump mitcommitten → `npm run test:e2e` (Root) → `node tools/validators/check-structure.mjs`.
>
> **Standard-Ziele (Seed):** 4000 kcal/Tag · 200 g Protein · 125 g Fett (Bereich 120–130 g) · Rest-KH ≈ 518,75 g · Meal-Prep So + Mi. Kalorien = P×4 + KH×4 + F×9. Local-first, verschlüsseltes Backup, Fitnessdaten KI-tabu ohne explizite Freigabe (`ConsentService.darfAnKi` — `health` Default `false`).

---

## Phase 0 — Grounding, Audit, Planungsdokumente, Branch

- [x] Repo-Audit über 12 Spuren durchgeführt (data-store, nav-wiring, app-shell, health, calendar, finance, dash-search, backup-crypto, pwa-notify, design-a11y, tests-build, import-cap)
- [x] Kern-Fakten belegt: `STORAGE_KEY="meinOrganizer_v4"`, `useDB(): [DB, (mutator)=>void]`, `uid()`, `ros(db)` vs. `leseRedOs(db)`, 6-Punkt-Verdrahtung, `KalenderEvent`/`FinanzEintrag`/`Gesundheit`-Felder, `db.redOs.gym.logs`
- [x] Bestätigt: **kein xlsx-Parsing im Browser** vorhanden; `ernaehrung`-Plan liegt statisch in `data/ernaehrungsplan.ts` (Build-Zeit-Konvertierung, Muster A)
- [x] Bestätigt: bestehendes Modul `apps/health/ernaehrung/` (Service + Bridge + `RedErnaehrung.tsx`, Tab `ernaehrung`) wird **eingegliedert, nicht gedoppelt**
- [x] Branch `feature/red-fitness` von der Arbeits-Branch-Spitze `claude/babat-red-redesign-r7gwsm` (enthält den Ernährungsplan-Seed; wird beim Commit angelegt)
- [x] Alle 9 Planungsdokumente PHASE 0 geschrieben: PRODUCT-SPEC, ARCHITECTURE, DATA-MODEL, INTEGRATIONS, IMPORT-SPEC, PRIVACY-SECURITY, IMPLEMENTATION-PLAN, TEST-PLAN, **TASKS-FITNESS** (dieses Dokument)

---

## Phase 1 — Gerüst & 6-Punkt-Verdrahtung (leeres Modul rendert)

- [ ] Ordner `app/src/apps/health/fitness/` anlegen (Muster `apps/health/ernaehrung/`): `RedFitness.tsx`, `services/`, `data/`
- [ ] **Punkt 1:** `TabId`-Union in `app/src/app/redOsSpaces.ts:67` um `"fitness"` erweitern (kein neuer Space — health-Domäne bleibt Space `health`)
- [ ] **Punkt 2:** `LEGACY_TAB_TO_SPACE` (`redOsSpaces.ts:328`) Eintrag `fitness: "health"`
- [ ] **Punkt 3:** `moduleRegistry.tsx` — lazy-Import `RedFitness` + `MODULES`-Eintrag `fitness: (c) => <RedFitness showToast={c.showToast} onNavigate={c.navigate} />`
- [ ] **Punkt 4:** `navigationRegistry.ts` DOMAINS → health-Modulliste (`:220-240`) Eintrag `{ tab: "fitness", label: "Fitness", icon: "🏋️" }` (Reihenfolge/Icon offen, siehe Entscheidungen)
- [ ] **Punkt 5:** `redOsRouter.ts` `VALID_TABS` (`:72`) `"fitness"` ergänzen
- [ ] **Punkt 6:** `tools/e2e/smoke.mjs` `TABS`-Array (`:60`) Route `"health/fitness"` ergänzen
- [ ] `RedFitness.tsx` als Grundgerüst mit `AuroraBackground`, Akzent `#dd7f6e` (health-Koralle), Props `{showToast, onNavigate}`, `useDB()` — Ansichten-Umschalter-Skelett (`Ansicht`-Union)
- [ ] Verifikation: `domainVonTab("fitness").id === "health"` (kein `home`-Fallback aus `navigationRegistry.ts:380`); Breadcrumb `Health › Fitness`; smoke rendert (`#root`-Text ≥ 50)
- [ ] `check-structure.mjs` grün (health ist bekannte Domäne, kein `features/`, keine neue Root-.md)

---

## Phase 2 — Datenmodell & Fitness-State (Speicherort-Entscheid umsetzen)

- [ ] Speicherort ist **ENTSCHIEDEN**: **`db.redOs.fitness.*`-Teilbaum** (migrations-/backup-fähig) für Ziele + Zeitreihen; reine UI-Zustände gerätelokal
- [ ] `services/FitnessService.ts` mit selbstheilendem `fitnessState(db)` (Muster `gymState`/`ros(db)`) — **Writes nur über `ros(db)`, nie über `leseRedOs()`-Kopie**
- [ ] `FitnessZiele`-Typ in `schema.ts` additiv: `{ kcal:4000, protein:200, fett:125, kh:518.75, fettMin:120, fettMax:130 }` (Seed) — Kalorien-Konsistenz-Helfer `kcalAusMakros(p,kh,f) = p*4 + kh*4 + f*9`
- [ ] Verzehr-/Makro-Log als date-basiertes Array nach `db.gesundheit`-Konvention (`iso()` aus `utils/date`, lokale Tagesgrenze); Muster `{ id, date, ... }` (wie `gewicht`/`blutdruck`) bzw. Tages-Aggregat (wie `wasser`)
- [ ] Falls neue `db.gesundheit`-Unterliste: prüfen ob `heileListen()` (`store.ts:23`) erweitert werden muss (ungeguardete View-Iteration vermeiden)
- [ ] **Wasser-Ziel-Divergenz vereinheitlichen** vor Aggregation: `wasserStreak` (2000 ml, `GesundheitService.ts:68`) vs. `HealthOsService.WASSER_ZIEL` (3000 ml) → EINE Konstante für Fitness-Anzeigen
- [ ] `schlafStunden` aus EINER Quelle nutzen (`GesundheitService.schlafStunden:122`, nicht die Dublette in `HealthOsService.ts:19`)
- [ ] Falls echte Feld-Umbauten nötig: `CURRENT_DB_VERSION` (`migrations.ts:3`) erhöhen + `MIGRATIONS[2]` additiv (keine Feld-Löschung; Newer-DB-Schutz `migrations.ts:39-41` beachten)
- [ ] Vitest `FitnessService.test.ts`: Selbstheilung, Makro→kcal-Rechnung, Ziel-Defaults, `iso()`-Tagesgrenze

---

## Phase 3 — Ernährungsplan eingliedern (nicht doppeln)

- [ ] `PLAN_META.ziele` (`data/ernaehrungsplan.ts`) und Fitness-`FitnessZiele` verbinden — EINE Quelle der Wahrheit für Makro-Ziele (nicht zwei divergierende Kopien)
- [ ] RED Fitness verlinkt/rahmt die bestehenden `RedErnaehrung`-Ansichten (Heute/Woche/Alle/Rezepte/Einkauf/Prep) statt sie neu zu bauen — Navigation via `onNavigate("ernaehrung")`
- [ ] Optionaler Verzehr-Abgleich: „gegessen"-Log gegen `ZYKLUS`-Soll (`ErnaehrungService.tagFuer(datum)`) — Ist/Soll-Makro-Balken
- [ ] Plan-Zeitraum/-Ziele parametrisierbar dokumentieren (aktuell hart `2026-07-23`–`2026-12-31`, 14-Tage-Zyklus) — (offen/zu entscheiden) ob generalisiert wird
- [ ] Verifikation: keine Regression an `ernaehrung`-Tests (`ErnaehrungService.test.ts`, `ErnaehrungBridge.test.ts`)

---

## Phase 4 — Training/Gym-Integration

- [ ] Kraft-Logs aus `db.redOs.gym.logs` (`GymService.leseGymLogs/addGymLog/bestwert/gymWochenStatistik`) in RED Fitness anzeigen — keine Duplizierung des Gym-Stores
- [ ] Rechner wiederverwenden: `KraftService.einRepMax/prozentTabelle/scheibenProSeite` (rein, kein Speicher) einbinden
- [ ] Trainingsplan-Ansicht auf Basis statischer `data/uebungen.ts`/`trainingsplaene.ts` (Gym) — nur verlinken/rahmen
- [ ] (offen/zu entscheiden) eigener Trainings-Wochenplan im Fitness-State vs. Verweis auf `gym`

---

## Phase 5 — Kalender-Bridge (Meal-Prep / Training / Wiegen)

- [ ] `services/FitnessBridge.ts` nach **Modell B** (`ErnaehrungBridge`-Muster): echte `KalenderEvent` in `db.kalender.push`, **stabile Ids** `fitness_prep_<datum>` / `fitness_training_<datum>` / `fitness_wiegen_<datum>`
- [ ] Dedup vor Push gegen `new Set(db.kalender.map(e=>e.id))` (Muster `ErnaehrungBridge.ts:35-38`) — kein Doppel bei erneuter Übernahme, Events bleiben editier-/löschbar
- [ ] Feldnamen exakt: `title`, `catId`, `recur`, `recurUntil`, `note` (`schema.ts:1355-1370`); Checklist-Item-Feld heißt `text`
- [ ] Wiederkehrende Trainings als **ein** Event mit `recur:"weekly"` + `recurUntil` (driftfreie `expandEvents`-Expansion) statt N Einzel-Events
- [ ] `fitness_*`-Präfixe **NICHT** in `SYNTH_PREFIXES` (`KalenderView.tsx:109`) eintragen (sonst read-only gesperrt)
- [ ] Kategorie: `k4 Privat` wiederverwenden **oder** `ensureKat`-Muster (dann Filter-Konsequenz aus `CATEGORY_FILTER_KEY` im Übernahme-Toast erwähnen)
- [ ] Vitest `FitnessBridge.test.ts`: Idempotenz (zweimal übernehmen = gleiche Event-Zahl), Editierbarkeit (kein SYNTH-Präfix)

---

## Phase 6 — Einkauf & optionale Finanz-Übernahme

- [ ] Einkauf über bestehende Dedup: `db.einkaufsliste` als `{ id, name, menge, kat, done }`, dedup `name.toLowerCase()` (Muster `ErnaehrungBridge.einkaufAufListe`)
- [ ] Optional „Als Ausgabe übernehmen"-Button → `update(addEintrag({ betrag, typ:"aus", kat:"Fitness", date:iso(...), note }))` (`FinanzenService.ts:36`), Kategorie `Fitness` existiert bereits in `FIN_HAENDLER`
- [ ] **Nur klick-getrieben, nie in Effekt/Boot-Hook** — Regel „kein Finance-Datensatz ohne explizite Nutzeraktion" (kein automatischer Schreibpfad in `finanzen.eintraege`)
- [ ] Doppel-Übernahme verhindern: (offen) additives `refModul?`/`refId?` an `FinanzEintrag` vs. Übernahme-Flag im Fitness-Einkauf
- [ ] Verifikation: smoke-Finanz-Flow unberührt (`finanzen.eintraege` + `finanzenExtra.gelerntKats`)

---

## Phase 7 — Dashboard, globale Suche, Command-Palette

- [ ] Dashboard-Widget in `app/DashboardWidgets50.tsx` (z. B. `FitnessWidget`), self-hiding (`return null` bei leeren Daten), Muster `KinoWidget:346` (`useDB()` + Reader)
- [ ] Widget in `NexusDashboard.tsx` Barrel (`:32-37`) + Grid-Liste (`:355-372`) einhängen — **nicht** über totes `dashboardWidgets.ts`
- [ ] RED Memory (System A): `MemTyp` + `MEM_LABEL` + `alle(db)`-Schleife in `MemorySucheService.ts` für Fitness-Daten (Chip/Zählung automatisch); **Tresor/Tagebuch/Intima bleiben tabu**
- [ ] Command-Palette-Aktion in `actionCommands` (`RedOsCommandPalette.tsx:122`): Navigation `onNavigate("fitness")` und/oder Mutation, `farbe: tabFarbe("fitness")`
- [ ] Hinweis beachten: liegt Fitness in `db.*`, ist auch System B (`core/module.ts MODULE`) nutzbar; bei reinem localStorage-Store nur System A/actionCommand

---

## Phase 8 — Erinnerungen / Notifications (optional)

- [ ] Trainings-/Wiegen-Erinnerungen via `addErinnerung(text, datum, zeit, repeat)` (`ErinnerungenService.ts:4`) — `zeit` = ms-Timestamp
- [ ] Falls Push gewünscht: auf `RedPings.tsx` (bestehende Opt-in/Permission-Logik, `redOs.pings`) aufsetzen, **keinen zweiten Notification-Pfad erfinden**
- [ ] (offen/zu entscheiden) dokumentierte Lücke schließen: `db.erinnerungen`-`zeit` löst aktuell keine Benachrichtigung aus

---

## Phase 9 — Privacy, Backup, A11y, Design

- [ ] Fitness-Daten unter Consent-Gate: `darfAnKi(db, "health")` respektieren (Default `false`) — keine KI-Übertragung ohne Opt-in
- [ ] Datenpaket-Ausschluss prüfen: `db.redOs.fitness` ist via `redOs`-Ausschluss (`DatenpaketExport.ts:11-15`) automatisch KI-tabu; Kern-Health-Felder nur bei `mitGesundheit`
- [ ] Backup: `db.redOs.fitness`/`db.gesundheit` landen im Voll-JSON-Backup und Cloud-E2E (`CloudService.encryptDb`) — verifizieren, dass Restore intakt
- [ ] Design: RED Visual Standard (Graphit/Elfenbein/Gold, Akzent Koralle `#dd7f6e`), `minmax(0,1fr)`-Grids, 44px-Touch, `useReducedMotion`, `role=progressbar`/`aria-label`
- [ ] Charts (falls genutzt): `chartTheme.ts` + `ResponsiveContainer`, `isAnimationActive={false}`; **Chart-a11y-Lücke** adressieren (`role="img"`/aria-summary am Container)

---

## Phase 10 — Verifikation, Doku, Freigabe

- [ ] Volle Kadenz grün: `tsc -b` + `oxlint` (0), `vitest run` (alle grün, inkl. neuer Fitness-Tests), `vite build`
- [ ] `react/`-Build committen + **`app/public/sw.js`** `SHELL`/`ASSETS` `v49`→`v50` bumpen (NICHT die Wurzel-`sw.js` `v305`); Nutzer-Hinweis „hart neu laden"
- [ ] `npm run test:e2e` (Root, Port 8917, Chromium): `health/fitness` rendert, 0 JS-Exceptions, alle Kern-Flows grün
- [ ] `check-structure.mjs` grün
- [ ] Chronik-Eintrag in `CLAUDE.md` + Fitness-Doku im passenden `docs/`-Unterordner (keine neue Root-.md)
- [ ] `graphify update .` nach Code-Änderungen
- [ ] PR erstellt; **Merge nach `main` erst nach ausdrücklicher Nutzer-Ansage „live/deploy"**

---

## Offene Entscheidungen (vor/während Umsetzung klären)

> **Bereits ENTSCHIEDEN (keine offene Frage mehr):** EIN Tab `fitness` (health-Domäne) + interner View-Umschalter · Fitness-Daten unter **`db.redOs.fitness.*`** (migrations-/backup-fähig, `ros(db)`-Selbstheilung; reine UI-Zustände gerätelokal).

1. **xlsx-Import-Weg** (offen/zu entscheiden): **A** Build-Zeit-Konvertierung (Status quo, empfohlen für kuratierten Plan) · **B** Browser-Dependency SheetJS (widerspricht No-Dependency-Boden, ~400 KB, CVE-Historie) · **C** Nutzer exportiert CSV → bestehender `parseCsv`-Pfad. Zusatz: Excel→TS-Skript **nachträglich als `tools/ernaehrung/xlsx-zu-json.py` committen** (Reproduzierbarkeits-Lücke, Muster `tools/lexikon/`).
2. **PDF mit 8 High-Protein-Rezepten fehlt** im Upload-Ordner (nur die eine xlsx vorhanden). Muss vom Nutzer erneut hochgeladen werden; RED parst PDFs nicht clientseitig (nur Stirling-Sidecar) → geplanter Weg = Build-Zeit (A), sobald Datei vorliegt.
3. **ernaehrung-Eingliederung:** RED Fitness als Dach, das das bestehende Modul `apps/health/ernaehrung` rahmt/verlinkt (kein Doppel) — genaue Grenze zwischen „Fitness-Dashboard" und eigenständigem `ernaehrung`-Tab noch festzulegen (bleibt `ernaehrung` sichtbar, oder wird es unter Fitness verborgen `versteckt: true`?).
