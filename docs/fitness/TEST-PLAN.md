# Testplan — RED Fitness (PHASE 0)

> Modul `app/src/apps/health/fitness/` · native Erweiterung der bestehenden React/TS/Vite-PWA · erbt die aktuelle Health-Domainwelt und deren CSS-Tokens. Baut auf `apps/health/ernaehrung` auf, doppelt es NICHT. Dieser Plan folgt exakt der bestehenden Verifikations-Kadenz (Vitest aus `app/`, `tsc -b` + `oxlint`, `vite build` → `react/`, `smoke.mjs` aus Root, `check-structure.mjs`) und den im Repo belegten Mustern (`fakeRng`, injizierte DB, localStorage-Roundtrip, dedup-Bridge).

---

## Abnahme-Baseline

**Basis:** `origin/main` `69f587de1a6fc2b75c83effc813a6f725d901d74`,
geprüft am 2026-07-25.

- Kritische Phase-2.1-Matrix: **13 Dateien, 92 Tests, 92 grün**.
- Finaler Gesamtlauf: **262 Dateien, 2709 Tests, 2709 grün**.
- Der Lauf muss auf Windows über den realen Worktree-Pfad erfolgen. Über eine
  Workspace-Junction erzeugt Vitest/Vite aktuell einen falschen `/@fs/`-Import;
  das ist ein reproduzierbarer Umgebungsfehler, kein Fitness-Testfehler.
- Der E2E-Smoke wurde auf dem finalen Build erneut ausgeführt:
  **135 Tabs**, zentrale Schreibflüsse grün, **0 JS-Exceptions**.
- Die Phase-2.1-Laufzeitänderung hebt den React-SW auf `v51` und erzeugt ein
  Build-Precache-Manifest mit 38 gehashten Dateien (~2,14 MiB).
- Browser-Abnahme: Desktop und 390 px, Back/Forward, Plan→Ernährung,
  Mehr-Dialog/Fokus/Escape sowie warmer und frischer Offline-Deep-Link grün;
  der finale frische Offline-Lauf meldete 0 Browserfehler.

**Die Phase-1-/2-/2.1-Gates sind implementiert und als Gesamtlauf grün:**

1. Einheitlicher Backup-Parser für Dashboard-, Datenkontrolle-, Cloud- und
   Legacy-Formate; Snapshot vor Replace/Merge; ID-Merge für Arrays.
2. Idempotente Migration aus leerer DB, zwei Altständen, bereits migrierter,
   neuerer und korrupter DB; Originaldaten bleiben bei Fehler unverändert.
3. Fitness-Sanitizer in jedem Restore-Pfad und kein Alias-Mutieren über
   `leseFitness()`.
4. Eine Zielquelle, eine Consent-Quelle, mehrere Wassereinträge pro Tag und
   ein Wasserziel.
5. Deep Link, Back/Forward, Fenstertitel, ungültiger localStorage-Wert,
   kanonische Space-/Tab-Paare und App-Modus-Start-URL.
6. Mobile 360/390 px mit 44-px-Touchzielen, „Mehr“-Dialog, Tastatur,
   Reduced Motion und verständlichen Progressbar-Labels.
7. Kalter und warmer Offline-Start inklusive Fitness-Lazy-Chunk sowie
   Koexistenz beider Service Worker.
8. CSV-Formula-Injection, Datei-/Zeilen-/Zelllimits und atomarer Fachimport
   bleiben Teil von Phase 4, nicht der Shell-/Persistenzabnahme.

---

## 0. Verifikations-Gates (bindend, je Welle)

Reihenfolge exakt wie in der Chronik/`tests-build`-Audit dokumentiert:

1. **Reine Services**: Vitest neben dem Service (`*.test.ts`) ODER in `__tests__/` — `vitest.config.ts` `include` erfasst beide. Logik deterministisch mit injizierter Zufallsquelle (`rng: () => number`, Muster `ZufallService.test.ts`/`fakeRng`) und injizierter/lokaler DB.
2. `cd app && npx tsc -b && npx oxlint .` = **0 Fehler** (bekannte fast-refresh-Warnungen in `moduleRegistry.tsx` sind akzeptiert).
3. `cd app && npx vitest run` = **grün** (alle bestehenden + neue Tests).
4. `cd app && npx vite build` → `react/` neu bauen (muss mitcommittet werden, sonst geht nichts live).
5. **SW-Cache bumpen**: `app/public/sw.js` steht auf `v51`; nur bei echten
   React-Laufzeitänderungen erhöhen. Root-`sw.js` steht auf `babat-red-v306`
   und bereinigt ausschließlich eigene `babat-red-*`-Caches.
6. Neue Tabs → String `"health/<tab>"` in `tools/e2e/smoke.mjs` `TABS` (Zeile ~60) ergänzen, dann `npm run test:e2e` aus Root (Port 8917, Chromium via `CHROME_PATH`/`/opt/pw-browsers`).
7. `node tools/validators/check-structure.mjs` = **0 Verstöße** (health ist bekannte Domäne; keine neue `features/`-Datei; keine neue Root-`.md` — dieser Plan liegt korrekt unter `docs/fitness/`).

