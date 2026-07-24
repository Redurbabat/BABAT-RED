Datei erstellt: `/home/user/BABAT-RED/docs/fitness/IMPORT-SPEC.md`

# Import-Spezifikation — RED Fitness (PHASE 0)

> Planungsdokument. Modul **RED Fitness** wird ein **natives** Modul der bestehenden React/TS/Vite-PWA unter `app/src/apps/health/fitness/` — **keine** zweite App, **kein** Next.js, **keine** neue Auth/DB. Es baut auf dem bestehenden Modul `app/src/apps/health/ernaehrung/` auf und gliedert dessen 4000-kcal-Plan ein, **ohne** die Daten zu doppeln.
>
> Diese Spec beschreibt **wie Daten in RED Fitness hineinkommen** (Excel, PDF, CSV) und die Regeln dafür. Datenmodell/Architektur/Migration sind Gegenstand separater PHASE-0-Dokumente. Standard-Zielwerte (Seed, aus `ernaehrung/data/ernaehrungsplan.ts` → `PLAN_META.ziele`): **4000 kcal/Tag · 200 g Protein · 125 g Fett (Bereich 120–130 g) · Rest-KH ≈ 518,75 g**; Kalorien = **P×4 + KH×4 + F×9**; Meal-Prep **So + Mi**. Local-first, verschlüsseltes Backup, Fitnessdaten **KI-tabu** ohne explizite Freigabe (`ConsentService.darfAnKi`).

---

## 1. Grundhaltung: Import läuft überwiegend zur BUILD-ZEIT, nicht im Browser

