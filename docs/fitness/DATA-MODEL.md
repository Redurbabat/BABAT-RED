# Datenmodell — RED Fitness

> PHASE 0 · Planungsdokument · Stand 2026-07-25 · Basis `origin/main`
> `69f587de1a6fc2b75c83effc813a6f725d901d74`. Keine zweite App, keine
> neue DB, keine neue Auth. Ältere Zieltabellen bleiben als Ausbauvertrag
> erhalten; der folgende Block beschreibt den verifizierten Code-Stand.

---

## Audit-Ergebnis: implementiert, aber noch nicht migrationsfest

**Implementiert:** `RedOs.fitness?: FitnessState`, interner
`FitnessState.version = 1`, deterministischer Seed, selbstheilender
`FitnessState`-Service, Zod-Randschemas, Health-Adapter und die vollständigen
Top-Level-Collections aus `models/fitness.ts`. Ein globaler
`CURRENT_DB_VERSION`-Sprung wurde nicht vorgenommen.

**Abnahme-Lücken**

- `sanitizeFitnessState()` ist exportiert und getestet, aber nicht in
  `readStoredDb`, Datenkontrolle-, Dashboard- oder Cloud-Restore verdrahtet.
- `leseFitness()` kopiert nur Top-Level, `settings` und `profile`; alle Arrays
  bleiben Referenzen auf den Store. Sortieren oder Pushen auf einem vermeintlichen
  Read-Modell kann die DB ohne `update()` verändern.
- Drei Zielmarker konkurrieren:
  `NutritionGoal.aktiv`, `settings.aktivesZielProfilId` und
  `profile.aktivesZielProfilId`; `aktivesZiel()` berücksichtigt nur `aktiv`.
- `FitnessSettings.kiFreigabe` ist keine synchronisierte Quelle von
  `ConsentService.health` und darf nicht als Berechtigungsnachweis verwendet werden.
- `MealPlanTemplateDay` ist typisiert, aber es gibt keine persistierbare
  `mealPlanTemplateDays`-Collection. `fitnessSavedViews` ist ebenfalls nicht
  implementiert.
- `FitnessSource`/`FitnessImportJob.quelle` kennen PDF nicht; mehrere
  persistierte Typen tragen nicht den dokumentierten gemeinsamen
  `FitnessEntity`-Rumpf. Jobmodell und Import-Spec sind noch nicht kompatibel.
- `MealCompletionLog.done` bildet teilweise/übersprungen/Undo-Historie nicht
  ab; Mengenlogik kennt Reservierungen, das Persistenzmodell aber nicht.
- `FitnessProfile` spiegelt Größe/Zielgewicht aus Health und `DailyCheckin`
  überlappt mit `WohlService`. Diese Felder werden vor Phase 3 auf Adapter/
  Referenzen statt parallele Wahrheiten reduziert.
- Der Auftrag verlangt eine neue Datenversion, idempotente Migration,
  Migrationsprotokoll und mindestens zwei Legacy-Zustände. Diese Abnahme ist mit
  `CURRENT_DB_VERSION = 1` und reiner Selbstheilung noch nicht erfüllt.

**Migrationsentscheidung für die nächste Welle**

1. Ein versioniertes, einheitliches `BackupEnvelope` für Dashboard,
   Datenkontrolle und Cloud definieren; Legacy-Parser für `.db`, `.daten` und
   nackte DB erhalten.
2. Vor Replace **und** Merge einen Snapshot erstellen. Merge-Semantik für jede
   Fitness-Collection explizit nach stabiler ID festlegen; Arrays nie pauschal ersetzen.
3. `CURRENT_DB_VERSION = 2` mit idempotentem Fitness-Migrator und Protokoll
   ausführen, bevor Views lesen; mindestens „DB ohne Fitness“, zwei historische
   DB-Formen, „Fitness v1/partiell korrupt“ und „bereits migriert“ testen.
4. Restore anschließend zentral validieren und tief kopierte Read-Modelle liefern.
   Keine Migration darf Nutzerfelder löschen.

---

## 0. Grundsatzentscheidung: WO liegen die Fitness-Daten?

**Entscheidung: EIN Teilbaum `db.redOs.fitness.*` im Haupt-Store**, selbstheilend über das bestehende `ros(db)`/`leseRedOs(db)`-Muster (`app/src/database/redOsState.ts:35` bzw. `:29`). Geschrieben wird via `update(db => …)` (`store.ts:114`) ausschließlich über `ros(db)` (in-place); niemals über `leseRedOs(db)` (das gibt eine Kopie zurück → Writes verpuffen — belegter Bug-Fuß im Audit).

Begründung (grounded aus dem data-store-Audit — die drei realen Speicherorte):

| Ort | Migrations-/Backup-fähig? | Im Voll-JSON-Backup? | Im KI-Datenpaket? | Eignung für Fitness-Kerndaten |
|---|---|---|---|---|
| (1) Haupt-DB-Top-Key (z. B. `db.gesundheit`) | ja (`deepMerge(createDefaultDB(), …)`, `store.ts:34`) | ja (`DashboardBackup.tsx:54` exportiert gesamtes `db`) | nur `gesundheit.json` **opt-in** (`DatenpaketExport.ts`) | für die **Adapter-Felder** (Gewicht/Wasser/… bleiben dort) |
| **(2) `db.redOs.<key>` (selbstheilend je Service)** | **ja** (Teil von `meinOrganizer_v4`) | **ja** (in `db.redOs`) | **nein — `redOs` ist TABU** (`DatenpaketExport.ts:11-15`) | **✅ gewählt für alle NEUEN Fitness-Daten** |
| (3) freistehender `redOs.<key>`-localStorage (z. B. `redOs.ernaehrungEinkauf`) | nein | **nein** (nicht im `db`-JSON) | nein | nur für **gerätelokalen UI-Zustand** (Ansicht/Häkchen) |

Warum (2) und nicht (1) oder (3):

