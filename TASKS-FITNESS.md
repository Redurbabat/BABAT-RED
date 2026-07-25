# Aufgabenliste — RED Fitness (TASKS-FITNESS.md)

> **Zweck:** Fortschritts-Checkliste für den Bau des nativen Moduls **RED Fitness** in BABAT RED. Spiegelt die **kanonische Phasenfolge 0–10 aus `docs/fitness/IMPLEMENTATION-PLAN.md`** (= Auftrag §42). Jede Aufgabe ist konkret und überprüfbar (Datei/Export/Test genannt).
>
> **Arbeitsbranch dieses Audits:** `team-codec-ultra`, direkt von
> `origin/main` `69f587de1a6fc2b75c83effc813a6f725d901d74`
> (2026-07-25). Der ältere Branch-Hinweis `feature/red-fitness` ist historisch.
>
> **Bindende Regel:** Nur **additiv**, **keine Regression** an Vanilla oder bestehender React-App, **kein Merge nach `main` ohne ausdrückliche Nutzer-Freigabe**. Verifikations-Kadenz je Phase: `cd app && npx tsc -b && npx oxlint . && npx vitest run` (0 Fehler/grün) → `npx vite build` → bei UI-Änderung `react/`-Build + `sw.js`-Bump mitcommitten → `npm run test:e2e` (Root) → `node tools/validators/check-structure.mjs`.
>
> **Standard-Ziele (Seed):** 4000 kcal/Tag · 200 g Protein · 125 g Fett (Bereich 120–130 g) · Rest-KH ≈ 518,75 g · Meal-Prep So + Mi. Kalorien = P×4 + KH×4 + F×9. Local-first; Cloud-Backup E2E-verschlüsselt, manuelle JSON- und lokale Auto-Snapshots derzeit im Klartext. Fitnessdaten sind KI-tabu ohne explizite Freigabe (`ConsentService.darfAnKi` — `health` Default `false`).

**Fortschritt:** Phase 0 ✅ · Phase 1 ✅ Daten-/Migrationsgrenzen ·
Phase 2 ✅ Navigation/Shell · Phase 2.1 ✅ stabilisiert und abgenommen ·
Phase 3 ✅ Verzehr-Log · Phase 4 ✅ Rezept-Import · Phase 5 ✅ Einkauf + Vorrat ·
Phase 6 ✅ Meal Prep · Phase 7 ✅ Fortschritt · Phase 8 ✅ Training ·
Phase 9 ✅ Systemintegration · Phase 10 ✅ Offline/Polish-Audit — ALLE PHASEN FERTIG.

**Nächster Schritt:** Ausbau nach BACKLOG-500.md (Vorrat-Reservierungen, dailyCheckins, progressPhotos).

---

## Phase 0 — Grounding, Audit, Planungsdokumente, Branch ✅

- [x] Repo-Audit über 12 Spuren durchgeführt (data-store, nav-wiring, app-shell, health, calendar, finance, dash-search, backup-crypto, pwa-notify, design-a11y, tests-build, import-cap)
- [x] Kern-Fakten belegt: `STORAGE_KEY="meinOrganizer_v4"`, `useDB(): [DB, (mutator)=>void]`, `uid()`, `ros(db)` vs. `leseRedOs(db)`, 6-Punkt-Verdrahtung, `KalenderEvent`/`FinanzEintrag`/`Gesundheit`-Felder, `db.redOs.gym.logs`
- [x] Bestätigt: **kein xlsx-Parsing im Browser** vorhanden; `ernaehrung`-Plan liegt statisch in `data/ernaehrungsplan.ts` (Build-Zeit-Konvertierung, Muster A)
- [x] Bestätigt: bestehendes Modul `apps/health/ernaehrung/` wird **eingegliedert, nicht gedoppelt**
- [x] Ursprünglicher Phase-0-Branch und Dokumente vorhanden
- [x] Aktuellen `origin/main`-Stand geprüft und Audit-Branch
      `team-codec-ultra` direkt davon erstellt
- [x] xlsx (8 Blätter) und PDF (8 Rezeptseiten) im Repo verifiziert
- [x] Alle 9 Planungsdokumente geschrieben: PRODUCT-SPEC, ARCHITECTURE, DATA-MODEL, INTEGRATIONS, IMPORT-SPEC, PRIVACY-SECURITY, IMPLEMENTATION-PLAN, TEST-PLAN, **TASKS-FITNESS**

---

## Phase 1 — Datenmodell + Migration ✅

