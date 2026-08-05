# Umsetzungsplan (Phasen 0–10)

> **Modul:** RED Fitness — natives Modul der bestehenden React/TS/Vite-PWA von BABAT RED.
> **Kein** Next.js, **keine** zweite PWA, **keine** neue Auth/DB. Integration bevorzugt unter
> `app/src/apps/health/fitness/`, eingehängt in die `health`-Domäne und deren
> aktuelle Domainwelt/CSS-Tokens.
> **Grundhaltung: streng additiv.** Die produktive Vanilla-App (`/`, `index.html`, `js/*.js`)
> bleibt funktional unangetastet. Der Wurzel-`sw.js` löscht seit der Stabilisierung
> ausschließlich eigene `babat-red-*`-Caches und kann die React-Caches nicht mehr
> versehentlich entfernen. Bestehendes `apps/health/ernaehrung`
> wird **eingegliedert / darauf aufgebaut, NICHT gedoppelt**.
> **Seed-Ziele:** 4000 kcal/Tag · 200 g Protein · 125 g Fett (Bereich 120–130 g) ·
> Rest-KH ≈ 518,75 g · Meal-Prep So+Mi. Formel: `kcal = P·4 + KH·4 + F·9`.
> **Privatheit:** Fitnessdaten sind KI-tabu ohne explizite Freigabe (siehe ConsentService,
> `darfAnKi`). Das Cloud-Backup ist E2E-verschlüsselt; manuelle JSON-Backups und lokale
> Auto-Snapshots sind derzeit Klartext und werden als eigene Risikoklasse behandelt.

---

## Aktueller Phasenstand und nächste Welle

**Audit:** 2026-07-25 · Basis `origin/main`
`69f587de1a6fc2b75c83effc813a6f725d901d74`.

| Phase | Status auf `main` | Abnahme |
|---|---|---|
| 0 | Dokumente vorhanden und gegen aktuellen Code neu auditiert | **erfüllt** |
| 1 | DB v2, Migration, Sanitizer, immutable Reads, Ziel-/Consent-Quelle, Backup-Grenzen | **abgenommen** |
| 2 | Health-Tab, zehn getrennte Lazy Views, Deep Links/History, Mobile/App-Modus, SW `v51` | **abgenommen** |
| 2.1 | Backup-/Cloud-CAS, PWA-Lifecycle und Cache-Trennung | **abgenommen** |
| 3–10 | überwiegend Zielplanung | **offen** |

### Phase 2.1 — Stabilisierung vor neuen Fachfunktionen

Diese Welle ist implementiert und vollständig grün abgenommen. Die folgende
Liste beschreibt den erreichten Stand:

1. **Datenintegrität:** `CURRENT_DB_VERSION = 2` mit idempotentem
   `migrateToV2`, Migrationsprotokoll ohne sensible Werte und Fixtures für
   leere DB, mindestens zwei Altstände, bereits migrierte und korrupte DB.
2. **Restore:** ein gemeinsames, versioniertes Backup-Envelope für Dashboard,
   Datenkontrolle und Cloud; Legacy-Parser; Snapshot vor Replace und Merge;
   ID-basierte Array-Merge-Regeln; `sanitizeFitnessState` in jedem echten
   Lade-/Restore-Pfad.
3. **Modellhärtung:** echte immutable Reads; genau ein aktives Ziel; Consent
   ausschließlich aus `ConsentService`; `mealPlanTemplateDays`, Saved Views,
   PDF-Source und Vorratsreservierungen vor Phase-3-Schreibpfaden festziehen.
4. **Health-Konsistenz:** mehrere Wassereinträge summieren, ein Wasserziel,
   kalendertreue Zeitfenster; Größe/Zielgewicht/Wohl/Gym nicht duplizieren.
5. **Navigation:** typisiertes View-Manifest, validierter Persistenzwert,
   `#/health/fitness/<view>`, Back/Forward/Titel, kanonische Space-/Tab-Paare,
   App-Modus-Normalisierung und funktionierende CTAs.
6. **Shell:** je View lazy + Error-Boundary, 44-px-Mobile-Navigation
   „Heute · Plan · Einkauf · Fortschritt · Mehr“, Health-Dashboard-Einstieg,
   Ctrl-K-Modulnavigation aus einer kanonischen Registry.
7. **Design/PWA:** Domain-Tokens und Shell-Atmosphäre erben; Cache-Namespaces
   trennen; kalten/warmen Offline-Start mit Fitness-Lazy-Chunk testen.

**Abnahme 2026-07-25:** `tsc -b` und Produktionsbuild grün; `oxlint` ohne
Fehler; 262 Testdateien/2709 Tests; 135-Tab-E2E ohne JS-Exception;
Strukturvalidator grün. Browser-QA bestätigte Desktop und 390 px, Back/Forward,
Plan→Ernährung, Mehr-Dialog mit Fokus/Escape sowie warmen und frischen
Offline-Deep-Link. Das Precache umfasst 38 Dateien (~2,14 MiB); Atlas/MapLibre
bleiben lazy außerhalb des Offline-Kerns.