**Abnahmekriterium für diesen reinen PHASE-0-Doku-Audit:** nur die neun
Planungsdateien sind verändert, `git diff --check` und Strukturvalidator sind
grün, Quellen/Fakten sind belegt. Die sieben Laufzeit-Gates gelten für
Implementierungswellen 1–10; vorhandene Evidenz wird klar von neu ausgeführten
Tests getrennt.

⚠️ cwd-Falle (Chronik): Vitest/tsc IMMER aus `app/` starten (sonst TS5083/Phantom-Fails). Smoke aus Root nach vorherigem `vite build`.

---

## 1. Test-Konventionen (aus `tests-build`-Audit)

- **Environment**: `happy-dom` (`vitest.config.ts`) liefert `localStorage` → Module mit `dbStore` in der Import-Kette sind importierbar. Fallback-Shim `vitest.setup.ts` (Map-basiert) (⚠️ nicht via `setupFiles` verdrahtet — happy-dom deckt localStorage; für neue localStorage-Stores nicht darauf verlassen, sondern in `beforeEach` selbst räumen).
- **Reine Service-Tests**: Named-Exports direkt importieren, `describe/it/expect`.
- **Zufall**: injizierbare `rng`, im Test `fakeRng([...])`. RED Fitness sollte, wo Zufall vorkommt (z. B. Zufalls-Rezeptvorschlag), demselben Muster folgen.
- **localStorage-Roundtrip**: `beforeEach(() => localStorage.removeItem("redOs.fitness…"))` + Standard über Setter-Roundtrip herstellen (Muster `appFavoriten.test.ts`, `ErnaehrungService`-Häkchen-Store).
- **DB-injizierend**: Mutatoren `(db: DB) => void` gegen eine In-Memory-DB (`createDefaultDB()`) treiben; Reader gegen dieselbe DB prüfen. `ros(db)` für Writes, NIE `leseRedOs(db)` (Kopie).
- **KI-Mock**: falls Fitness-Auswertung KI berührt (opt-in), `vi.mock` auf `kiErreichbar`/`kiChat` (Muster `LoopRouter.test.ts`) — Standard ist aber KI-tabu ohne Freigabe, daher primär deterministisch testen.

---

## 2. Unit-Tests — Makro- & Mengen-Kern (reine Logik)

Empfohlener Ort: `apps/health/fitness/services/FitnessMakroService.ts` + `FitnessMengenService.ts` (rein, kein Speicher — Muster `KraftService`/`ErnaehrungService`). Konstanten-Seed aus `PLAN_META.ziele` (`ernaehrungsplan.ts`): `{ kcal:4000, protein:200, fett:125, kh:518.75 }`.

### 2.1 Kalorien & Makro-Formel — `FitnessMakroService.test.ts`

| # | Test | Eingabe | Erwartung |
|---|------|---------|-----------|
| U1 | Kalorienformel `kcal = P·4 + KH·4 + F·9` | P=200, KH=518.75, F=125 | **4000** exakt |
| U2 | Rest-KH aus Ziel | kcal=4000, P=200, F=125 → `restKh = (4000 − 200·4 − 125·9)/4` | **518.75** (Float-Toleranz `toBeCloseTo(518.75, 2)`) |
| U3 | Fettbereich-Validierung | F=120 · F=125 · F=130 | jeweils `imFettbereich === true` |
| U4 | Fettbereich-Grenzverletzung | F=119 · F=131 | `imFettbereich === false`; `abweichung` korrekt (±1) |
| U5 | Rest-KH bei Fett-Randwerten | F=120 (Rest-KH höher), F=130 (Rest-KH niedriger) | monoton fallend mit steigendem Fett; kcal bleibt 4000 |
| U6 | Protein-Zielabgleich | Ist-P=180 gg. Ziel 200 | `proteinLuecke === 20`, `proteinQuote === 0.9` |
| U7 | Makro-Guard (keine Negative) | kcal-Ziel < P·4+F·9 | `restKh` wird auf 0 geklemmt, kein negativer Wert |
| U8 | Rundungs-Stabilität | Tagessumme über 5 Positionen (`Mahlzeit.protein/kh/fett`) | Summe == `Zyklustag.summe` aus `ZYKLUS[n]` (Gegenprüfung gegen die statischen Daten) |

### 2.2 Tages-/Wochenmakros & 14-Tage-Rotation — `FitnessPlanService.test.ts`

Nutzt bestehende `ernaehrung`-Selektoren (nicht neu bauen): `zyklusTag(datum)`, `tagFuer(datum)`, `hauptmahlzeiten`, `finisher`, `wocheAb`, `alleTageBisEnde`, `istWocheA`.

| # | Test | Erwartung |
|---|------|-----------|
| U9 | `zyklusTag` Rotation | `zyklusTag("2026-07-23")===1`, `"2026-07-24"===2`, `"2026-08-06"===1` (14-Tage-Zyklus, Gegenprüfung aus Chronik/`ernaehrung`-Tests) |
| U10 | Rotation robust vor Startdatum | `zyklusTag` mit Datum < `PLAN_META.start` → `((diff%14)+14)%14+1` liefert gültigen 1–14-Wert, kein NaN/negativ |
| U11 | Tagesmakro-Summe | für jeden der 14 Tage: `summeMakros(ZYKLUS[n]) ≈ 4000 kcal` (Bereich 3900–4100), Protein ≥ 190 |
| U12 | Wochenmakro-Aggregat | `wocheAb(start)` → 7 Einträge auf Plan begrenzt; Wochen-kcal ≈ 7·4000 (Toleranz) |
| U13 | Datumszuordnung | `tagFuer(datum).heute`-Flag korrekt gegen `iso()` (lokale Tagesgrenze), nicht UTC |
| U14 | `istWocheA` | Zyklustag ≤7 → A, 8–14 → B |
| U15 | `tageBisEnde` | von Referenzdatum bis `PLAN_META.ende` (2026-12-31); 162 Tage ab 23.07 (Chronik-Gegenwert) |