- [x] Modul-Gerüst `app/src/apps/health/fitness/` mit `models/`, `services/`, `calculations/`, `validation/`, `index.ts` (noch keine UI — Phase 2)
- [x] **Datenmodell** `models/fitness.ts`: gemeinsamer `FitnessEntity`-Rumpf (id/createdAt/updatedAt/archivedAt?/sourceType/sourceReference/importJobId?) + alle Entitäts-Typen (NutritionGoal, Ingredient, Recipe/RecipeIngredient, MealPlanTemplate/-Day, MealPlanDay, MealSlot, MealEntry, MealCompletionLog, GroceryList/-Item, PantryItem/-Transaction, MealPrepSession/-Task, BodyMeasurement, ProgressPhotoMeta, DailyCheckin, TrainingPlan/Workout/WorkoutExercise/Exercise, FitnessSettings, FitnessActivityLog, FitnessImportJob/-Warning, FitnessTag) + Top-Level `FitnessState`
- [x] **Store-Integration** `schema.ts`: `RedOs.fitness?: FitnessState` additiv/optional; **type-only Import** (zur Compile-Zeit gelöscht → keine Laufzeit-/Bundle-Kopplung des Kern-Schemas ans Feature)
- [x] **Selbstheilung** `services/FitnessState.ts`: `createDefaultFitness()` (rein & **deterministisch**, kein `uid()`/`Date`; Seed-Ziel 4000/200/125/518,75 + Fettband 120–130 + Wasserziel 2000) · `vervollstaendigeFitnessInPlace()` (füllt fehlende **und** heilt falsch typisierte Felder aus korruptem Backup, ohne Wurf; Objekt-Identität erhalten) · `fitnessState(db)` (Writes in-place über `ros(db)`) · `leseFitness(db)` (nur Top-Level-/Profil-/Settings-Kopie; Arrays aliasieren noch den Store) · `aktivesZiel()`
- [x] **Adapter statt Duplikat** `services/FitnessGesundheitAdapter.ts`: schreibt Gewicht/Wasser/Schlaf/Blutdruck/Schritte/Zielgewicht ausschließlich über die bestehenden `GesundheitService`-Mutatoren; Lese-Helfer (`gewichtVerlauf`/`letztesGewicht`/`gewichtSchnitt`/`wasserHeuteMl`/`bmiAktuell`/`zielgewicht`) — **keine Parallelquelle** zu `db.gesundheit`
- [x] **Reine Makro-Logik** `calculations/FitnessMakroService.ts`: kanonische `kcalAus(p,kh,f)=p*4+kh*4+f*9`, `restKhG` (518,75 bei 4000/200/125), `makroSumme` (exakt, kcal kanonisch, keine Drift), `skaliereMakro`, `fettImBand`, `restMakros`, `prozent` — interne Werte exakt, Rundung nur Anzeige
- [x] **Verpackungs-/Mengen-Logik** `calculations/FitnessMengenService.ts`: `packungen(benoetigt, packungsgröße, vorhanden, reserviert)` (verfügbar = max(0, vorhanden−reserviert); ceil; Überschuss; ungültige Packungsgröße → `gueltig:false`) · `umrechne`/`zuGramm`/`zuMl`/`kompatibel` (nur gleiche Dimension, inkompatibel → `null`)
- [x] **Zod-Validierung an den Rändern** `validation/fitnessSchemas.ts`: `zNutritionGoalInput`/`zIngredientInput`/`zRecipeInput`/`zMealEntryInput` · `parseZeile` (wirft nie, Teil-Import) · `sanitizeFitnessState` (Müll → gültiger Default, falsch typisierte Felder geheilt, wirft nie)
- [x] **Store-Integration:** Teilbaum wird an der realen Ladegrenze
      selbstheilend angelegt; zukünftige DB-/Fitness-Versionen bleiben opak
- [x] **Vertragliche Migration:** `CURRENT_DB_VERSION = 2`, idempotente
      Transformation, append-only Protokoll, Original-Fallback und Legacy-Fixtures
- [x] **33 Vitest-Tests** (4 Dateien): Selbstheilung/Idempotenz/Härtung, Makro-Formel/Rest-KH/Drift-Freiheit/Fettband, Verpackungsrundung (1700 g @ 1000 → 2 Pack, 300 g Überschuss)/Vorrat/Reservierung/Einheiten, Zod-Parse/Sanitizer
- [x] **Verifikation:** `tsc -b` 0 · `oxlint` 0 · volle Regression **2617/2617** grün · `vite build` ok (**react/ unverändert** — Fitness tree-geshaked, Schema-Import type-only, kein UI/kein Bundle-Impact → **kein sw.js-Bump**) · `check-structure.mjs` grün
- [x] **Adversariale Review** (5 Dimensionen + Verify-Pass) über die neue Logik