Die älteren Phasenabschnitte dokumentieren den ursprünglichen Zielpfad. Wo sie
Phase 1/2 als Zukunft oder vollständig abgeschlossen beschreiben, gilt die
Statusmatrix oben.

---

## Grund-Kadenz nach JEDER Phase (verbindlich, aus dem Tests-/Build-Audit)

Diese Sequenz läuft nach **jeder** Phase — kein Merge ohne grünes Gate. Alle React-Befehle
laufen aus `app/` (cwd-Drift → TS5083/Phantom-Fails, siehe Chronik).

1. `cd app && npx tsc -b` → **0 Fehler** (TS-Projektreferenzen `tsconfig.app.json`/`.node.json`).
2. `cd app && npx oxlint .` → **0 Fehler** (bekannte Fast-Refresh-Warnungen in `moduleRegistry` akzeptiert).
3. `cd app && npm run test:unit` (= `vitest run`) → **grün** (neue Fitness-Service-Tests inklusive).
4. `cd app && npm run build` (= `tsc -b && vite build`) → Build-Output nach `react/` **mitcommitten**.
5. `npm run test:e2e` aus ROOT (= `node tools/e2e/smoke.mjs`, Port 8917, Chromium via
   `CHROME_PATH`/`/opt/pw-browsers`) → **0 fails / 0 pageerror**, `#root`-Text ≥ 50 je Tab.
6. **sw.js-Bump:** React-Cache = `SHELL`/`ASSETS` in `app/public/sw.js` (aktuell `v51`) bei
   tatsächlichen React-Laufzeitänderungen hochzählen
   (getrennt von `babat-red-v306` im Wurzel-`sw.js`). Danach ist der `react/`-Build
   mit dem neuen `sw.js`-Stand committet. Der Root-Worker bereinigt ausschließlich
   `babat-red-*`; React nutzt ausschließlich `red-os-shell-*`/`red-os-assets-*`.
7. `node tools/validators/check-structure.mjs` → **grün** (keine `app/src/features/`, nur die 11
   bekannten Domänen unter `apps/`, keine neue Root-`.md`).
8. **Zwischen-Commit** je Phase (kleiner, benannter Commit; kein `git add -A` im geteilten
   Arbeitsverzeichnis — Parallel-Session-Falle, ggf. `git worktree`).

> **Kein Deploy / kein Merge nach `main` ohne ausdrückliche Nutzer-Ansage.** Bis dahin nur auf den
> Arbeits-Branch pushen. Nach Deploy dem Nutzer den harten Reload / SW-Cache-Hinweis geben.

---

## Phase 0 — Audit (dieses Dokument)

**Status: abgeschlossen.** Grundlage ist das echte Repo-Audit über 12 Spuren (data-store, nav-wiring,
app-shell, health, calendar, finance, dash-search, backup-crypto, pwa-notify, design-a11y,
tests-build, import-cap). Kernbefunde, die alle Folgephasen tragen:

- **Store:** `STORAGE_KEY = "meinOrganizer_v4"`, Singleton `dbStore`, `useDB(): [DB, (mutator)=>void]`
  (`app/src/hooks/useDB.ts`). In-place-Mutation + nur Top-Level-Clone → **keine `useMemo`-Deps auf
  verschachtelte DB-Arrays**. `uid()` = Zeit-Präfix + 5 Zufallszeichen (`store.ts:39`).
- **Drei Speicherorte** (bewusst zu wählen): (1) Kern-Felder in `db.gesundheit` / `db.redOs.<x>`
  (im Haupt-Store `meinOrganizer_v4`, migrations- & backup-fähig), (2) `db.redOs.<optional>`
  (selbstheilend je Service via `ros(db)` für Writes, `leseRedOs(db)` NUR lesen), (3) freistehende
  `redOs.<key>`-localStorage-Keys (geräte-lokal, **nicht** im JSON-Backup/Datenpaket).
- **Bestehende Health-Felder** (`schema.ts:1566-1581`): `db.gesundheit.{gewicht,schlaf,blutdruck,
  wasser,medikamente?,gewichtZiel?,groesse?,schritte?,symptome?,arztTermine?}`, Mutatoren in
  `GesundheitService.ts` (`addWasser`, `addGewicht`, `setSchritte`, `calcBMI` …). Training:
  `db.redOs.gym.logs: GymLog[]`.
- **Ernährung existiert bereits:** `apps/health/ernaehrung/` mit `data/ernaehrungsplan.ts`
  (`REZEPTE`(18) / `ZYKLUS`(14) / `EINKAUF_A`(40)/`EINKAUF_B`(37) / `MEAL_PREP`(5) / `QUELLEN`(5) /
  `PLAN_META` mit `ziele:{kcal:4000,protein:200,fett:125,kh:518.75}`), `ErnaehrungService.ts`
  (Zyklus-/Datumslogik + Häkchen-Store `localStorage "redOs.ernaehrungEinkauf"`), `ErnaehrungBridge.ts`
  (Kalender-/Einkauf-/Rezept-Übernahme, stabile Ids `mahlzeit_<datum>`). **Diese Bausteine werden
  wiederverwendet, nicht neu gebaut.**