Das Repo hat **keinen** xlsx-Parser und (bewusst, siehe `docs/ai/AI_STACK.md` „nichts auf Vorrat") keine schwere Import-Dependency. Für jedes bisher unterstützte Binärformat wurde ein **eigener minimaler, dependency-freier** Weg gebaut:

- **CSV/Anki-TXT** — `importiereCsv` / `importiereAnkiTxt` / `istAnkiTxt` in `apps/learning/lexisstats/services/LexisCsvService.ts` (nutzt `parseCsv` aus `utils/portabel.ts`).
- **EPUB/ZIP** — `epubZuText` / `epubKapitel` in `utils/epub.ts` (eigener ZIP-Leser über Central-Directory + `DecompressionStream("deflate-raw")`, nur Text).
- **Beliebige Blobs** — `putFile`/`getFile` in `apps/documents/dokumente/services/DokumenteService.ts` (IndexedDB `redOsDokumente`, **parst nichts**, reine Ablage).
- **PDF** — nur über **Stirling-Sidecar** (`apps/documents/pdftools/services/StirlingService.ts`, `stirlingOp`), **kein** clientseitiges PDF-Text-Parsing.

Der bestehende Ernährungsplan wurde deshalb **zur Build-Zeit** konvertiert (`openpyxl → JSON → TS`) und liegt als statisches TS-Asset in `apps/health/ernaehrung/data/ernaehrungsplan.ts` (Kopfkommentar: „Fest eingebaute Plan-Daten aus dem hochgeladenen Excel"). **Genau dieses Muster ist für RED Fitness die Grundlage.**

---

## 2. Excel-Import (der 4000-kcal-Plan)

### 2.1 Quelle & Ist-Zustand

- **Bereitgestellte Datei:** `/root/.claude/uploads/1c9bfb0d-0dfb-5eca-9494-c86f5668c02e/1a16105d-4000kcal_mealplan_bis_ende_2026.xlsx` (43 188 Bytes).
- **Bereits verarbeitet:** Die Blätter sind bereits als typisierte TS-Literale in `ernaehrung/data/ernaehrungsplan.ts` (2424 Zeilen) hinterlegt. **RED Fitness importiert die Excel NICHT erneut**, sondern **liest die bestehenden Exporte des `ernaehrung`-Moduls** (Wiederverwenden vor Neu).

### 2.2 Blatt-Erkennung & Zielstruktur (bereits im TS-Asset abgebildet)

Die Konvertierung erkennt die Excel-Blätter und bildet sie auf folgende Interfaces/Konstanten in `ernaehrungsplan.ts` ab (Feldnamen exakt aus dem Audit):

| Excel-Blatt (logisch) | TS-Export | Interface | Umfang |
|---|---|---|---|
| Übersicht / Ziele | `PLAN_META` (`as const`) | `{titel, start:"2026-07-23", ende:"2026-12-31", zyklusTage:14, ziele:{kcal:4000, protein:200, fett:125, kh:518.75}}` | 1 |
| Rezepte | `REZEPTE: Rezept[]` | `{code, kategorie, name, zutaten:string[], zubereitung, protein, kh, fett, kcal, obstGemuese, quelle}` | **18** (B1–B3, L1–L6, D1–D6, S1–S3) |
| 14-Tage-Zyklus | `ZYKLUS: Zyklustag[]` | `{tag, fokus, mahlzeiten:Mahlzeit[], summe:{protein,kh,fett,kcal,obstGemuese}}`; `Mahlzeit = {position, code, name, zutaten:string[], protein, kh, fett, kcal, obstGemuese, prep}` | **14** Tage × 5 Positionen (inkl. Makro-Finisher `MF`) |
| Einkauf Woche A | `EINKAUF_A: EinkaufPos[]` | `{name, menge:number, einheit, hinweis}` | **40** (Zyklustage 1–7) |
| Einkauf Woche B | `EINKAUF_B: EinkaufPos[]` | dito | **37** (Zyklustage 8–14) |
| Meal-Prep | `MEAL_PREP: MealPrepZeile[]` | `{zeitpunkt, fuerTage, kohlenhydrat, protein, gemuese, ablauf}` | **5** (So/Mi Woche A, So/Mi Woche B, Täglich) |
| Quellen | `QUELLEN: Quelle[]` | `{quelle, url, verwendung, hinweis}` | **5** (SMV-PDF, DGE, EFSA fats/fibre, ISSN protein) |

**Makro-/Obst-Gemüse-Felder** sind je Rezept und je Zyklustag hinterlegt (`protein/kh/fett/kcal` + `obstGemuese`); die **Tagessumme** liegt in `Zyklustag.summe`. Die Makro-Konsistenz (`kcal ≈ P×4 + KH×4 + F×9`, Tagessumme ~4000 kcal / ~200 g P) wurde bei der Konvertierung per unabhängiger Gegenprüfung aus der Excel bestätigt (siehe Chronik-Eintrag 2026-07-24).

### 2.3 Kalender / Einkauf / Rezepte bis 31.12.2026 (bestehende Bridge nutzen)

Die Übernahme in Nutzerdaten erfolgt **ausschließlich** über die bestehenden deduplizierenden Mutatoren in `ernaehrung/services/ErnaehrungBridge.ts` — RED Fitness ruft sie auf, doppelt sie nicht:

- **Kalender:** `mahlzeitenInKalender(tage)` → echte `KalenderEvent` mit stabiler Id `mahlzeit_<datum>` (Modell B, editier-/löschbar; **nicht** in `SYNTH_PREFIXES`), Kategorie „🍽 Ernährung" (`#dd7f6e`) via `ensureKat`. Zyklus-/Datumslogik: `zyklusTag(datum) = ((diff%14)+14)%14+1`, Zeitraum `PLAN_META.start`..`PLAN_META.ende` (`alleTageBisEnde`, `tageBisEnde`).
- **Einkauf:** `einkaufAufListe(positionen)` → `db.einkaufsliste`, dedup über `name.toLowerCase()`, Feldnamen `{id, name, menge, kat, done}`. Woche A/B via `einkaufFuer(datum)` / `istWocheA(zyklustag)` (≤7).
- **Rezepte:** `rezepteUebernehmen(rezepte)` → `db.rezepte` `{id, name, kat, port, zeit, zutaten, anleitung}`.
- **Häkchen-Store:** gerätelokal `localStorage["redOs.ernaehrungEinkauf"]` (`leseHaken/setzeHaken/zuruecksetzenHaken`).

> **Regel:** Die Kalender-/Einkauf-/Rezept-Übernahme ist **kein Import**, sondern eine klickgetriebene Bridge auf bereits importierte Daten. Sie fällt **nicht** unter die Import-Job-/Dedup-Regeln in §5, sondern folgt weiter dem Ernährungs-Bridge-Muster.

### 2.4 Reproduzierbarkeit nachholen (offen/zu entscheiden)

Das Konvertierungs-Skript (Excel→JSON→TS) wurde **nicht** ins Repo committet (anders als `tools/lexikon/wiktionary-ku.py`). **Empfehlung:** das Skript als `tools/fitness/xlsx-zu-json.mjs` (oder `.py`) nachreichen — Muster `tools/lexikon/`, mit `manifest.json` (Zeilenzahlen/Prüfsummen), damit ein erneuter Plan reproduzierbar ist. `(offen/zu entscheiden)` ob dies noch in PHASE 0 oder als eigener Aufräum-Schritt läuft.

---

## 3. xlsx — Entscheidungsvorlage (welcher Import-Weg?)

| Option | Was | Pro | Contra |
|---|---|---|---|
| **A — Build-Zeit-Konvertierung** *(Status quo, EMPFEHLUNG)* | xlsx → JSON/TS-Asset durch Agent/Skript, ins Repo eingebaut (wie `ernaehrungsplan.ts`) | Kein Browser-xlsx-Parser existiert; 0 Dependency; RED-Boden „keine Datenmengen im Code außer Seeds/Assets"; typsicher; verifizierbar (Gegenprüfung) | Kein Selfservice; braucht Agent-Runde je Datei; Skript aktuell nicht committet (§2.4) |
| **B — Browser-xlsx-Dependency** | SheetJS (`xlsx`) o. Ä. clientseitig | Nutzer importiert selbst, generisch, Mehr-Sheet | Verstößt gegen Dependency-Zurückhaltung; ~400 KB+ Bundle; SheetJS hatte CVEs; bisher wurde für JEDES Format ein eigener Parser gebaut, um genau das zu vermeiden |
| **C — CSV-Export durch Nutzer** | Excel „Als CSV speichern" → bestehender `parseCsv`/`liesDateiAlsText`-Pfad | 0 neue Dependency; Pfad existiert (`parseCsv` in `utils/portabel.ts`); Mobile-fähig; sofort baubar | Manueller Schritt; verliert Mehr-Blatt-/Formatierungsstruktur (bei Multi-Sheet-Plan umständlich) |

### EMPFEHLUNG

- **Für den 4000-kcal-Meal-Plan: Option A.** Es ist eine **einmalige, kuratierte, verifizierte** Datenmenge — passt exakt zum bestehenden Asset-Muster (`ernaehrungsplan.ts`), bringt keine Laufzeit-Dependency, ist typsicher und wurde bereits gegengeprüft. Der einzige offene Punkt ist die Reproduzierbarkeit (§2.4).
- **Für wiederkehrende, generische Tabellen** (z. B. eigene Wiege-/Verzehr-Listen, die der Nutzer selbst pflegt): **Option C** — der dependency-freie CSV-Pfad respektiert den Local-First/No-Dependency-Boden und ist sofort verfügbar.
- **Option B nur** bei echtem, wiederkehrendem Multi-Sheet-xlsx-Bedarf und **nur** als bewusster, dokumentierter Dependency-Entscheid **mit ausdrücklicher Nutzer-Freigabe** — nicht still (Muster: `sql.js`/`.apkg` wurden aus demselben Grund abgelehnt).

---

## 4. PDF-Import (8 High-Protein-Rezepte)

### 4.1 Ehrlicher Ist-Zustand

**Die im Auftrag genannte PDF mit 8 High-Protein-Rezepten liegt aktuell NICHT im Upload-Ordner.** Der Upload enthält ausschließlich die eine xlsx (`…-4000kcal_mealplan_bis_ende_2026.xlsx`). Die PDF kann derzeit **weder gelesen noch verarbeitet** werden — der Nutzer muss sie **erneut bereitstellen**. Bis dahin werden **keine erfundenen Rezeptwerte** angelegt (§5, harte Regel).

### 4.2 Verarbeitungswege, sobald die PDF vorliegt

1. **Build-Zeit-Weg (EMPFEHLUNG, analog xlsx-Option A):** PDF → strukturiertes JSON → TS-Asset (z. B. `apps/health/fitness/data/proteinRezepte.ts`), Interface **wiederverwenden**: `Rezept` aus `ernaehrungsplan.ts` (`{code, kategorie, name, zutaten, zubereitung, protein, kh, fett, kcal, obstGemuese, quelle}`). Makros werden nur übernommen, wenn sie in der PDF **explizit stehen** oder eindeutig aus Zutatenmengen ableitbar sind — sonst als „(offen)" markiert, **nicht geschätzt**.
2. **Stirling-Sidecar (nur wenn OCR/Extraktion nötig):** `StirlingService.stirlingOp` (`PDF_OPS: ocr/compress/toimg/removepw`). RED betreibt nichts selbst — dockt nur an den vom Nutzer gehosteten Stirling-Dienst an; ohne Sidecar „nicht verbunden". Reines Text-PDF braucht das nicht.
3. **Manuelle Erfassung (Fallback):** Über die normale RED-Fitness-Rezept-Eingabe (falls vorgesehen) — dann `sourceType: "manuell"`, keine Import-Dedup nötig.

> Der PDF-**Importer** wird in dieser Spec spezifiziert (Interface + Wege), aber **erst nach Bereitstellung der Datei** mit echten Daten befüllt. Kein Platzhalter-/Fake-Datensatz.

---

## 5. Import-Regeln (verbindlich für ALLE echten Importer)

Diese Regeln gelten für generische Importe (CSV/PDF-Rezepte/eigene Tabellen), **nicht** für die klickgetriebene Ernährungs-Bridge aus §2.3.

### 5.1 Herkunft am Datensatz behalten

Jeder importierte Eintrag trägt Herkunftsmetadaten (Muster wie `FinanzEintrag.quelle` `"manuell"|"csv-import"|"wiederkehrend"`):

- `sourceType: "excel" | "pdf" | "csv" | "anki-txt" | "manuell"`
- `sourceReference: string` — z. B. Dateiname + Blatt/Zeile bzw. PDF-Seite (Nachvollziehbarkeit).
- Importierte Einträge sind **editierbar**, aber die Herkunft (`sourceType`/`sourceReference`) bleibt erhalten (analog `updateEintrag`, das `id`/`quelle` nie ändert). Editiert der Nutzer einen importierten Wert, gilt er als „bearbeitet", die Quelle wird nicht überschrieben.

### 5.2 Import-Hash / Dedup (kein Doppel bei Re-Import)

- Je Import-Zeile ein **deterministischer Import-Hash** aus den identifizierenden Feldern (z. B. `sourceType + normalisierter Titel + Datum/Zeilenschlüssel`). Vor dem Anlegen prüfen: `bestehende.some(e => e.importHash === neu.importHash)` → überspringen (Muster `istDuplikat` in `FinanzenService.importCsvZeilen` und `Set`-Dedup in `ErnaehrungBridge`).
- Ziel: **erneuter Import derselben Datei erzeugt keine Duplikate.**

### 5.3 Vorschau vor dem Schreiben

- Kein Importer schreibt direkt. Erst **Vorschau** (Trefferzahl, Neu vs. Übersprungen/Dublette, Warnungen) → Nutzer bestätigt per Klick. Kein Import in einem Effekt/Boot-Hook (Muster: jeder Schreibpfad in Finance ist klickgetrieben; „kein Datensatz ohne explizite Nutzeraktion").

### 5.4 Validierung (Zod)

- Jede Import-Zeile wird gegen ein **Zod-Schema** validiert, bevor sie in die Vorschau kommt (Zahlenfelder numerisch, Pflichtfelder vorhanden, Enum-Werte gültig). `(offen/zu entscheiden)`: `zod` ist **noch keine** App-Dependency — Aufnahme wäre ein bewusster, zu dokumentierender Dependency-Entscheid (Muster AI_STACK); Alternative ist eine kleine dependency-freie Guard-Funktion. **Empfehlung:** Guard-Funktion, außer der übrige RED-AI-/Import-Ausbau bringt Zod ohnehin ein.

### 5.5 Warnungen & Fehlerbericht

- **`fitnessImportWarnings`** — nicht-blockierende Hinweise je Zeile (z. B. „Makro-Summe weicht >5 % von P×4+KH×4+F×9 ab", „kcal fehlt, aus Makros berechnet", „Zutat ohne Menge"). Werden in der Vorschau angezeigt, blockieren den Import nicht.
- **Fehlerbericht** — blockierende Fehler (Zod/Guard fehlgeschlagen) werden zeilengenau gelistet (`sourceReference` + Grund); betroffene Zeilen werden **nicht** importiert, der Rest schon.

### 5.6 Import-Jobs & Rollback

- **`fitnessImportJobs`** — je Import ein Job-Eintrag `{ id, sourceType, sourceReference, zeit, angelegteIds: string[], uebersprungen, warnungen }`, damit ein Import als Ganzes **rückgängig** gemacht werden kann (entfernt genau `angelegteIds`). Muster: Snapshot-vor-Schreiben / Rollback wie in RED Code (`RedCodeOps`) und die Undo-Pfade des Papierkorbs.
- **Speicherort** `(offen/zu entscheiden)`: Import-Jobs + Warnungen sind Betriebs-Metadaten und gehören **nicht** ins verschlüsselte Backup/Datenpaket. Empfehlung: gerätelokaler freistehender Store (`localStorage["redOs.fitnessImport"]`, Muster `redOs.ernaehrungEinkauf`), **nicht** in `db.redOs`. Die eigentlichen importierten **Nutzdaten** (Rezepte/Einträge) liegen dagegen migrations-/backupfähig in `db.rezepte` bzw. `db.gesundheit`/`db.redOs.fitness` (Datenmodell-Doku entscheidet den genauen Ort).

### 5.7 Keine erfundenen Werte

- Fehlt ein Makro/Wert in der Quelle, wird er **berechnet** (nur wo eindeutig, z. B. `kcal` aus `P×4+KH×4+F×9`) **oder als leer/„(offen)" markiert** — **niemals geschätzt/erfunden**. Das gilt besonders für die noch fehlende Protein-Rezepte-PDF (§4).

---

## 6. Bezug zu bestehenden Import-Pfaden (wiederverwenden, nicht neu bauen)

| Bedarf | Bestehender Pfad | Datei |
|---|---|---|
| CSV parsen/schreiben | `parseCsv`, `ladeCsvHerunter`, `liesDateiAlsText`, `liesDateiAlsArrayBuffer` | `utils/portabel.ts` |
| CSV/Anki-TXT-Import-Muster (Dedup, Kappe, Feld-Mapping) | `importiereCsv`, `importiereAnkiTxt`, `istAnkiTxt`, `ankiFeld` | `apps/learning/lexisstats/services/LexisCsvService.ts` |
| ZIP/Deflate ohne Dependency | `DecompressionStream("deflate-raw")`, eigener ZIP-Leser | `utils/epub.ts` |
| Dedup-Bridge in Kalender/Einkauf/Rezepte | `mahlzeitenInKalender`, `einkaufAufListe`, `rezepteUebernehmen` | `apps/health/ernaehrung/services/ErnaehrungBridge.ts` |
| Duplikat-Erkennung beim Buchen (Vorbild Import-Hash) | `istDuplikat`, `importCsvZeilen` | `apps/finance/finanzen/services/FinanzenService.ts` |
| PDF (nur via Sidecar) | `stirlingOp`, `PDF_OPS` | `apps/documents/pdftools/services/StirlingService.ts` |
| Beliebige Datei-Ablage | `putFile`/`getFile` (IndexedDB `redOsDokumente`) | `apps/documents/dokumente/services/DokumenteService.ts` |

**Datei-Struktur RED Fitness (Import-Teil, Vorschlag):** `apps/health/fitness/data/*.ts` (statische Assets), `apps/health/fitness/services/FitnessImportService.ts` (reine Parse-/Validier-/Hash-Logik, testbar mit Vitest), plus Wiederverwendung von `ErnaehrungBridge` für die Kalender-/Einkauf-/Rezept-Übernahme.

---

## 7. Verifikation (Kadenz je Import-Baustein)

1. **Parse-/Validier-/Hash-Logik** rein und deterministisch → Vitest `*.test.ts` neben dem Service (Muster `ErnaehrungService.test.ts`/`ErnaehrungBridge.test.ts`): u. a. „Re-Import erzeugt 0 Duplikate", „fehlendes kcal wird aus Makros berechnet, nie geschätzt", „Zod/Guard weist kaputte Zeile ab und listet sie im Fehlerbericht", „Rollback entfernt genau `angelegteIds`". Aus `app/` ausführen (`npm run test:unit`).
2. `cd app && npx tsc -b && npx oxlint .` = 0 Fehler.
3. `npx vite build` → `react/` neu, Cache-Bump: `SHELL`/`ASSETS` in `app/public/sw.js` (aktuell `v49`) + Vanilla-`CACHE` in Root-`sw.js` (aktuell `v305`) nur falls dort betroffen.
4. Neuer Tab `health/fitness` → String in `tools/e2e/smoke.mjs` `TABS`, `npm run test:e2e` (Root).
5. `node tools/validators/check-structure.mjs` (Domäne `health` bekannt, `apps/<domäne>/<modul>`).

---

## 8. Zusammenfassung der offenen Punkte

- `(offen/zu entscheiden)` Konvertierungs-Skript `tools/fitness/xlsx-zu-json.*` nachreichen (§2.4).
- `(offen/zu entscheiden)` Zod als Dependency vs. dependency-freie Guard-Funktion (§5.4).
- `(offen/zu entscheiden)` Genauer Speicherort der importierten Nutzdaten (`db.gesundheit.<neu>` vs. `db.redOs.fitness`) — Datenmodell-Doku; Import-Jobs/Warnungen gerätelokal (§5.6).
- **Blockiert:** Protein-Rezepte-PDF fehlt im Upload → PDF-Importer spezifiziert, aber ohne Daten (§4.1). Nutzer muss die Datei erneut bereitstellen.