### 2.3 Portions-/Rezeptskalierung — `FitnessMengenService.test.ts`

| # | Test | Eingabe | Erwartung |
|---|------|---------|-----------|
| U16 | Rezept 1×→2× | `Rezept` (B1..S3) mit `protein/kh/fett/kcal` | alle Makros × 2, Zutatenmengen × 2 (numerischer Anteil) |
| U17 | Nicht-ganzzahlige Skalierung | Faktor 1.5 | Rundung deterministisch (1 Nachkommastelle), Summe konsistent |
| U18 | Skalierung ohne Mengenangabe | Zutat als reiner Freitext ohne Zahl | bleibt unverändert (kein NaN), Flag `nichtSkalierbar` |
| U19 | Portionsmakro-Rückrechnung | Rezept ÷ Portionen | pro-Portion-Makros, Summe der Portionen == Rezeptsumme |

### 2.4 Einkaufsaggregation, Vorratsabzug, Reservierungen — `FitnessEinkaufService.test.ts`

Basis: `EINKAUF_A` (40 Pos.) / `EINKAUF_B` (37 Pos.), `EinkaufPos {name, menge, einheit, hinweis}`, `einkaufFuer(datum)`.

| # | Test | Erwartung |
|---|------|-----------|
| U20 | Aggregation gleicher Zutat | zwei Positionen `Reis 1000 g` + `Reis 700 g` → **1 Position `Reis 1700 g`** (dedup by `name.toLowerCase()`, Einheit muss übereinstimmen) |
| U21 | Aggregation Einheiten-Mismatch | `Reis 1000 g` + `Reis 2 Pack` → **nicht** summiert, zwei getrennte Zeilen + `warnung: "Einheit uneinheitlich"` |
| U22 | Vorratsabzug | Bedarf 1700 g, Vorrat 500 g | Netto-Einkauf = **1200 g** |
| U23 | Vorratsabzug > Bedarf | Bedarf 300 g, Vorrat 800 g | Netto = **0** (kein negativer Einkauf), Rest-Vorrat 500 g |
| U24 | Reservierungen | Zutat für Meal-Prep So reserviert 600 g, Gesamtvorrat 1000 g | frei verfügbar = 400 g; Reservierung mindert freien Bestand, nicht den Gesamtvorrat |
| U25 | Doppelte Reservierung | zwei Reservierungen 600 g + 600 g auf 1000 g | Konflikt erkannt: `unterdeckung === 200` |
| U26 | `einkaufFuer` Wochenwahl | Datum Zyklustag 3 → Woche A (40 Pos.), Tag 10 → Woche B (37 Pos.) |

### 2.5 Verpackungsrundung — `FitnessVerpackungService.test.ts`

Kern-Szenario aus dem Auftrag explizit:

| # | Test | Eingabe | Erwartung |
|---|------|---------|-----------|
| U27 | **Reis-Verpackung (Leitfall)** | Bedarf **1700 g**, Packungsgröße **1000 g** | `packungen === 2`, `gekaufteMenge === 2000 g`, **`ueberschuss === 300 g`** |
| U28 | Exakter Vielfacher | Bedarf 2000 g, Pack 1000 g | 2 Packungen, Überschuss 0 |
| U29 | Unter einer Packung | Bedarf 200 g, Pack 500 g | 1 Packung, Überschuss 300 g |
| U30 | Aufrunden immer nach oben | Bedarf 1001 g, Pack 1000 g | 2 Packungen (`Math.ceil`), nie 1 |
| U31 | Packungsgröße 0/fehlt | Pack=0 | Guard: kein Div-by-Zero, Rückfall auf lose Menge, `warnung` |
| U32 | Überschuss fließt in Vorrat | nach Kauf 2000 g bei Bedarf 1700 g | 300 g als neuer Vorrat verbuchbar (Kopplung U22) |

### 2.6 Meal-Prep-Mengen — `FitnessMealPrepService.test.ts`

Basis: `MEAL_PREP` (5 Zeilen, `MealPrepZeile {zeitpunkt, fuerTage, kohlenhydrat, protein, gemuese, ablauf}`), Prep So+Mi (Seed).

| # | Test | Erwartung |
|---|------|-----------|
| U33 | Prep-Menge = Summe `fuerTage` | So-Prep deckt Tage 1–3 → Mengen = Σ der Tagesbedarfe dieser Tage |
| U34 | Prep-Termine So+Mi | `prepTage(datum)` liefert nur Sonntag/Mittwoch-Anker (Gegenprüfung `MEAL_PREP.zeitpunkt`) |
| U35 | Prep Woche A vs B | So/Mi Woche A ≠ So/Mi Woche B (unterschiedliche `fuerTage`-Sets), keine Überlappung |
| U36 | Prep-Vollständigkeit | jede der 5 `MEAL_PREP`-Zeilen hat `ablauf` + ≥1 Mengenfeld (Daten-Wächter) |