- **KI-tabu „by design":** `db.redOs` wird vom Datenpaket-Export **nie** ausgeschrieben (Kommentar `DatenpaketExport.ts:11-15,75`). Damit ist die Anforderung „Fitnessdaten KI-tabu ohne explizite Freigabe" **strukturell** erfüllt, ohne eine neue Ausschluss-Regel zu erfinden. Zusätzlich läuft jede aktive KI-Übergabe durch `darfAnKi(db, kat)` (`ConsentService.ts:53`) — siehe §4.
- **Backup vorhanden, aber mit zwei Schutzklassen:** Fitness liegt im E2E-Cloud-Backup (`CloudService.encryptDb` verschlüsselt die **komplette** `db` mit PBKDF2 250 000 / AES-GCM-256) und im IndexedDB-Auto-Snapshot (`autoBackup.ts`, gesamtes `localStorage[STORAGE_KEY]`). Der Auto-Snapshot und manuelle JSON-Exporte sind derzeit nicht verschlüsselt.
- **Migrationsfähig:** Im Gegensatz zu (3) ist der Teilbaum von der Migrations-Pipeline erfasst (`migrations.ts`).
- **(3) nur für Ephemeres:** freistehende `redOs.<key>` sind gerätelokal und **nicht** im Backup/Datenpaket — passt für „welche Ansicht ist aktiv", „welche Einkaufs-Häkchen" (Muster `redOs.ernaehrungEinkauf`), aber nicht für Trainings-/Ernährungs-Historie.

**Wichtige Selbstheilungs-Einschränkung (grounded):** `createDefaultRedOs()` (`schema.ts:1833-1855`) setzt nur ~19 Kernfelder; `vervollstaendigeInPlace` füllt nur diese auf. `redOs.fitness` steht dort **nicht** → es muss (wie `gym`, `ops`, `music`) **je Service selbstheilend** angelegt werden. Muster:

```ts
// app/src/apps/health/fitness/services/FitnessState.ts
export function fitnessState(db: DB): FitnessState {      // Writes → ros(db)
  const r = ros(db);                                       // in-place, redOsState.ts:35
  if (!r.fitness) r.fitness = createDefaultFitness();
  vervollstaendigeFitnessInPlace(r.fitness);               // füllt fehlende Sub-Keys
  return r.fitness;
}
export function leseFitness(db: DB): FitnessState {         // nur Lesen (Kopie)
  return { ...createDefaultFitness(), ...(leseRedOs(db).fitness ?? {}) };
}
```

**Ausnahme (offen/zu entscheiden):** Falls RED Fitness als eigenständige „App" (App-Modus) einen migrierbaren Top-Key rechtfertigt, wäre `db.fitness` als neuer DB-Top-Key eine Alternative — aber das erzwingt einen echten `CURRENT_DB_VERSION`-Sprung und verliert den automatischen Datenpaket-Ausschluss. Empfehlung: bei `db.redOs.fitness` bleiben.

---

## 1. Gemeinsame Felder-Konvention (alle neuen Entitäten)

Jede neue Fitness-Entität trägt einen einheitlichen Rumpf. Zeitstempel als **ISO-8601-String** (kein `Date`-Objekt — muss JSON-serialisierbar bleiben, `store.ts:104`).

```ts
interface FitnessEntity {
  id: string;                 // uid() aus store.ts:39 (Zeit-Präfix + 5 Zufallszeichen)
  createdAt: string;          // ISO, new Date().toISOString()
  updatedAt: string;          // ISO, bei jeder Mutation gesetzt
  archivedAt?: string | null; // Soft-Delete statt Hard-Delete (Papierkorb-kompatibel)
  sourceType: FitnessSource;  // aktuell inkl. "import-xlsx" | "import-csv"; Ziel zusätzlich "import-pdf"
  sourceReference?: string;   // z. B. "mealplan-4000-2026", Excel-Zellbezug, Bridge-Präfix
  importJobId?: string;       // FK → fitnessImportJobs.id, wenn per Import erzeugt
}
```

**Konventionen:**
- **Datumsschlüssel für Zeitreihen:** `date: string` als `"YYYY-MM-DD"` über **`iso(new Date())` aus `utils/date`** (lokale Tagesgrenze — Leit-Kommentar an `iso()`; NIE `getDate()`/UTC-Mix). Belegt: `ErnaehrungService` nutzt `iso()`, `GesundheitService`/`ChallengeService`/`LexisService` ebenfalls.
- **Tages-Aggregat vs. Einzelereignis:** Für **mehrere Ereignisse pro Tag** (Sätze, Mahlzeiten, Wasser-Schlucke) → `{ id, date, … }`-Muster (wie `gewicht`/`blutdruck`). Für **echte Tages-Aggregate ohne Einzelidentität** → `date` als Schlüssel ohne `id` (wie `wasser` `{date, ml}`, `schritte` `{date, n}`).
- **Referenzen als String-FKs** (`recipeId`, `ingredientId`), aufgelöst zur Laufzeit — keine verschachtelten Objekte duplizieren (Normalisierung, damit ein Rezept nicht in jeder Mahlzeit kopiert liegt).
- **Löschen = Soft-Delete** (`archivedAt` setzen) + optional Übergabe an den bestehenden Papierkorb (`PapierkorbService.inPapierkorb(typ, titel, objekt)`, `redOs.papierkorb`, Cap 30/30 T) → generischer Restore vorhanden. Neue `KORB_TYPEN`-Einträge additiv ergänzen (offen/zu entscheiden, welche Fitness-Typen restore-fähig sein sollen).
- **`uid()`-Kollisionshinweis (grounded):** `uid()` ist bei Bulk-Erzeugung im selben ms theoretisch kollisionsgefährdet. Beim Seed-/Import-Bulk (z. B. 14 Zyklustage × N Slots) einen Zähler-Suffix anhängen (`${uid()}-${i}`) oder deterministische Ids nach Bridge-Muster (`mahlzeit_<datum>`) verwenden.

---

## 2. Zahlen-Präzision (Makros & Geld)

**Grounded-Ziel-Seed (PLAN_META.ziele, `data/ernaehrungsplan.ts`):** `kcal 4000, protein 200, fett 125, kh 518.75`. Gegenprobe der Formel `kcal = P·4 + KH·4 + F·9`: `200·4 + 518.75·4 + 125·9 = 800 + 2075 + 1125 = 4000` ✓. Fett-Zielband 120–130 g (Anzeige-Toleranz), Meal-Prep So+Mi.