- **6-Punkt-Verdrahtung** für einen Tab: `redOsSpaces.ts` (TabId-Union + `LEGACY_TAB_TO_SPACE`),
  `moduleRegistry.tsx` (lazy + `MODULES`-Thunk), `navigationRegistry.ts` (`DOMAINS` → health),
  `redOsRouter.ts` (`VALID_TABS`), `tools/e2e/smoke.mjs` (`TABS`).
- **Kalender:** Modell B (echte, deduplizierte Events mit stabiler Id, editierbar) ist der richtige
  Weg für Fitness-Termine — **NICHT** in `SYNTH_PREFIXES` eintragen.
- **Finance:** `addEintrag({betrag,typ:"aus",kat,date,note,kontoId?})` (`FinanzenService.ts:36`),
  **nur klick-getrieben**, nie automatisch.
- **Konsolidierte Health-Grenzen:** gemeinsamer Wasser-Default
  `WASSER_ZIEL_ML = 2000`, mehrere Tageswerte werden summiert;
  `schlafStunden` nutzt eine Quelle (`GesundheitService.schlafStunden`).
- **Import:** Kein xlsx-Parsing im Browser (bewusst). Der 4000-kcal-Plan kam via Build-Zeit-
  Konvertierung als TS-Asset. xlsx und PDF mit acht High-Protein-Rezepten liegen inzwischen
  im Repo-Root und wurden im Quellen-Audit verifiziert.

**Deliverable:** `docs/fitness/IMPLEMENTATION-PLAN.md` (dieses Dokument).
**Kadenz:** entfällt (reine Doku, keine Code-Änderung — nur `check-structure` bleibt grün, da Datei
unter `docs/` liegt).

---

## Phase 1 — Datenmodell + Migration  ⭐ (konkreter nächster Schritt, ausführlich)

**Ziel:** Ein zentraler, migrations- & backup-fähiger Fitness-Kernzustand plus eine additive,
verlustfreie Migration — ohne bestehende Felder zu berühren.

### 1.1 Speicherort-Entscheidung (verankert im data-store-Audit)

- **Fitness-Kernzustand → `db.redOs.fitness`** (Haupt-Store, damit im Voll-JSON-Backup und
  Cloud-E2E-Backup enthalten; selbstheilend je Service, Muster `xState(db)` / `gymService`).
  Writes **immer** über `ros(db)` (in-place), Reads über `leseRedOs(db)` (Kopie).
- **Verzehr-/Zeitreihen der Mahlzeiten** (z. B. tatsächlich gegessene kcal/Makros pro Tag,
  Verzehr-Log `mealEntries`) → **ENTSCHIEDEN unter `db.redOs.fitness.*`** (`mealEntries` bzw.
  `essLog` als Unterliste im Fitness-Kernzustand), damit Verzehr-Log, Ziele, Einstellungen und
  Plan-Bindung in **einer** selbstheilenden Quelle liegen (Writes über `ros(db)`, im Voll-JSON-
  und Cloud-E2E-Backup enthalten, Migration erfasst). **Nur das bestehende Wasser-Tagesziel bleibt
  in `db.gesundheit.wasser`** (Adapter/Ableitung) — die Tagesmakros der Mahlzeiten und der
  Verzehr-Log werden dort **nicht** gespiegelt (keine Doppel-Speicherung). Charts/HealthOsService
  lesen die Fitness-Aggregate über den Fitness-Reader.
- **Reine UI-Zustände** (aktive Ansicht, ausgeklappte Sektionen, Häkchen) → freistehende
  `redOs.<key>`-localStorage-Keys (Muster `redOs.ernaehrungEinkauf`), **nicht** in die DB.

### 1.2 Vorgeschlagene Modelle (additiv in `schema.ts`, alle Felder optional / neuer Teilbaum)

`redOs.fitness` (neuer optionaler Teilbaum unter der bestehenden `redOs`-Struktur, `schema.ts`
~`:604-807`; NICHT in `createDefaultRedOs()` zwingend — selbstheilend je Service ergänzen):

```
FitnessState {
  ziele: FitnessZiele;          // Seed: 4000/200/125/518.75
  einstellungen: FitnessSetup;  // Meal-Prep-Tage, aktiver Plan, Einheiten
  mealEntries?: EssTag[];       // Verzehr-Log / Tagesmakros — ENTSCHIEDEN: hier in db.redOs.fitness
  vorrat?: VorratPos[];         // Speisekammer/Vorrat (Phase 5)
  planBindung?: PlanBindung;    // welcher Plan ab welchem Startdatum
}

FitnessZiele {
  kcal: number;      // 4000
  protein: number;   // 200
  fett: number;      // 125  (Bereich fettMin/fettMax 120..130)
  fettMin: number;   // 120
  fettMax: number;   // 130
  kh: number;        // 518.75  (abgeleitet, siehe Invariante)
}

EssTag {              // Tages-Aggregat, Muster `wasser` (Schlüssel = date, KEIN id)
  date: string;       // iso() lokale Tagesgrenze
  kcal: number; protein: number; kh: number; fett: number;
}

VorratPos { id: string; name: string; menge: number; einheit: string; mindest?: number; }
PlanBindung { planId: string; start: string; }  // Muster PLAN_META.start
FitnessSetup { mealPrepTage: number[]; aktiverPlan: string; einheit: "metrisch"; }
```