### 2.7 Import-Dedup / Rollback / Einheitenvalidierung — `FitnessImportService.test.ts`

Muster: `LexisCsvService` (Dedup über `addEigenesWort`), `FinanzenService.importCsvZeilen`/`istDuplikat`, `epub.ts`/`portabel.parseCsv`. Import läuft browser-lokal (kein xlsx-Parser — bestätigt); CSV-Weg via `parseCsv`.

| # | Test | Erwartung |
|---|------|-----------|
| U37 | CSV-Import Vorrat/Rezept | `parseCsv(text)` → typisierte Zeilen; gültige Zeilen angelegt |
| U38 | Dedup bei Re-Import | derselbe Datensatz zweimal importiert → **keine Verdopplung** (Set über stabilen Schlüssel, Muster `istDuplikat`) |
| U39 | Rollback bei Teilfehler | 5 Zeilen, Zeile 3 ungültig (Einheit fehlt) | **atomarer Abbruch**: 0 Einträge angelegt, `fehler` mit Zeilennummer; DB unverändert (Snapshot-Vergleich vor/nach) |
| U40 | Einheitenvalidierung | `menge` nicht-numerisch / `einheit` nicht in Whitelist (g/kg/ml/l/Stk/Pack) | Zeile abgewiesen, `grund` gesetzt |
| U41 | BOM/CRLF-Toleranz | CSV mit `﻿`-BOM und `\r\n` | korrekt geparst (portabel `parseCsv` strippt BOM) |
| U42 | Kappe | Import > definierte Obergrenze (Muster Lexis 500) | überzählige Zeilen ignoriert, gemeldet |

### 2.8 Gewichtsdurchschnitt/-trend & Trainingsvolumen — `FitnessAuswertungService.test.ts`

Quelle der Wahrheit: `db.gesundheit.gewicht: {id,date,kg}[]` (EINE Quelle, nicht duplizieren) + `db.redOs.gym.logs: {id,datum,uebungId,gewicht,wdh,saetze}[]`. `iso()` für Tagesgrenze. `calcBMI` aus `GesundheitService`, `schlafStunden` aus `GesundheitService` (⚠️ NICHT die Dublette in `HealthOsService`).

| # | Test | Erwartung |
|---|------|-----------|
| U43 | Gleitender Gewichtsdurchschnitt | 7-Tage-Fenster über `gewicht[]` | Ø korrekt, tolerant gegen Lücken (nur vorhandene Tage) |
| U44 | Gewichtstrend | fallende kg-Reihe über 30 Tage | `trend === "ab"`, Δ negativ; steigende → `"auf"`; flach → `"stabil"` |
| U45 | Trend leere Daten | `gewicht: []` | kein Crash, `trend === null`, Ø === null |
| U46 | Trainingsvolumen | `gym.logs` `Σ(gewicht·wdh·saetze)` je `uebungId` und je Woche | korrekt aggregiert (Gegenprüfung Handrechnung) |
| U47 | Volumen-Zeitfenster | Logs über zwei Wochen | Wochenbuckets driftfrei über `iso()`, kein UTC-Off-by-one |
| U48 | Kopplung Makro↔Gewicht | Ø-Gewicht + kcal-Ziel | reine Anzeige-Ableitung, schreibt NICHTS in `db.gesundheit` zurück (read-only Aggregat) |

### 2.9 Preise — `FitnessPreisService.test.ts`

| # | Test | Erwartung |
|---|------|-----------|
| U49 | Positions-Preis | `menge × einzelpreis` (Rappen-genau gerechnet, kein Float-Drift; Muster `SplitService`) | korrekt |
| U50 | Wochenkosten | Σ aller Netto-Einkaufspositionen (nach Verpackungsrundung, U27) | inkl. Überschuss-Kosten (2 Packungen à Preis) |
| U51 | Fehlender Preis | Position ohne `preis` | als 0 gewertet, `unvollstaendig`-Flag, keine NaN-Summe |

### 2.10 Migration — `FitnessMigrationService.test.ts`

Basis `migrations.ts`: `migrateToV2`, `CURRENT_DB_VERSION=2`; neuere DB- und
Fitness-Versionen werden weder downgegradet noch sanitisiert.

| # | Test | Erwartung |
|---|------|-----------|
| U52 | Selbstheilung Fitness-State | DB ohne `redOs.fitness` | `fitnessState(db)` (Muster `xState`/`ros`) legt Default an, idempotent bei erneutem Aufruf |
| U53 | Additive Feld-Migration (`CURRENT_DB_VERSION`→2) | Alt-DB v1 mit Fitness-Feldern ohne neues Unterfeld | `MIGRATIONS[2]` ergänzt additiv, **keine Feld-Löschung**, `schemaVersion` hochgesetzt |
| U54 | Newer-DB-Schutz | persistierte DB mit höherer Version | wird NICHT downgegradet (kein Datenverlust) |
| U55 | `heileListen`-Kandidat | falls neue `db.gesundheit`-Unterliste ungeguarded iteriert wird | Liste in `heileListen` aufgenommen, `undefined`→`[]` (kein Crash in Views) |
| U56 | Migrations-Backup-Guard | Roh-Payload > 1.5 MB | lokales Migrations-Backup wird kontrolliert übersprungen, Original bleibt bei Fehler unverändert; kein falsches Vertrauen auf den erst später laufenden IDB-Auto-Snapshot |