**Regeln:**
- **Makros/Kalorien intern EXAKT als Zahl** (Gramm mit Dezimalstellen, z. B. `518.75`, `protein: 37.5`). **Rundung ausschließlich in der Anzeige** (`Math.round` / `toFixed(1)` in der View, nie im gespeicherten Wert). Verhindert kumulierte Rundungsfehler beim Aufsummieren von Mahlzeiten (Muster: `Zyklustag.summe` wird aus den exakten Positions-Makros gerechnet).
- **Eine kanonische kcal-Formel** als reine Funktion (`FitnessMakroService.kcalAus(p, kh, f) = p*4 + kh*4 + f*9`). Kein zweites hartes kcal-Feld ohne Ableitungspflicht; wo kcal gespeichert wird (Seed-Import), ist es Cache und muss zur Formel passen (Import-Warnung bei Abweichung > Toleranz → `fitnessImportWarnings`).
- **Geld immer in Rappen als Ganzzahl** (`preisRappen: number`, integer). Keine Float-Franken speichern (verhindert `0.1+0.2`-Drift). Umrechnung `chf = rappen/100` nur zur Anzeige. **Konsistenz mit Finance:** `FinanzEintrag.betrag` ist zwar `number` in Franken (`schema.ts:76`), aber die **Übernahme** rechnet an der Grenze `betrag: rappen/100` (siehe §4 Finance-Bridge). Fitness-internes Geld (Einkaufspreise, Pantry-Wert) bleibt in Rappen.
- **Mengen mit Einheit:** `menge: number` + `einheit: string` getrennt (Muster `EinkaufPos {name, menge, einheit, hinweis}`). Umrechnungen (g↔kg, ml↔l) nur in reinen Service-Funktionen, nicht im Speicher.

---

## 3. Zod-Schemas an den Datenrändern

**Entschieden:** Zod ist vorhanden und wird an Datenrändern eingesetzt.
`fitnessSchemas.ts` enthält erste Input-Schemas und einen Top-Level-Sanitizer.
Vor Phase 3 fehlen noch vollständige Entity-Schemas sowie die zentrale
Verdrahtung in `readStoredDb` und alle Restore-/Importpfade.

Validierung **nur an den Rändern**, nicht im Hot-Path:
- **Import** (xlsx→TS-Asset zur Build-Zeit, CSV zur Laufzeit): jede Zeile gegen `zRecipe`, `zIngredient`, `zMealSlot` etc. → Fehler landen in `fitnessImportWarnings`, gültige Zeilen werden übernommen (Teil-Import wie `importiereCsv` mit Kappe).
- **Backup-Restore / Cloud-Restore:** `fitnessState()` validiert den geladenen Teilbaum defensiv; unbekannte/kaputte Felder werden auf Default geheilt (Muster `heileListen`), **nie hart geworfen**.
- **Migration:** `MIGRATIONS[2]` validiert vor Transformation.
- **Adapter-Grenze:** beim Lesen aus `db.gesundheit.*` defensiv gegen fehlende Arrays guarden (Health-Views iterieren teils ungeguarded → ggf. `heileListen` erweitern, siehe §6).

Schema-Module unter `app/src/apps/health/fitness/schema/` (rein, testbar mit Vitest; Muster: reine Service-Tests + `fakeRng`).

---

## 4. ADAPTER statt Duplikat (Quelle der Wahrheit bleibt bestehend)

**Grundregel:** RED Fitness legt für bereits getrackte Größen **keine Parallelquelle** an, sondern liest/ergänzt die bestehenden `db.gesundheit`-Felder (belegt als einzige Quelle der Wahrheit im health-Audit — GesundheitView/HealthOsService/GesundheitWoche lesen alle dieselben Arrays).

| Fitness-Sicht | Echte Quelle der Wahrheit | Feld/Struktur (schema.ts) | Adapter liest über | Adapter schreibt über |
|---|---|---|---|---|
| Gewicht | `db.gesundheit.gewicht` | `GewichtEintrag {id, date, kg}` (`:1511`) | `GesundheitService` (Array) | `addGewicht(kg, date)` (`GesundheitService.ts:90`) |
| Wasser | `db.gesundheit.wasser` | `WasserEintrag {date, ml}` **ohne id**, mehrere/Tag summiert (`:1537`) | `wasserStreak`/Summe je `date` | `addWasser(ml)` (`GesundheitService.ts:48`) |
| Schlaf | `db.gesundheit.schlaf` | `SchlafEintrag {id, date, ein, auf, einH…aufM, qual}` (`:1517`) | `schlafStunden(s)` — **EINE Quelle: `GesundheitService.ts:122`** (nicht das Duplikat in `HealthOsService.ts:19`) | `addSchlaf(date, ein, auf, qual)` (`:108`) |
| Blutdruck | `db.gesundheit.blutdruck` | `BlutdruckEintrag {id, date, sys, dia, puls}` (`:1529`) | Array | `addBlutdruck` (`:127`) |
| Schritte | `db.gesundheit.schritte?` | `SchrittEintrag {date, n}` Upsert 1/Tag (`:1575`) | `schritteHeute(db)` (`:85`) | `setSchritte(n)` (`:75`) |
| Körpergröße/BMI | `db.gesundheit.groesse?`, `gewichtZiel?` | `number` (`:1573-1574`) | `calcBMI(groesseCm, kg)` — **einzige Quelle** (`:139`) | `setGewichtZiel` (`:102`) |
| Kraft-Logs | `db.redOs.gym.logs` | `GymLog {id, datum, uebungId, gewicht, wdh, saetze}` (`:536`) | `GymService.leseGymLogs`/`bestwert`/`gymWochenStatistik` | `addGymLog(uebungId, gewicht, wdh, saetze)` |