**Invariante (im Service erzwingen, mit Test):** `kcal ≈ protein·4 + kh·4 + fett·9`. Bei den
Seed-Werten: `200·4 + 518,75·4 + 125·9 = 800 + 2075 + 1125 = 4000`. `kh` wird bevorzugt aus
`kcal`, `protein`, `fett` **abgeleitet** (`kh = (kcal − protein·4 − fett·9) / 4`), damit kein
widersprüchlicher Zustand persistiert.

### 1.3 Zod und Persistenzgrenzen (umgesetzt)

Zod war bereits im Repo vorhanden und ist App-Dependency. Die Fitness-
Randschemas sowie der boot-leichte `sanitizeFitnessState` existieren. Der
Sanitizer läuft an App-Load, Migration, Datei-Import, AutoSnapshot- und
Cloud-Restore. Die gemeinsame Backup-Grenze prüft bekannte Strukturen rekursiv,
erhält unbekannte Zukunftsfelder und verwirft beschädigte Grundtypen.

### 1.4 Migration

- **Ist:** `CURRENT_DB_VERSION = 2` mit idempotentem `migrateToV2`,
  payload-freiem append-only Migrationsprotokoll, Newer-DB-Schutz,
  Original-Fallback und Legacy-Fixtures.
- `redOs.fitness` wird additiv sanitisiert; ein Teilbaum mit einer zukünftigen
  Fitness-Version sowie eine vollständig zukünftige DB bleiben opak.
- `preserveMigrationBackup` sichert kleine Rohstände einmalig und überspringt
  Rohdaten über 1,5 MB; deshalb darf der
  erst später laufende IDB-Auto-Snapshot nicht als Vorab-Sicherung gelten.
- `heileListen(db)` ruft den Fitness-Sanitizer für unterstützte Versionen an
  der echten Ladegrenze auf; Views erhalten dadurch stets gültige Listen.

### 1.5 Service-Skelett (reine Logik + Selbstheilung)

`app/src/apps/health/fitness/services/FitnessService.ts`:
- `fitnessState(db): FitnessState` (in-place selbstheilend über `ros(db)`, füllt fehlende Felder
  aus Seed-Defaults — **Writes**).
- `leseFitness(db): FitnessState` (Kopie — **nur lesen**).
- Reine Helfer: `berechneKcal(p,kh,f)`, `abgeleiteteKh(ziele)`, `makroFortschritt(essTag, ziele)`
  (Muster Makro-Balken aus `RedErnaehrung.tsx`), `normalisiereFitness(roh)`.
- Seed-Konstante `FITNESS_ZIELE_SEED` = `{ kcal:4000, protein:200, fett:125, fettMin:120,
  fettMax:130, kh:518.75 }` — **eine Quelle**, referenziert `PLAN_META.ziele` aus
  `ernaehrung/data/ernaehrungsplan.ts` wo möglich (keine Doppel-Konstante).

### 1.6 Tests (Phase-1-Deliverable)

`FitnessService.test.ts` (neben dem Service, Vitest, happy-dom):
- Kcal-Invariante: `berechneKcal(200, 518.75, 125) === 4000`.
- `abgeleiteteKh({kcal:4000,protein:200,fett:125})` ≈ `518.75`.
- Selbstheilung: frische DB → `fitnessState(db).ziele` = Seed; erneuter Aufruf idempotent.
- `leseFitness` liefert Kopie (Write darauf verpufft — Regressions-Guard gegen den bekannten
  `leseRedOs`-Bug).
- Fett-Bereich: `fettMin ≤ fett ≤ fettMax`.
- localStorage-Roundtrip für etwaige freistehende UI-Keys (Muster `appFavoriten.test.ts`).

**Deliverables Phase 1:** additive `schema.ts`-Typen, DB-v2-Migration,
Persistenz-Sanitizer, immutable State-Services und Tests. `db.gesundheit`,
`db.redOs.gym` und `ernaehrung` bleiben die jeweiligen Eigentümer ihrer Daten.

**→ Kadenz 1–8 durchlaufen.** (tsc/oxlint/test:unit/build/e2e[unverändert, kein neuer Tab]/sw-Bump/
check-structure/Commit.)

---

## Phase 2 — Navigation + Shell (6-Punkt-Verdrahtung)

**Ziel:** **GENAU EIN** registrierter Tab `fitness` in der `health`-Domäne — **nicht** 10 einzelne
Tabs. Die 10 Ansichten (Heute-Dashboard, Ernährungskern, Plan, Einkauf, Vorrat, Meal Prep,
Fortschritt, Training, Systemintegration, Polish) laufen als **interner View-Umschalter** innerhalb
von `RedFitness.tsx` (Muster der bestehenden Multi-View-Bereiche wie RED Kino / RedErnaehrung),
verbindlich per **Deep-Link-Hash-Suffix** (z. B. `#/health/fitness/plan`) ansteuerbar. So greifen
App-Modus-Lock, Breadcrumb, Sub-Nav, aktuelle `DomainAtmosphaere`/CSS-Tokens und Mobile-Kachel über den einen
Tab korrekt (app-shell-Audit B2: fehlende `DOMAINS`-Registrierung ⇒ `domainVonTab`-Fallback auf
`home` — muss vermieden werden).