---

## 3. E2E / Integration — 24 Szenarien → `smoke.mjs`

Ausführung gegen den **gebauten** Stand (`react/`), Static-Server Port 8917, `#root`-Textlänge ≥ 50, `pageerror`=Fehler. Neue Fitness-Tabs zuerst in `TABS` eintragen (Muster `"health/atem"`, `"dashboard/kino"`).

### 3.1 Neue TABS-Einträge (Punkt 6 der 6-Punkt-Verdrahtung)

Fitness-Tabs (entschieden): GENAU EIN registrierter Tab `fitness` (Übersicht/Heute, Health-Domäne). Die 10 Ansichten laufen über einen internen View-Umschalter (`Ansicht`-State wie bei `RedErnaehrung`); Deep-Links zu Unteransichten über ein Hash-Suffix, NICHT über eigene Tab-Ids. `smoke.mjs`-`TABS` bekommt EXAKT einen Eintrag:

```
"health/fitness"   // EINZIGER registrierter Tab (Übersicht/Heute); alle 10 Ansichten via internem View-Umschalter + Hash-Suffix
```

VERWORFEN als Tab-Ids: `fitnessplan`/`fitnesseinkauf`/`fitnesstraining` sowie 10 hyphenierte Tab-Ids — Unteransichten sind interne View-Wechsel bzw. Hash-Suffixe, keine eigenen Tabs.

⚠️ `fitness_einkauf_`/`fitness_training_`/`fitness_prep_`/
`fitness_wiegen_` sind **Kalender-Event-ID-Präfixe** (analog `mahlzeit_`),
KEINE Tab-Ids — sie bleiben im Kalender-Kontext (§4.4) gültig.

⚠️ Nur den einen Tab eintragen, real in `moduleRegistry.MODULES` + `VALID_TABS` + `LEGACY_TAB_TO_SPACE(→health)` + `DOMAINS.health` (sonst 404 bzw. `domainVonTab`-Fallback auf `home` → Befund B2). Reine In-View-Umschalter (`Ansicht`-State wie bei `RedErnaehrung`) brauchen KEINEN eigenen Tab.

### 3.2 Die 24 Szenarien (gemappt auf Smoke-Tabs + Kern-Flows)

Jedes Szenario als scriptbarer Ablauf im Stil der bestehenden 5 Kern-Flows (Navigate via `#/`, Klick, dann `localStorage.meinOrganizer_v4`/`redOs.<key>` gegen Erwartung prüfen).

| S# | Szenario | Route(n) | Assertion (Datenort) |
|----|----------|----------|----------------------|
| S1 | Fitness-Übersicht rendert | `#/health/fitness` | H1 + Makro-Balken sichtbar, 0 Exceptions |
| S2 | Heute-Ansicht zeigt Tagesmakros gg. Ziele | `#/health/fitness` | angezeigte kcal ≈ 4000, P-Ziel 200 aus `PLAN_META.ziele` |
| S3 | Rest-KH-Anzeige stimmt | `#/health/fitness` | Rest-KH-Wert `518,75 g` bei 4000/200/125 im DOM |
| S4 | Fettbereich-Hinweis | `#/health/fitness` | Fett 125 g „im Bereich 120–130" markiert |
| S5 | Wochenplan-Navigation | `#/health/fitness` → Woche | 7 Tageskarten, Zyklustage 1–7 oder 8–14 |
| S6 | 14-Tage-Rotation | Datumssprung +14 | gleicher Zyklustag wie Referenz |
| S7 | Rezept-Skalierung im UI | Rezeptansicht, Faktor 2 | Makros verdoppelt im DOM |
| S8 | Einkaufsliste generieren | Einkauf-Ansicht → „Wochen-Einkauf" | `db.einkaufsliste` erhält Fitness-Positionen (kat-scoped, dedup) |
| S9 | Einkauf-Dedup (erneut übernehmen) | Button 2× | `db.einkaufsliste`-Länge unverändert (keine Doppel) |
| S10 | Vorratsabzug wirkt | Vorrat setzen → Einkauf | Netto-Menge reduziert im DOM/Store |
| S11 | Verpackungsrundung sichtbar | Reis 1700 g / 1000 g | „2 Packungen, 300 g Überschuss" im DOM |
| S12 | Häkchen-Persistenz Einkauf | Häkchen setzen → Reload | `localStorage["redOs.fitnessEinkauf"]` behält Wert (Muster `redOs.ernaehrungEinkauf`) |
| S13 | Meal-Prep So/Mi-Hinweis | Datum = Sonntag | Prep-Karte mit Mengen sichtbar |
| S14 | Training loggen | `#/health/gym` bzw. Training-View (interner Umschalter/Hash-Suffix im `fitness`-Tab) | `db.redOs.gym.logs` +1 Eintrag (`addGymLog`) |
| S15 | Trainingsvolumen-Anzeige | nach S14 | Volumen ≈ `gewicht·wdh·saetze` im DOM |
| S16 | Wiegen erfassen | Gewicht-Eingabe | `db.gesundheit.gewicht` +1 (`addGewicht`, EINE Quelle) |
| S17 | Gewichtstrend-Anzeige | nach mehreren Einträgen | Trend-Pfeil/Δ im DOM |
| S18 | Plan → Kalender-Übernahme | „Woche in Kalender" | `db.kalender` erhält echte Events `fitness_*_<datum>` (Modell B, editierbar) |
| S19 | Kalender-Dedup | Übernahme 2× | keine doppelten `fitness_*`-Events (Set-Prüfung) |
| S20 | Einkauf → Finanz-Ausgabe (opt-in) | „Als Ausgabe übernehmen" | `db.finanzen.eintraege` +1 (`typ:"aus"`, kat `Fitness`), nur nach Klick |
| S21 | Finance-Doppel-Schutz | Button erneut | kein zweiter Eintrag (Flag/`refId`-Guard) |
| S22 | Import CSV Vorrat | Datei-Upload | Vorrat-Positionen angelegt, Einheiten validiert |
| S23 | Import Rollback | fehlerhafte CSV | 0 Einträge, Fehlermeldung, Store unverändert |
| S24 | KI-tabu ohne Freigabe | Datenpaket-/KI-Pfad prüfen | Fitness-Daten NICHT im Export (siehe §4.7) |