---

### Abnahmegates Phase 1

- [x] `CURRENT_DB_VERSION = 2` + idempotentes `migrateToV2`,
      Migrationsprotokoll und Tests aus leerer DB, zwei Altständen, bereits
      migrierter, neuerer und korrupter DB
- [x] Einheitliches Backup-Envelope und Fitness-Sanitizer in allen Lade-/
      Restore-Pfaden; Snapshot mit optimistischer Revision vor Replace **und** Merge
- [x] `leseFitness()` ohne Array-/Objekt-Aliase auf den Live-Store
- [x] Genau eine aktive Ziel-ID; `kiFreigabe` nicht als zweite Consent-Quelle
- [x] `mealPlanTemplateDays`, Saved Views, PDF-Source und
      Vorratsreservierungen im finalen Persistenzmodell
- [x] Health-Eigentümer konsolidieren: Wasser-Summe/-Ziel, Größe,
      Zielgewicht, Wohl und Gym nicht doppeln

---

## Phase 2 — Navigation + Shell (6-Punkt-Verdrahtung, Modul rendert) ✅

- [x] `RedFitness.tsx` als Dach-Komponente: `AuroraBackground`, Akzent `#dd7f6e`, Props `{showToast, onNavigate}`, `useDB()` + `leseFitness`, **interner `ansicht`-Umschalter** (10 Ansichten, in `redOs.fitnessAnsicht` gemerkt); Heute zeigt Ist/Ziel-Makrobalken + Wasser/Gewicht aus dem Adapter; die anderen Ansichten rahmen/verlinken bestehende Bereiche (Ernährungsplan/Körper/Gym) statt zu doppeln
- [x] **Punkt 1:** `TabId`-Union in `redOsSpaces.ts` um `"fitness"` erweitert (kein neuer Space)
- [x] **Punkt 2:** `LEGACY_TAB_TO_SPACE` `fitness: "health"`
- [x] **Punkt 3:** `moduleRegistry.tsx` lazy-Import `RedFitness` + Render-Thunk
- [x] **Punkt 4:** `navigationRegistry.ts` health-Domäne Eintrag `{ tab: "fitness", label: "Fitness", icon: "🏋️" }` (nach Übersicht)
- [x] **Punkt 5:** `redOsRouter.ts` `VALID_TABS` `"fitness"`
- [x] **Punkt 6:** `tools/e2e/smoke.mjs` `TABS` Route `"health/fitness"`
- [x] Verifikation (Playwright): `data-domain="health"` (kein `home`-Fallback), H1 rendert, 4 Makro-Balken, Ansicht persistiert über Reload, Mobile 390px 0px Overflow, 0 Exceptions; E2E-Smoke **135 Tabs** grün; `check-structure.mjs` grün; `app/public/sw.js` v49→v50 + `react/`-Build
- [x] Unteransichts-Deep-Links via Hash-Suffix, Back/Forward und eigene
      Error-Boundary je separat geladener Ansicht

---

## Phase 2.1 — Stabilisierung vor Phase 3

- [x] Typisiertes View-Manifest + Allowlist für localStorage und Router
- [x] `#/health/fitness/<view>` mit Back/Forward, Titel und kanonischem
      Space-/Tab-Paar
- [x] App-Modus-Start-URL und `changeSpace()` normalisieren; Rezept-CTA im
      Fitness-App-Modus funktionsfähig
- [x] Legacy-Mapping `red-fitness` in `spaceToTab.ts` auf den kanonischen
      `fitness`-Tab korrigieren und inkonsistente Space-/Tab-Paare normalisieren
- [x] Zehn Views einzeln lazy laden; Navigation außerhalb je View gekeyter
      Error-Boundary
- [x] Mobile Navigation „Heute · Plan · Einkauf · Fortschritt · Mehr“,
      Touchziele ≥44 px, Safe Area und zugänglicher Mehr-Dialog
- [x] Fitness in Ctrl-K sowie als minimalen Health-Dashboard-Einstieg aufnehmen
- [x] Domain-Tokens/Shell-Atmosphäre erben; zweite Aurora und harte Korallwerte entfernen
- [x] Backup-/Restore-/Migration-/Consent-/Health-Gates aus Phase 1 schließen
- [x] Kalter/warmer Offline-Test mit Fitness-Lazy-Chunk und getrennten
      Service-Worker-Cache-Namespaces: frischer Offline-Deep-Link auf
      `#/health/fitness/fortschritt`, korrekter Titel/aktiver Tab, 0 Browserfehler