**Arbeitsschritte (exakt die 6 Punkte):**
1. `redOsSpaces.ts` — `"fitness"` in `type TabId` aufnehmen; `LEGACY_TAB_TO_SPACE`
   (`:328`): `fitness: "health"`.
2. `moduleRegistry.tsx` — lazy-Import `const RedFitness = lazy(() => import("../apps/health/fitness/
   RedFitness").then(m => ({ default: m.RedFitness })));` + `MODULES`-Eintrag
   `fitness: (c) => <RedFitness showToast={c.showToast} onNavigate={c.navigate} />,`.
3. `navigationRegistry.ts` — in der `health`-Domäne (`:220-240`) Modul ergänzen
   `{ tab: "fitness", label: "Fitness", icon: "🏋️" }` (Reihenfolge: sichtbar, nahe `ernaehrung`).
   **(offen/zu entscheiden)**: `icon` — 🏋️ ist bereits bei `kraftrechner`; Alternative 💪 / 🏃.
4. `redOsRouter.ts` — `"fitness"` in `VALID_TABS` (`:72`).
5. `tools/e2e/smoke.mjs` — `"health/fitness"` ins `TABS`-Array (`:60`).
6. **Platzhalter-View** `RedFitness.tsx` (minimal, rendert Kopf + internen View-Umschalter-Gerüst
   + „in Arbeit"), damit `#root`-Textlänge ≥ 50 und der EINE Smoke-Tab `health/fitness` grün ist.
   Die 10 Ansichten werden schrittweise (Phasen 3–10) hinter diesem Umschalter gefüllt, kein
   zusätzlicher registrierter Tab je Ansicht.

**Deliverables:** EIN verdrahteter, navigierbarer (leerer) Fitness-Tab in der Health-Domäne mit
internem View-Umschalter-Gerüst; erscheint automatisch in Sub-Nav, App-Switcher (`RedAppSwitcher`
baut aus `DOMAINS`), Command-Palette-Navigation.

**→ Kadenz 1–8** (jetzt mit neuem Smoke-Tab; sw.js-Bump Pflicht, da Registry/Router im `react/`-Build).

---

## Phase 3 — Ernährungskern + Tagesdashboard (Eingliederung, kein Doppel)

**Ziel:** Die „Heute"-Sicht des 4000-kcal-Plans als Kern von RED Fitness — **wiederverwendet** aus
`apps/health/ernaehrung`, nicht neu implementiert.

**Arbeitsschritte:**
- `RedFitness.tsx` bettet die bestehende „Heute"-Logik ein: `ErnaehrungService.zyklusTag(datum)`,
  `hauptmahlzeiten(tag)`, `finisher(tag)`, `tagFuer(datum)`, `dfmt(datum)` (alle bereits vorhanden).
- Makro-Balken gegen `FITNESS_ZIELE_SEED`/`fitnessState(db).ziele` (Phase 1) statt gegen die isolierte
  `PLAN_META.ziele` — so werden Plan und Ziele entkoppelt und zentral steuerbar.
- Meal-Prep-Hinweis an `mealPrepTage` (So/Mi) aus `FitnessSetup`.
- **(offen/zu entscheiden)**: Ob `ernaehrung` ein eigener Tab bleibt oder als Unter-Ansicht in
  Fitness aufgeht. Empfehlung: `ernaehrung` bleibt bestehen (keine Regression), Fitness rendert
  dieselben Selektoren und verlinkt via `onNavigate("ernaehrung")` für Detailansichten — **kein
  Löschen, kein Duplizieren** der Daten.
- Optional: „gegessen"-Erfassung schreibt einen `EssTag` in **`db.redOs.fitness.mealEntries`**
  (Phase-1-Modell, Write über `ros(db)`) — der erste echte Verzehr-Log (bisher zeigt `ernaehrung`
  nur den Soll-Plan). Respektiert `iso()` (lokale Tagesgrenze) und das date-basierte Array-Muster
  (Schlüssel = date, kein id — wie `db.gesundheit.wasser`, aber gespeichert im Fitness-Kernzustand).

**Deliverables:** Tagesdashboard mit Makro-Fortschritt, Mahlzeit-Karten, Meal-Prep-Signal; optionaler
Verzehr-Log-Eintrag. `RedErnaehrung.tsx` & dessen Bridge unverändert.

**→ Kadenz 1–8.**

---

## Phase 4 — Plan + Import

**Ziel:** Den Plan von „ein hartkodierter 4000-kcal-Zyklus" zu einem parametrisierbaren, ggf.
importierbaren Asset entwickeln.

**Arbeitsschritte:**
- `PLAN_META` (Zeitraum 23.07.–31.12.2026, `zyklusTage:14`, `ziele`) über `PlanBindung` in
  `redOs.fitness` an ein Startdatum binden statt fix im Code (`ernaehrung`-Audit-Empfehlung).
- Plan-Daten (`REZEPTE`/`ZYKLUS`/`EINKAUF_*`) bleiben Build-Zeit-Asset (Regel 10: keine Datenmengen
  im Code außer Seeds/Assets). **Reproduzierbarkeits-Lücke schließen (import-cap-Audit):**
  Konvertierungs-Skript nachreichen als `tools/fitness/xlsx-zu-json.mjs` bzw. `.py` (Muster
  `tools/lexikon/wiktionary-ku.py`), damit die Excel→TS-Konvertierung reproduzierbar ist.
- **Import-Strategie (import-cap-Audit, Entscheidungsvorlage):**
  - **Empfehlung A (Build-Zeit)** für den kuratierten Meal-Plan — Status quo, typsicher, 0 Dependency.
  - **Empfehlung C (CSV)** für generischen, wiederkehrenden Nutzer-Import (eigene Rezepte/Pläne):
    bestehender `parseCsv` (`utils/portabel.ts:42`) + `liesDateiAlsText` — kein neues Paket.
  - **B (SheetJS/xlsx-Dependency): nur bei echtem Mehr-Sheet-Bedarf, mit Nutzer-Freigabe** — nicht
    still. **(offen/zu entscheiden.)**
- Die PDF mit acht High-Protein-Rezepten ist vorhanden und verifiziert. Für
  kuratierte Seed-Daten bleibt Build-Zeit-Weg A verbindlich; kein
  Browser-PDF-Parser.

**Deliverables:** parametrisierte Plan-Bindung, committetes Konvertierungs-Skript, optionaler
CSV-Rezept-Import über den bestehenden Pfad.

**→ Kadenz 1–8.**

---

## Phase 5 — Einkauf + Vorrat

**Ziel:** Einkaufslisten-Übernahme (bereits vorhanden) plus neue Vorrat-/Speisekammer-Verwaltung.

**Arbeitsschritte:**
- **Einkauf: wiederverwenden.** `ErnaehrungBridge.einkaufAufListe(positionen)` schreibt bereits
  dedupliziert (`name.toLowerCase()`) in `db.einkaufsliste` mit `{id,name,menge,kat:"🍽 Ernährung",
  done:false}`, ändert nie Nutzer-Einträge. Fitness ruft diesen bestehenden Mutator auf — **kein
  neuer Schreibpfad.** Häkchen-Store `redOs.ernaehrungEinkauf` bleibt.
- **Vorrat neu:** `PantryItem[]` in `redOs.fitness.pantryItems` plus
  `PantryTransaction[]` in `redOs.fitness.pantryTransactions` (vorhandenes
  Phase-1-Modell); Reservierungen für Meal-Prep sind vor Phase 5 noch additiv zu modellieren. Mutatoren in
  `FitnessService` (add/update/entferne, Muster `GymService`/`CountdownService`). Vorrat-Wächter
  „Menge unter `mindest`" als reine Ableitung (Muster Medikamente-Reichweite / Garantie-Wächter aus
  RED Inventar).