Umsetzung: S1–S7, S11, S13, S15, S17 als reine Render-/DOM-Checks in `TABS`+Zusatzblock; S8–S10, S12, S14, S16, S18–S24 als **neue Kern-Flows** analog Flow (3)/(5) (Navigate → Klick → `localStorage`-Read → Assert). Bei komplexeren Abläufen eigene manuelle Suite `tools/e2e/test-fitness.mjs` (Muster `test-loop.mjs`/`test-schaltsim.mjs`, NICHT in `package.json` verdrahtet, manuell `node tools/e2e/test-fitness.mjs`). Mobile-Viewport 390 px mitprüfen (kein horizontaler Overflow — `minmax(0,1fr)`-Muster; Chronik-Prüfviewport).

---

## 4. Regressionstests (bestehende Systeme dürfen nicht brechen)

Jeder Punkt = expliziter Check nach dem Fitness-Merge. Nutzt die 5 bestehenden Kern-Flows der Smoke-Suite unverändert + gezielte Zusatzprüfungen.

### 4.1 Dashboard (`NexusDashboard`)
- Neues Fitness-Widget NUR über `DashboardWidgets50.tsx` (Barrel-Export + Grid-Liste in `NexusDashboard.tsx`), **NICHT** über totes `dashboardWidgets.ts`/`WowDashboard`.
- Self-hiding: `return null` ohne Fitness-Daten (Muster `KinoWidget`/`SchritteWidget`) → Test: frische DB zeigt kein leeres Fitness-Widget.
- Bestehende 16 Widgets + „Fortschritt & Trends" + „Was RED heute fand" unverändert (Screenshot-Vergleich).

### 4.2 Health-Domäne
- `db.gesundheit`-Arrays bleiben EINE Quelle (Wiegen/Wasser/Schlaf) — Fitness liest, dupliziert nicht.
- **Wasser-Ziel vereinheitlicht:** gemeinsamer Systemdefault 2000 ml; Test pinnt
  Konstante und Summierung mehrerer Tageseinträge.
- `schlafStunden` nur aus `GesundheitService` (nicht die Dublette in `HealthOsService`).
- Bestehende Health-Tabs (`gesundheit`, `gym`, `ernaehrung`, `atem`, `kraftrechner`, `schlafrechner`, `promille`, Gruppen-Tabs `koerper`/`wohlprivat`/`sicherheit`) rendern weiter (Smoke).
- `ernaehrung` bleibt intakt (`ErnaehrungService.test.ts`/`ErnaehrungBridge.test.ts` grün) — Fitness gliedert ein, ersetzt nicht.

### 4.3 Finance
- Kein automatischer Schreibpfad in `db.finanzen.eintraege` — Übernahme nur im sichtbaren onClick (`addEintrag`, `quelle:"manuell"` oder Bridge `quelle:"fitness"`). Test: Boot/Effekt legt KEINEN Eintrag an.
- `KategorieEngine`/`budgetUebersicht` unverändert; Fitness-Ausgaben nutzen bestehende `kategorienAnalyse` (keine Eigen-Summierung).
- Bestehender Kern-Flow (5) Finanz-Buchung grün.

### 4.4 Kalender
- Modell B (echte, dedup Events `fitness_*_<datum>`) — **NICHT** in `SYNTH_PREFIXES` eintragen (sonst read-only gesperrt).
- Feldnamen exakt: `title`, `catId`, Checklist-Item `text`, Kategorie `color`. Bei eigener Kategorie Filter-Konsequenz beachten (`redOs.calendarCategoryFilter`) — oder `k4 Privat` wiederverwenden.
- `expandEvents`/`recur` unverändert; wiederkehrendes Training als EIN `recur:"weekly"`-Event testen.
- Kern-Flow: verbundene Events (`geb_`/`ziel_`/`pruefung_`/`arzt_`/`mahlzeit_`) weiter korrekt (Screenshot).