Deshalb sind die Fitness-„Tabellen" `weightEntries`, `waterEntries`, `bodyMeasurements`(nur der Nicht-Gewicht-Teil), `exercises`/`exerciseSets`(Kraft) **Adapter-Views**, keine eigenen Stores — siehe die Kennzeichnung `[ADAPTER]` in §7.

**Wasser-Ziel-Vereinheitlichung (grounded-Bug):** Das Tagesziel steht divergent bei `2000 ml` (`wasserStreak`, `GesundheitService.ts:68`) vs. `3000 ml` (`HealthOsService.WASSER_ZIEL:16`) vs. teils 2000 in Dashboard-Widgets. RED Fitness **darf keine vierte Konstante** einführen. Plan: das Wasserziel wird zu einem **`nutritionGoals.wasserZielMl`-Wert** (Default aus dem aktiven Ziel-Profil; Seed 2000 ml, offen/zu entscheiden ob 3000), und die Fitness-Aggregation liest ausschließlich diesen. Konsolidierung der bestehenden Divergenz ist ein separater, additiver Fix (in der 500er-Liste vormerken), damit Anzeigen nicht widersprechen.

**KI-Gate an der Ausgabe:** Jede optionale KI-Übergabe von Fitness-Kontext läuft durch `darfAnKi(db, "health")` (`ConsentService.ts:53`). **Entscheidung:** Fitness nutzt die **bestehende** Consent-Klasse **`health`** — **kein** neuer Consent-Typ im MVP. `health` ist **Default `false`** (opt-in) und erfüllt „KI-tabu ohne explizite Freigabe" (im Gegensatz zu `aiExtern`/`finanzen`, die Default `true` sind). Eine eigene Consent-Klasse `fitness` in `ConsentStand` wird **nicht** eingeführt (kein neues Consent-Enum).

---

## 5. Die Datenbereiche im Überblick (Speicherort-Legende)

- **`redOs.fitness.<key>`** = neuer selbstheilender Teilbaum im Haupt-Store (Backup + KI-tabu). Default.
- **[ADAPTER]** = keine eigene Speicherung, liest/schreibt bestehende `db.gesundheit`/`db.redOs.gym`-Felder.
- **[ASSET]** = großes statisches Datenpaket (Build-Zeit, wie `ernaehrungsplan.ts` bzw. Lexikon-JSON, Regel 10) — **nicht** in localStorage.
- **[GERÄTELOKAL]** = freistehender `redOs.<key>`-localStorage (nur UI-Zustand, nicht im Backup).
- **[BRIDGE]** = kein eigener Store; deduplizierender Mutator schreibt in bestehende Fremd-Bereiche (`db.kalender`, `db.einkaufsliste`, `db.rezepte`, `db.finanzen.eintraege`).

---

## 6. Migration

**Ausgangslage (grounded):** `CURRENT_DB_VERSION = 1` (`migrations.ts:3`), aktuell nur `migrateToV1` (setzt bloß `schemaVersion:1`, keine echte Transformation). Newer-than-current wird **nie downgegradet** (`migrations.ts:39-41`). Migrations-Backup unter `babatred.migration-backup.v{from}-to-v{to}` (übersprungen bei `raw.length > 1_500_000`).

**Plan RED Fitness:**
1. **Ist-Stand:** `redOs.fitness` wird selbstheilend angelegt. Das erklärt,
   warum der technische Start ohne Versionssprung funktioniert, ist aber keine
   vollständige Migrations-/Restore-Abnahme.
2. **Vor Phase 3 verpflichtend:** `CURRENT_DB_VERSION` auf 2 und
   `MIGRATIONS[2]` additiv ergänzen. Regeln: **idempotent**, keine
   Feldlöschung, kein stilles Überschreiben, unbekannte Felder erhalten,
   Migrationsprotokoll ohne sensible Nutzwerte, Fallback auf Originalzustand.