- **(offen/zu entscheiden)**: Automatischer Abgleich „Vorrat − Einkaufsliste" — bewusst nur als
  Vorschlag, kein stiller Schreibvorgang.

**Deliverables:** Vorrat-CRUD + Unterbestands-Signal; Einkaufsübernahme über bestehende Bridge.

**→ Kadenz 1–8.**

---

## Phase 6 — Meal Prep

**Ziel:** Die `MEAL_PREP`-Zeilen (So/Mi, 5 Einträge) als handlungsstarke Prep-Ansicht + Kalender.

**Arbeitsschritte:**
- Prep-Ansicht aus `MEAL_PREP` (`ernaehrungsplan.ts`) — `MealPrepZeile{zeitpunkt,fuerTage,
  kohlenhydrat,protein,gemuese,ablauf}` bereits typisiert.
- **Kalender-Termine via Modell B** (calendar-Audit): deduplizierender `(db)=>void`-Mutator, echte
  `KalenderEvent` mit stabiler Id `fitness_prep_<datum>`, gegen `new Set(db.kalender.map(e=>e.id))`
  geprüft (Muster `ErnaehrungBridge.mahlzeitenInKalender`, Id `mahlzeit_<datum>`). Feldnamen exakt:
  `title`, `catId`, `recur:"none"|"weekly"`, `note`. **NICHT** in `SYNTH_PREFIXES` eintragen (sonst
  read-only gesperrt).
- Kategorie: bestehende „🍽 Ernährung" (`ensureKat`, `#dd7f6e`) wiederverwenden ODER Seed `k4 Privat`.
  Bei aktivem Kategorie-Filter (`redOs.calendarCategoryFilter`) im Toast auf mögliche Unsichtbarkeit
  neuer Kategorien hinweisen (calendar-Audit Punkt 4).
- Wiederkehrende Prep-Slots bevorzugt als **ein** Event mit `recur:"weekly"` + `recurUntil`
  (driftfreie `expandEvents`), statt N Einzel-Events.

**Deliverables:** Prep-Ansicht + editierbare Prep-Kalendertermine (dedupliziert, kein Doppel bei
erneuter Übernahme).