### 4.5 Globale Suche
- RED Memory (System A, `MemorySucheService`): falls Fitness durchsuchbar → `MemTyp` + `MEM_LABEL` + `alle()`-Schleife; Chip erscheint automatisch bei Treffern.
- ⚠️ Command-Palette (System B, `core/module.ts`): NUR `db.*`-Felder, **keine Service-Importe** — liegt Fitness in einem `redOs.<key>`-localStorage-Store, ist B NICHT nutzbar → dann über A oder `actionCommand`.
- **Privat-Ausschluss-Wächter**: Fitness taucht NIE in Tresor/Tagebuch/Intima-Ausschlusslogik auf; `MemorySucheService`-Kopfkommentar-Invariante bleibt.

### 4.6 Navigation / App-Modus
- Volle 6-Punkt-Verdrahtung verifizieren (`redOsSpaces.ts` TabId + `LEGACY_TAB_TO_SPACE:health` + `moduleRegistry` + `navigationRegistry.DOMAINS.health` + `VALID_TABS` + `smoke.TABS`).
- ⚠️ Befund B2: fehlender `DOMAINS`-Eintrag → `domainVonTab`-Fallback auf `home` verfälscht Lock/Breadcrumb/Atmosphäre — Test: Fitness-Tab meldet `domainVonTab(tab).id === "health"`.
- App-Modus-Lock: Fitness aus Health-App erreichbar, aus fremder App auf aktive App zurückgebogen (`erzwingeApp`); Deep-Link `#/finance/finance` aus Fitness-App → Health-Route.
- Erscheint im `RedAppSwitcher` (aus `DOMAINS`, `!versteckt`) und ist anheftbar (`appFavoriten` Voll-META-Lookup).
- Breadcrumb `Health › Fitness`, Fenstertitel `RED · <label>`, `ViewErrorBoundary` fängt View-Absturz (key=tab).

### 4.7 Backup / Export / Datenpaket (KI-tabu-Kern)
- **Fitness-Daten KI-tabu ohne explizite Freigabe**: Speicherort-Wahl entscheidet.
  - Liegt Fitness unter `db.redOs.fitness` → automatisch aus `DatenpaketExport` ausgeschlossen (redOs ist TABU, `DatenpaketExport.ts:11-15,75`). Test: `red-datenpaket.json` enthält KEINE Fitness-Datei.
  - Liegt Trainings-/Ernährungs-relevantes in `db.gesundheit` → nur bei `mitGesundheit`-Opt-in exportiert (bestehende Semantik). Test: ohne Opt-in kein `gesundheit.json`.
- `ConsentService.darfAnKi(db,"health")` respektiert `health`-Opt-in (Default false). Fitness-KI-Auswertung (falls vorhanden) prüft dieses Gate — Test mit `health=false` → kein KI-Aufruf.
- Voll-JSON-Backup (`DashboardBackup`) enthält Fitness-Daten (bewusst, gesamtes
  `db`). Dashboard und Datenkontrolle nutzen dasselbe Envelope; Tests decken
  Legacy-Parser, Export-Roundtrip, ID-Merge, Replace, Sanitizer, Snapshot-
  Fehlschlag und Payload-Revision ab.
- Cloud-E2E-Backup: gesamte DB verschlüsselt → Fitness fließt chiffriert mit, keine Klartext-Leaks (Krypto unverändert, PBKDF2 250k/AES-GCM).
- Papierkorb: falls Fitness-Objekte löschbar → `KORB_TYPEN` erweitern (Feld unter `redOs`), `stelleWiederHer` via `ros(db)` + Doppel-Restore-Schutz über `objekt.id`.

### 4.8 PWA / Service-Worker
- React-SW steht auf `v51`; Root- und React-SW bereinigen ausschließlich ihre
  eigenen Cache-Namespaces und behalten für offene Alt-Tabs eine Vorversion.
- Der Produktionsbuild erzeugt ein Manifest für Shell, Fitness-Views und die
  sichtbaren Ernährung-/Gym-CTA-Ziele. Install schlägt bei unvollständigem
  Precache fehl, damit der alte vollständige Worker aktiv bleibt.
- Der neue Worker wartet auf „Jetzt neu laden“, aktiviert dann über
  `SKIP_WAITING` und lädt erst bei `controllerchange`. Ein Root-Controller löst
  bei der ersten React-Installation keinen falschen Update-Banner aus.
- Kalter und warmer Offline-Start sind im Browser abgenommen. Der frische
  Offline-Deep-Link auf `#/health/fitness/fortschritt` rendert H1, Titel und
  aktiven Tab aus dem SW-Cache ohne Browserfehler.
- ⚠️ Falls Fitness Erinnerungen/Notifications nutzt: auf `RedPings.tsx` aufsetzen (bestehende Permission-/Opt-in-Logik), KEINEN zweiten Notification-Pfad erfinden; `addErinnerung`-Typ `{id,text,zeit,repeat,erledigt}` (zeit=ms-Timestamp) beachten.

### 4.9 Design / A11y (Regression light)
- Aktive Health-Domain-Tokens via CSS-Variablen verwenden und
  Shell-`DomainAtmosphaere` erben; im Modul keine zweite Aurora oder harte
  Akzentfarbe. `TiltCard`/`WowBits` nur standardkonform einsetzen.