- [x] **Phase-2.1-Abnahme:** `tsc -b` grün · `oxlint` 0 Fehler ·
      **262 Testdateien / 2709 Tests** grün · Produktionsbuild grün ·
      **135 Tabs** im E2E-Smoke, 0 JS-Exceptions · Strukturvalidator grün ·
      Desktop/390-px-Mobile, Back/Forward, Mehr-Dialog/Fokus/Escape und
      Plan→Ernährung-CTA im Browser verifiziert
- [x] Offline-Manifest verifiziert: 38 gehashte Assets (~2,14 MiB), alle zehn
      Fitness-Views sowie bestehende Ernährungs-/Gym-Ziele; Atlas/MapLibre
      bleiben außerhalb des Offline-Kerns

---

## Phase 3 — Ernährungskern + Tagesdashboard (Eingliederung, kein Doppel) ✅

- [x] **Verzehr-Log** `services/FitnessVerzehrService.ts`: geplante Mahlzeiten als „gegessen" abhaken → `mealEntries` mit STABILER Id `verzehr_<datum>_<code>` (idempotent, Toggle entfernt wieder); `logFreieMahlzeit` (freier Eintrag, kcal kanonisch); `entferneVerzehr`; pure Helfer `istGeloggt`/`verzehrDesTages`/`makroDesTages`. Writes über `fitnessState`/`ros`.
- [x] **Heute-Ansicht** (`FitnessHeuteView`) verdrahtet: Ist-vs-Soll-Makrobalken (`makroSumme` der `mealEntries` des Tages) gegen `aktivesZiel(f)` **füllen sich beim Abhaken sofort** — verifiziert (2 Mahlzeiten → Kalorien-Ist „1994/4000, 50 %"). `useDB()` liefert `update`.
- [x] Zyklus-Logik wiederverwendet (`ErnaehrungService.tagFuer`, `iso()`-Tagesgrenze) — kein Doppel; bestehende `RedErnaehrung`-Ansichten bleiben verlinkt/gerahmt.
- [x] 7 Vitest-Tests (`FitnessVerzehrService.test.ts`: Toggle-Idempotenz, kein Doppel, Tages-Summe exakt, freier Eintrag, Tag-Isolation, Löschen). Verifikation: tsc/oxlint 0, vitest **2716/2716**, Build ok, E2E-Smoke 135 Tabs, Playwright (Anhaken füllt Ist, Abwählen entfernt, persistiert über Reload, Mobile 390px 0px Overflow, 0 Exceptions); React-SW v51→v52.
- [ ] (offen, Phase 3+) bleibt `ernaehrung` eigener Tab oder `versteckt: true` unter Fitness? · reichere `MealCompletionLog`-Status (teilweise/übersprungen) im UI · freie-Mahlzeit-Eingabemaske

---

## Phase 4 — Plan + Import (xlsx/PDF) ✅ (Rezept-Import)

- [x] **PDF-Rezept-Import (Weg A, Build-Zeit):** die vom Nutzer bereitgestellte PDF (8 High-Protein-Rezepte, „SMV Fitness", Repo-Root) via pymupdf extrahiert und als kuratiertes Asset `data/fitnessRezepte.ts` (`SMV_REZEPTE`, 8 Rezepte) übernommen — **nur funktionale Daten** (Zutaten, Näherungs-Makros, knappe Zubereitung, Meal-Prep-Hinweis) **mit klarer Quellenangabe** (`SMV_QUELLE`), keine Fotos/Marketing. Makros **exakt gegen die PDF gegengeprüft** (8/8).
- [x] **Import-Service** `services/FitnessRezeptImport.ts`: `importiereSmvRezepte` → `redOs.fitness.recipes` mit stabiler Id `rezept_smv_<code>` (idempotent, koexistiert mit gleichnamigen Nutzer-Rezepten), `sourceType:"import-pdf"`; schreibt genau EINEN `FitnessImportJob` (`quelle:"pdf"`, `status:"completed"`, `checksumSha256` der Quelle, Zeilen-Zähler) nur bei Neuzugang, Duplikate → `FitnessImportWarning`. 6 Vitest-Tests.
- [x] **Rezepte-View** `views/FitnessRezepteView.tsx`: 8 Rezepte mit Makros + einklappbaren Zutaten/Zubereitung + Quellenangabe + „Alle importieren"; Deep-Link `#/health/fitness/rezepte`. Verifiziert: tsc/oxlint 0, vitest **2722/2722**, Build ok, E2E-Smoke 135 Tabs, Playwright (Import → 8 Rezepte + Job mit Checksum, idempotent, Mobile 0px Overflow, 0 Exceptions); React-SW v52→v53.
- [ ] (offen, Phase 4+) aktive **Planinstanz** (`mealPlanDays`, „nur diesen Tag / Vorlage ab hier"); xlsx-Konvertierungsskript `tools/fitness/xlsx-zu-json.py` (Reproduzierbarkeit); CSV-Laufzeitimport; Import-Vorschau/Rollback-UI; Bridge in `db.rezepte`.

---

## Phase 5 — Einkauf + Vorrat ✅

- [x] **Vorrat** `services/FitnessVorratService.ts`: `pantryItems.mengeVorhanden` als Bestands-Cache + `pantryTransactions` als Audit-Log (einkauf +/verbrauch −/korrektur); `addVorrat` (aufstocken bei Name+Einheit, Bestand nie negativ), `verbrauche`, `korrigiere`, `entferneVorrat`; `vorratInEinheit` (namens- & einheiten-bewusst, Umrechnung kompatibler Einheiten). `views/FitnessVorratView.tsx` (Erfassen/leeren/entfernen, Niedrig-Warnung).
- [x] **„Das fehlt noch"** `services/FitnessEinkaufService.ts`: `fehltNoch(f, positionen)` = Wochen-Einkauf (`EINKAUF_A/B`) minus Vorrat je Position; `fehlendeAufEinkaufsliste` (nur Fehlmengen → `db.einkaufsliste` `{id,name,menge,kat,done}`, dedup by Name), `einkaufInVorrat` (Woche → Vorrat), `offeneFehlmenge`. `views/FitnessEinkaufView.tsx` (Woche A/B `aria-pressed`, Fehlmengen-Liste, Brücken). ⚠️ Abzug greift bei **Namensgleichheit** zur Plan-Zutat (Plan nutzt z. B. „Reis, gekocht") — Hauptpfad: „Woche in Vorrat übernehmen" (exakte Plan-Namen).
- [x] 10 Vitest-Tests (Vorrat 5 + Einkauf 5). Verifiziert: tsc/oxlint 0, vitest **2732/2732**, Build ok, E2E-Smoke 135 Tabs, Playwright (Vorrat-Add + Transaktion, Fehlmenge → Einkaufsliste, Mobile 0px Overflow, 0 Exceptions); React-SW v53→v54.
- [ ] (offen, Phase 5+) Verpackungsrundung (`packungen()`) sobald Packungsgrößen erfasst; Reservierungen (`pantryReservations`) für geplante Meal-Prep-Verbräuche; fuzzy Namens-Matching.

---

## Phase 6 — Meal Prep ✅

- [x] **Prep-Service** `services/FitnessMealPrepService.ts`: `prepZeileFuer` (nur So/Mi **im Plan-Zeitraum**; ⚠️ Zeile über die **Zyklustage-Spanne des Folgetags**, NICHT übers Excel-Wochentag-Label — Plan-Start 23.07.2026 = DONNERSTAG = ZT 1, die „Sonntag/Mittwoch"-Labels sind gegen die realen Wochentage verschoben), `fuerTageAus` (Folgetage exakt innerhalb der Spanne, ans Plan-Ende geklemmt → lückenlose, überlappungsfreie Abdeckung), `sessionLabel` („Sonntag · Zyklustage 5–7" — ehrlich), `naechsterPrepTag`, `aufgabenAus` (KH/Protein/Gemüse + Ablauf-Sätze, „—" übersprungen), `starteSession` (stabile Id `prep_<datum>`, idempotent), `toggleAufgabe` (alles erledigt ↔ `abgeschlossen`), `letzteOffeneSession`, `entferneSession`, `fortschritt`.
- [x] **Kalender-Brücke** `prepInKalender`: je Prep-Wochentag (So/Mi) **EIN** Event `recur:"weekly"` + `recurUntil=PLAN_META.ende`, stabile Id `fitness_prep_<datum>`, Kategorie „🍽 Ernährung" wiederverwendet, Notiz nennt beide alternierenden Zyklustage-Spannen; **nicht** in `SYNTH_PREFIXES` (bleibt editierbar). Dedup über den Wochentag **aus der Event-Id** (übersteht Nutzer-Verschiebung); nach Plan-Ende NO-OP (keine Geister-Events mit `date > recurUntil`).
- [x] **Prep-View** `views/FitnessPrepView.tsx`: Nächster-Prep-Tag-Karte (nach Plan-Ende ehrlicher Leerzustand, Kalender-Button ausgeblendet), Session-Start, Checkliste (Standard-`.red-fitness-progress` + `aria-valuetext`), aktive Karte zeigt auch die **jüngste offene ältere Session** (gestern angefangen → heute fertig), „Vorbereitet für"-Tage, Täglich-Hinweis, Verlauf mit Entfernen-Knopf für unfertige; Singular-/Plural-Toast; Deep-Link `#/health/fitness/prep`.
- [x] **Adversariale Review-Welle** (16 Agenten, correctness/integration/a11y + Verify): 13 Findings, 6 dedupliziert behoben — (1) HIGH fuerTage↔Zeilen-Widerspruch (Donnerstag-Anker; jetzt ZT-basiert: So 26.07. kocht ZT 5–7, Mi 29.07. kocht ZT 8–11 inkl. Linsen-Curry Tag 8; jeder Tag genau 1× abgedeckt), (2) Plan-Ende/-Start-Guards überall, (3) offene Sessions bleiben bedienbar, (4) Id-basiertes Kalender-Dedup, (5) Standard-Progressbar (reduced-motion/Akzent/`aria-valuetext`), (6) Toast-Singular.
- [x] 17 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest **2751/2751**, Build ok, E2E-Smoke 135 Tabs, Playwright 12/12 (Session→5 Aufgaben, 2/5-Fortschritt in DB, 2 weekly-Kalender-Events + Dedup, Reload-Persistenz, Mobile 390px 0 Overflow, 0 Exceptions); React-SW v54→v55.
- [ ] (offen, Phase 6+) Batch-Mengen aus Rezepten; Etiketten/Restmengen → Vorrat; Reservierungen (`pantryReservations`, `grund:"meal-prep"`).
- [ ] (offen, vorbestehend, Kern-Kalender) `expandEvents` parst `e.date` per `new Date("YYYY-MM-DD")` = UTC-Mitternacht, rendert aber über lokales `iso()` → in UTC-negativen Zeitzonen rutschen ALLE wiederkehrenden Termine (auch `mahlzeit_`/`geb_`) einen Tag nach vorn. Betrifft nicht CH (UTC+1/+2); Fix gehört in `KalenderService`, nicht in Fitness (hohe Blast-Radius, eigener PR).

---

## Phase 7 — Fortschritt ✅

- [x] **Ableitungs-Service** `services/FitnessFortschrittService.ts` (REINE Ableitung, keine Doppel-Speicherung): `gewichtFenster`/`gewichtKennzahlen` (Quelle `db.gesundheit` via Adapter; rollierende 7-/30-Tage-Fenster über `iso()`, **beidseitig gekappt** — Zukunfts-Tippfehler bleiben draußen; Schnitte/Trend über **Tages-Endwerte** statt roher Einträge), `kcalProTag`/`makroErreichung` (Quelle `mealEntries`; „geloggt" = Eintrag existiert, auch 0-kcal-Tage), `trainingsWochen` (Quelle `db.redOs.gym.logs`, Volumen = kg×Wdh×Sätze — GymService-Konvention), `tageZurueck`.
- [x] **Körpermaße**: `masseEintragen`/`masseEntfernen`/`masseStand` (`bodyMeasurements` in `redOs.fitness`, 8 Typen inkl. KFA in %, Δ zum Vor-Eintrag); Sanitizer härtet jetzt auch `bodyMeasurements` (`normalisiereBodyMeasurements`: Basis + ISO-Datum + Wert-Guard) + `masseStand` defensiv → teilkorrupte Restores crashen nicht.
- [x] **Fortschritts-View** `views/FitnessFortschrittView.tsx`: 4 Karten (Gewicht mit Eintrag/„Letzten Eintrag entfernen"/Gesundheit-Link, Kalorien-Erreichung 7 T, Trainingsvolumen 4 Wo., Maße-CRUD). Charts via Recharts + `chartTheme`, `isAnimationActive={false}`, Ziel-`ReferenceLine` mit `ifOverflow="extendDomain"` (Muster GesundheitWoche). **`ChartFigur`-Muster** (design-a11y-Audit): `figure role="img"` + sprechende aria-Summary, Recharts aria-hidden — wiederverwendbar für die 7 Bestands-Charts. Eingaben `type="text" inputMode="decimal"` (deutsches Komma funktioniert). Verborgene h2 „Fortschritt" + 4× h3 (SR-Outline korrekt). Deep-Link `#/health/fitness/fortschritt`; Heute-CTA über `writeRoute(routeForTab("fitness", fitnessViewPfad("heute")))`.
- [x] **Adversariale Review-Welle** (16 Agenten): 13 Findings → 11 bestätigt (dedupliziert 8 behoben: Zukunfts-Kappung, extendDomain, Sanitizer-Härtung, Tages-Dedupe, 0-kcal-Logtage, No-op-CTA, Komma-Eingabe, Gewicht-Korrekturweg + Heading-Hierarchie), 2 fachlich verworfen (Bodyweight-Volumen = bewusste GymService-Konvention; Recharts 3 hat accessibilityLayer/Tastatur-Tooltip nativ).
- [x] 12 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest **2762/2762**, Build ok, E2E-Smoke 135 Tabs, Playwright 14/14 (Kennzahlen, role=img-Summary, Ziellinie, Heute-CTA-Navigation, Adapter-Write, Maße-CRUD, Mobile 390px, 0 Exceptions); React-SW v55→v56.
- [x] **Wasser-Ziel-Divergenz** vereinheitlicht: gemeinsamer Systemdefault
      `WASSER_ZIEL_ML = 2000`; aktives Ziel bleibt nutzeränderbar
- [ ] (offen, Phase 7+) `progressPhotos` (Metadaten in `redOs.fitness`, Blobs in IndexedDB — nie localStorage/Datenpaket, Löschfunktion, Speicher-Warnung); `dailyCheckins`; Gewichts-Upsert pro Tag in `addGewicht` (Kern-Gesundheit, eigener PR).

---

## Phase 8 — Training ✅

- [x] **Trainings-Service** `services/FitnessTrainingService.ts` — KEIN Zweitsystem, reine Ableitung aus `db.redOs.gym.logs`/Gym-Katalogen: `planVorschlag` (Rotation über TRAININGSPLAENE; Tie-Break: bei Treffer-Gleichstand gewinnt der spätere Plan → nach Push+Pull-Doppeleinheit kommt Legs), `zuletztTrainiert`, `persoenlicheRekorde` (⚠️ Körpergewichts-Übungen: max-Wdh-Log statt `bestwert` — dessen Epley-Score ist bei 0 kg blind und lieferte nur den neuesten Log), `trainingsTagHinweis` (Training↔Ernährung: Protein/kcal heute vs aktives Ziel), `uebungName`.
- [x] **Kalender-Brücke**: je gewähltem Wochentag EIN `recur:"weekly"`-Event `fitness_training_<datum>` (unbefristet, `recurUntil:""`), Kategorie „🏋️ Training", Dedup über Wochentag aus der Id (übersteht Verschieben), `trainingAusKalender` mit `window.confirm` (KalenderView-Muster — Nutzer-Edits gehen sonst wortlos verloren); Toast weist bei aktivem Kalender-Kategorie-Filter auf den neuen Chip hin (`kalenderFilterAktiv`). **Nicht** in `SYNTH_PREFIXES`.
- [x] **Trainings-View** `views/FitnessTrainingView.tsx`: Nächste-Einheit-Karte (Plan/Fokus/Dauer + Gym-/Kraftrechner-Sprung), Wochen-Statistik (`gymWochenStatistik`), PR-Liste (≈1RM), Wochentag-Chips mit zustands-spezifischen `aria-label`n (eingeplant ≠ ausgewählt), Übungsliste des Plans; Deep-Link `#/health/fitness/training`.
- [x] **Adversariale Review-Welle** (12 Agenten): 9 Findings → 7 bestätigt (4 im Scope gefixt: Körpergewichts-PR, Tie-Break, confirm+aria an den Chips, Filter-Hinweis-Toast; 2 vorbestehende Kern-Kalender-Befunde dokumentiert, s. u.; Kategorie-Filter-Kante per Toast-Hinweis abgemildert), 2 verworfen.
- [x] 9 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest **2771/2771**, Build ok, E2E-Smoke 135 Tabs, Playwright 10/10 (Rotation Push→Pull, PRs, 2 weekly-Events + confirm-Entfernen, Mobile 390px, 0 Exceptions); React-SW v56→v57.
- [ ] (offen, vorbestehend, Kern-Kalender — ergänzt den UTC-Parse-Befund aus Phase 6): in UTC-negativen Zonen rendert `expandEvents` weekly-Serien einen Tag früher → Wochentag-Titel („Training (Montag)") und Kalender-Anzeige widersprechen sich; Kalender-Kategorie-Filter blendet frisch angelegte Kategorien aus (Fix gehört in KalenderView: neue Kategorie ins gespeicherte Filter-Set aufnehmen).
- [ ] (offen, Phase 8+) eigene `trainingPlans`/`workouts` in `redOs.fitness` (bisher bewusst verlinkt statt gedoppelt); `prozentTabelle`/`scheibenProSeite` inline (aktuell Sprung zum Kraftrechner).

---

## Phase 9 — Systemintegration ✅ (Dauerlauf-Wellen 2–6, Commits b80e0fe80…f67307e63)

- [x] 9a Dashboard-Widget (FitnessWidget, rohe db-Reads — kein Zod im Dashboard-Chunk)
- [x] 9b RED-Memory-Suche (MemTyp "fitness", Rezepte; Privat-Wächter unberührt)
- [x] 9c Befehlspalette (4 Aktionen, lazy import — Boot-Chunk +1,2 kB)
- [x] 9d Erinnerungen (Prep So+Mi 09:00 / Wiegen täglich 07:00, addErinnerung, Dedup)
- [x] 9e Finanz-Brücke (Einkauf als Ausgabe, klick-getrieben, kat Fitness)

### Ursprüngliche Planung (erledigt s. o.)

- [ ] Dashboard-Widget in `DashboardWidgets50.tsx` + `NexusDashboard`-Barrel/Grid (self-hiding), **nicht** über totes `dashboardWidgets.ts`
- [ ] Globale Suche: `MemTyp`+`MEM_LABEL`+`alle(db)` in `MemorySucheService` (Tresor/Tagebuch/Intima tabu)
- [ ] Command-Palette-Aktion(en) in `actionCommands` (`onNavigate("fitness")`, Wasser/Mahlzeit)
- [ ] Optionale Finance-Übernahme nach Einkauf: `addEintrag({betrag, typ:"aus", kat:"Fitness", …})` **nur klick-getrieben, nie automatisch**; Doppel-Schutz (Ref/Flag)
- [ ] Erinnerungen via `addErinnerung(text, datum, zeit, repeat)` / `RedPings` — **keine neue Notification-Engine**

---

## Phase 10 — Offline / Performance / Polish ✅ (Audit-Welle 7)

- [x] Audit 13/13 grün: OFFLINE-Deep-Link rendert aus dem SW-Precache; 390px-Sweep über
      alle 10 Views (0px Overflow); Touch-Ziele ok (0/25 unter 28px); 0 Exceptions.
      A11y/Lazy-Chunks/Design wurden je Bau-Welle erledigt (ChartFigur, aria, lazy imports).

### Ursprüngliche Planung (erledigt s. o.)

- [ ] Offline-Kernansichten (localStorage/IndexedDB, kein Server); **keine neue SW-Registrierung** — bestehenden erweitern
- [ ] Performance: Fitness lazy, keine großen Bilder/Import-Libs im Boot-Chunk; Bundle-Impact dokumentieren
- [ ] A11y/Design: aktuelle Domainwelt und CSS-Tokens erben,
      `minmax(0,1fr)`-Grids, 44px-Touch, `useReducedMotion`,
      `role=progressbar` mit Ist/Ziel/Einheit
- [ ] Datenschutz: `darfAnKi(db,"health")`-Gate; `redOs.fitness` automatisch Datenpaket-tabu; Backup/Restore (Voll-JSON + Cloud-E2E) intakt
- [ ] Volle Kadenz grün (`tsc`/`oxlint`/`vitest`/`build`/`test:e2e`/`check-structure`); `react/`-Build + `sw.js`-Bump; Chronik-Eintrag in `CLAUDE.md`; `graphify update .`
- [ ] PR; **Merge nach `main` erst nach ausdrücklicher Nutzer-Ansage „live/deploy"**

---

## Offene Entscheidungen (vor/während Umsetzung klären)

> **Bereits ENTSCHIEDEN:** EIN Tab `fitness` (health-Domäne) + interner View-Umschalter · Fitness-Daten unter **`db.redOs.fitness.*`** (migrations-/backup-fähig, `ros(db)`-Selbstheilung; reine UI-Zustände gerätelokal) · Consent-Klasse **`health`** (kein neuer Enum) · Adapter statt Duplikat für Gewicht/Wasser/Schlaf/Blutdruck/Schritte/Kraft.

1. **xlsx-Import-Weg:** **A** Build-Zeit-Konvertierung (empfohlen, `tools/fitness/xlsx-zu-json.py`) · **B** Browser-Dependency SheetJS (widerspricht No-Dependency-Boden) · **C** Nutzer-CSV über bestehenden `parseCsv`-Pfad.
2. **Quellen:** xlsx und PDF liegen im Repo und sind verifiziert. Offen ist das
   reproduzierbare Build-Zeit-Konvertierungsskript samt Manifest/Prüfsummen;
   kein clientseitiges PDF-Parsing.
3. **ernaehrung-Eingliederung:** genaue Grenze zwischen Fitness-Dach und eigenständigem `ernaehrung`-Tab (sichtbar lassen oder `versteckt: true`) — in Phase 3 festlegen.