**→ Kadenz 1–8.**

---

## Phase 7 — Fortschritt

**Ziel:** Gewicht/Makro-/Trainings-Trends visualisieren — auf bestehenden Quellen der Wahrheit.

**Arbeitsschritte:**
- Lesen aus `db.gesundheit.gewicht` (`{id,date,kg}`), `db.gesundheit.wasser`, optional `EssTag`
  (Phase 1), `db.redOs.gym.logs`. **Keine Doppel-Speicherung** — nur Ableitung.
- Charts via **Recharts + `chartTheme.ts`** (REGEL 35, EINE Stil-Quelle). Muster: `GewichtsVerlauf`
  analog `GymVerlaufChart.tsx` / `GesundheitWoche.tsx`, `ResponsiveContainer`,
  `isAnimationActive={false}`.
- **A11y-Lücke schließen (design-a11y-Audit):** Chart-Wrapper mit `role="img"` + `aria-label` +
  sr-only-Kennzahl-Zusammenfassung (Charts sind bislang für Screenreader stumm) — als
  wiederverwendbares Muster, das die 7 bestehenden Recharts-Views später übernehmen können.
- **Wasser-Ziel vereinheitlicht** (health-Audit): gemeinsamer Systemdefault
  2000 ml; Fitness-Zielwert bleibt änderbar. `schlafStunden` nur aus
  `GesundheitService.schlafStunden`.
- Rollierende 7-/30-Tage-Fenster über `iso()` (driftfrei, Muster `tagesTrends.ts`).

**Deliverables:** Fortschritts-Ansicht (Gewicht, Makro-Erreichung, Trainingsvolumen) mit
Screenreader-fähigen Charts.

**→ Kadenz 1–8.**

---

## Phase 8 — Training

**Ziel:** Kraft-/Trainingsplanung — auf bestehendem Gym-Kern, kein Zweitsystem.

**Arbeitsschritte:**
- **Wiederverwenden:** `db.redOs.gym.logs` (`GymLog{id,datum,uebungId,gewicht,wdh,saetze}`),
  `GymService` (`leseGymLogs`, `addGymLog`, `bestwert`, `gymWochenStatistik`), Übungs-/Plan-Daten
  `data/uebungen.ts`/`trainingsplaene.ts`, sowie `KraftService` (`einRepMax`, `prozentTabelle`,
  `scheibenProSeite` — rein). **Keine Neu-Implementierung.**
- Fitness verbindet Training mit Ernährung (Kalorienbedarf/Protein an Trainingstagen) — reine
  Ableitung, keine neue Datenhaltung.
- **Trainings-Kalender via Modell B**: `fitness_training_<datum>` bzw. **ein** `recur:"weekly"`-Event;
  gleiche Dedup-/Feldnamen-Regeln wie Phase 6.
- **(offen/zu entscheiden)**: eigener Fitness-Trainingsplan vs. Verlinkung zum bestehenden `gym`-Tab.
  Empfehlung: verlinken (`onNavigate("gym")`) + Fitness-Zusammenfassung, um Doppel zu vermeiden.

**Deliverables:** Trainings-Übersicht (nächste Einheit, Wochenvolumen, PRs via `bestwert`),
optionale Trainingstermine im Kalender.

**→ Kadenz 1–8.**

---

## Phase 9 — Systemintegration (Dashboard, Suche, Palette, Finanz, Erinnerungen)

**Ziel:** RED Fitness in die OS-weiten Systeme einweben (dash-search-, finance-, pwa-notify-Audit).