- Makro-Balken als `role="progressbar"` + `aria-valuenow` (null-sicher, `Math.round`).
- Neue Charts (falls Trainingsvolumen/Gewicht) über `chartTheme.ts` + `ResponsiveContainer`, `isAnimationActive={false}` — ⚠️ bekannte Lücke: Charts ohne Screenreader-Summary; Fitness-Charts mit `role="img"`+`aria-label`-Wrapper + textueller Kennzahl versehen (schließt den dokumentierten A11y-Blind-Spot).
- `prefers-reduced-motion`/`forced-colors`/44px-Touch/`minmax(0,1fr)` geerbt — 390 px kein Overflow.

---

## 5. Testdaten & Fixtures

- **Makro-Seed** (Konstante, EINE Quelle): `FIT_ZIELE = { kcal:4000, protein:200, fett:125, fettMin:120, fettMax:130, kh:518.75 }` — aus `PLAN_META.ziele` abgeleitet, mit Fettbereich ergänzt. Wird von Unit- und E2E-Tests gemeinsam referenziert.
- **Verpackungs-Fixture**: `{ zutat:"Reis", bedarf:1700, pack:1000 }` → erwartet `{ packungen:2, gekauft:2000, ueberschuss:300 }` (Leitfall U27/S11).
- **Zyklus-Fixture**: `ZYKLUS`/`REZEPTE`/`EINKAUF_A|B`/`MEAL_PREP` aus `apps/health/ernaehrung/data/ernaehrungsplan.ts` direkt importieren (nicht kopieren) → Daten-Wächter-Tests (14 Tage, je ~4000 kcal, Codes B1–S3, 40/37 Einkaufspositionen, 5 Prep-Zeilen) als Gegenprüfung.
- **DB-Fixture**: `createDefaultDB()` + gezielte Seeds (Gewichts-Reihe, Gym-Logs) je Auswertungstest.
- **Unabhängige Gegenprüfung** (Chronik-Muster, Multi-Agent-Wellen): kritische Sollwerte (Kalorienformel, Rest-KH, Verpackung, Volumen) zusätzlich per Handrechnung im Test hart pinnen, um selbstkonsistente Fehler zu fangen.

---

## 6. Offene Punkte (zu entscheiden — nicht Teil der Abnahme, aber testrelevant)

- **Entschieden:** Kernzustand liegt in `db.redOs.fitness`; Health-Zeitreihen
  und Gym-Logs bleiben Adapterquellen. Reiner UI-Zustand darf gerätelokal sein.
- **Entschieden:** genau ein registrierter Tab `fitness`; Unteransichten müssen
  trotzdem echte Hash-Deep-Links und History erhalten.
- **Entschieden:** bestehendes `db.redOs.gym.logs`/`GymService` bleibt
  Trainingslog-Quelle, bis eine explizite Session-Migration beschlossen ist.
- **(offen/zu entscheiden)** Finance-Rückreferenz: additives `refModul?`/`refId?` an `FinanzEintrag` (Idempotenz `eintraege.some(e=>e.refId===…)`) vs. Übernahme-Flag im Fitness-Einkauf. Test S21 hängt an dieser Wahl.
- **Entschieden:** `CURRENT_DB_VERSION = 2` und eine idempotente Migration sind
  vor Phase 3 Abnahmebedingung; Selbstheilung allein genügt dem Auftrag nicht.
- **(zu verifizieren)** Reproduzierbarkeits-Lücke: Excel→TS-Konvertierung des Plans ist nicht als Skript committet — falls Fitness weitere Plandaten aus xlsx zieht, Skript unter `tools/fitness/xlsx-zu-json.py` nachreichen (Muster `tools/lexikon/`). Nicht Teil der Test-Abnahme, aber Voraussetzung für reproduzierbare Fixtures.
- **Verifiziert:** xlsx und PDF liegen im Repo; die PDF enthält exakt acht
  Rezeptseiten. Importtests bleiben offen, weil der Importservice noch fehlt.

---

## 7. Zusammenfassung Abnahme

RED Fitness gilt als abgenommen, wenn:

1. Alle Unit-Tests (§2, U1–U56) grün — insbesondere U2 (Rest-KH 518,75), U3/U4 (Fettbereich 120–130), U27 (Reis 1700 g→2 Pack/300 g), U11 (14× ~4000 kcal), U39 (Import-Rollback atomar).
2. Alle 24 E2E-Szenarien (§3, S1–S24) ohne JS-Exception, Desktop + 390 px.
3. Alle Regressionsbereiche (§4.1–4.9) unverändert grün — 5 bestehende Kern-Flows + Fitness-KI-tabu-Nachweis (S24/§4.7).
4. `tsc -b`+`oxlint`=0, `vitest run` grün, `vite build`→`react/` committet, SW `v51`, `smoke.mjs` Exit 0, `check-structure.mjs` 0 Verstöße.

Erst wenn alle vier Blöcke grün sind, ist die **vollständige Modulabnahme**
erfüllt und das Modul deploy-bereit. Der reine PHASE-0-Dokumentationsaudit ist
davon getrennt; Merge nach `main` bleibt an die explizite Nutzer-Ansage
„live/deploy“ gebunden.