3. **Seed-Übernahme des bestehenden Ernährungsplans:** Der 4000-kcal-Plan bleibt **[ASSET]** (`data/ernaehrungsplan.ts`, statisch). Die Migration importiert **nicht** die Plan-Daten in `redOs.fitness` (keine Datenmengen in localStorage). Nur **Nutzer-Instanzdaten** (welcher Plan aktiv, welche Mahlzeiten als „gegessen" geloggt) landen in `redOs.fitness`. Idempotenz-Marker `fitness.seededPlanId = "mealplan-4000-2026"`, damit ein erneuter Boot nicht doppelt seedet.
4. **Fallback bei kaputtem/fehlendem Teilbaum:** `leseFitness` liefert `createDefaultFitness()`; `fitnessState` heilt in-place. Kein Wurf, keine weiße Seite (Muster `readStoredDb`/`heileListen`).
5. **`heileListen`-Erweiterung (offen/zu entscheiden):** Falls Fitness-Views neue `db.gesundheit`-Unterlisten ungeguarded iterieren, entsprechende Arrays in `heileListen(db)` (`store.ts:23`) aufnehmen — sonst crasht Altdaten-Load (belegtes Muster: `noten=[]`, `checks=[]`).
6. **Ernährungs-Migration/Verschmelzung:** Der bestehende Häkchen-Store `redOs.ernaehrungEinkauf` [GERÄTELOKAL] bleibt unverändert nutzbar; RED Fitness **doppelt ihn nicht**, sondern liest ihn weiter über `ErnaehrungService.leseHaken()`. Der Ernährungs-Bereich wird **eingegliedert**, nicht ersetzt (Anforderung: nicht doppeln).

---

## 7. Datenbereiche im Detail

Reihenfolge wie im Auftrag. Je Bereich: **Zweck · Kern-Felder · WO gespeichert**. Alle neuen Entitäten erben den Rumpf aus §1.

### 7.1 `fitnessProfile`
- **Zweck:** Personenbezogene Basiswerte für Berechnungen (Grundumsatz, BMI, Zielkalorien).
- **Kern-Felder:** `geschlecht?`, `geburtsjahr?`, `groesseCm?` *(spiegelt `db.gesundheit.groesse`)*, `aktivitaetslevel?`, `zielgewichtKg?` *(spiegelt `db.gesundheit.gewichtZiel`)*, `grundumsatzKcal?` (abgeleitet), `aktivesZielProfilId` → `nutritionGoals.id`.
- **WO:** `redOs.fitness.profile` (Einzelobjekt). `groesseCm`/`zielgewichtKg` sind **[ADAPTER]** auf `db.gesundheit` — nicht doppelt gepflegt, Schreiben über `setGewichtZiel`/Größe-Mutator.

### 7.2 `nutritionGoals`
- **Zweck:** Makro-/Kalorienziele (versionierbar, mehrere Profile: „Aufbau 4000", „Definition …").
- **Kern-Felder:** `id`, `name`, `kcal:number`, `proteinG:number`, `fettG:number`, `khG:number`, `fettMinG?`, `fettMaxG?`, `wasserZielMl:number`, `aktiv:boolean`, `gueltigAb?`. Seed = PLAN_META.ziele = `{kcal 4000, protein 200, fett 125, kh 518.75}` (kein Fettband-Feld in PLAN_META). Das Fett-Zielband 120–130 g ist eine **additive** Erweiterung des Fettziels über die Felder `fettMinG 120`/`fettMaxG 130` — es stammt **nicht** aus `PLAN_META.ziele`. `wasserZielMl 2000` *(offen)*.
- **WO:** `redOs.fitness.nutritionGoals` (Array; genau eines `aktiv`). Werte **exakt** (kein Runden).

### 7.3 `ingredients`
- **Zweck:** Zutaten-Stammdaten mit Nährwerten je 100 g/ml.
- **Kern-Felder:** `id`, `name`, `kategorieId` → `ingredientCategories.id`, `proteinPro100`, `khPro100`, `fettPro100`, `kcalPro100` (Cache, = Formel), `standardEinheit`, `preisRappenProEinheit?`.
- **WO:** großer Stamm → **[ASSET]** (`data/fitnessZutaten.ts`, Build-Zeit); nutzerergänzte Zutaten → `redOs.fitness.ingredients`. Merge-View vereint beide (Muster Lexikon Basis+persönlich).

### 7.4 `ingredientCategories`
- **Zweck:** Gruppierung (Milchprodukte, Fleisch, Getreide …) für Einkauf/Filter.
- **Kern-Felder:** `id`, `name`, `icon?`, `sort?`.
- **WO:** klein → `redOs.fitness.ingredientCategories` (Seed) bzw. inline **[ASSET]**.

### 7.5 `recipes`
- **Zweck:** Rezepte mit aggregierten Makros. Baut auf bestehendem `Rezept`-Interface auf (`ernaehrungsplan.ts`: `{code, kategorie, name, zutaten:string[], zubereitung, protein, kh, fett, kcal, obstGemuese, quelle}`).
- **Kern-Felder:** `id`, `code?`, `name`, `kategorie`, `zubereitung`, `portionen`, aggregiert `proteinG/khG/fettG/kcal` (aus `recipeIngredients` gerechnet, exakt), `obstGemuese?`, `quelle?`.
- **WO:** Seed-18-Rezepte → **[ASSET]** (bestehend, nicht kopieren). Nutzerrezepte → `redOs.fitness.recipes`. **Übernahme in `db.rezepte`** nur per Klick über **[BRIDGE]** `rezepteUebernehmen` (bestehend, `ErnaehrungBridge.ts`, dedup).

### 7.6 `recipeIngredients`
- **Zweck:** Normalisierte Zuordnung Rezept↔Zutat mit Menge (ersetzt den freien `zutaten:string[]` schrittweise für rechenbare Makros).
- **Kern-Felder:** `id`, `recipeId`, `ingredientId`, `menge:number`, `einheit`.
- **WO:** `redOs.fitness.recipeIngredients` (Nutzerrezepte) bzw. **[ASSET]** für Seed-Rezepte. Bestehende `Rezept.zutaten:string[]` bleiben als Freitext-Fallback erhalten (kein Datenverlust).

### 7.7 `mealPlanTemplates`
- **Zweck:** Wiederverwendbare Planvorlagen (der 14-Tage-4000-kcal-Zyklus ist die erste Vorlage).
- **Kern-Felder:** `id` (Seed `"mealplan-4000-2026"`), `name`, `zyklusTage:number` (14), `zielProfilId`, `startDatum?`, `endDatum?`, `mealPrepTage:string[]` (So/Mi). Seed aus `PLAN_META` (`titel, start 2026-07-23, ende 2026-12-31, zyklusTage 14`).
- **WO:** Vorlage-Definition **[ASSET]**; Nutzer-eigene Vorlagen `redOs.fitness.mealPlanTemplates`.

### 7.8 `mealPlanTemplateDays`
- **Zweck:** Die 14 Zyklustage der Vorlage (Muster `Zyklustag {tag, fokus, mahlzeiten[], summe}`).
- **Kern-Felder:** `id`, `templateId`, `zyklusTag:1..14`, `fokus`, `summe:{proteinG,khG,fettG,kcal,obstGemuese}` (exakt).
- **WO:** **[ASSET]** (`ZYKLUS`, bestehend). Zyklus-Rechnung `zyklusTag(datum) = ((diff%14)+14)%14+1` bereits in `ErnaehrungService` — wiederverwenden.

### 7.9 `mealPlanDays`
- **Zweck:** Konkreter Kalendertag einer aktiven Planinstanz (Zuordnung Datum → Zyklustag) — die **Nutzer-Instanz** über der Vorlage.
- **Kern-Felder:** `id`, `templateId`, `date` (ISO, `iso()`), `zyklusTag`, `abgeschlossen?`.
- **WO:** `redOs.fitness.mealPlanDays`. **Kalender-Übernahme** per Klick über **[BRIDGE]** Modell B, stabile Id `fitness_mealprep_<datum>` bzw. weiterhin `mahlzeit_<datum>` (bestehend) — echte, editier-/löschbare `KalenderEvent` (`db.kalender`), dedup gegen `new Set(db.kalender.map(e=>e.id))`. **NICHT** in `SYNTH_PREFIXES` eintragen (soll editierbar bleiben).

### 7.10 `mealSlots`
- **Zweck:** Mahlzeit-Positionen eines Tages (Frühstück/Lunch/Dinner/Snack/Makro-Finisher). Muster `Mahlzeit {position, code, name, zutaten[], protein, kh, fett, kcal, obstGemuese, prep}`.
- **Kern-Felder:** `id`, `mealPlanDayId`, `position`, `code` (z. B. `B1`, `MF`), `name`, `recipeId?`, `proteinG/khG/fettG/kcal` (exakt), `prep?`.
- **WO:** Vorlagen-Slots **[ASSET]**; abweichende Instanz-Slots (Nutzer ändert eine Mahlzeit) → `redOs.fitness.mealSlots`.

### 7.11 `mealEntries`
- **Zweck:** **Verzehr-Log** — was der Nutzer tatsächlich gegessen hat (heute im Ernährungsmodul **nicht vorhanden**: „ernaehrung zeigt nur Soll, trackt nichts zurück" — echte Lücke).
- **Kern-Felder:** `id`, `date` (ISO), `mealSlotId?` (oder frei), `recipeId?`, `ingredientId?`, `menge?`, `proteinG/khG/fettG/kcal` (exakt), `quelle` (`plan`|`frei`).
- **WO:** `redOs.fitness.mealEntries` (Einzelereignisse/Tag → `{id,date,…}`-Muster). Grundlage für Ist-vs-Soll-Makrobalance.

### 7.12 `mealCompletionLogs`
- **Zweck:** Schnell-Abhaken „Mahlzeit erledigt" ohne Detail-Log (leichtgewichtiger als `mealEntries`).
- **Kern-Felder:** `id`, `date`, `mealSlotId`, `done:boolean`, `zeit?`.
- **WO:** Kern-Historie `redOs.fitness.mealCompletionLogs`. **Alternativ/ergänzend** die bestehenden Einkaufs-Häkchen bleiben **[GERÄTELOKAL]** (`redOs.ernaehrungEinkauf`). (offen/zu entscheiden: ob Mahlzeit-Häkchen backup-relevant sind oder gerätelokal genügen.)

### 7.13 `groceryLists`
- **Zweck:** Einkaufslisten-Instanz je Planwoche (A = Zyklustag 1–7, B = 8–14). Muster `EINKAUF_A/B` + `einkaufFuer(datum)`.
- **Kern-Felder:** `id`, `woche:"A"|"B"`, `zeitraumVon/Bis`, `templateId`.
- **WO:** Definition **[ASSET]** (`EINKAUF_A/B`, 40/37 Positionen). **Übernahme in `db.einkaufsliste`** per Klick über **[BRIDGE]** `einkaufAufListe` (bestehend, dedup `name.toLowerCase()`, Feldnamen `{id,name,menge,kat,done}`).

### 7.14 `groceryListItems`
- **Zweck:** Einzelpositionen. Muster `EinkaufPos {name, menge, einheit, hinweis}`.
- **Kern-Felder:** `id`, `groceryListId`, `name`, `menge:number`, `einheit`, `hinweis?`, `ingredientId?`, `preisRappen?`, `gekauft:boolean`.
- **WO:** Vorlagen-Positionen **[ASSET]**; Häkchen-Zustand **[GERÄTELOKAL]** (`redOs.ernaehrungEinkauf`-Muster) ODER `redOs.fitness.groceryChecks`. Übernahme in `db.einkaufsliste` via Bridge.

### 7.15 `pantryItems`
- **Zweck:** Vorratshaltung (was ist zu Hause vorhanden) — für Meal-Prep-Restmengen. Analog `db.gesundheit.medikamente {vorrat, proTag}` als Vorbild.
- **Kern-Felder:** `id`, `ingredientId`, `name`, `mengeVorhanden:number`, `einheit`, `mindestMenge?`, `ablaufDatum?`.
- **WO:** `redOs.fitness.pantryItems`.

### 7.16 `pantryTransactions`
- **Zweck:** Zu-/Abgänge des Vorrats (Einkauf +, Verbrauch −) → Bestand ableitbar/prüfbar.
- **Kern-Felder:** `id`, `pantryItemId`, `date`, `delta:number` (+/−), `grund` (`einkauf`|`verbrauch`|`korrektur`), `refId?` (z. B. `mealEntry`).
- **WO:** `redOs.fitness.pantryTransactions`. `pantryItems.mengeVorhanden` = Cache über Transaktionen (Muster Kredit-Restschuld = abgeleitet).

### 7.17 `mealPrepSessions`
- **Zweck:** Meal-Prep-Termine (So/Mi) mit Aufgabenblock. Muster `MealPrepZeile {zeitpunkt, fuerTage, kohlenhydrat, protein, gemuese, ablauf}` (5 bestehende Zeilen).
- **Kern-Felder:** `id`, `date` (ISO), `zeitpunkt`, `fuerTage:string[]`, `abgeschlossen?`.
- **WO:** `redOs.fitness.mealPrepSessions`. **Kalender-Termin** per Klick über **[BRIDGE]** Modell B, stabile Id `fitness_prep_<datum>`, `recur:"weekly"`/`recurUntil` für wiederkehrende Prep-Slots (weniger DB-Volumen, driftfrei via `expandEvents`).

### 7.18 `mealPrepTasks`
- **Zweck:** Einzel-Schritte einer Prep-Session (aus `ablauf`).
- **Kern-Felder:** `id`, `sessionId`, `text`, `done:boolean`, `sort?`.
- **WO:** `redOs.fitness.mealPrepTasks` (oder als `checklist[]` in der Session, Muster `KalenderEvent.checklist {id,text,done}` — Feld heißt **`text`**, nicht `title`).

### 7.19 `weightEntries` **[ADAPTER]**
- **Zweck:** Gewichtsverlauf.
- **Kern-Felder:** wie `GewichtEintrag {id, date, kg}`.
- **WO:** **Keine eigene Speicherung** — liest `db.gesundheit.gewicht`, schreibt via `addGewicht(kg, date)`. Quelle der Wahrheit bleibt Health.

### 7.20 `bodyMeasurements`
- **Zweck:** Umfänge (Taille/Brust/Arm/…), Körperfett-% — im Bestand **nicht** vorhanden → neu.
- **Kern-Felder:** `id`, `date`, `typ` (`taille`|`brust`|`arm`|`kfa`|…), `wertCm?`, `prozent?`.
- **WO:** `redOs.fitness.bodyMeasurements`. Gewicht davon bleibt **[ADAPTER]** auf `db.gesundheit.gewicht` (nicht duplizieren).

### 7.21 `progressPhotos`
- **Zweck:** Fortschrittsfotos (sensibel!).
- **Kern-Felder:** `id`, `date`, `blobRef` (IndexedDB-Key), `notiz?`.
- **WO:** **Metadaten** in `redOs.fitness.progressPhotos`; **Bild-Blobs in IndexedDB** (Muster `redOsDokumente`/`DokumenteService.putFile`, oder eigener Store `redOsFitnessFotos`). Blobs **nie** in localStorage (Quota) und **nie** ins Datenpaket. (offen/zu entscheiden: eigener IDB-Store vs. Wiederverwendung `redOsDokumente`.)

### 7.22 `waterEntries` **[ADAPTER]**
- **Zweck:** Wasseraufnahme.
- **Kern-Felder:** wie `WasserEintrag {date, ml}` (kein `id`, mehrere/Tag summiert).
- **WO:** **Keine eigene Speicherung** — liest/schreibt `db.gesundheit.wasser` via `addWasser(ml)`. Ziel = `nutritionGoals.wasserZielMl` (vereinheitlicht, §4).

### 7.23 `dailyCheckins`
- **Zweck:** Tägliches Selbst-Check-in (Energie/Stimmung/Regeneration). Vorbild `WohlService {datum, stimmung, energie, notiz}`.
- **Kern-Felder:** `id`, `date`, `energie?`, `stimmung?`, `schlafScoreRef?` (aus `db.gesundheit.schlaf`), `notiz?`.
- **WO:** **[ADAPTER] bevorzugt** — wenn deckungsgleich mit `wohl`, `WohlService` wiederverwenden (nicht doppeln). Fitness-spezifische Zusatzfelder → `redOs.fitness.dailyCheckins`. (offen/zu entscheiden: Wohl erweitern vs. eigenes Check-in.)

### 7.24 `trainingPlans`
- **Zweck:** Trainingsprogramme. Bestand: statische `data/trainingsplaene.ts` (gym).
- **Kern-Felder:** `id`, `name`, `ziel`, `tageProWoche`, `workoutIds:string[]`.
- **WO:** Seed-Pläne **[ASSET]** (bestehend); Nutzerpläne `redOs.fitness.trainingPlans`.

### 7.25 `workouts`
- **Zweck:** Einzel-Trainingseinheit (Vorlage oder durchgeführt).
- **Kern-Felder:** `id`, `planId?`, `name`, `date?` (bei Durchführung, ISO), `dauerMin?`, `notiz?`.
- **WO:** `redOs.fitness.workouts`. **Kalender-Übernahme** optional per Klick über **[BRIDGE]** Modell B, Id `fitness_training_<datum>`, `recur:"weekly"` für fixe Trainingstage.

### 7.26 `workoutExercises`
- **Zweck:** Übungen innerhalb eines Workouts (Reihenfolge, Zielsätze).
- **Kern-Felder:** `id`, `workoutId`, `exerciseId`, `sort`, `zielSaetze?`, `zielWdh?`.
- **WO:** `redOs.fitness.workoutExercises`.

### 7.27 `exerciseSets` **[ADAPTER-nah]**
- **Zweck:** Tatsächliche Sätze (Gewicht × Wdh). Bestand: `GymLog {id, datum, uebungId, gewicht, wdh, saetze}` in `db.redOs.gym.logs`.
- **Kern-Felder:** wie `GymLog`. Erweiterung optional (RPE/Pause) additiv.
- **WO:** **Quelle der Wahrheit bleibt `db.redOs.gym.logs`** (schreiben via `addGymLog`, lesen via `leseGymLogs`/`bestwert`/`gymWochenStatistik`). Fitness nutzt sie als `exerciseSets`-View; **keine Parallelquelle**. Falls Zusatzfelder nötig → additiv am `GymLog` (Newer-DB-safe), nicht zweiter Store.

### 7.28 `exercises`
- **Zweck:** Übungs-Katalog (Muskelgruppe, Equipment). Bestand: `data/uebungen.ts`.
- **Kern-Felder:** `id`, `name`, `muskelgruppe`, `equipment?`, `typ`.
- **WO:** **[ASSET]** (bestehend `uebungen.ts`); nutzerdefinierte Übungen → `redOs.fitness.exercises`. Merge-View.

### 7.29 `fitnessSettings`
- **Zweck:** Modul-Einstellungen (Einheiten kg/lb, Standard-Ziel-Profil, Kalender-Übernahme an/aus, KI-Consent-Spiegel).
- **Kern-Felder:** `einheitGewicht`, `einheitVolumen`, `aktivesZielProfilId`, `kalenderAuto:boolean` (Default false — nie automatisch), `kiFreigabe:boolean` (Spiegel auf `ConsentService`, siehe §4).
- **WO:** `redOs.fitness.settings`.

### 7.30 `fitnessActivityLogs`
- **Zweck:** Modul-internes Aktivitäts-/Audit-Log (was wurde übernommen/importiert) für Nachvollziehbarkeit.
- **Kern-Felder:** `id`, `zeit`, `aktion` (`plan-uebernommen`|`einkauf-uebernommen`|`import`|`ki-anfrage`|…), `detail?`.
- **WO:** `redOs.fitness.activityLogs` (Cap, z. B. 100, Muster `sidecarLog`). KI-Anfragen zusätzlich über bestehenden `RED Ops`-Choke-Point (`kiChat`) — nicht doppelt tracken.

### 7.31 `fitnessImportJobs`
- **Zweck:** Metadaten eines Import-Vorgangs (xlsx-Build-Zeit-Konvertierung ODER CSV-Laufzeit-Import). Erfüllt `importJobId`-FK aus §1.
- **Kern-Felder:** `id`, `zeit`, `quelle` (`xlsx`|`csv`|`anki-txt`), `dateiname?`, `zeilenGesamt`, `zeilenUebernommen`, `warnungen:number`.
- **WO:** `redOs.fitness.importJobs`. **Wichtig (grounded):** Kein xlsx-Parsing im Browser (bestätigt: 0 Treffer, keine Dependency). xlsx-Import = **Build-Zeit-Weg A** (`openpyxl → JSON → TS-Asset`), das Konvertierungsskript **nachträglich als `tools/fitness/xlsx-zu-json.py` committen** (Reproduzierbarkeits-Lücke aus dem Audit schließen, Muster `tools/lexikon/`). Laufzeit-Nutzerimport nur via **CSV** (`parseCsv`/`liesDateiAlsText`, dependency-frei).

### 7.32 `fitnessImportWarnings`
- **Zweck:** Nicht-fatale Import-Probleme (Zeile übersprungen, kcal-Abweichung > Toleranz, unbekannte Einheit) — Teil-Import bleibt gültig.
- **Kern-Felder:** `id`, `importJobId`, `zeile?`, `feld?`, `meldung`, `schwere` (`info`|`warn`).
- **WO:** `redOs.fitness.importWarnings` (an Job gekoppelt, mit Job löschbar).

### 7.33 `fitnessSavedViews`
- **Zweck:** Gespeicherte Filter/Ansichten (z. B. „nur Protein-Rezepte", „Woche B").
- **Kern-Felder:** `id`, `name`, `bereich` (`rezepte`|`einkauf`|`training`|…), `filterJson`.
- **WO:** **[GERÄTELOKAL]** `redOs.fitnessSavedViews` (reiner UI-Zustand, gerätespezifisch, nicht backup-kritisch — Muster `redOs.calendarCategoryFilter`, `redOs.nexusSektionZu`). (offen/zu entscheiden: falls geräteübergreifend gewünscht → nach `redOs.fitness.savedViews` verschieben.)

### 7.34 `fitnessTags`
- **Zweck:** Freie Tags über Rezepte/Übungen/Ziele (z. B. `#lowcarb`, `#pushday`).
- **Kern-Felder:** `id`, `name`, `farbe?`.
- **WO:** `redOs.fitness.tags`; Zuordnung als `tagIds:string[]` an den jeweiligen Entitäten (nicht separate Join-Tabelle, um Volumen zu sparen).

---

## 8. Beziehungs-Skizze (FK-Übersicht)

```
nutritionGoals ──aktiv── fitnessProfile
mealPlanTemplates ──1:n── mealPlanTemplateDays ──1:n── (Vorlagen-)mealSlots
mealPlanTemplates ──instanziiert── mealPlanDays(date) ──1:n── mealSlots(instanz)
mealSlots ──recipeId── recipes ──1:n── recipeIngredients ──ingredientId── ingredients ──kategorieId── ingredientCategories
mealSlots ──n:1── mealCompletionLogs / mealEntries(date)
groceryLists(A/B) ──1:n── groceryListItems ──ingredientId── ingredients
groceryListItems ──[BRIDGE]──▶ db.einkaufsliste (einkaufAufListe)
pantryItems ──1:n── pantryTransactions
mealPrepSessions ──1:n── mealPrepTasks ; ──[BRIDGE]──▶ db.kalender (fitness_prep_<datum>)
trainingPlans ──1:n── workouts ──1:n── workoutExercises ──exerciseId── exercises
workoutExercises ──n── exerciseSets  ≙  db.redOs.gym.logs [ADAPTER]
weightEntries [ADAPTER]  ≙  db.gesundheit.gewicht
waterEntries  [ADAPTER]  ≙  db.gesundheit.wasser  (Ziel = nutritionGoals.wasserZielMl)
bodyMeasurements / progressPhotos / dailyCheckins ──date──▶ Zeitreihen
fitnessImportJobs ──1:n── fitnessImportWarnings ; importJobId FK an importierten Entitäten
recipes/exercises/nutritionGoals ──tagIds[]──▶ fitnessTags
```

---

## 9. Zusammenfassung der harten Regeln (für Folge-Phasen)

1. **Alle NEUEN Fitness-Daten → `db.redOs.fitness.*`**, selbstheilend, Writes nur über `ros(db)` (nie `leseRedOs`).
2. **Adapter statt Duplikat:** Gewicht/Wasser/Schlaf/Blutdruck/Schritte/Kraft-Logs bleiben in `db.gesundheit` bzw. `db.redOs.gym.logs` — RED Fitness liest/schreibt über die bestehenden Service-Funktionen.
3. **Ernährungsmodul nicht doppeln:** `data/ernaehrungsplan.ts` bleibt [ASSET], `ErnaehrungService`/`ErnaehrungBridge` werden wiederverwendet; `redOs.ernaehrungEinkauf` bleibt gerätelokal.
4. **Makros intern exakt, Rundung nur Anzeige; Geld in Rappen (Integer).** Eine kanonische kcal-Formel `P·4+KH·4+F·9`.
5. **Kalender/Einkauf/Finance nur über deduplizierende Bridges (Modell B), immer klick-getrieben, nie automatisch.** Feldnamen-Fallen: Kalender `title`/`catId`, Checklist-Item `text`, Kategorie `color`, Einkauf `menge`/`kat`/`done`, Finanz `kat`/`date`/`betrag`.
6. **KI-tabu:** `redOs`-Lage schließt Datenpaket automatisch aus; jede aktive KI-Übergabe zusätzlich durch `darfAnKi(db, "health")` (opt-in, Default false).
7. **Migration additiv & idempotent:** vor Phase 3
   `CURRENT_DB_VERSION=2` + `MIGRATIONS[2]`, kein stilles Überschreiben,
   Legacy-/Korruptionsfixtures und Newer-DB-Schutz.
8. **xlsx/PDF-Seeds nur Build-Zeit (Weg A) mit committiertem `tools/fitness/`-Skript und Manifest; Nutzer-Laufzeitimport nur CSV.** Zod/Guards nur an den Rändern.