**Arbeitsschritte:**
- **Dashboard-Widget** in `DashboardWidgets50.tsx` (z. B. `FitnessWidget` / „🏋️ Heute: Makros &
  nächstes Training"), self-hiding (`if (!daten.length) return null`), Import ins Barrel +
  Grid-Liste in `NexusDashboard.tsx` (`:32-37` / `:355-372`). **NICHT** über das tote
  `dashboardWidgets.ts`/`WowDashboard.tsx`.
- **RED-Memory-Suche (System A)** in `MemorySucheService.ts`: `MemTyp` um `"fitness"` erweitern,
  `MEM_LABEL`-Eintrag, `alle(db)`-Schleife (Reader importieren, Muster `leseKino`). Chip/Zählung
  laufen automatisch (`RedMemory` iteriert `MEM_LABEL`). **Privat-Ausschluss respektieren** (Tresor/
  Tagebuch/Intima nie).
- **Command-Palette (System B / actionCommands):** liegt Fitness in `redOs.fitness` (localStorage-
  nah) → System B (`core/module.ts`, nur DB-Felder, keine Service-Importe) nur wenn Daten in `db.*`;
  sonst Schnellaktion in `actionCommands` (`RedOsCommandPalette.tsx`), `farbe: tabFarbe("fitness")`,
  ggf. lazy `import()`.
- **Finanz (optional, klick-getrieben):** „Einkauf als Ausgabe übernehmen" ruft `addEintrag({typ:
  "aus", kat:"Fitness", …})` (`FinanzenService.ts:36`) — **nie automatisch** (finance-Audit-Regel).
  Idempotenz über additives `refModul?/refId?` **(offen/zu entscheiden)** oder Übernahme-Flag.
  `Fitness` existiert bereits als `FIN_HAENDLER`-Kategorie.
- **Erinnerungen/Notifications:** `addErinnerung(text,datum,zeit,repeat)` für Prep-/Wiege-/
  Trainings-Reminder (`ErinnerungenService.ts`). Notification-Engine ist `RedPings.tsx` (einzige
  echte In-App-Notification, opt-in) — **keinen zweiten Notification-Pfad erfinden**.
- **Privatheit/KI-Gate:** Fitnessdaten laufen unter `redOs` → im Datenpaket-Export bereits tabu;
  für KI-Nutzung `darfAnKi(db, "health")` respektieren (Opt-in `health` = Default false; die
  Consent-Union ist `"allgemein"|"health"|"finanzen"|"intima"|"tresor"|"tagebuch"|"analytics"` —
  **kein** `"gesundheit"`-Enum). Fitnessdaten **nicht** ohne explizite Freigabe an externe KI.

**Deliverables:** Dashboard-Widget, Suchtreffer, Palette-Aktion, optionale Finanz-Übernahme,
Reminder — alle additiv, alle privatheitskonform.

**→ Kadenz 1–8.**

---

## Phase 10 — Offline / Performance / Polish

**Ziel:** PWA-Reife, A11y, Motion, Responsive — RED Visual Standard konform.

**Arbeitsschritte:**
- **Offline:** Fitness läuft rein lokal (localStorage `meinOrganizer_v4` + ggf. IndexedDB) → über den
  bestehenden `/react/sw.js` (Scope `/react/`) automatisch offline-fähig. **Keine neue SW-
  Registrierung.** Cache-Bump nur über `SHELL`/`ASSETS` in `app/public/sw.js`.
- **Performance:** DiscoverService/schwere Services **nicht** statisch in Boot-Chunk ziehen (Muster
  `navigationBadges`/Palette lazy `import()`). Vendor-Chunk-Split beachten. Keine `useMemo`-Deps auf
  verschachtelte DB-Arrays.
- **A11y:** `aria-label`/`role=status`/`role=progressbar` an neuen Bedienelementen; Chart-`role=img`
  (Phase 7); Fokus-Ring erbt global (`index.css:2884`). `useReducedMotion` in wow-Komponenten.
- **Responsive:** `minmax(0,1fr)`-Grids (kein horizontaler Overflow), `env(safe-area-inset-*)`,
  Touch-Ziele ≥ 44 px; E2E-Prüfviewport 360–390 px (Playwright-Screenshots Desktop + 390 px).
- **Design:** aktuelle Health-Domain-Tokens und Shell-Atmosphäre erben;
  wow-Bausteine verwenden, aber keine zweite Aurora/Designsprache
  (RED Visual Standard bindend).
- **Screenshots** für Nutzer-Bestätigung (`SendUserFile`).

**Deliverables:** offline-fähiges, performantes, barrierefreies, responsives, standard-konformes
RED Fitness.

**→ Kadenz 1–8** (finaler `sw.js`-Bump + committeter `react/`-Build). **Deploy erst auf Nutzer-Ansage.**

---

## Querschnitts-Regeln (für alle Phasen)

- **Additiv, keine Regression:** kein bestehendes Feld/Service umbenennen oder entfernen; `ernaehrung`,
  `gym`, `gesundheit` bleiben eigenständig lauffähig. Vanilla-App (`/`, `js/*.js`, Wurzel-`sw.js`)
  **nie** anfassen.
- **Wiederverwenden vor neu:** Bridge-Muster (stabile Ids, kat-scoped Dedup), `addEintrag`,
  `addErinnerung`, `parseCsv`/`portabel.ts`, `chartTheme.ts`, `GymService`/`KraftService`,
  `ErnaehrungService`/`ErnaehrungBridge`.
- **Writes über `ros(db)`**, Reads über `leseRedOs(db)` (Kopie). Mutatoren als `(db)=>void`-Closures,
  aufgerufen via `update(...)`.
- **Konstanten-Hygiene:** ein Wasser-Ziel, eine `schlafStunden`-Quelle, eine `FITNESS_ZIELE_SEED`.
- **Privatheit:** Fitnessdaten KI-tabu ohne explizite Freigabe; im Voll-JSON-Backup enthalten
  (verschlüsselter Tresor bleibt Chiffrat), im Datenpaket-Export tabu (unter `redOs`).
- **Struktur:** ausschließlich `app/src/apps/health/fitness/` (Struktur-Validator: nur 11 Domänen,
  kein `features/`, keine neue Root-`.md`).
- **Offene Punkte gesammelt:** Fitness-Icon; `ernaehrung` als
  Unter-Ansicht vs. eigener Tab; reproduzierbares xlsx-/PDF-Build-Skript; Finanz-Idempotenz
  (`refModul/refId` vs. Flag); eigener Trainingsplan vs. Gym-Verlinkung.
  (Speicherort der `mealEntries`/Tagesmakros ist **entschieden**: `db.redOs.fitness.*`.)
