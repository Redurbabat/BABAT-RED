# BABAT RED — Master-Audit (100 Aufgaben)

> Arbeitsdokument für Coding-Agents. Jede Aufgabe ist so geschrieben, dass sie
> ohne Rückfragen ausführbar ist: mit Begründung, geprüftem Ist-Zustand, Ziel,
> betroffenen Dateien, Schritten, Tabus und einer messbaren Abnahme.
>
> Erstellt 2026-08-04. Grundlage ist der **real geprüfte Repository-Zustand**,
> nicht die vorhandene Dokumentation — diese weicht an mehreren Stellen ab
> (siehe „Vorab geprüft“).

## Wie dieses Dokument benutzt wird

- Aufgaben werden **von oben nach unten** abgearbeitet; spätere Phasen setzen
  Ergebnisse früherer voraus (besonders Phase 2 vor Phase 3).
- **Eine Aufgabe = ein Commit.** Nie mehrere Aufgaben bündeln.
- Vor jeder Aufgabe `git fetch origin main`; `main` bewegt sich parallel.
- **Kein Push nach `main` ohne ausdrückliche Nutzer-Ansage** (RED-Regel 7).
- Harte Stopps bleiben immer: Löschen von Nutzerdaten, Supabase/Auth,
  Geld/Secrets, Tresor-Krypto — nur auf ausdrückliche Ansage.
- Standard-Prüfkadenz (in jeder Abnahme als „Kadenz“ referenziert):
  ```bash
  cd app && npx tsc -b && npx oxlint src && npm run test:unit && npm run build
  cd .. && npm run test:e2e && node tools/validators/check-structure.mjs \
        && npm run test:static-files
  ```

### Status-Legende

`OFFEN` = noch nicht begonnen · `LÄUFT` = in Arbeit · `FERTIG` = Abnahme erfüllt ·
`ENTFÄLLT` = Prämisse trifft nicht zu (mit Begründung).

---

## Vorab geprüft: wo die Dokumentation von der Realität abweicht

Diese fünf Punkte wurden vor dem Schreiben dieses Dokuments im Code verifiziert.
Sie sind der Grund, warum einige naheliegende Aufgaben anders zugeschnitten sind
als erwartet:

| # | Annahme | Geprüftes Ergebnis |
|---|---------|--------------------|
| 1 | `ARCHITECTURE.md` beschreibt die alte Architektur | **Bestätigt.** Zeilen 140–144: „Kein React / Vue / Framework“, „Kein Build-Tool / Bundler“, „Kein TypeScript“. |
| 2 | Es gibt eine Vanilla-App zum Aufräumen | **Falsch.** Die Classic-App wurde in `d268e6867` entfernt. Es gibt kein `js/`, kein `css/`, keine Root-`index.html`. Root-`sw.js` ist ein Grabstein-Worker, der sich selbst abmeldet. CLAUDE.md §2 („Zwei Apps im selben Repo“) ist veraltet. |
| 3 | CI prüft die Vanilla-Dateien | **Nein.** Der Job `node --check (js/)` läuft `find js` auf ein nicht existierendes Verzeichnis und wird trotzdem grün. Ein Wächter ohne Wirkung. |
| 4 | `expandEvents` hat einen offenen UTC-Fehler (CLAUDE.md §7) | **Behoben.** `KalenderService.ts:174` parst inzwischen ausdrücklich lokal. Die Notiz in CLAUDE.md ist veraltet. |
| 5 | `dashboardWidgets.ts` / `WowDashboard.tsx` sind toter Code | **Bestätigt.** Kein aktiver Importeur. |

### Kennzahlen zum Zeitpunkt der Erhebung

- 1413 TS/TSX-Dateien, davon 295 Testdateien; **2917 Unit-Tests grün**
- 217 Module in 11 Domänen (`app/src/apps/<domäne>/<modul>/`)
- Grösste Quelldateien: `auraExercises.ts` 2592 Z. · `ernaehrungsplan.ts` 2423 Z. ·
  `RedWissensGraph.tsx` 2208 Z. · `schema.ts` 2026 Z.
- Grösste Bundles: maplibre 947 kB · three 516 kB · index 376 kB · vendor 316 kB
- IndexedDB ist bereits in Gebrauch (Auto-Backup, Dokumente, Medien, Fitness-Fotos) —
  die **Haupt-Datenbank** liegt aber weiterhin komplett in `localStorage`.

---

# Phase 0 — Wahrheit und Dokumentation (1–12)

Ziel dieser Phase: Kein Agent trifft mehr Entscheidungen auf Basis falscher
Dokumentation. Es wird **nichts** an der App geändert.

---

### 1. Architekturdokumentation auf den realen Stand bringen · `FERTIG` (2026-08-04)

**WARUM** — `docs/architecture/ARCHITECTURE.md` beschreibt eine Architektur, die
es nicht mehr gibt. Ein Agent, der sie liest, wird React/TypeScript/Vite für
verboten halten und falsch bauen.

**IST-ZUSTAND** — Zeilen 140–144 sagen wörtlich „Kein React / Vue / Framework“,
„Kein Build-Tool / Bundler“, „Kein TypeScript (vorerst)“. Real läuft React 19 +
TypeScript + Vite mit Build nach `react/`.

**ZIEL** — Genau eine gültige Architekturbeschreibung, die CLAUDE.md nicht
widerspricht.

**DATEIEN** — `docs/architecture/ARCHITECTURE.md` (neu schreiben);
Quellen für die Analyse: `app/package.json`, `app/vite.config.ts`,
`app/src/app/redOsSpaces.ts`, `app/src/registry/*`, `app/src/database/`.

**SCHRITTE**
1. Realen Stand aus den genannten Quellen erheben (Framework-Versionen,
   Build-Pfade, Router, 11 Domänen, Datenmodell, Testbefehle).
2. Dokument neu schreiben: Technologie, Verzeichnisstruktur, Registry-System,
   Datenfluss (`useDB` → `dbStore` → `localStorage`), Build und Deploy.
3. Historische Aussagen entfernen **oder** in einen klar markierten Abschnitt
   „Historie (bis 2026-07)“ verschieben — nie unmarkiert stehen lassen.

**NICHT ANFASSEN** — Keine App-Datei, keine Datenstruktur, kein UI.

**TESTS** — Kadenz muss unverändert grün bleiben (Doku-Änderung darf nichts
beeinflussen).

**FERTIG WENN** — Kein Satz in `ARCHITECTURE.md` widerspricht CLAUDE.md; ein
Suchlauf nach „Kein React“, „Kein TypeScript“, „Kein Build-Tool“ liefert nur
noch Treffer im Historie-Abschnitt.

---

### 2. CLAUDE.md §2: die Zwei-App-Behauptung korrigieren · `FERTIG` (2026-08-04)

**WARUM** — CLAUDE.md ist die erste Datei, die jeder Agent liest. Sie behauptet,
es gäbe eine zweite, „eingefrorene“ Vanilla-App unter `index.html` und `js/*.js`,
die „nie kaputt gemacht“ werden darf. Diese Dateien existieren nicht. Ein Agent
sucht sie, findet nichts und zieht falsche Schlüsse.

**IST-ZUSTAND** — Classic-App entfernt in `d268e6867`. Root-`sw.js` ist ein
Grabstein-Worker. §2 beschreibt zwei Apps und zwei Service-Worker.

**ZIEL** — §2 beschreibt genau eine App plus den Grabstein-Worker und seinen
Zweck.

**DATEIEN** — `CLAUDE.md` (§2, §4 Regel 1 „Vanilla-App nie kaputt machen“).

**SCHRITTE**
1. §2 neu fassen: eine App (`app/` → `react/`), ein aktiver Service-Worker
   (`app/public/sw.js`), dazu Root-`sw.js` als Grabstein mit Erklärung, warum er
   bleiben muss (Bestandsnutzer mit altem Scope-`/`-Worker).
2. Regel 1 in §4 ersetzen durch die tatsächlich geltende Regel (z. B. „Root-`sw.js`
   nie entfernen, solange Bestandsnutzer den alten Worker registriert haben“).

**NICHT ANFASSEN** — Root-`sw.js` selbst (wird noch gebraucht).

**TESTS** — Kadenz grün.

**FERTIG WENN** — CLAUDE.md nennt keine nicht existierenden Dateien mehr.

---

### 3. Veraltete Befunde in CLAUDE.md §7 bereinigen · `FERTIG` (2026-08-04)

**WARUM** — §7 führt den `expandEvents`-UTC-Fehler als offenen Kern-Befund
(„Fix = eigener PR“). Er ist behoben. Offene Befunde, die keine sind, kosten
Agenten Zeit und untergraben das Vertrauen in die restliche Datei.

**IST-ZUSTAND** — `KalenderService.ts:174` enthält den Fix samt Kommentar
(„⚠️ LOKAL parsen“). §7 behauptet weiterhin das Gegenteil.

**ZIEL** — §7 enthält nur Befunde, die zum Zeitpunkt des Lesens wirklich offen
sind.

**DATEIEN** — `CLAUDE.md` §7; Quelle: `app/src/apps/projects/kalender/services/KalenderService.ts`.

**SCHRITTE**
1. Jeden in §7 genannten Befund im Code nachprüfen (nicht nur `expandEvents`).
2. Behobene Befunde entfernen oder mit „behoben in \<Commit\>“ markieren.
3. Noch offene Befunde mit Datum der letzten Prüfung versehen.

**NICHT ANFASSEN** — Kein Code.

**TESTS** — Für jeden als „behoben“ markierten Befund muss ein Test existieren,
der ihn abdeckt; fehlt er, gehört das als eigene Aufgabe in Phase 3.

**FERTIG WENN** — Jeder §7-Eintrag trägt ein Prüfdatum und ist im Code belegt.

---

### 4. Domänen- und Verantwortungskarte gegen den Code abgleichen · `FERTIG` (2026-08-04)

**WARUM** — `APP_MAP.md` ordnet Module Domänen zu. Bei 217 Modulen driftet so
eine Karte schnell ab; ein Agent legt neue Module dann am falschen Ort an und
verletzt die OS-Struktur-Regel.

**IST-ZUSTAND** — 11 Domänen unter `app/src/apps/`, 217 Modulordner. Ob
`APP_MAP.md` vollständig ist, wurde nicht geprüft.

**ZIEL** — `APP_MAP.md` bildet den Code exakt ab; Abweichungen sind unmöglich,
weil sie geprüft werden.

**DATEIEN** — `docs/architecture/APP_MAP.md`; Quellen: `app/src/apps/`,
`app/src/registry/navigationRegistry.ts`, `moduleRegistry.tsx`.

**SCHRITTE**
1. Ordner unter `app/src/apps/*/*/` auslesen und mit `APP_MAP.md` vergleichen.
2. Fehlende Einträge ergänzen, verwaiste entfernen.
3. Je Domäne dokumentieren: Pages, Components, Services, DB-Teilbaum,
   öffentliche API, erlaubte Fremdabhängigkeiten.

**NICHT ANFASSEN** — Keine Moduldateien verschieben (das ist Aufgabe 58).

**FERTIG WENN** — Ein Skript-Lauf (Aufgabe 5) meldet null Abweichungen.

---

### 5. Abgleich Karte ↔ Code automatisieren · `FERTIG` (2026-08-04)

**WARUM** — Eine handgepflegte Karte driftet garantiert wieder ab. Nur eine
Prüfung hält sie dauerhaft korrekt.

**IST-ZUSTAND** — `check-structure.mjs` prüft Domänennamen und Root-Dokus, aber
nicht die Vollständigkeit von `APP_MAP.md`.

**ZIEL** — CI schlägt fehl, wenn ein Modul in der Karte fehlt oder ein
Karteneintrag keinen Ordner hat.

**DATEIEN** — `tools/validators/check-structure.mjs` (erweitern),
`docs/architecture/APP_MAP.md`.

**SCHRITTE**
1. Modulordner einlesen, Karteneinträge parsen, beide Mengen vergleichen.
2. Differenz in beide Richtungen als Fehler melden, mit Dateinamen.
3. Bewusste Ausnahmen über eine explizite Allowlist im Skript.

**NICHT ANFASSEN** — Bestehende Prüfungen im Validator.

**TESTS** — Gegentest: ein Modul testweise aus der Karte entfernen → Validator
muss mit Exit-Code 1 abbrechen; danach zurücknehmen.

**FERTIG WENN** — Gegentest schlägt fehl wie erwartet, regulärer Lauf ist grün.

---

### 6. Datenmodell dokumentieren · `FERTIG` (2026-08-04)

**WARUM** — `schema.ts` hat 2026 Zeilen und ist die Quelle der Wahrheit für
alle Daten. Ohne Übersicht traut sich niemand an Migrationen (Phase 2/3), weil
niemand die Folgen abschätzen kann.

**IST-ZUSTAND** — Keine Übersicht vorhanden; Wissen steckt nur im Typ-Code.

**ZIEL** — Eine lesbare Karte aller Top-Level-Felder mit Grösse, Schreibhäufigkeit
und zuständiger Domäne — die Grundlage für die Speicher-Klassifizierung.

**DATEIEN** — neu: `docs/architecture/DATENMODELL.md`; Quelle:
`app/src/database/schema.ts`, `redOsState.ts`.

**SCHRITTE**
1. Alle Felder von `DB` und `RedOs` auflisten.
2. Je Feld notieren: Typ, wachsende Liste (ja/nein), zuständige Domäne,
   erwartete Schreibhäufigkeit (hoch/mittel/selten), Datenschutz-Stufe
   (normal / privat / Tresor).
3. Felder markieren, die vom Datenpaket-Export ausgeschlossen sind.

**NICHT ANFASSEN** — `schema.ts` selbst.

**FERTIG WENN** — Jedes Top-Level-Feld hat eine Zeile; die Tabelle wird in
Aufgabe 23 als Eingangsgrösse verwendet.

---

### 7. Verzeichnis aller Speicher-Schlüssel · `FERTIG` (2026-08-04)

**WARUM** — Neben der Haupt-DB liegen viele lose `localStorage`-Schlüssel im
Code (`red-*`, `redOs.*`, `babatred_*`). Sie tauchen in keinem Backup auf und
gehen bei einem Gerätewechsel verloren, ohne dass es jemand merkt.

**IST-ZUSTAND** — Mindestens ein Dutzend loser Schlüssel; kein Verzeichnis.
Der neue Demo-Modus hat mit `meinOrganizer_demo_v1` einen weiteren hinzugefügt
(bewusst, dokumentiert).

**ZIEL** — Jeder Schlüssel ist bekannt, begründet und einer Kategorie zugeordnet.

**DATEIEN** — neu: `docs/architecture/SPEICHER-SCHLUESSEL.md`; Quelle: Suche nach
`localStorage.setItem` / `sessionStorage.setItem` in `app/src/`.

**SCHRITTE**
1. Alle Schlüssel mit Fundstelle sammeln.
2. Je Schlüssel: Zweck, Grösse, Kategorie (UI-Vorliebe / Zwischenspeicher /
   echte Nutzerdaten), gehört er ins Backup?
3. Kandidaten markieren, die eigentlich in die DB gehören (echte Nutzerdaten
   ausserhalb des Backups sind ein Datenverlust-Risiko).

**NICHT ANFASSEN** — Noch keinen Schlüssel verschieben (Aufgabe 44).

**FERTIG WENN** — Tabelle vollständig; jeder Schlüssel hat eine Kategorie.

---

### 8. Prüfpfade und Befehle dokumentieren · `OFFEN`

**WARUM** — Die Prüfbefehle sind auf CLAUDE.md, CI-Datei und `package.json`
verteilt. Die cwd-Falle (E2E und Validatoren **nie** aus `app/`) hat in der
Vergangenheit wiederholt zu Phantom-Fehlern geführt.

**IST-ZUSTAND** — In CLAUDE.md §6 knapp erwähnt, nicht vollständig.

**ZIEL** — Ein Ort, an dem alle Prüfungen mit Arbeitsverzeichnis und Zweck stehen.

**DATEIEN** — neu: `docs/architecture/PRUEFUNGEN.md`; Quellen: `package.json`
(Wurzel und `app/`), `.github/workflows/ci.yml`.

**SCHRITTE**
1. Alle `npm run`-Skripte beider `package.json` auflisten.
2. Je Skript: Zweck, korrektes Arbeitsverzeichnis, typische Laufzeit, was ein
   Fehlschlag bedeutet.
3. CI-Reihenfolge abbilden, damit lokal dieselbe Reihenfolge gefahren wird.

**NICHT ANFASSEN** — Keine Skripte umbenennen (bricht CI).

**FERTIG WENN** — Jedes Skript aus beiden `package.json` ist erklärt.

---

### 9. Deploy-Weg dokumentieren · `OFFEN`

**WARUM** — Der Auslieferungsweg (Cloudflare Pages, `build:cloudflare`,
`_headers`, `_redirects`, Crawler-Dateien) ist über mehrere Dateien verstreut.
Ein Fehler dort ist sofort für alle sichtbar.

**IST-ZUSTAND** — `tools/build-cloudflare.mjs` erzeugt `dist/`; Prüfung durch
`check-static-files.mjs`. Nirgends zusammenhängend beschrieben.

**ZIEL** — Der komplette Weg von `git push` bis zur ausgelieferten Datei ist
nachvollziehbar.

**DATEIEN** — neu: `docs/architecture/DEPLOY.md`; Quellen:
`tools/build-cloudflare.mjs`, `_headers`, `_redirects`, `tools/statische-dateien.mjs`.

**SCHRITTE**
1. Ablauf beschreiben: Build → `dist/` → Cloudflare Pages → Adressen.
2. Erklären, warum `robots.txt`, `sitemap.xml`, `ai.txt`, `llms.txt` echte
   Dateien sein **müssen** (sonst SPA-Auffangseite mit `text/html`).
3. Sicherheits-Header erklären, besonders `frame-ancestors 'self'` (nötig für
   die eingebetteten Unter-Apps) und `nosniff` (deshalb explizite Content-Types).

**NICHT ANFASSEN** — Header-Werte nicht ändern; die Frame-Regeln sind bewusst so.

**FERTIG WENN** — Jemand kann allein anhand des Dokuments einen Deploy-Fehler
eingrenzen.

---

### 10. Datenschutz-Grenzen an einem Ort festhalten · `OFFEN`

**WARUM** — Regeln wie „Tagebuch/Tresor/Intima gehen nie an ein Modell“ und
„Fitness-Daten nur mit Opt-in“ sind über CLAUDE.md, Constitution und Code
verstreut. Ein Agent muss sie an **einer** Stelle nachschlagen können, sonst
passiert der Verstoss aus Unwissen.

**IST-ZUSTAND** — Verstreut; im Code über `darfAnKi(db, …)` und
Datenpaket-Ausschlüsse umgesetzt.

**ZIEL** — Eine Liste: welche Daten, welche Grenze, wo im Code durchgesetzt,
welcher Test wacht darüber.

**DATEIEN** — neu: `docs/architecture/DATENSCHUTZ-GRENZEN.md`; Quellen:
`darfAnKi`, `DatenpaketExport.ts`, `demoModus.ts`, Tresor-Code.

**SCHRITTE**
1. Jede Grenze benennen und die durchsetzende Codestelle verlinken.
2. Prüfen, ob je Grenze ein Test existiert; fehlende als Aufgabe in Phase 7
   vermerken.

**NICHT ANFASSEN** — Keine Grenze aufweichen. Änderungen an Krypto oder
Export-Umfang nur auf ausdrückliche Nutzer-Ansage.

**FERTIG WENN** — Jede Grenze hat Codestelle **und** Test oder einen offenen
Eintrag in Phase 7.

---

### 11. Bekannte Fallen sammeln · `OFFEN`

**WARUM** — In CLAUDE.md §7 stehen teure Erfahrungen (Store mutiert in place →
keine `useMemo`-Abhängigkeiten auf DB-Arrays; typografische Anführungszeichen
brechen JSX; Playwright braucht exakte Selektoren). Sie sind zwischen anderen
Inhalten begraben.

**IST-ZUSTAND** — Vorhanden, aber schwer auffindbar.

**ZIEL** — Eine kurze, scanbare Fallen-Liste, die vor dem Codeschreiben gelesen
wird.

**DATEIEN** — neu: `docs/architecture/FALLEN.md`.

**SCHRITTE**
1. Fallen aus CLAUDE.md §7 und aus Commit-Nachrichten der letzten Monate ziehen.
2. Je Falle: Symptom, Ursache, richtige Lösung, Beispieldatei.

**NICHT ANFASSEN** — Kein Code.

**FERTIG WENN** — Mindestens die zehn wiederkehrenden Fallen sind erfasst.

---

### 12. Dokumentation gegen erneutes Veralten sichern · `OFFEN`

**WARUM** — Genau dieses Veralten hat die Aufgaben 1–3 nötig gemacht. Ohne
Wächter passiert es wieder.

**IST-ZUSTAND** — Keine Prüfung auf inhaltliche Widersprüche.

**ZIEL** — Behauptungen mit Ablaufdatum: Wer eine Datei nennt, muss sie auch
haben.

**DATEIEN** — `tools/validators/check-structure.mjs` erweitern oder neu:
`tools/validators/check-docs.mjs`.

**SCHRITTE**
1. In `CLAUDE.md` und `docs/architecture/*.md` alle Pfadangaben in Backticks
   erkennen, die wie Dateipfade aussehen.
2. Prüfen, ob sie existieren; fehlende melden.
3. Bewusste Ausnahmen (Beispielpfade, Historie) über eine Allowlist.

**NICHT ANFASSEN** — Keine automatische Textkorrektur; nur melden.

**TESTS** — Gegentest mit erfundenem Pfad → Exit-Code 1.

**FERTIG WENN** — Prüfung läuft in CI und ist grün.

---

# Phase 1 — Alt-Lasten und wirkungslose Wächter (13–22)

Diese Phase wurde gegenüber dem Entwurf umgebaut: Ein „Legacy-Cleanup“ der
Vanilla-App **entfällt**, weil es sie nicht mehr gibt (siehe „Vorab geprüft“).
Stattdessen geht es um toten Code in der React-App und um Prüfungen, die nur so
tun, als würden sie etwas prüfen — die sind gefährlicher als gar keine.

---

### 13. Wirkungslosen CI-Job „node --check (js/)“ reparieren oder entfernen · `FERTIG` (2026-08-04)

**WARUM** — Ein grüner Wächter, der nichts prüft, erzeugt falsche Sicherheit.
Schlimmer: Er suggeriert, die Vanilla-Dateien seien noch abgesichert.

**IST-ZUSTAND** — `.github/workflows/ci.yml`, Job `vanilla-syntax`:
`for f in $(find js -name '*.js') sw.js; do node --check "$f"; done`.
`find js` scheitert (Verzeichnis existiert nicht), die Fehlermeldung landet auf
stderr, das Kommandosubstitut liefert leer — geprüft wird faktisch nur `sw.js`.
`set -e` greift hier nicht, weil der Fehler in der Substitution der `for`-Liste
auftritt.

**ZIEL** — Der Job prüft genau das, was er behauptet, und schlägt fehl, wenn
seine Eingabe verschwindet.

**DATEIEN** — `.github/workflows/ci.yml`.

**SCHRITTE**
1. Entscheidung: Job umbenennen auf seinen realen Zweck („Syntax-Check
   Grabstein-Worker“) und nur `sw.js` prüfen — **oder** ganz entfernen.
   Empfehlung: umbenennen und behalten, `sw.js` wird noch ausgeliefert.
2. Falls behalten: Verzeichnis-Schleife entfernen, `sw.js` direkt prüfen.
3. Zusätzlich absichern: `test -f sw.js` vor dem Check, damit ein Verschwinden
   der Datei auffällt statt stillzuschweigen.

**NICHT ANFASSEN** — `sw.js` selbst; Bestandsnutzer brauchen ihn.

**TESTS** — Gegentest lokal: `sw.js` temporär umbenennen → Kommandofolge muss
mit Exit-Code ≠ 0 abbrechen.

**FERTIG WENN** — Der Job kann nicht mehr grün werden, ohne wirklich zu prüfen.

---

### 14. Toten Dashboard-Altcode entfernen · `BLOCKIERT — braucht Nutzer-Ansage`

> ⛔ **Harter Stopp (2026-08-04):** Diese Aufgabe entfernt Dateien. Nach
> CLAUDE.md §4 Regel 4 und den harten Stopps des Dauerlaufs ist Löschen **nur auf
> ausdrückliche Nutzer-Ansage** erlaubt. Vorprüfung ist erfolgt: Es gibt **keinen
> externen Importeur** (die beiden Dateien referenzieren nur einander; die drei
> Treffer in `schema.ts`, `DashboardWidgets50.tsx` und `RedOsDashboard.tsx` sind ein
> DB-Feldname, ein Kommentar und ein localStorage-Schlüssel). **Offen bleibt** der
> fachliche Abgleich: Von 25 Widget-Kennungen des Altcodes tauchen 16 im
> Live-Dashboard nicht unter demselben Namen auf (`arena`, `atlasglobus`, `backup`,
> `ceo`, `countdown`, `entscheidungen`, `loop`, `path`, `schnell`, `stats`,
> `termine`, `universum`, `wetter`, `wortdestages`, `ziele`, `zitat`). Mehrere davon
> existieren vermutlich unter anderem Namen (`termine` → `NaechsterTerminWidget`,
> `aufgaben` → `FokusAufgabenWidget`). Vor dem Löschen muss jede der 16 einzeln
> belegt abgedeckt sein.

**WARUM** — `WowDashboard.tsx` (19,5 kB) und `dashboardWidgets.ts` (5,9 kB)
werden von nichts importiert. Sie erscheinen aber in Suchergebnissen und führen
Agenten auf die falsche Fährte — CLAUDE.md warnt bereits ausdrücklich davor.

**IST-ZUSTAND** — Verifiziert: keine aktiven Importeure. Live ist
`apps/home/nexus/NexusDashboard.tsx`.

**ZIEL** — Der tote Code ist weg, ohne dass eine Funktion verloren geht.

**DATEIEN** — `app/src/app/WowDashboard.tsx`, `app/src/app/dashboardWidgets.ts`.

**SCHRITTE**
1. Erneut prüfen, dass kein Import existiert (auch dynamische Importe und
   String-Referenzen in Registries).
2. Prüfen, ob eine dort vorhandene Funktion **nicht** im Nexus-Dashboard
   existiert. Wenn ja: Aufgabe abbrechen und die Lücke als eigene Aufgabe
   notieren — Löschen nur bei echter Redundanz.
3. Erst dann entfernen.

**NICHT ANFASSEN** — `DashboardWidgets50.tsx` und `RedOsDashboard.tsx` (aktiv).

**TESTS** — Kadenz; zusätzlich E2E-Smoke, weil Dashboard-Routen betroffen sein
könnten.

**FERTIG WENN** — Dateien entfernt, Kadenz grün, Dashboard unverändert bedienbar.

---

### 15. Weitere verwaiste Dateien systematisch finden · `OFFEN`

**WARUM** — Bei 1413 Quelldateien gibt es mit Sicherheit mehr toten Code als die
zwei bekannten. Jede verwaiste Datei kostet Suchzeit und Bundle-Analyse-Aufwand.

**IST-ZUSTAND** — Kein Werkzeug dafür vorhanden.

**ZIEL** — Eine belastbare Liste verwaister Module — **ohne** automatisches
Löschen.

**DATEIEN** — neu: `tools/validators/check-verwaist.mjs`;
neu: `docs/audit/VERWAISTE-DATEIEN.md` (Bericht).

**SCHRITTE**
1. Importgraph ab den Einstiegspunkten aufbauen (`main.tsx`, `moduleRegistry`,
   Vitest-Setup, Tool-Skripte).
2. Alle `.ts`/`.tsx` unter `app/src/` gegen den Graph halten.
3. Dynamische Importe und Registry-Referenzen als Kanten mitzählen — sonst
   entstehen Falschmeldungen.
4. Ergebnis als Bericht mit Grösse und letzter Änderung.

**NICHT ANFASSEN** — Nichts löschen. Testdateien und `*.d.ts` ausnehmen.

**TESTS** — Stichprobe: fünf gemeldete Dateien manuell gegenprüfen; bei einer
einzigen Falschmeldung ist der Graph unvollständig.

**FERTIG WENN** — Bericht existiert und die Stichprobe ist fehlerfrei.

---

### 16. Verwaiste Dateien in Wellen entfernen · `BLOCKIERT — braucht Nutzer-Ansage`

**WARUM** — Auf einmal löschen ist riskant; in Wellen bleibt jeder Schritt
zurückrollbar.

**IST-ZUSTAND** — Setzt Aufgabe 15 voraus.

**ZIEL** — Nur belegbar toter Code verschwindet.

**DATEIEN** — Je Welle maximal zehn Dateien aus dem Bericht.

**SCHRITTE**
1. Welle zusammenstellen (max. zehn Dateien, thematisch verwandt).
2. Je Datei begründen, warum sie tot ist.
3. Entfernen, Kadenz fahren, ein Commit je Welle.

**NICHT ANFASSEN** — Alles mit Status „unklar“ bleibt liegen.

**TESTS** — Kadenz je Welle; E2E-Smoke muss weiterhin alle Tabs öffnen.

**FERTIG WENN** — Bericht abgearbeitet, keine Route verloren.

---

### 17. Doppelte Katalog- und Datendateien zusammenführen · `OFFEN`

**WARUM** — Grosse Datendateien (`auraExercises.ts` 2592 Z., `kartenBibliothek.ts`
1280 Z., diverse `bibliothekWelle*.ts`) enthalten mit hoher Wahrscheinlichkeit
Doppeleinträge. Doppelte Inhalte führen zu doppelten Lernkarten und verfälschten
Statistiken.

**IST-ZUSTAND** — Mehrere Wellen-Dateien nebeneinander; ein Duplikat-Inventar
existiert nur für den Lexis-Bereich.

**ZIEL** — Keine inhaltlichen Doppelungen; eine Prüfung verhindert neue.

**DATEIEN** — `app/src/apps/*/*/data/*.ts`.

**SCHRITTE**
1. Je Katalog einen Schlüssel definieren (z. B. normalisierter Titel + Fach).
2. Doppelte finden und berichten, **nicht** automatisch löschen.
3. Zusammenführen mit Entscheidung je Fall; Ids stabil halten, sonst brechen
   Lernstände.
4. Unit-Test ergänzen, der Duplikate künftig verhindert.

**NICHT ANFASSEN** — Ids bestehender Einträge; daran hängen Wiederholungsstände.

**TESTS** — Neuer Test schlägt fehl, wenn ein Duplikat eingefügt wird.

**FERTIG WENN** — Duplikat-Test grün und in CI.

---

### 18. Gepinnte Testzahlen entschärfen · `OFFEN`

**WARUM** — Tests, die exakte Katalogzahlen festschreiben, brechen bei jeder
Inhaltserweiterung. Das erzieht dazu, Zahlen anzupassen statt Fehler zu suchen —
und irgendwann wird ein echter Fehler mit angepasst.

**IST-ZUSTAND** — In CLAUDE.md §7 ausdrücklich als wiederkehrende Falle benannt.

**ZIEL** — Tests prüfen Eigenschaften, nicht Zufallszahlen.

**DATEIEN** — Testdateien mit festen Zahlen in `app/src/apps/*/*/`.

**SCHRITTE**
1. Tests mit gepinnten Zahlen suchen.
2. Je Fall entscheiden: Untergrenze statt Gleichheit (`toBeGreaterThan`), oder
   die Eigenschaft prüfen, auf die es wirklich ankommt (keine Duplikate, alle
   Felder gesetzt).
3. Wo eine exakte Zahl fachlich richtig ist, mit Kommentar begründen.

**NICHT ANFASSEN** — Tests, deren Zahl eine echte fachliche Zusicherung ist.

**TESTS** — Katalog testweise um einen Eintrag erweitern → kein Test darf
deswegen brechen.

**FERTIG WENN** — Der Erweiterungstest läuft ohne Anpassung durch.

---

### 19. `oxlint`-Befunde in mitgelieferten Fremdbundles beseitigen · `OFFEN`

**WARUM** — `npx oxlint .` meldet Fehler, die alle aus mitgelieferten
Fremd-Bundles stammen (`three.module.js`, Unter-App-Assets). Weil der volle Lauf
deshalb immer rot ist, prüft das Projekt nur `oxlint src` — Fehler ausserhalb
von `src/` würden nie auffallen.

**IST-ZUSTAND** — `oxlint src` = 0 Fehler ist der gelebte Maßstab.

**ZIEL** — `npx oxlint .` ist grün, damit der volle Lauf wieder aussagekräftig ist.

**DATEIEN** — `app/.oxlintrc.json` (oder Äquivalent), `app/public/extern/**`.

**SCHRITTE**
1. Verursachende Pfade ermitteln.
2. Fremd-Bundles über `ignorePatterns` ausschliessen — sie sind fremder Code,
   den wir nicht pflegen.
3. CI auf `npx oxlint .` umstellen, damit eigener Code ausserhalb `src/`
   mitgeprüft wird.

**NICHT ANFASSEN** — Inhalt der Fremd-Bundles nie editieren.

**TESTS** — `npx oxlint .` mit Exit-Code 0.

**FERTIG WENN** — CI nutzt den vollen Lauf.

---

### 20. Grosse Datenblöcke aus dem Code in Assets auslagern · `OFFEN`

**WARUM** — Regel 8 verlangt „keine Datenmengen im Code“. `auraExercises.ts`
(2592 Z.) und `ernaehrungsplan.ts` (2423 Z.) verstossen dagegen und landen im
JS-Bundle, auch wenn sie selten gebraucht werden.

**IST-ZUSTAND** — Als TypeScript-Module eingebunden, also Teil des Bundles.

**ZIEL** — Grosse, statische Datenmengen werden als Asset geladen, nicht
mitgebündelt.

**DATEIEN** — `app/src/apps/health/gym/data/auraExercises.ts`,
`app/src/apps/health/ernaehrung/data/ernaehrungsplan.ts`.

**SCHRITTE**
1. Je Datei prüfen: rein statisch oder mit Logik vermischt? Nur rein statische
   auslagern.
2. Nach `app/public/data/<name>.json` verschieben, per `fetch` mit Zwischenspeicher
   laden.
3. Typsicherheit erhalten: Schema beim Laden validieren, nicht blind casten.
4. Ladezustand und Fehlerfall im UI abbilden (Standard §16).

**NICHT ANFASSEN** — Übungs-Ids; daran hängen Trainingsprotokolle.

**TESTS** — Kadenz; Bundle-Budget-Prüfung muss eine messbare Verkleinerung
zeigen; Gym und Ernährungsplan im Browser gegenprüfen.

**FERTIG WENN** — Health-Bundle nachweislich kleiner, Funktion unverändert.

---

### 21. Unter-Apps in `public/extern/` inventarisieren · `OFFEN`

**WARUM** — Sieben eingebettete Unter-Apps liegen als fertige Builds im Repo.
Ohne Zuordnung zu ihren Quellen kann sie niemand aktualisieren oder auf
Sicherheitsprobleme prüfen.

**IST-ZUSTAND** — Builds unter `app/public/extern/<slug>/`; Quellen und
Neubau-Anleitung in `tools/extern-apps/README.md`.

**ZIEL** — Je Unter-App: Quelle, Version, Baubefehl, letzte Aktualisierung,
bekannte Fallstricke.

**DATEIEN** — `tools/extern-apps/README.md` erweitern.

**SCHRITTE**
1. Je Unter-App Grösse, Abhängigkeiten und Herkunft erfassen.
2. Die dokumentierten Fallen ergänzen (Spiegel-Lockfiles löschen,
   `HashRouter` statt `BrowserRouter`, blockierende Font-Importe entfernen,
   Build mit `--base=./`).
3. Prüfen, ob eine Unter-App externe Ressourcen nachlädt — das würde die
   Sicherheitsrichtlinie verletzen.

**NICHT ANFASSEN** — Builds nicht neu bauen (eigene Aufgabe).

**FERTIG WENN** — Jede der sieben Apps hat einen vollständigen Eintrag.

---

### 22. Ergebnis von Phase 1 in die Dokumentation zurückschreiben · `OFFEN`

**WARUM** — Wenn Aufräumarbeiten nicht dokumentiert werden, entsteht die nächste
Doku-Lücke sofort wieder.

**IST-ZUSTAND** — Setzt Aufgaben 13–21 voraus.

**ZIEL** — Der aufgeräumte Stand ist der dokumentierte Stand.

**DATEIEN** — `CLAUDE.md`, `docs/architecture/ARCHITECTURE.md`, `WOCHE.md`.

**SCHRITTE**
1. Entfernte Dateien und geänderte Prüfungen nachtragen.
2. In `WOCHE.md` je Welle festhalten, was entfernt wurde und warum.

**NICHT ANFASSEN** — Kein Code.

**FERTIG WENN** — Die Doku-Prüfung aus Aufgabe 12 ist grün.

---

# Phase 2 — Speicher: erst messen, dann IndexedDB (23–42)

Die wichtigste Phase — und die gefährlichste, weil es um Nutzerdaten geht.
Leitsatz: **kopieren, nie löschen; vor jedem Schritt ein Snapshot; nach jedem
Schritt Anzahl und Ids vergleichen.** Ein Bereich gilt erst als migriert, wenn
alle Prüfungen grün sind.

---

### 23. Ist-Verbrauch des Speichers messen · `FERTIG` (2026-08-04)

**WARUM** — Ohne Messung wird eine Migration zur Bauchentscheidung. Bekannt ist:
`dbStore.save()` serialisiert bei **jeder** Mutation die komplette Datenbank
(`JSON.stringify(this.state)`) und schreibt sie unter **einem** Schlüssel.
Wie teuer das wirklich ist, weiss niemand.

**IST-ZUSTAND** — `app/src/database/store.ts`: `save()` → `schreibePayload()` →
`localStorage.setItem(schluessel, payload)`. Ein Feld ändern = alles schreiben.

**ZIEL** — Belastbare Zahlen und ein Schwellenwert, ab dem gehandelt werden muss.

**DATEIEN** — neu: `tools/perf/storage-benchmark.mjs`;
Bericht: `docs/audit/STORAGE-PERFORMANCE.md`.

**SCHRITTE**
1. Synthetische Datenbanken erzeugen (0,5 / 1 / 5 / 10 MB) mit realistischer
   Struktur — aus `createDefaultDB()` plus wachsenden Listen (Kalender,
   Gym-Logs, Finanzen, Lernkarten), nicht mit Zufallsfüllung.
2. Messen: `JSON.stringify`-Dauer, `localStorage.setItem`-Dauer, Gesamtgrösse,
   Anzahl Speichervorgänge in typischen Arbeitsabläufen.
3. Im Browser messen (Playwright), nicht in Node — `localStorage` verhält sich
   dort anders.
4. Ergebnisse als Tabelle festhalten, inklusive der Frage: ab welcher Grösse
   dauert ein Speichern länger als 50 ms (spürbare Verzögerung)?

**NICHT ANFASSEN** — Noch keine Zeile am Store ändern.

**TESTS** — Der Benchmark ist reproduzierbar (zweimal laufen, Abweichung < 20 %).

**FERTIG WENN** — Bericht mit Messwerten und begründetem Schwellenwert existiert.

---

### 24. Schreibhäufigkeit je Bereich messen · `FERTIG` (2026-08-04)

**WARUM** — Nicht die Grösse allein entscheidet, sondern Grösse × Häufigkeit.
Ein selten geschriebener 2-MB-Block ist harmloser als ein 200-kB-Block, der bei
jedem Tastendruck geschrieben wird.

**IST-ZUSTAND** — Unbekannt, welche Bereiche wie oft `update()` auslösen.

**ZIEL** — Eine Rangliste der schreibintensivsten Bereiche.

**DATEIEN** — `app/src/database/store.ts` (temporäre Messinstrumentierung),
Bericht in `docs/audit/STORAGE-PERFORMANCE.md`.

**SCHRITTE**
1. `update()` vorübergehend mit einem Zähler versehen, der die aufrufende
   Domäne protokolliert (nur im Entwicklungsmodus).
2. Typische Abläufe durchspielen: Training loggen, Termin anlegen, Karte lernen,
   Buchung erfassen, Notiz tippen.
3. Ergebnis festhalten; Instrumentierung danach vollständig entfernen.

**NICHT ANFASSEN** — Die Messung darf nicht im Auslieferungsstand landen.

**TESTS** — Nach dem Rückbau: Kadenz grün, keine Reste der Instrumentierung
(Suchlauf).

**FERTIG WENN** — Rangliste liegt vor, Instrumentierung ist restlos entfernt.

> **Erledigt 2026-08-04 — mit einer bewussten Abweichung.** Die Frage „wie oft
> schreibt ein Bereich pro Tag“ hängt am Nutzungsverhalten und ist nicht objektiv
> messbar; gemessen wurde stattdessen die aussagekräftige Grösse: **wie viele
> vollständige Datenbank-Schreibvorgänge EINE Nutzeraktion auslöst.** Und statt
> einer Instrumentierung im Store (die zuverlässig wieder entfernt werden müsste
> und nie im Auslieferungsstand landen darf) beobachtet
> `tools/perf/schreib-haeufigkeit.mjs` `localStorage.setItem` von aussen im
> Browser — es gibt also nichts zurückzubauen. Ergebnis: **jede geprüfte Aktion
> = genau 1 Schreibvorgang.** Werte in `docs/audit/STORAGE-PERFORMANCE.md`.

---

### 25. Tipp-Verhalten prüfen (Schreiben pro Tastendruck) · `FERTIG — Verdacht widerlegt` (2026-08-04)

**WARUM** — Wenn ein Notiz- oder Formularfeld bei jedem Zeichen die gesamte
Datenbank schreibt, ist das der teuerste denkbare Fall.

**IST-ZUSTAND** — Unbekannt; `NotizTextarea` und diverse Formulare sind
Verdachtskandidaten.

**ZIEL** — Kein Eingabefeld löst pro Zeichen einen Vollspeichervorgang aus.

**DATEIEN** — `app/src/apps/brain/wissen/components/NotizExtras.tsx` und weitere
Formularkomponenten.

**SCHRITTE**
1. Im Browser zählen, wie oft `setItem` beim Tippen eines Satzes aufgerufen wird.
2. Betroffene Felder auf verzögertes Speichern umstellen (Entprellung, z. B.
   400 ms nach der letzten Eingabe, plus Speichern beim Verlassen des Feldes).
3. Sicherstellen, dass beim Schliessen des Tabs nichts verloren geht
   (`visibilitychange` → sofort speichern).

**NICHT ANFASSEN** — Kein Datenverlust zugunsten von Geschwindigkeit. Im Zweifel
lieber öfter speichern.

**TESTS** — Playwright: Satz tippen, Tab-Wechsel simulieren, neu laden — Text
muss vollständig da sein. Zusätzlich: Zahl der Schreibvorgänge messbar gesunken.

**FERTIG WENN** — Deutlich weniger Schreibvorgänge **und** kein Datenverlust.

---

### 26. Daten nach Speicherort klassifizieren · `FERTIG` (2026-08-04)

**WARUM** — Nicht alles gehört nach IndexedDB. Kleine Einstellungen sind in
`localStorage` schneller und einfacher; grosse Historien nicht.

**IST-ZUSTAND** — Alles liegt in einem einzigen `localStorage`-Eintrag.

**ZIEL** — Eine verbindliche Zuordnung je Datenfeld.

**DATEIEN** — neu: `docs/audit/SPEICHER-KLASSIFIZIERUNG.md`;
Eingangsgrössen: Aufgaben 6, 7, 23, 24.

**SCHRITTE**
1. Je Feld aus dem Datenmodell (Aufgabe 6) einordnen:
   - **bleibt in `localStorage`**: Theme, UI-Vorlieben, kleine Schalter, aktiver Tab
   - **nach IndexedDB**: Kalenderhistorie, Gym-Logs, Lernverlauf, Tagebuch,
     Finanzbuchungen, Dokument-Metadaten, alle wachsenden Sammlungen
2. Je Kandidat Migrationsreihenfolge festlegen — **klein und unkritisch zuerst**,
   damit das Verfahren an harmlosen Daten erprobt wird.
3. Tresor- und Intima-Daten gesondert behandeln: gleiche Verschlüsselung,
   gleiche Ausschlüsse, keine Aufweichung.

**NICHT ANFASSEN** — Keine Migration in dieser Aufgabe.

**FERTIG WENN** — Jedes Feld hat einen Zielort und eine Reihenfolgenummer.

> **Erledigt 2026-08-04:** `docs/audit/SPEICHER-KLASSIFIZIERUNG.md`. Acht Felder
> wandern (1. `dokumente` … 8. `tagebuch`, nach **steigendem Risiko** sortiert),
> alles Übrige bleibt in `localStorage`. Technische Protokolle wandern
> ausdrücklich **nicht** — sie bekommen eine Obergrenze (Nr. 51). Die 51
> ungesicherten Schlüssel aus Nr. 7 sind ein Sicherungsthema (Nr. 44) und werden
> **nach** Phase 2 entschieden, damit sie am neuen Zielort landen.

---

### 27. Migrationsverfahren festlegen (bevor migriert wird) · `FERTIG` (2026-08-04)

**WARUM** — Das Verfahren muss **einmal** sauber definiert und dann für jeden
Bereich identisch angewandt werden. Bereichsweise Sonderwege sind der sicherste
Weg zu Datenverlust.

**IST-ZUSTAND** — Kein Verfahren definiert.

**ZIEL** — Ein Ablauf, der jederzeit abbrechbar ist.

**DATEIEN** — neu: `docs/audit/MIGRATIONSVERFAHREN.md`; später neu:
`app/src/database/migrationRunner.ts`.

**SCHRITTE** — Der verbindliche Ablauf je Bereich:
1. Originaldaten lesen.
2. **Snapshot anlegen** (bestehendes Auto-Backup in IndexedDB nutzen, eigener
   Schlüssel `vor-migration-<bereich>-<zeit>`).
3. Daten nach IndexedDB **kopieren**.
4. **Anzahl** der Datensätze vergleichen (Quelle vs. Ziel).
5. **Ids** vergleichen — Stichprobe genügt nicht, vollständige Menge.
6. Migrationsmarker setzen (`migrationen.<bereich> = "kopiert"`).
7. Original **behalten**.
8. Bereinigung frühestens in einer späteren Version, separat freigegeben.

**NICHT ANFASSEN** — Schritt 8 ist **kein** Teil der Migration. Kein
automatisches Löschen des alten Payloads, niemals.

**TESTS** — Abbruchtest: nach jedem der Schritte 1–6 den Vorgang hart abbrechen
und die App neu starten — Daten müssen vollständig lesbar bleiben.

**FERTIG WENN** — Der Abbruchtest ist für jeden Schritt bestanden.

> **Erledigt 2026-08-04:** `docs/audit/MIGRATIONSVERFAHREN.md` — die acht Schritte
> mit einer Abbruchtabelle, die für jeden Schritt festhält, was danach gilt.
> Belegt wird der Abbruchtest durch die Tests aus Nr. 28
> (`app/src/database/migrationRunner.test.ts`): Nach **jedem** Fehlerausgang wird
> geprüft, dass **dieselbe** Quell-Instanz unverändert ist — ein Vergleich zweier
> frisch gebauter Quellen würde nichts beweisen.
>
> Zwei Ergänzungen gegenüber dem Entwurf, weil sie im Ablauf sonst fehlen:
> **(a)** Es wird festgelegt, wer zu welchem Zeitpunkt die massgebliche Quelle ist
> (ohne Marker `localStorage`, mit Marker IndexedDB) und dass beide Seiten
> **niemals** gemischt werden — sonst erzeugt jeder Abbruch Doppeleinträge.
> **(b)** Der Id-Vergleich läuft in **beide** Richtungen; ein Waise im Ziel wäre
> nach dem Markerwechsel ein wiederauferstandener Eintrag.

---

### 28. Migrations-Werkzeug bauen · `FERTIG` (2026-08-04)

**WARUM** — Das Verfahren aus Aufgabe 27 muss als Code existieren, sonst wird es
je Bereich neu (und unterschiedlich) implementiert.

**IST-ZUSTAND** — Nur `migrations.ts` für Schema-Versionen vorhanden.

**ZIEL** — Ein wiederverwendbarer Migrationslauf mit eingebauter Prüfung.

**DATEIEN** — neu: `app/src/database/migrationRunner.ts` + Test.

**SCHRITTE**
1. Schnittstelle: `migriereBereich(name, lesen, schreiben, idVon)`.
2. Snapshot, Kopie, Zähl- und Id-Vergleich, Marker — genau in dieser Reihenfolge.
3. Bei jeder Abweichung: abbrechen, Marker **nicht** setzen, Fehler melden.
4. Wiederanlauf-fest: ein zweiter Lauf darf nichts doppelt anlegen.

**NICHT ANFASSEN** — Keinen Bereich anschliessen (das sind Aufgaben 30–38).

**TESTS** — Unit-Tests: erfolgreicher Lauf; Lauf mit fehlendem Datensatz →
Abbruch; doppelter Lauf → keine Duplikate; Abbruch mitten im Kopieren.

**FERTIG WENN** — Alle vier Testfälle grün.

> **Erledigt 2026-08-04:** `app/src/database/migrationRunner.ts` +
> `migrationRunner.test.ts` (13 Tests, alle vier geforderten Fälle enthalten).
> Der Lauf wirft nie — jeder Ausgang ist ein Ergebnis mit benanntem Grund. Kein
> Bereich ist angeschlossen (das bleibt Nr. 30–36); neu in `schema.ts` ist allein
> das optionale Markerfeld `migrationen?: Record<string, "kopiert">`.
>
> **Eine bewusste Abweichung von der Signatur:** Neben `lesen`, `schreiben` und
> `idVon` braucht der Lauf ein **Zurücklesen** des Ziels (`idsLesen`). Ein
> Vergleich gegen das, was der Lauf zu schreiben glaubt, beweist nichts — nur ein
> Vergleich gegen das, was im Ziel wirklich steht.
>
> Drei Fehlerfälle, die im Entwurf nicht vorgesehen waren und die die Tests
> abdecken: doppelte Ids **in der Quelle** (sonst sähe man später nur eine
> Anzahl-Abweichung und suchte im Ziel), Datensätze **ohne Id** (ohne Id ist kein
> Vergleich möglich), und ein **fehlgeschlagener Snapshot** — dann wird gar nicht
> erst kopiert.

---

### 29. Speicherplatz-Grenzen behandeln · `FERTIG (Teil 1: sichtbare Warnung)` (2026-08-04)

**WARUM** — `localStorage` ist auf ~5 MB begrenzt; IndexedDB hat Kontingente, die
der Browser jederzeit entziehen kann. Ohne Behandlung erscheint ein
Speicherfehler als stiller Datenverlust.

**IST-ZUSTAND** — `schreibePayload()` fängt den Fehler ab und meldet
„Speicher voll“ auf der Konsole — für den Nutzer unsichtbar. ⚠️ **Gemessen
(Nr. 23, 2026-08-04): Ab ~5 MB lehnt localStorage den Schreibvorgang ab.** Das ist
keine ferne Möglichkeit, sondern eine harte Grenze, die eine gewachsene Datenbank
erreicht — dann gehen Änderungen still verloren.

**ZIEL** — Der Nutzer erfährt sofort und verständlich, wenn nicht gespeichert
werden konnte.

**DATEIEN** — `app/src/database/store.ts`, `app/src/shared/ui/` (Fehleranzeige).

**SCHRITTE**
1. Bei Speicherfehler einen sichtbaren, bleibenden Hinweis anzeigen (nicht nur
   einen flüchtigen Toast) mit konkretem nächstem Schritt (Export erstellen,
   Platz schaffen).
2. `navigator.storage.estimate()` auswerten und im Leistungs-Panel anzeigen.
3. Dauerhafte Speicherung anfragen (`navigator.storage.persist()`), damit der
   Browser die Daten nicht bei Platzmangel verwirft.

**NICHT ANFASSEN** — Bei Speicherfehler darf der bisherige Zustand nie verworfen
werden.

**TESTS** — Speicherfehler simulieren (`setItem` wirft) → Hinweis erscheint,
App bleibt bedienbar, Daten im Arbeitsspeicher intakt.

**FERTIG WENN** — Simulierter Speicherfehler ist für den Nutzer sichtbar.

---

### 30. Ersten Bereich migrieren: Dokument-Metadaten · `FERTIG` (2026-08-04)

**WARUM** — Bester Einstieg: Die Dateiinhalte liegen bereits in IndexedDB, nur
die Metadaten stecken in der Haupt-DB. Kleiner Umfang, klare Ids, geringes Risiko —
ideal, um das Verfahren zu erproben.

**IST-ZUSTAND** — `db.dokumente` in `localStorage`, Dateiinhalte in
IndexedDB (`babatred-docs/files`).

**ZIEL** — Metadaten und Inhalte liegen im selben Speicher.

**DATEIEN** — `app/src/apps/documents/dokumente/services/DokumenteService.ts`,
`migrationRunner.ts`.

**SCHRITTE**
1. IndexedDB-Speicher für Metadaten anlegen.
2. Migrationslauf anschliessen (Verfahren aus Aufgabe 27).
3. Lesepfade auf den neuen Speicher umstellen, Schreibpfade ebenso.
4. Alte Daten in `db.dokumente` **stehen lassen**.

**NICHT ANFASSEN** — Der bestehende Dateispeicher; Verweise zwischen Metadaten
und Blobs müssen erhalten bleiben.

**TESTS** — Datei hochladen, App neu laden, öffnen, herunterladen, löschen;
Anzahl vor/nach Migration identisch; alle Ids wiedergefunden.

**FERTIG WENN** — Dokumente funktionieren unverändert **und** die Haupt-DB ist
messbar kleiner.

> **Erledigt 2026-08-04** — mit einem **Widerspruch in dieser Aufgabe**, der
> aufgelöst werden musste: Schritt 4 sagt „Alte Daten in `db.dokumente` **stehen
> lassen**“, FERTIG WENN verlangt „die Haupt-DB ist **messbar kleiner**“. Beides
> zugleich geht nicht. Aufgelöst zugunsten von Schritt 4 — das Behalten des
> Originals ist die Sicherheitszusage des ganzen Verfahrens; die Haupt-DB
> schrumpft erst mit der Bereinigung (Nr. 42).
>
> **Gemessen wurde deshalb die Zusage, die jetzt schon gilt:** Ein Datei-Upload
> lässt die Haupt-Datenbank um **0 Zeichen** wachsen (6005 → 6005). Der Bereich
> wächst nicht mehr mit — genau die Ursache, die Nr. 23 hinter den 92 ms
> ausgewiesen hat.
>
> **Umgesetzt:** IndexedDB `babatred-docs` v1 → v2 mit neuem Objektspeicher
> `meta` (`files` unangetastet); `dokumenteMigration()` als Auftrag für
> `migriereBereich`; `useDokumenteMeta.ts` als **einzige** Stelle, die
> entscheidet, welche Seite massgeblich ist — Lesen, Hinzufügen und Entfernen
> gehen alle durch sie. Ein abgebrochener Lauf bleibt nicht still, sondern
> erscheint als Hinweis in der Ansicht (`data-e2e="dokumente-migration-fehler"`).
>
> **Beleg im echten Browser** (`tools/perf/dokumente-migration-beleg.mjs`,
> ohne `?demo=1`, **15/15 grün**): Marker gesetzt · Ziel enthält genau die
> Quell-Ids · Original unberührt · Anzahl in der Ansicht unverändert · nach
> Neuladen nichts verdoppelt · Upload landet nur im neuen Speicher · Vorschau
> liest den Dateiinhalt · Löschen wirkt nur im Ziel, **das Original bleibt auch
> danach unverändert**.
>
> Nebenbefund aus einem fehlgeschlagenen ersten Lauf: Metadaten **ohne**
> zugehörigen Dateiinhalt (hier künstlich eingespielt) melden beim Öffnen
> korrekt einen Fehler statt still nichts zu tun.

---

### 31. Zweiter Bereich: Gym-Trainingsprotokolle · `FERTIG` (2026-08-04)

**WARUM** — Wachsende Liste, häufig geschrieben, gut abgegrenzt — der typische
Kandidat, an dem sich der Nutzen zeigt.

**IST-ZUSTAND** — `db.redOs.gym.logs` in der Haupt-DB.

**ZIEL** — Ein Trainingssatz schreibt nicht mehr die gesamte Datenbank.

**DATEIEN** — `app/src/apps/health/gym/services/GymService.ts`.

**SCHRITTE**
1. Speicher anlegen, Migrationslauf anschliessen.
2. Lese- und Schreibpfade umstellen.
3. Prüfen, dass Progressions-Berechnung und Kalender-Brücke unverändert
   funktionieren — sie lesen dieselben Daten.

**NICHT ANFASSEN** — Rotationslogik: Position rückt **nur** beim Abschluss einer
Einheit vor, nie durch Zeitablauf.

**TESTS** — Bestehende Gym-Tests grün; Verlaufskurve zeigt dieselben Werte;
Ids vollständig; Anzahl identisch.

**FERTIG WENN** — Ein Satz-Log schreibt messbar weniger Daten als vorher.

> **Erledigt 2026-08-04 — mit einem anderen Lösungsweg als bei Nr. 30, aus einem
> harten Grund:** Bei den Dokumenten las **eine** Ansicht die Daten, dort liess
> sich der Lesepfad einfach auf IndexedDB umstellen. Die Trainingssätze haben
> **22 Lesestellen in 6 Modulen** (Statistik, Progression, Rotation, Fitness,
> Kalender-Brücke), alle synchron über `leseGymLogs(db)`. IndexedDB ist
> asynchron — alle 22 umzubauen hiesse, genau die Rotationslogik anzufassen, die
> diese Aufgabe als **NICHT ANFASSEN** markiert.
>
> **Gewählter Weg — „eingefrorener Bereich" (`database/eingefroreneBereiche.ts`):**
> Die Liste lebt im Arbeitsspeicher weiter unter `db.redOs.gym.logs`; **alle 22
> Lesestellen bleiben unverändert**, das Neuzeichnen ebenfalls. Nur beim
> Schreiben nach `localStorage` setzt der Store für einen migrierten Bereich den
> **eingefrorenen Originalwert** ein. Der Eingriff sitzt damit an **einer**
> Stelle statt an 22 — und die Zusage „Original bleibt liegen" gilt sogar
> wörtlicher als vorher: Der gespeicherte Stand ändert sich Zeichen für Zeichen
> nicht mehr.
>
> **Gemessen** (`tools/perf/gym-migration-beleg.mjs`, echter Browser ohne
> `?demo=1`, **9/9 grün**). Fünf Sätze nacheinander, Grösse des gespeicherten
> Stands danach:
>
> | | Satz 1 | Satz 2 | Satz 3 | Satz 4 | Satz 5 |
> |---|---:|---:|---:|---:|---:|
> | vorher | 9 602 | 9 703 | 9 804 | 9 905 | 10 006 |
> | nachher | 9 537 | 9 537 | 9 537 | 9 537 | 9 537 |
>
> **Wachstum über vier weitere Sätze: vorher +404 Zeichen, nachher +0.** Das ist
> der eigentliche Gewinn — nicht ein einzelner Speichervorgang wird billiger,
> sondern die Datenbank hört auf, mit dem Training zu wachsen. Damit hört auch
> der in Nr. 23 gemessene Kostenanstieg auf.
>
> Der Vorher-Wert ist **am echten Code gemessen**, nicht geschätzt: Im
> Vergleichslauf wird der Zielspeicher gesperrt, der Migrationslauf bricht
> sauber ab, der Marker bleibt ungesetzt — und die App schreibt wie bisher alles
> nach `localStorage`. Damit ist nebenbei belegt, dass ein fehlgeschlagener Lauf
> auf den alten Weg zurückfällt, statt Daten zu verlieren.
>
> **Unverändert geblieben:** gleich viele Sätze im Verlauf sichtbar (31 in beiden
> Zuständen), Rotationslogik nicht angefasst, alle Gym-, Fitness- und
> Kalender-Tests grün.
>
> **Ein Risiko, das dabei sichtbar wurde und behandelt ist:** Steht der Marker,
> lässt sich der Stand aus IndexedDB aber nicht laden, zeigt die App den
> älteren, eingefrorenen Stand. Das sähe aus wie „nie trainiert". Deshalb
> erscheint in dem Fall eine Warnung (`data-e2e="gym-lade-warnung"`) statt
> stiller falscher Leere.

---

### 32. Dritter Bereich: Kalender-Historie · `FERTIG — mit begründeter Abweichung` (2026-08-04)

**WARUM** — Grösster Dauerwachser; jeder Termin bleibt für immer.

**IST-ZUSTAND** — `db.kalender` vollständig in der Haupt-DB.

**ZIEL** — Nur der benötigte Zeitraum wird geladen, nicht die gesamte Historie.

**DATEIEN** — `app/src/apps/projects/kalender/services/KalenderService.ts`.

**SCHRITTE**
1. Speicher mit Index auf `date` anlegen — sonst bringt die Migration nichts.
2. Migrationslauf anschliessen.
3. `expandEvents` auf zeitraumbezogenes Laden umstellen.
4. Wiederkehrende Termine sorgfältig behandeln: Ein Serientermin muss auch dann
   gefunden werden, wenn sein Startdatum ausserhalb des geladenen Zeitraums liegt.

**NICHT ANFASSEN** — Die lokale Datumsauswertung (`iso()`); der frühere
UTC-Fehler darf nicht zurückkehren.

**TESTS** — Bestehende Kalender-Tests grün; zusätzlich ein Test mit einem
Serientermin, dessen Start vor dem geladenen Fenster liegt.

**FERTIG WENN** — Monatsansicht lädt spürbar schneller, alle Termine korrekt.

> **Erledigt 2026-08-04 — Schritt 3 wurde bewusst NICHT umgesetzt, und das ist
> der wichtigste Teil dieses Eintrags.**
>
> **Warum kein zeitraumbezogenes Laden:** `db.kalender` wird an **54 Stellen in
> über 30 Dateien** synchron gelesen. Darunter sind mindestens acht Module, die
> die **gesamte** Historie auswerten — Jahresrückblick (`WrappedService`),
> Zeitmaschine (`LifeReplayService`), Statistik, Atlas, Energie, Discover,
> Missionen, Datenpaket-Export. Ein Speicher, der nur einen Monat liefert, würde
> genau diese Funktionen kaputtmachen. Das ZIEL der Aufgabe („nur der benötigte
> Zeitraum wird geladen") steht damit im Widerspruch zu Regel 4 („keine
> Funktionalität entfernen"). Aufgelöst zugunsten von Regel 4.
>
> **Was stattdessen umgesetzt ist** — dasselbe Muster wie Nr. 31: Der
> Speicherort wechselt nach IndexedDB, der Lesepfad bleibt. Der **Index auf
> `date` ist trotzdem angelegt** und mit `termineImZeitraum()` nutzbar, damit ein
> späterer, gezielter Schritt (etwa nur für die Monatsansicht, ohne die
> Voll-Auswertungen anzufassen) ohne weiteren Umbau möglich ist.
>
> **Die Persistenz wurde dabei umgebaut — der erste Entwurf war eine Falle.**
> Bei Nr. 31 spiegelte jeder Mutator seinen Datensatz selbst nach IndexedDB. Beim
> Kalender gibt es **acht Schreibstellen in vier Modulen** (KalenderService,
> ErnaehrungBridge, FitnessTrainingService, FitnessMealPrepService) — eine
> übersehene hiesse: Der Termin erscheint sichtbar und ist beim nächsten Start
> weg. Jetzt gleicht der Store **nach jedem Speichervorgang** den Zielspeicher an
> den Arbeitsspeicher an (neu/geändert schreiben, verschwundene löschen). Damit
> ist **jeder** Schreiber erfasst, auch die, die ich nicht gefunden habe. Gym
> wurde auf denselben Weg umgestellt.
>
> **Belegt** (`tools/perf/kalender-migration-beleg.mjs`, echter Browser ohne
> `?demo=1`, **9/9 grün**), 301 Termine über drei Jahre:
> Marker gesetzt · alle 301 im Ziel · Original unberührt · **Serientermin mit
> Start 2024 ist in der heutigen Ansicht sichtbar** (die ausdrückliche
> Testforderung) · Datums-Index liefert exakt die 100 Termine aus 2025 · drei neu
> angelegte Termine landen im Ziel (302 → 303 → 304), während der gespeicherte
> Stand **bei 301 Terminen und 53 800 Zeichen konstant** bleibt.
>
> **Zur Zusage „Monatsansicht lädt spürbar schneller":** Das wird hier **nicht**
> behauptet. Die Ansicht liest weiterhin dieselbe Liste aus dem Arbeitsspeicher;
> schneller wird sie erst mit dem zeitraumbezogenen Laden, das aus dem oben
> genannten Grund nicht Teil dieser Aufgabe sein kann. Gewonnen ist etwas
> anderes und Messbares: Der Kalender lässt die Haupt-Datenbank nicht mehr
> wachsen.
>
> Zwei eigene Fehlversuche gehören zum Bild: Der Beleg meldete den Serientermin
> zuerst als unsichtbar — die Testdaten nutzten `repeat` statt `recur`. Und der
> Dialog fing den nächsten Klick ab, weil er nicht sauber geschlossen wurde. Beide
> Male lag der Fehler im Messgerät, nicht in der App.

---

### 33. Vierter Bereich: Finanzbuchungen · `FERTIG` (2026-08-04)

**WARUM** — Wächst dauerhaft, wird für Auswertungen über lange Zeiträume gelesen.

**IST-ZUSTAND** — `db.finanzen.eintraege` in der Haupt-DB.

**ZIEL** — Buchungen liegen in IndexedDB, Auswertungen bleiben schnell.

**DATEIEN** — `app/src/apps/finance/**/services/`.

**SCHRITTE**
1. Speicher mit Index auf `date` anlegen, Migrationslauf anschliessen.
2. Auswertungen (Budget, Monatsbilanz, Kategorien) auf zeitraumbezogene
   Abfragen umstellen.
3. Beträge als Ganzzahl-Rappen prüfen (siehe Aufgabe 47) — nicht in derselben
   Aufgabe ändern, aber notieren.

**NICHT ANFASSEN** — Rundungsverhalten in dieser Aufgabe nicht anfassen.

**TESTS** — Monatsbilanz vor/nach Migration auf den Rappen identisch.

**FERTIG WENN** — Zahlen unverändert, Datenbank kleiner.

> **Erledigt 2026-08-04.** `db.finanzen.eintraege` hat **32 Lesestellen in 18
> Dateien** → wieder der eingefrorene Bereich (Nr. 31/32). Speicher
> `babatred-finanzen` mit **Index auf `date`** (`buchungenImZeitraum()`).
> Beträge wurden **nicht angefasst** — kein Runden, kein Umrechnen in Rappen;
> das bleibt Nr. 47. Ein Kopiervorgang kopiert.
>
> **Die Kernforderung ist belegt** (`tools/perf/finanzen-migration-beleg.mjs`,
> **6/6 grün**): 240 Buchungen mit krummen Beträgen, und die **243 in der
> Oberfläche angezeigten Geldbeträge sind vor und nach der Migration Zeichen für
> Zeichen identisch** — Bilanz, Einnahmen, Ausgaben und jede einzelne Zeile.
> Verglichen wird bewusst die **Anzeige**, nicht meine eigene Nachrechnung.
>
> **Dieser Beleg hat einen Fehler in Nr. 31/32 aufgedeckt, der dort unsichtbar
> geblieben war:** `getAll()` liefert nach Schlüssel sortiert, die alte Liste
> stand in Einfügereihenfolge. Einträge mit **gleichem Datum tauschten dadurch
> in der Anzeige die Plätze**. Die Summen stimmten, die Reihenfolge nicht — die
> Gym- und Kalender-Belege verglichen nur Anzahlen und haben es deshalb nicht
> gesehen. Behoben mit `ordneWieOriginal()`: Die gespiegelte Liste bekommt die
> Reihenfolge des eingefrorenen Originals zurück, neue Datensätze landen hinten
> — dort, wo ein `push` sie auch abgelegt hätte. Gilt jetzt für **alle drei**
> bereits migrierten Bereiche.
>
> **Zur Zusage „Datenbank kleiner":** Sie wird auch hier nicht behauptet. Der
> gespeicherte Stand bleibt bei 240 Buchungen liegen (Schritt 7 des Verfahrens)
> und wächst nur nicht mehr mit. Kleiner wird die Datenbank erst mit der
> gesondert freigegebenen Bereinigung (Nr. 42).
>
> Ein eigener Fehlversuch gehört dazu: Der erste Beleg fand **null** Beträge, weil
> die App die Währung **vor** die Zahl setzt (`CHF-257.98`). Die Prüfung „Beträge
> identisch" wäre als *leer gegen leer* durchgegangen. Deshalb steht im Werkzeug
> zusätzlich die Prüfung, dass überhaupt Beträge gefunden wurden.

---

### 34. Fünfter Bereich: Lernkarten-Verlauf · `BLOCKIERT — Nutzer-Sperre`

**WARUM** — Der Wiederholungsverlauf wächst mit jeder Lerneinheit und wird bei
jeder Antwort geschrieben.

**IST-ZUSTAND** — Lernzustände und Antwort-Protokoll in der Haupt-DB.

**ZIEL** — Eine Antwort schreibt nur den betroffenen Lernstand.

**DATEIEN** — `app/src/apps/learning/lexis/services/LernItemService.ts`,
`flashcards/services/`.

**SCHRITTE**
1. Lernzustände und Antwort-Protokoll trennen: Zustand klein und häufig
   geschrieben, Protokoll gross und nur angehängt.
2. Migrationslauf anschliessen.
3. Fälligkeits-Abfragen über einen Index auf das Fälligkeitsdatum.

**NICHT ANFASSEN** — Die Wiederholungs-Algorithmen selbst.

**TESTS** — Bestehende Lexis-Tests grün; Fälligkeitsliste vor/nach identisch.

**FERTIG WENN** — Antworten fühlen sich unmittelbar an, Verlauf vollständig.

---

### 35. Sechster Bereich: Tagebuch · `SCHRITT 1 FERTIG — Wächter steht` (2026-08-04)

**WARUM** — Wächst, ist aber besonders schutzbedürftig — hier gelten
Datenschutz-Grenzen ohne Ausnahme.

**IST-ZUSTAND** — `db.tagebuch` in der Haupt-DB, vom Modell-Zugriff und Export
ausgeschlossen.

**ZIEL** — Migration ohne jede Aufweichung des Schutzes.

**DATEIEN** — `app/src/apps/**/tagebuch/`.

**SCHRITTE**
1. Vor der Migration prüfen, **wo** der Ausschluss durchgesetzt wird.
2. Migrationslauf anschliessen und den Ausschluss auf den neuen Speicher
   ausdehnen.
3. Prüfen, dass der neue Speicher nicht versehentlich in Export oder
   Modell-Kontext gerät.

**NICHT ANFASSEN** — Der Ausschluss selbst; Inhalte gehen nie an ein Modell,
in keinen Bericht, in keinen Export.

**TESTS** — Wächter-Test: Export erzeugen und sicherstellen, dass kein
Tagebuch-Inhalt enthalten ist — vor **und** nach der Migration.

**FERTIG WENN** — Wächter-Test grün, Inhalte vollständig.

> **Schritt 1 erledigt 2026-08-04 — die Prüfung, WO der Ausschluss greift.**
> Das Ergebnis ist beruhigender als erwartet, und zwar aus einem strukturellen
> Grund:
>
> 1. **`darfAnKi()`** (`ConsentService.ts:53`) gibt für `tagebuch`, `tresor` und
>    `intima` **als allererstes** `false` zurück — noch bevor irgendein Schalter
>    gelesen wird. Kein Consent-Wert kann das aufheben.
> 2. **`baueDatenpaket()`** ist eine **Positivliste**: Es zählt auf, *was*
>    exportiert wird. Das Tagebuch steht dort schlicht nicht. Das ist deutlich
>    stärker als ein Ausschlussfilter — ein Filter kann man vergessen zu pflegen,
>    eine Aufzählung nicht.
>
> **Beides hängt nicht am Speicherort.** Ein Umzug des Tagebuchs nach IndexedDB
> kann den Schutz daher nicht aufweichen. Damit das nicht Behauptung bleibt,
> steht der Wächter-Test jetzt als Code:
> `DatenpaketExport.test.ts` (**7 Tests**) — ein Tagebuch- und ein
> Tresor-Geheimnis tauchen in **keiner** exportierten Datei auf, auch nicht mit
> allen Opt-ins; keine Datei trägt „tagebuch"/„passwo" im Namen; `darfAnKi`
> verweigert selbst dann, wenn man erfundene Schalter setzt. Plus ein **Wächter
> zum Wächter**: Das Datenpaket muss überhaupt Dateien enthalten — sonst enthielte
> es trivialerweise kein Geheimnis.
>
> **Der Test läuft ab jetzt bei jeder Änderung mit.** Die eigentliche Migration
> (Schritte 2–3) bleibt offen; sie ist der letzte Schritt der Klassifizierung und
> soll erst laufen, wenn das Verfahren an den sieben harmlosen Bereichen getragen
> hat — was es inzwischen hat.

---

### 36. Verbleibende Sammlungen migrieren · `FERTIG — bis auf gesperrte Stufen` (2026-08-04)

**WARUM** — Nach den fünf erprobten Bereichen folgt der Rest nach demselben,
bewährten Verfahren.

**IST-ZUSTAND** — Setzt Aufgaben 30–35 voraus.

**ZIEL** — Alle als „IndexedDB“ klassifizierten Felder sind migriert.

**DATEIEN** — Gemäss Klassifizierung aus Aufgabe 26.

**SCHRITTE**
1. Reihenfolge aus der Klassifizierung einhalten.
2. Je Bereich ein Commit, je Bereich die volle Abnahme.
3. Nach jedem Bereich die Grösse der Haupt-DB messen und festhalten.

**NICHT ANFASSEN** — Nichts bündeln; ein Bereich je Durchgang.

**TESTS** — Je Bereich: Anzahl, Ids, fachliche Kennzahl unverändert.

**FERTIG WENN** — Klassifizierungsliste vollständig abgearbeitet.

> **Stufe 6 der Klassifizierung erledigt 2026-08-04: `redOs.notizen`.**
> Der bislang grösste Fall — **176 Lesestellen in 39 Dateien** (Graph,
> Rückverweise, Suche, Denkpartner, Vault-Export, Dashboard-Widgets). Wieder der
> eingefrorene Bereich; Speicher `babatred-notizen` mit Index auf `geaendert`.
> `redOs.notizVersionen` liegt in einem **eigenen** localStorage-Schlüssel und
> ist nicht betroffen (eigenes Thema: Nr. 44).
>
> **Der eigentliche Fund dieser Welle war ein Zeitfenster.** Der Beleg meldete
> mehr Notizen im Ziel als eingespielt. Nachgesehen statt geraten: Die
> Wissen-Ansicht legt beim Öffnen selbst an — zwei Vorlagen und die Tagesnotiz.
> Korrektes Verhalten, aber es deckte auf, dass die App bereits schreibt, während
> der Marker steht und der Zielspeicher **noch nicht angemeldet** ist. In diesem
> Moment hätte das Spiegeln den frischen Datensatz **weggeworfen**. Behoben mit
> `mitNachzueglern()`: Was das Ziel nicht kennt, bleibt erhalten und wird beim
> ersten Abgleich nachgeschrieben. Ausserdem wird jetzt der **Ziel**-Stand
> angemeldet (nicht die gespiegelte Liste) — sonst gälten die Nachzügler als
> bereits geschrieben und kämen nie an. Gilt für **alle vier** migrierten Bereiche.
>
> **Belegt** (`tools/perf/notizen-migration-beleg.mjs`, **9/9 grün**): 120
> Notizen mit Wikilinks und Tags · alle 120 im Ziel · Original unberührt · die
> angezeigten Titel **inklusive Reihenfolge** identisch · gleich viele
> Tag-Verknüpfungen sichtbar · zusätzlich im Ziel **genau** die von der App
> selbst angelegten Notizen (zwei Vorlagen + einmal die Tagesnotiz). Geprüft wird
> bewusst nicht eine Gesamtzahl, sondern **was** zusätzlich entsteht.
>
> **Stufe 7 erledigt 2026-08-04: `baustelle` + `autoTracking`.** Beide in einer
> IndexedDB `babatred-arbeitszeit`, aber in **getrennten** Objektspeichern mit
> **getrennten** Markern — bricht der eine ab, bleibt der andere unberührt
> (`Promise.allSettled` im Start-Schritt). Je Speicher ein Index auf `datum`.
>
> Die Klassifizierung nennt diese Stufe „rechtlich relevante Zeiten, besondere
> Sorgfalt beim Vergleich". Der Beleg
> (`tools/perf/arbeitszeit-migration-beleg.mjs`, **12/12 grün**) prüft deshalb
> nicht Anzahlen, sondern **Summen**: 90 Arbeitstage mit krummen Zeiten und
> Pausen, 60 Fahrzeug-Einträge. **791,75 Stunden und CHF 4 413 — im Zielspeicher
> identisch zum Original.** Die Sollwerte sind bewusst **nicht** eingetragen,
> sondern zweimal gerechnet (Ziel und Original); eine selbst hingeschriebene Zahl
> prüft nur das eigene Kopfrechnen. Zusätzlich sind je 60 angezeigte Zahlen aus
> beiden Ansichten Zeichen für Zeichen gleich.
>
> **Zwei eigene Fehler im Messgerät gehören dazu** — beide von den
> Wächter-Prüfungen gefangen, nicht vom Zufall:
> 1. Die Fahrten-Ansicht lag unter `#/alltag/auto`, nicht `#/auto`. Die Prüfung
>    „Zahlen identisch" wäre als **leer gegen leer** durchgegangen; gefangen hat
>    es die Prüfung „überhaupt Zahlen sichtbar".
> 2. Meine Testdaten erfanden die Felder `{km, zweck, von, nach}` — der echte
>    `AutoEintrag` hat `{typ, datum, kmStand, kosten, liter, notiz}`.
>
> **Nebenbefund (nicht Teil dieser Aufgabe):** `AutoView` stürzt bei einem
> Eintrag ohne `typ` ab (`e.typ.charAt(0)`, `AutoView.tsx:120`). Der
> Bereichs-Fehlerfang fängt es sauber ab, die App läuft weiter. Aus der App
> heraus kann so ein Eintrag nicht entstehen — aus einem fremden Import schon.
> Gehört zu Nr. 46 (Selbstheilung überprüfbar machen).

> **Noch offen in dieser Aufgabe:** nichts mehr ausser den gesperrten Stufen.
> Stufe 5 (`flashcards` + `redOs.lexis.*`) ist über Nr. 34 **blockiert**,
> Stufe 8 (`tagebuch`) ist Nr. 35.

---

### 37. Speicherzugriff je Domäne kapseln · `OFFEN`

**WARUM** — Wenn jede Komponente selbst weiss, wo Daten liegen, ist der nächste
Speicherwechsel wieder ein Grossumbau.

**IST-ZUSTAND** — Zugriff läuft direkt über `useDB()` und `db.<feld>`.

**ZIEL** — Je Domäne eine Zugriffsschicht, die den Speicherort verbirgt.

**DATEIEN** — `app/src/apps/<domäne>/*/services/`.

**SCHRITTE**
1. Je migriertem Bereich eine Zugriffsschicht mit klaren Methoden
   (`liste`, `lade`, `speichere`, `loesche`).
2. Komponenten auf die Schicht umstellen, nicht auf den Speicher.
3. Die React-Schnittstelle bewusst kompatibel halten — nicht gleichzeitig
   hunderte Komponenten umbauen.

**NICHT ANFASSEN** — `useDB()` bleibt vorerst bestehen; parallele Umbauten
erhöhen das Risiko.

**TESTS** — Kadenz je Domäne.

**FERTIG WENN** — Kein direkter IndexedDB-Aufruf mehr in Komponenten.

---

### 38. Gezieltes Speichern statt Vollspeichern · `OFFEN`

**WARUM** — Der eigentliche Gewinn der Migration. Solange `update()` weiterhin
alles schreibt, war die Arbeit umsonst.

**IST-ZUSTAND** — `update()` → `save()` → kompletter Payload.

**ZIEL** — Eine Änderung schreibt nur den betroffenen Datensatz.

**DATEIEN** — `app/src/database/store.ts`, Zugriffsschichten aus Aufgabe 37.

**SCHRITTE**
1. Schreibpfade der migrierten Bereiche vom Vollspeichern entkoppeln.
2. `localStorage` nur noch für die verbliebenen kleinen Felder schreiben.
3. Messen: ein Trainingssatz darf keinen vollständigen DB-Payload mehr erzeugen.

**NICHT ANFASSEN** — Die Mehr-Tab-Sicherheit (Aufgabe 40) muss erhalten bleiben.

**TESTS** — Messung aus Aufgabe 23 wiederholen; Schreibmenge je Aktion muss
deutlich sinken.

**FERTIG WENN** — Nachweisbar: Satz-Log schreibt keinen globalen Payload mehr.

---

### 39. Wiederherstellung aus IndexedDB absichern · `FERTIG` (2026-08-04)

**WARUM** — Ein Backup, das sich nicht zurückspielen lässt, ist kein Backup.
Nach der Migration muss die Wiederherstellung beide Speicher bedienen.

**IST-ZUSTAND** — `autoBackup.ts` sichert den `localStorage`-Payload.

**ZIEL** — Backup und Wiederherstellung umfassen alle Speicherorte.

**DATEIEN** — `app/src/settings/autoBackup.ts`, Backup-Umschlag, Cloud-Dienst.

**SCHRITTE**
1. Backup-Format um die IndexedDB-Bereiche erweitern, versioniert.
2. Wiederherstellung: erst prüfen, dann Snapshot des Ist-Zustands, dann
   einspielen.
3. Alte Backups müssen weiterhin lesbar bleiben.

**NICHT ANFASSEN** — Verschlüsselung des Tresors; Format nur erweitern, nie
inkompatibel ändern.

**TESTS** — Altes Backup einspielen; neues Backup erzeugen, alles löschen,
zurückspielen, Datenbestand vergleichen.

**FERTIG WENN** — Beide Wiederherstellungswege verlustfrei.

> **Erledigt 2026-08-04 — vorgezogen, weil Phase 2 die Sicherung sonst
> stillschweigend zerstört hätte.** Diese Aufgabe stand hinter Nr. 33 in der
> Reihenfolge. Beim Abschluss von Nr. 33 fiel auf: Seit Nr. 31 sicherte das
> Auto-Backup den **eingefrorenen** `localStorage`-Stand — also **ohne** alles,
> was seit der Migration dazugekommen war. Ein Backup, das schweigend
> unvollständig ist, ist schlimmer als keines. Deshalb hier vorgezogen statt
> „später".
>
> **Zwei Hälften, die nur zusammen funktionieren:**
> 1. **Sichern:** Snapshots nehmen jetzt `vollstaendigerPayload()` — den
>    kompletten Stand aus dem Arbeitsspeicher, ohne den Einfrier-Tausch. Das
>    Format ändert sich **nicht**: Es bleibt dieselbe Datenbank-JSON, nur
>    vollständig. Alte Sicherungen bleiben lesbar.
> 2. **Zurückspielen:** Beim Einspielen werden die Marker der eingefrorenen
>    Bereiche aus dem Payload entfernt (`loescheMarkerFuerEingefrorene`). Ohne
>    das hätte der Start-Schritt den zurückgespielten Stand sofort wieder mit dem
>    Inhalt aus IndexedDB überschrieben — die Wiederherstellung wäre **wirkungslos**
>    gewesen, ohne dass es jemand merkt. Gilt für den lokalen Snapshot **und**
>    den Cloud-Restore.
>
> **Boot-Reihenfolge geändert:** Das Auto-Backup läuft jetzt erst, **nachdem**
> alle Bereiche gespiegelt sind (`Promise.allSettled` in `main.tsx`). Vorher hätte
> es weiterhin den unvollständigen Stand gesichert.
>
> **Offen und bewusst nicht getan:** Nach einem Zurückspielen enthält der
> Zielspeicher noch die neueren Datensätze. Der nächste Migrationslauf bricht
> dann sichtbar mit „Waisen im Ziel" ab — die App arbeitet korrekt aus
> `localStorage` weiter, es geht nichts verloren, aber der Bereich bleibt
> unmigriert. Das aufzulösen hiesse, Datensätze aus dem Zielspeicher zu
> **löschen**; das braucht eine ausdrückliche Ansage (CLAUDE.md §4 Regel 4) und
> gehört zu Nr. 42.

---

### 40. Mehr-Tab-Sicherheit erhalten · `OFFEN`

**WARUM** — Das Projekt hat bereits eine durchdachte Absicherung
(`BroadcastChannel`, Revisions-Vergleich vor dem Schreiben, Restore-Sperre).
Diese Stärke darf die Migration nicht zerstören.

**IST-ZUSTAND** — In `store.ts`: `tabKanal`, `erwarteteRevision`-Vergleich,
`externerRestoreAktiv`.

**ZIEL** — Dieselben Garantien für IndexedDB-Daten.

**DATEIEN** — `app/src/database/store.ts`, Zugriffsschichten.

**SCHRITTE**
1. Änderungsbenachrichtigung je Bereich über denselben Kanal senden.
2. Vergleich-vor-Schreiben auf Datensatzebene übertragen.
3. Restore-Sperre auf beide Speicher ausdehnen.

**NICHT ANFASSEN** — Die bestehende Logik nicht ersetzen, nur erweitern.

**TESTS** — Automatisiert:
- Tab A liest, Tab B ändert, Tab A speichert veralteten Stand → **darf B nicht
  überschreiben**.
- Tab A offen, in Tab B Backup eingespielt, Tab A speichert danach → **darf den
  wiederhergestellten Stand nicht zerstören**.

**FERTIG WENN** — Beide Nebenläufigkeits-Tests grün.

---

### 41. Speicher-Diagnose für den Nutzer · `OFFEN`

**WARUM** — Nach der Migration verteilen sich Daten auf mehrere Speicher.
Ohne Übersicht kann niemand — auch der Nutzer nicht — Probleme einordnen.

**IST-ZUSTAND** — `RedLeistung.tsx` zeigt die Grösse des `localStorage`-Eintrags.

**ZIEL** — Eine ehrliche Übersicht über alle Speicherorte.

**DATEIEN** — `app/src/apps/settings/leistung/RedLeistung.tsx`,
`SystemDiagnose.ts`.

**SCHRITTE**
1. Je Speicher Grösse und Datensatzzahl anzeigen.
2. Kontingent und freien Platz aus `navigator.storage.estimate()` anzeigen.
3. Migrationsstand je Bereich sichtbar machen.

**NICHT ANFASSEN** — Keine Löschfunktion einbauen (Löschen nur auf Ansage).

**TESTS** — Anzeige stimmt mit den tatsächlichen Grössen überein.

**FERTIG WENN** — Alle Speicherorte sind sichtbar.

---

### 42. Bereinigung des Altbestands vorbereiten (nicht ausführen) · `OFFEN`

**WARUM** — Irgendwann sollen die kopierten Altdaten weg — aber erst, wenn die
Migration über längere Zeit nachweislich stabil war. Diese Aufgabe bereitet das
vor, **ohne** zu löschen.

**IST-ZUSTAND** — Altdaten bleiben nach Migration bewusst liegen.

**ZIEL** — Ein geprüfter Plan, der später auf ausdrückliche Ansage ausgeführt
werden kann.

**DATEIEN** — neu/erweitern: `docs/audit/MIGRATIONSVERFAHREN.md` (Abschnitt Bereinigung).

**SCHRITTE**
1. Bedingungen festlegen: Migration mindestens X Versionen stabil, Prüfsummen
   gleich, Backup vorhanden.
2. Ablauf beschreiben: nochmals Snapshot, nochmals vergleichen, dann entfernen.
3. Ausdrücklich festhalten, dass dieser Schritt eine Nutzer-Freigabe braucht.

**NICHT ANFASSEN** — **Nichts löschen.** Diese Aufgabe erzeugt ausschliesslich
einen Plan.

**FERTIG WENN** — Der Plan existiert und ist als „wartet auf Freigabe“ markiert.

---

# Phase 3 — Datenmodell und Schema-Migrationen (43–52)

---

### 43. `schema.ts` aufteilen · `OFFEN`

**WARUM** — 2026 Zeilen in einer Datei: jede Änderung berührt alles, Konflikte
bei paralleler Arbeit sind vorprogrammiert, und niemand überblickt die Folgen.

**IST-ZUSTAND** — Alle Typen plus `createDefaultDB()` in einer Datei.

**ZIEL** — Typen liegen bei ihrer Domäne, `schema.ts` fügt nur zusammen.

**DATEIEN** — `app/src/database/schema.ts` → `app/src/database/schema/*.ts`.

**SCHRITTE**
1. Typen nach Domäne gruppieren (`schema/health.ts`, `schema/finance.ts`, …).
2. `schema.ts` re-exportiert alles — bestehende Importe bleiben gültig.
3. `createDefaultDB()` entsprechend aufteilen, Zusammenbau an einer Stelle.

**NICHT ANFASSEN** — Keine Feldnamen, keine Typen ändern; reine Umsortierung.

**TESTS** — Kadenz; zusätzlich prüfen, dass `createDefaultDB()` vor und nach der
Aufteilung dasselbe Objekt liefert (Tiefenvergleich im Test).

**FERTIG WENN** — Keine Datei über 400 Zeilen, Tiefenvergleich grün.

---

### 44. Lose Speicher-Schlüssel mit echten Nutzerdaten einsammeln · `OFFEN`

**WARUM** — Aus Aufgabe 7: Es gibt `localStorage`-Schlüssel mit echten
Nutzerdaten ausserhalb der Datenbank. Die sind in **keinem** Backup und gehen
beim Gerätewechsel verloren, ohne Vorwarnung.

**IST-ZUSTAND** — Erhoben am 2026-08-04 (Nr. 7): **163 Schlüssel** insgesamt,
davon **51 mit echten Nutzerinhalten** ausserhalb jeder Sicherung — darunter
`redOs.papierkorb` (die Rettungsleine selbst!), `redOs.notizVersionen`,
`redOs.arbeitszeit`, `babatred_stempel_start`, neun `redOs.sprachpakete*`-Schlüssel
und `red-gym-routine-v1`. Vollständige Liste in
`docs/architecture/SPEICHER-SCHLUESSEL.md`.

**ZIEL** — Alles, was echte Nutzerdaten sind, liegt in der Datenbank und damit
im Backup.

**DATEIEN** — Gemäss Verzeichnis aus Aufgabe 7.

**SCHRITTE**
1. Je Schlüssel entscheiden: echte Nutzerdaten oder reine UI-Vorliebe?
2. Nutzerdaten ins Schema aufnehmen, mit Migration aus dem alten Schlüssel.
3. Alten Schlüssel nach der Übernahme **stehen lassen** (Regel: kopieren, nicht
   löschen).

**NICHT ANFASSEN** — UI-Vorlieben (Theme, Ansichtsmodus) bleiben, wo sie sind.

**TESTS** — Backup erzeugen, alles löschen, zurückspielen → der Trainings-Zirkel
ist wieder da (heute nicht der Fall).

**FERTIG WENN** — Kein echter Nutzerdatensatz liegt mehr ausserhalb des Backups.

---

### 45. Schema-Version und Migrationskette prüfen · `OFFEN`

**WARUM** — `CURRENT_DB_VERSION = 2`. Bei jeder Strukturänderung muss die Kette
sauber greifen, sonst starten Bestandsnutzer mit kaputten Daten.

**IST-ZUSTAND** — `migrations.ts` mit Vorab-Backup; Umfang der Tests unbekannt.

**ZIEL** — Jede Version lässt sich lückenlos auf den aktuellen Stand heben.

**DATEIEN** — `app/src/database/migrations.ts` + Tests.

**SCHRITTE**
1. Testdatensätze für jede historische Version anlegen.
2. Migration darauf laufen lassen, Ergebnis gegen Erwartung prüfen.
3. Kaputte und halb migrierte Daten testen — sie dürfen den Start nicht
   verhindern.

**NICHT ANFASSEN** — Bestehende Migrationsschritte nicht umschreiben.

**TESTS** — Je Version ein Test; zusätzlich ein Test mit beschädigtem JSON.

**FERTIG WENN** — Alle Versionen und der Beschädigungsfall sind abgedeckt.

---

### 46. Selbstheilung überprüfbar machen · `OFFEN`

**WARUM** — `ros(db)` heilt Strukturen selbst. Das ist bequem, verbirgt aber
Fehler: Wenn Daten still ergänzt werden, merkt niemand, dass etwas fehlte.

**IST-ZUSTAND** — Selbstheilung in `redOsState.ts`, ohne Protokoll.

**ZIEL** — Selbstheilung bleibt, wird aber sichtbar.

**DATEIEN** — `app/src/database/redOsState.ts`.

**SCHRITTE**
1. Zähler je geheiltem Feld führen (nur im Arbeitsspeicher).
2. Zähler in der System-Diagnose anzeigen.
3. Auffällig hohe Werte deuten auf einen echten Fehler hin — dokumentieren.

**NICHT ANFASSEN** — Die Heilung selbst nicht abschalten.

**TESTS** — Unvollständiges Objekt hineingeben → Zähler steigt, Struktur ist
vollständig.

**FERTIG WENN** — Diagnose zeigt Heilungen an.

---

### 47. Geldbeträge auf Ganzzahlen umstellen · `OFFEN`

**WARUM** — Kommazahlen sind für Geld ungeeignet: `0.1 + 0.2` ergibt nicht `0.3`.
Bei Budgets und Sparzielen summieren sich Rundungsfehler sichtbar auf.

**IST-ZUSTAND** — `FinanzEintrag.betrag: number`, ebenso Sparziele und Trades.

**ZIEL** — Beträge werden als Rappen (Ganzzahl) gespeichert.

**DATEIEN** — `app/src/database/schema.ts` (Finanzteil),
`app/src/apps/finance/**`.

**SCHRITTE**
1. Schema um ein Rappen-Feld erweitern, altes Feld vorerst behalten.
2. Migration: `Math.round(betrag * 100)`.
3. Berechnungen auf Ganzzahlen umstellen, Anzeige weiterhin mit zwei
   Nachkommastellen.
4. Eingabefelder rechnen beim Speichern um.

**NICHT ANFASSEN** — Historische Werte nicht neu runden; Summen dürfen sich
nicht ändern.

**TESTS** — Monatsbilanz vor/nach identisch; ein Test mit 0,1 + 0,2 = 0,30.

**FERTIG WENN** — Kein Rundungsfehler mehr nachweisbar, Summen unverändert.

---

### 48. Datums- und Zeitzonenbehandlung vereinheitlichen · `OFFEN`

**WARUM** — Der frühere UTC-Fehler in `expandEvents` ist behoben, aber dieselbe
Falle lauert überall dort, wo `new Date("YYYY-MM-DD")` steht — das ist immer
UTC-Mitternacht.

**IST-ZUSTAND** — `iso()` nutzt lokale Tagesgrenzen; die Verwendung ist nicht
flächendeckend geprüft.

**ZIEL** — Datumsangaben werden überall lokal ausgewertet.

**DATEIEN** — `app/src/utils/date.ts` und alle Fundstellen von `new Date(`.

**SCHRITTE**
1. Fundstellen suchen, bei denen ein reines Datum geparst wird.
2. Auf einen lokalen Parser umstellen.
3. Prüfung ergänzen, die `new Date(<datumsstring>)` in `src/` meldet.

**NICHT ANFASSEN** — Zeitstempel mit Zeitanteil (dort ist UTC korrekt).

**TESTS** — Tests unter mehreren Zeitzonen laufen lassen (`TZ=America/New_York`,
`TZ=Pacific/Kiritimati`) — Ergebnisse müssen gleich bleiben.

**FERTIG WENN** — Beide Zeitzonen liefern identische Ergebnisse.

---

### 49. Id-Vergabe vereinheitlichen · `OFFEN`

**WARUM** — Es existieren mehrere Verfahren nebeneinander (`uid()`,
`"tr_" + Math.random()`, Zeitstempel). Uneinheitliche Ids erschweren Migration
und Fehlersuche und können kollidieren.

**IST-ZUSTAND** — Mindestens drei Verfahren im Einsatz.

**ZIEL** — Ein Verfahren mit ausreichender Kollisionssicherheit.

**DATEIEN** — `app/src/database/store.ts` (`uid()`) und alle Eigenbauten.

**SCHRITTE**
1. Alle Vergabestellen suchen.
2. Auf `uid()` umstellen; wo ein Präfix hilfreich ist, `uid("tr")`.
3. **Bestehende Ids niemals neu vergeben** — nur neue Datensätze betreffen.

**NICHT ANFASSEN** — Vorhandene Ids in gespeicherten Daten.

**TESTS** — Kollisionstest über viele Erzeugungen; bestehende Daten unverändert.

**FERTIG WENN** — Nur noch ein Verfahren im Code.

---

### 50. Fremddaten beim Import prüfen · `OFFEN`

**WARUM** — Import und Wiederherstellung übernehmen fremde JSON-Daten. Ohne
Prüfung kann eine manipulierte Datei die Datenstruktur zerstören.

**IST-ZUSTAND** — `readStoredDb` mit `deepMerge` und `heileListen`; wie streng
geprüft wird, ist unklar.

**ZIEL** — Nur strukturell gültige Daten gelangen in die Datenbank.

**DATEIEN** — `app/src/database/store.ts`, `backupEnvelope.ts`, Importpfade.

**SCHRITTE**
1. Schema-Prüfung an den Importgrenzen (nicht überall — nur an den Grenzen).
2. Bei Verstoss: klare Meldung, Import ablehnen, bestehende Daten unangetastet.
3. Grössenobergrenze festlegen, damit eine riesige Datei nicht den Tab lahmlegt.

**NICHT ANFASSEN** — Gültige Altdaten müssen weiterhin importierbar bleiben.

**TESTS** — Import mit fehlenden Feldern, falschen Typen, riesiger Datei,
beschädigtem JSON — in allen Fällen: saubere Ablehnung ohne Datenverlust.

**FERTIG WENN** — Alle vier Fälle sauber abgewiesen.

---

### 51. Datenmenge sichtbar begrenzen · `OFFEN`

**WARUM** — Unbegrenzt wachsende Listen (Fehlerprotokoll, Boot-Zeiten,
Nutzungsstatistik) fressen still Speicher.

**IST-ZUSTAND** — Teilweise begrenzt (Boot-Zeiten auf 7), meist nicht.

**ZIEL** — Jede technische Protokoll-Liste hat eine bewusste Obergrenze.

**DATEIEN** — Fehlerprotokoll, `nutzungsStats`, `letzteAktionen`, Automatik-Log.

**SCHRITTE**
1. Wachsende technische Listen identifizieren.
2. Obergrenze festlegen und rollierend kürzen.
3. **Nur technische Protokolle** — niemals Nutzerinhalte.

**NICHT ANFASSEN** — Termine, Notizen, Buchungen, Trainings: keine Obergrenze.

**TESTS** — Liste über die Grenze füllen → bleibt bei der Obergrenze, jüngste
Einträge bleiben erhalten.

**FERTIG WENN** — Keine unbegrenzte technische Liste mehr.

---

### 52. Datenmodell-Doku aktuell halten · `OFFEN`

**WARUM** — Nach Phase 2 und 3 stimmt die Doku aus Aufgabe 6 nicht mehr.

**IST-ZUSTAND** — Setzt Aufgaben 43–51 voraus.

**ZIEL** — Datenmodell-Doku bildet den Stand nach der Migration ab.

**DATEIEN** — `docs/architecture/DATENMODELL.md`.

**SCHRITTE**
1. Speicherort je Feld nachtragen.
2. Migrationsstand vermerken.

**NICHT ANFASSEN** — Kein Code.

**FERTIG WENN** — Doku-Prüfung (Aufgabe 12) grün.

---

# Phase 4 — React- und Domänen-Architektur (53–64)

---

### 53. Domänenfremde Zugriffe kartieren · `OFFEN`

**WARUM** — Wenn Finance direkt `db.gesundheit.*` liest oder schreibt, entstehen
unsichtbare Abhängigkeiten: Eine Änderung in Health bricht Finance, ohne dass es
jemand erwartet.

**IST-ZUSTAND** — Bekannt ist, dass Fitness bewusst über Adapter auf
`db.gesundheit` zugreift (dokumentiert und gewollt). Der Rest ist ungeprüft.

**ZIEL** — Jeder Fremdzugriff ist bekannt und bewertet.

**DATEIEN** — neu: `docs/audit/CROSS-DOMAIN.md` (Bericht).

**SCHRITTE**
1. Je Domäne suchen, welche fremden DB-Teilbäume gelesen/geschrieben werden.
2. Tabelle: Quelle · Zieldomäne · Datei · Zugriffsart · Soll-Dienst · Risiko.
3. Bewusste Brücken (Fitness→Gesundheit) als „gewollt“ markieren, nicht
   auflösen.

**NICHT ANFASSEN** — Noch nichts umbauen.

**FERTIG WENN** — Tabelle vollständig, jeder Eintrag bewertet.

---

### 54. Riskanteste Fremdzugriffe entkoppeln · `OFFEN`

**WARUM** — Nur die gefährlichen Fälle lohnen den Umbau; ein Rundumschlag wäre
teuer und riskant.

**IST-ZUSTAND** — Setzt Aufgabe 53 voraus.

**ZIEL** — Schreibende Fremdzugriffe laufen über einen Dienst der Zieldomäne.

**DATEIEN** — Je Fall der betroffene Dienst.

**SCHRITTE**
1. Nur Einträge mit Risiko „hoch“ **und** schreibendem Zugriff.
2. Dienst in der Zieldomäne bereitstellen, Aufrufer umstellen.
3. Ein Fall je Commit.

**NICHT ANFASSEN** — Lesende Zugriffe vorerst belassen.

**TESTS** — Kadenz; fachliche Prüfung beider Domänen.

**FERTIG WENN** — Kein schreibender Fremdzugriff mit Risiko „hoch“ mehr offen.

---

### 55. Grösste Komponenten zerlegen · `OFFEN`

**WARUM** — `RedWissensGraph.tsx` hat 2208 Zeilen. Solche Dateien sind kaum
testbar, und jede Änderung riskiert Nebenwirkungen.

**IST-ZUSTAND** — Mehrere Komponenten über 1000 Zeilen.

**ZIEL** — Darstellung und Logik getrennt, Logik testbar.

**DATEIEN** — `app/src/apps/brain/wissensgraph/RedWissensGraph.tsx` u. a.

**SCHRITTE**
1. Reine Berechnungen in Dienste auslagern (ohne React).
2. Unter-Komponenten je Sinnabschnitt herausziehen.
3. Für jede ausgelagerte Berechnung einen Unit-Test schreiben.

**NICHT ANFASSEN** — Kein sichtbares Verhalten ändern; reine Umstrukturierung.

**TESTS** — Vorher/Nachher-Screenshot identisch; neue Unit-Tests grün.

**FERTIG WENN** — Keine Komponente über 600 Zeilen, Logik unter Test.

---

### 56. Fehlergrenzen je Bereich prüfen · `OFFEN`

**WARUM** — Ein Fehler in einem Modul darf nicht die ganze App weissen Bildschirm
zeigen lassen.

**IST-ZUSTAND** — `ViewErrorBoundary` umschliesst den Modulbereich; ob wirklich
jeder Pfad abgedeckt ist, ist ungeprüft.

**ZIEL** — Jeder Modulfehler bleibt lokal und ist erklärt.

**DATEIEN** — `app/src/app/App.tsx`, `ViewErrorBoundary.tsx`.

**SCHRITTE**
1. In einem Testmodul absichtlich einen Fehler werfen.
2. Prüfen: Shell bleibt bedienbar, Navigation funktioniert, Meldung ist
   verständlich, Wiederholen führt zurück.
3. Lücken schliessen (z. B. Fehler in `Suspense`-Ladepfaden).

**NICHT ANFASSEN** — Fehler nicht verschlucken; sie müssen protokolliert werden.

**TESTS** — Playwright mit erzwungenem Fehler.

**FERTIG WENN** — App bleibt bei Modulfehler bedienbar.

---

### 57. Ladezustände vereinheitlichen · `OFFEN`

**WARUM** — Standard §16 verlangt `StatusMessage` für Lade- und Speicherzustände.
Uneinheitliche Zustände wirken unfertig und sind für Screenreader unbrauchbar.

**IST-ZUSTAND** — In Documents umgesetzt; der Rest ist ungeprüft.

**ZIEL** — Jeder asynchrone Vorgang hat sichtbaren Lade- und Fehlerzustand.

**DATEIEN** — Alle Views mit `await` in Ereignisbehandlern.

**SCHRITTE**
1. Views mit asynchronen Aktionen ohne Rückmeldung suchen.
2. `StatusMessage` und Fehlerzustand mit Wiederholen ergänzen.

**NICHT ANFASSEN** — Bestehende funktionierende Zustände nicht umbauen.

**TESTS** — Je Fall Playwright: Ladezustand sichtbar, Fehlerpfad mit
Wiederholen-Knopf.

**FERTIG WENN** — Kein asynchroner Vorgang ohne Rückmeldung.

---

### 58. Modulzuordnung korrigieren · `OFFEN`

**WARUM** — Wenn ein Modul in der falschen Domäne liegt, findet es niemand, und
die Bereichs-Identität verwässert.

**IST-ZUSTAND** — Setzt Aufgabe 4 voraus.

**ZIEL** — Jedes Modul liegt in seiner fachlichen Domäne.

**DATEIEN** — `app/src/apps/**`, beide Registries, `redOsSpaces.ts`, Router.

**SCHRITTE**
1. Fehlplatzierte Module aus Aufgabe 4 nehmen.
2. Verschieben und die 6-Punkt-Verdrahtung nachziehen (CLAUDE.md §5).
3. Alte Tab-Adresse gültig lassen — Verweise dürfen nicht brechen.

**NICHT ANFASSEN** — Keine Tab-Kennungen umbenennen; sie stehen in Lesezeichen.

**TESTS** — E2E-Smoke öffnet alle Tabs; alte Adresse funktioniert weiter.

**FERTIG WENN** — Struktur-Validator grün, keine tote Adresse.

---

### 59. Gemeinsame Bausteine konsequent nutzen · `OFFEN`

**WARUM** — Bei den Leerzuständen hat sich gezeigt: Ein gemeinsamer Baustein
existierte, wurde aber von **keinem** Modul verwendet. Dasselbe Muster droht bei
Karten, Knöpfen, Dialogen.

**IST-ZUSTAND** — `shared/ui` bietet Button, Card, Modal, StatCard u. a.;
Nutzungsgrad unbekannt.

**ZIEL** — Bausteine werden verwendet statt nachgebaut.

**DATEIEN** — `app/src/shared/ui/index.tsx` und alle Views.

**SCHRITTE**
1. Je Baustein zählen, wie oft er importiert wird.
2. Bausteine mit null Nutzung: entweder einführen oder entfernen —
   Bausteine ohne Nutzer sind toter Code.
3. Offensichtliche Nachbauten schrittweise ersetzen.

**NICHT ANFASSEN** — Kein Massenumbau; Bereich für Bereich.

**TESTS** — Kadenz; Screenshots vorher/nachher je Bereich.

**FERTIG WENN** — Kein Baustein ohne Nutzer, keine offensichtlichen Nachbauten.

---

### 60. Riskante Effekt-Abhängigkeiten prüfen · `OFFEN`

**WARUM** — Der Store mutiert **in place**. Wer DB-Arrays als
`useMemo`-Abhängigkeit nutzt, bekommt veraltete Anzeigen — eine bekannte,
teuer bezahlte Falle.

**IST-ZUSTAND** — In CLAUDE.md §7 dokumentiert; Einhaltung ungeprüft.

**ZIEL** — Keine Abhängigkeit auf mutierte DB-Arrays.

**DATEIEN** — Alle Dateien mit `useMemo`/`useEffect` und DB-Zugriff.

**SCHRITTE**
1. Fundstellen suchen, bei denen ein DB-Array in der Abhängigkeitsliste steht.
2. Auf `db` als Ganzes oder auf abgeleitete Werte umstellen.
3. Lint-Regel oder Prüfskript ergänzen.

**NICHT ANFASSEN** — Die In-Place-Mutation selbst (bewusste Entscheidung).

**TESTS** — Je korrigierter Stelle ein Test, der die veraltete Anzeige
reproduziert hätte.

**FERTIG WENN** — Prüfung meldet keine Fundstelle mehr.

---

### 61. Routing und Verlauf prüfen · `OFFEN`

**WARUM** — Zurück-Taste, Direktlinks und Lesezeichen sind Grundfunktionen. Bei
Hash-Routing brechen sie leicht, ohne dass es auffällt.

**IST-ZUSTAND** — `redOsRouter.ts` mit `VALID_TABS`; Verhalten der Zurück-Taste
ungeprüft.

**ZIEL** — Verlauf verhält sich erwartbar.

**DATEIEN** — `app/src/app/redOsRouter.ts`, `App.tsx`.

**SCHRITTE**
1. Prüfen: Bereich öffnen, Zurück → vorheriger Bereich; Direktlink auf ein
   tiefes Modul; unbekannte Adresse → freundlicher Hinweis.
2. Prüfen, dass Modul-interne Ansichten den Verlauf nicht überfluten.

**NICHT ANFASSEN** — Adressformat nicht ändern (Lesezeichen).

**TESTS** — Playwright: fünf Bereiche öffnen, fünfmal zurück, korrekte Reihenfolge.

**FERTIG WENN** — Verlaufstest grün.

---

### 62. Tastaturkürzel auf Kollisionen prüfen · `OFFEN`

**WARUM** — Globale Kürzel können Browser- oder Hilfstechnik-Kürzel überschreiben
und dann Bedienung verhindern.

**IST-ZUSTAND** — `GlobalShortcuts` aktiv; Kollisionen ungeprüft.

**ZIEL** — Keine Kollision mit Browser- oder Screenreader-Kürzeln.

**DATEIEN** — `app/src/apps/settings/shortcuts/GlobalShortcuts.tsx`.

**SCHRITTE**
1. Alle Kürzel auflisten.
2. Gegen Browser-Standardkürzel prüfen.
3. Kürzel deaktivieren, solange der Fokus in einem Eingabefeld steht.

**NICHT ANFASSEN** — Etablierte Kürzel (⌘K) nicht ohne Not ändern.

**TESTS** — In einem Textfeld tippen: kein Kürzel darf auslösen.

**FERTIG WENN** — Eingabefeld-Test grün, Liste dokumentiert.

---

### 63. Umgang mit Zustand vereinheitlichen · `OFFEN`

**WARUM** — Mehrere Muster nebeneinander (`useDB`, lokaler State,
`localStorage`-Direktzugriff) machen es unmöglich vorherzusagen, wo ein Wert
lebt.

**IST-ZUSTAND** — Alle drei Muster im Einsatz.

**ZIEL** — Klare Regel, welches Muster wofür gilt.

**DATEIEN** — neu: `docs/architecture/ZUSTAND.md`; Beispiele im Code.

**SCHRITTE**
1. Regel festhalten: Nutzerdaten → DB; UI-Vorliebe → eigener Schlüssel mit
   Hilfsfunktion; flüchtiger Zustand → lokaler State.
2. Direkte `localStorage`-Zugriffe in Komponenten auf eine Hilfsfunktion
   umstellen.

**NICHT ANFASSEN** — Kein Zustandsverwaltungs-Paket einführen.

**TESTS** — Kadenz.

**FERTIG WENN** — Kein direkter `localStorage`-Zugriff mehr in Komponenten.

---

### 64. Registry-Einträge gegen Karteileichen prüfen · `OFFEN`

**WARUM** — Bei 264 Tab-Einträgen zeigt mit Sicherheit einer ins Leere oder ist
doppelt — beides fällt erst dem Nutzer auf.

**IST-ZUSTAND** — Registries und `VALID_TABS` werden von Hand gepflegt.

**ZIEL** — Jeder Eintrag hat genau ein zugehöriges Modul.

**DATEIEN** — `navigationRegistry.ts`, `moduleRegistry.tsx`, `redOsRouter.ts`.

**SCHRITTE**
1. Drei Mengen bilden (Navigation, Module, gültige Tabs) und paarweise
   vergleichen.
2. Differenzen melden.
3. Prüfung in `check-structure.mjs` aufnehmen.

**NICHT ANFASSEN** — Absichtlich versteckte Tabs (`versteckt: true`) sind gültig.

**TESTS** — Gegentest mit erfundenem Eintrag → Exit-Code 1.

**FERTIG WENN** — Prüfung in CI und grün.

---

# Phase 5 — Leistung und Bundles (65–74)

---

### 65. Kartenbibliothek nur bei Bedarf laden · `OFFEN`

**WARUM** — `maplibre-gl` ist mit **947 kB** das grösste Bundle — mehr als das
Doppelte des Start-Chunks. Genutzt wird es nur im Atlas.

**IST-ZUSTAND** — Bereits dynamisch importiert; trotzdem als eigenes,
sehr grosses Bundle vorhanden. Die Grenze `maxLazyChunkRaw` liegt bei 1050 kB —
das Bundle liegt knapp darunter, also unbemerkt am Limit.

**ZIEL** — Nutzer, die den Atlas nie öffnen, laden nichts davon; das Bundle
wächst nicht weiter unbemerkt.

**DATEIEN** — `app/src/apps/home/atlas/components/*.tsx`, `vite.config.ts`.

**SCHRITTE**
1. Prüfen, dass wirklich kein Startpfad die Bibliothek anzieht.
2. Prüfen, ob alle drei Kartenkomponenten dieselbe Instanz teilen.
3. Grenze auf den aktuellen Wert plus kleinen Puffer senken, damit weiteres
   Wachstum sofort auffällt.

**NICHT ANFASSEN** — Kartenfunktionen; maplibre 6 ist frisch aktualisiert und
geprüft.

**TESTS** — Netzwerk-Mitschnitt: Start ohne Atlas lädt kein maplibre;
Bundle-Budget-Prüfung grün.

**FERTIG WENN** — Nachweis im Mitschnitt erbracht.

---

### 66. 3D-Bibliothek nur bei Bedarf laden · `OFFEN`

**WARUM** — `three` mit 516 kB wird nur für 3D-Welten und das Nexus-Universum
gebraucht. Auf schmalen Geräten wird das Universum inzwischen ohnehin durch eine
ruhige Deko ersetzt — dort ist jedes geladene Byte verschwendet.

**IST-ZUSTAND** — Lazy geladen; auf Mobilgeräten wird der Pfad seit Kurzem
vermieden.

**ZIEL** — Kein Gerät lädt `three`, das keine 3D-Ansicht zeigt.

**DATEIEN** — `NexusUniverse.tsx`, `app/src/apps/universe/**`.

**SCHRITTE**
1. Mit Netzwerk-Mitschnitt prüfen: schmales Fenster → wird `three` geladen?
2. Falls ja: Import so verschieben, dass er erst nach der Entscheidung erfolgt.

**NICHT ANFASSEN** — Die 3D-Ansicht auf leistungsfähigen Geräten.

**TESTS** — Mitschnitt bei 390 px: kein `three`; bei 1440 px: geladen.

**FERTIG WENN** — Beide Fälle bestätigt.

---

### 67. Diagramm-Bibliothek prüfen · `OFFEN`

**WARUM** — `chartTheme` erzeugt ein Bundle von **298 kB** — für ein Thema
auffällig viel. Vermutlich zieht es Recharts in einen gemeinsamen Chunk, der
auch dort landet, wo kein Diagramm gezeigt wird.

**IST-ZUSTAND** — `chartTheme.ts` ist die gemeinsame Stilquelle; Diagramme in
Gym, Finance, Lexis.

**ZIEL** — Recharts lädt nur, wo wirklich ein Diagramm erscheint.

**DATEIEN** — `app/src/components/standard/chartTheme.ts`, alle Diagramme.

**SCHRITTE**
1. Prüfen, was den 298-kB-Chunk verursacht.
2. Reines Thema (Farben, Achsen) von Recharts-Importen trennen.
3. Diagramm-Komponenten lazy laden; self-hiding bleibt erhalten.

**NICHT ANFASSEN** — Das gemeinsame Erscheinungsbild (Standard §17).

**TESTS** — Mitschnitt: Bereich ohne Diagramm lädt kein Recharts; Diagramme
sehen unverändert aus.

**FERTIG WENN** — Chunk deutlich kleiner, Diagramme unverändert.

---

### 68. Start-Chunk absichern · `OFFEN`

**WARUM** — Der Start-Chunk bestimmt, wie schnell die App erscheint. Er wächst
schleichend, wenn ein schwerer Dienst statisch importiert wird — genau davor
warnt CLAUDE.md.

**IST-ZUSTAND** — `index` 376 kB, `vendor` 316 kB; Grenzen 725 kB roh /
230 kB gepackt.

**ZIEL** — Der Start-Chunk kann nicht unbemerkt wachsen.

**DATEIEN** — `tools/validators/check-bundle-budgets.mjs`, `vite.config.ts`.

**SCHRITTE**
1. Grenzen auf den aktuellen Wert plus ~5 % senken.
2. Bei Überschreitung ausgeben, **welches** Modul neu hinzugekommen ist.

**NICHT ANFASSEN** — Grenzen nie anheben, um einen Fehlschlag loszuwerden;
stattdessen die Ursache beheben.

**TESTS** — Testweise einen schweren Import hinzufügen → Prüfung muss abbrechen.

**FERTIG WENN** — Gegentest bricht ab.

---

### 69. Startzeit messen und begrenzen · `OFFEN`

**WARUM** — Es wird bereits eine Startzeit gemessen (`redOs.bootZeiten`), aber
ohne Grenze. Was nicht begrenzt ist, wird langsamer.

**IST-ZUSTAND** — Messung vorhanden, keine Abnahme daran geknüpft.

**ZIEL** — Startzeit-Rückschritte fallen auf.

**DATEIEN** — `app/src/main.tsx`, `tools/e2e/`.

**SCHRITTE**
1. Startzeit im E2E-Lauf reproduzierbar messen (mehrfach, Median).
2. Obergrenze festlegen und prüfen.
3. Median statt Einzelmessung — sonst entsteht dieselbe Wackligkeit wie beim
   Web-Vitals-Test (Aufgabe 98).

**NICHT ANFASSEN** — Die bestehende Messung.

**TESTS** — Drei Läufe, Abweichung des Medians unter 15 %.

**FERTIG WENN** — Grenze in CI aktiv und stabil.

---

### 70. Lange Listen virtualisieren · `OFFEN`

**WARUM** — Listen mit tausenden Einträgen (Lernkarten, Buchungen, Trainings)
erzeugen ebenso viele DOM-Knoten und machen Scrollen zäh.

**IST-ZUSTAND** — Teilweise begrenzt (`logLimit` 30 im Gym), meist vollständig
gerendert.

**ZIEL** — Lange Listen bleiben flüssig.

**DATEIEN** — Listenansichten in Learning, Finance, Health.

**SCHRITTE**
1. Ansichten identifizieren, die alles auf einmal rendern.
2. Sichtfenster-Rendering oder Nachladen beim Scrollen ergänzen.
3. Suche und Filter müssen weiterhin über **alle** Einträge gehen, nicht nur
   über die sichtbaren.

**NICHT ANFASSEN** — Suchergebnisse dürfen sich nicht ändern.

**TESTS** — 5000 Einträge erzeugen; Scrollen flüssig; Suche findet den letzten
Eintrag.

**FERTIG WENN** — Beide Prüfungen bestanden.

---

### 71. Bilder ausliefern wie im Standard beschrieben · `OFFEN`

**WARUM** — Standard §20 verlangt WebP/AVIF in benötigter Grösse mit festen
Abmessungen. 183 Lernbilder als JPG sind ein spürbarer Posten.

**IST-ZUSTAND** — `public/lernbilder/` mit JPGs.

**ZIEL** — Kleinere Bilder, keine Layout-Sprünge.

**DATEIEN** — `app/public/lernbilder/`, Bildkomponenten.

**SCHRITTE**
1. WebP-Fassungen erzeugen, JPG als Rückfallebene behalten.
2. `width`/`height` bzw. `aspect-ratio` setzen.
3. Bilder unterhalb des ersten Bildschirms verzögert laden.

**NICHT ANFASSEN** — Die Bildzuordnung zu Wörtern; der Bild-Validator muss grün
bleiben.

**TESTS** — Bild-Validator grün; Layout-Verschiebung (CLS) unverändert 0.

**FERTIG WENN** — Bildgrösse messbar gesunken, CLS bleibt 0.

---

### 72. Grosse Datendateien nachladen statt bündeln · `OFFEN`

**WARUM** — Ergänzt Aufgabe 20 um die Lernkarten-Bibliotheken
(`kartenBibliothek.ts` 1280 Z. plus mehrere Wellen-Dateien).

**IST-ZUSTAND** — Als Module gebündelt.

**ZIEL** — Karten werden geladen, wenn gelernt wird — nicht beim Start.

**DATEIEN** — `app/src/apps/learning/flashcards/data/*.ts`.

**SCHRITTE**
1. Kataloge zu JSON-Assets zusammenführen.
2. Beim Öffnen des Lernbereichs laden, mit Ladezustand.
3. Offline-Fähigkeit erhalten: Kataloge gehören in den Offline-Vorrat.

**NICHT ANFASSEN** — Karten-Ids (Lernstände hängen daran).

**TESTS** — Offline lernen funktioniert weiterhin; Learning-Bundle kleiner.

**FERTIG WENN** — Beides nachgewiesen.

---

### 73. Bewegung an die Geräteleistung koppeln · `OFFEN`

**WARUM** — Standard §18 nennt klare Grenzen. Dauerbewegung auf schwachen
Geräten kostet Akku und Flüssigkeit.

**IST-ZUSTAND** — `adaptiveExperience.ts` erkennt schwache Geräte; die Anwendung
ist nicht flächendeckend geprüft.

**ZIEL** — Höchstens eine dauerhafte Bewegungsebene je Bereich.

**DATEIEN** — `AuroraBackground`, `DomainAtmosphaere`, `wow.css`.

**SCHRITTE**
1. Je Bereich zählen, wie viele Dauer-Animationen gleichzeitig laufen.
2. Auf eine reduzieren.
3. Prüfen, dass `prefers-reduced-motion` überall greift.

**NICHT ANFASSEN** — Funktionale Übergänge (Fokus, Hover).

**TESTS** — Web-Vitals-Bericht zeigt „Daueranimationen ≤ 1“ je Bereich.

**FERTIG WENN** — Kein Bereich über 1.

---

### 74. Leistungsbericht festhalten · `OFFEN`

**WARUM** — Ohne Vorher/Nachher lässt sich nicht belegen, ob Phase 5 etwas
gebracht hat.

**IST-ZUSTAND** — Setzt Aufgaben 65–73 voraus.

**ZIEL** — Nachweisbare Verbesserung.

**DATEIEN** — `docs/audit/STORAGE-PERFORMANCE.md` (Abschnitt Bundles).

**SCHRITTE**
1. Bundle-Grössen und Startzeit vor/nach gegenüberstellen.
2. Verbleibende Kandidaten notieren.

**NICHT ANFASSEN** — Kein Code.

**FERTIG WENN** — Tabelle vollständig.

---

# Phase 6 — PWA und Service-Worker (75–82)

---

### 75. Cache-Version automatisch erzeugen · `OFFEN`

**WARUM** — `CACHE_VERSION` wird von Hand gepflegt (aktuell 97). Wird das
Hochzählen vergessen, sehen Nutzer nach einem Deploy weiterhin die alte Fassung —
ein Fehler, der erst beim Nutzer auffällt.

**IST-ZUSTAND** — `app/public/sw.js`, Zeile 11: Konstante von Hand.

**ZIEL** — Die Version entsteht beim Bauen und kann nicht vergessen werden.

**DATEIEN** — `app/public/sw.js`, `app/vite.config.ts`.

**SCHRITTE**
1. Platzhalter in `sw.js`, der beim Bauen durch eine Build-Kennung ersetzt wird
   (Inhalts-Hash, nicht Zeitstempel — sonst ändert sich die Version ohne
   Inhaltsänderung).
2. Prüfen, dass die alte Aufräumlogik weiterhin greift (behält die letzte
   Vorgängerversion).
3. Bei unverändertem Inhalt muss die Kennung gleich bleiben.

**NICHT ANFASSEN** — Die atomare Installation: Schlägt Vorladen fehl, darf der
neue Worker **nicht** aktiv werden.

**TESTS** — Zweimal ohne Änderung bauen → gleiche Kennung; nach einer Änderung →
neue Kennung. Aktualisierung von N−1 auf N online und offline durchspielen.

**FERTIG WENN** — Alle vier Prüfungen bestanden.

---

### 76. Aktualisierungs-Hinweis in der App · `OFFEN`

**WARUM** — Heute muss der Nutzer „hart neu laden“, um eine neue Fassung zu
bekommen — das weiss niemand von allein.

**IST-ZUSTAND** — `swUpdate.ts` überwacht bereits; ob es einen sichtbaren Hinweis
gibt, ist zu prüfen.

**ZIEL** — Ein wartender Worker wird angeboten, nicht erzwungen.

**DATEIEN** — `app/src/settings/swUpdate.ts`, App-Shell.

**SCHRITTE**
1. Wartenden Worker erkennen und Hinweis „Neue Version verfügbar“ anzeigen.
2. **Vor** `SKIP_WAITING`: offene Formulare und ein laufendes Training sichern.
3. Nach der Aktivierung einmal neu laden.

**NICHT ANFASSEN** — Nie automatisch mitten in einer Eingabe aktualisieren.

**TESTS** — Formular ausfüllen, Aktualisierung anstossen, bestätigen → Eingaben
sind nach dem Neuladen noch da.

**FERTIG WENN** — Kein Datenverlust beim Aktualisieren.

---

### 77. Offline-Vorrat vollständig halten · `OFFEN`

**WARUM** — Die App verspricht Offline-Fähigkeit. Fehlt eine benötigte Datei im
Vorrat, bricht sie offline an unerwarteter Stelle ab.

**IST-ZUSTAND** — Vorrat über `precache-manifest.json`; Unter-Apps sind bewusst
ausgenommen.

**ZIEL** — Alles, was für den Kern nötig ist, ist offline verfügbar.

**DATEIEN** — `app/public/sw.js`, Manifest-Erzeugung.

**SCHRITTE**
1. Offline gehen und alle Hauptbereiche öffnen.
2. Fehlende Dateien notieren und in den Vorrat aufnehmen.
3. Bewusste Ausnahmen (Unter-Apps, Karten-Kacheln) dokumentieren **und** dem
   Nutzer offline erklären, statt leer zu bleiben.

**NICHT ANFASSEN** — Unter-Apps nicht in den Vorrat aufnehmen (zu gross).

**TESTS** — Playwright offline: alle Hauptbereiche öffnen, keine Ausnahme.

**FERTIG WENN** — Offline-Durchlauf ohne Fehler.

---

### 78. Offline-Zustand ehrlich anzeigen · `OFFEN`

**WARUM** — Standard §19 verlangt einen sichtbaren Offline-Hinweis. Funktionen,
die Netz brauchen, müssen das sagen, statt stumm zu scheitern.

**IST-ZUSTAND** — `OfflineBanner` vorhanden; ob einzelne Funktionen es
berücksichtigen, ist ungeprüft.

**ZIEL** — Netzabhängige Funktionen erklären sich offline selbst.

**DATEIEN** — `OfflineBanner.tsx`, KI-, Wetter- und Karten-Module.

**SCHRITTE**
1. Netzabhängige Funktionen auflisten.
2. Je Funktion offline einen erklärenden Zustand statt eines Fehlers zeigen.

**NICHT ANFASSEN** — Lokale Funktionen dürfen offline nicht eingeschränkt werden.

**TESTS** — Offline je Funktion: verständliche Erklärung sichtbar.

**FERTIG WENN** — Keine netzabhängige Funktion scheitert stumm.

---

### 79. Installationshinweis zurückhaltend zeigen · `OFFEN`

**WARUM** — Standard §19: höchstens einmal je Version, nie als Dialog, erst nach
wiederholter Nutzung.

**IST-ZUSTAND** — `PwaInstallHint` vorhanden; Regeln ungeprüft.

**ZIEL** — Der Hinweis nervt nicht.

**DATEIEN** — `app/src/components/PwaInstallHint.tsx`.

**SCHRITTE**
1. Bedingungen prüfen: Nutzungszähler, einmal je Version, nie modal.
2. Fehlende Bedingungen ergänzen.

**NICHT ANFASSEN** — Installation nicht erschweren.

**TESTS** — Erster Besuch: kein Hinweis; nach mehreren Besuchen: einmal; danach
nicht mehr.

**FERTIG WENN** — Alle drei Fälle stimmen.

---

### 80. Grabstein-Worker planvoll auslaufen lassen · `OFFEN`

**WARUM** — Root-`sw.js` existiert nur, um alte Worker abzumelden. Irgendwann ist
er überflüssig — aber „irgendwann“ braucht ein Kriterium, sonst bleibt er ewig.

**IST-ZUSTAND** — Grabstein aktiv, ohne Ablaufkriterium.

**ZIEL** — Ein dokumentiertes Kriterium, wann er entfernt werden darf.

**DATEIEN** — `sw.js`, `docs/architecture/DEPLOY.md`.

**SCHRITTE**
1. Kriterium festlegen (z. B. 12 Monate nach der Entfernung der Classic-App).
2. Als Kommentar in `sw.js` und in der Deploy-Doku festhalten.

**NICHT ANFASSEN** — **Jetzt nicht entfernen.**

**FERTIG WENN** — Datum und Bedingung stehen an beiden Stellen.

---

### 81. Manifest und Symbole prüfen · `OFFEN`

**WARUM** — Ein unvollständiges Manifest verhindert die Installation oder führt
zu hässlichen Symbolen auf dem Startbildschirm.

**IST-ZUSTAND** — `manifest.json` vorhanden; Vollständigkeit ungeprüft.

**ZIEL** — Installation funktioniert auf iOS und Android sauber.

**DATEIEN** — `app/public/manifest.json`, Symboldateien.

**SCHRITTE**
1. Pflichtfelder prüfen (Name, Symbole in allen Grössen, `display`,
   Hintergrundfarbe, `start_url`).
2. Maskierbares Symbol ergänzen, falls es fehlt.
3. iOS-spezifische Angaben prüfen.

**NICHT ANFASSEN** — `start_url` nicht ändern (bestehende Installationen).

**TESTS** — Installation in beiden Systemen; Symbol korrekt.

**FERTIG WENN** — Beide Installationen sauber.

---

### 82. Aktualisierungspfad über zwei Versionen prüfen · `OFFEN`

**WARUM** — Nutzer überspringen Versionen. Ein Pfad, der nur von N−1 auf N
funktioniert, bricht bei ihnen.

**IST-ZUSTAND** — Ungeprüft.

**ZIEL** — Auch N−2 → N funktioniert.

**DATEIEN** — Service-Worker, Migrationen.

**SCHRITTE**
1. Ältere Fassung installieren, Daten anlegen.
2. Zwei Versionen überspringen und aktualisieren.
3. Daten und Funktion prüfen.

**NICHT ANFASSEN** — Keine Migration überspringen.

**TESTS** — Automatisierter Ablauf mit zwei gespeicherten Ständen.

**FERTIG WENN** — Sprung über zwei Versionen verlustfrei.

---

# Phase 7 — Sicherung, Krypto und Datenschutz (83–90)

> **Hinweis für Agents:** In dieser Phase gelten harte Stopps. Tresor-Krypto,
> Supabase/Auth, Geld/Secrets und jedes Löschen von Nutzerdaten dürfen **nur auf
> ausdrückliche Nutzer-Ansage** geändert werden. Alle Aufgaben hier sind so
> zugeschnitten, dass sie **prüfen und absichern**, nicht abschwächen.

---

### 83. Sicherungskette lückenlos prüfen · `OFFEN`

**WARUM** — Sicherungen sind erst dann etwas wert, wenn die Wiederherstellung
belegt funktioniert. Ungetestete Backups sind gefährlicher als keine, weil man
sich auf sie verlässt.

**IST-ZUSTAND** — Auto-Backup in IndexedDB (7 Tagesstände, 20 Vor-Stände),
Cloud-Sicherung optional, Datenpaket-Export.

**ZIEL** — Jeder Sicherungsweg ist einmal vollständig durchgespielt.

**DATEIEN** — `app/src/settings/autoBackup.ts`, `backupEnvelope.ts`,
Cloud-Dienst, `DatenpaketExport.ts`.

**SCHRITTE**
1. Je Weg: Daten anlegen → sichern → alles löschen → zurückspielen → vergleichen.
2. Vergleich über Datensatzzahlen **und** Stichprobe von Ids, nicht nach Gefühl.
3. Ergebnis je Weg dokumentieren.

**NICHT ANFASSEN** — Backup-Format nicht ändern; alte Sicherungen müssen lesbar
bleiben.

**TESTS** — Automatisierter Durchlauf je Weg.

**FERTIG WENN** — Alle Wege verlustfrei.

---

### 84. Verhalten bei beschädigten Daten · `OFFEN`

**WARUM** — Ein beschädigter Eintrag darf nicht dazu führen, dass die App nicht
mehr startet — dann käme der Nutzer nicht einmal mehr an seine Sicherung.

**IST-ZUSTAND** — `load()` fängt Fehler ab und protokolliert sie; der Nutzer
sieht nichts.

**ZIEL** — Bei beschädigten Daten startet die App und bietet die Wiederherstellung
an.

**DATEIEN** — `app/src/database/store.ts`, Start-Pfad.

**SCHRITTE**
1. Beschädigung erkennen und **nicht** stillschweigend mit leerer Datenbank
   weiterlaufen — das sieht für den Nutzer aus wie Datenverlust.
2. Rettungsbildschirm: „Daten konnten nicht gelesen werden“ mit den vorhandenen
   Sicherungsständen zur Auswahl.
3. Beschädigten Rohwert aufbewahren, nie überschreiben.

**NICHT ANFASSEN** — Beschädigte Daten dürfen nicht automatisch ersetzt werden.

**TESTS** — Beschädigtes JSON hinterlegen → Rettungsbildschirm, Rohwert noch da,
Wiederherstellung möglich.

**FERTIG WENN** — Alle drei Punkte erfüllt.

---

### 85. Tresor-Krypto nachprüfen (nicht ändern) · `OFFEN`

**WARUM** — Die Umsetzung (PBKDF2 250 000 Runden, AES-GCM, Prüfwert) muss
belegt korrekt sein. Ein Fehler hier ist irreversibel.

**IST-ZUSTAND** — Wie beschrieben umgesetzt; Testabdeckung zu prüfen.

**ZIEL** — Belegt korrekt, unverändert stark.

**DATEIEN** — Tresor-Krypto-Code + Tests.

**SCHRITTE**
1. Prüfen: Zufalls-Salz je Eintrag, eindeutiger Initialisierungsvektor,
   Prüfwert-Verhalten bei falschem Passwort.
2. Prüfen, dass der Hauptschlüssel nur im Arbeitsspeicher lebt und nie
   gespeichert oder protokolliert wird.
3. Fehlende Tests ergänzen.

**NICHT ANFASSEN** — **Keine Parameter abschwächen.** Rundenzahl, Verfahren,
Schlüssellänge bleiben. Änderungen nur auf ausdrückliche Ansage.

**TESTS** — Falsches Passwort → Ablehnung, kein Teil-Klartext; gleiche Eingabe
zweimal verschlüsselt → unterschiedliche Chiffrate.

**FERTIG WENN** — Beide Tests grün, Parameter unverändert.

---

### 86. Automatische Sperre prüfen · `OFFEN`

**WARUM** — `autoLockMin` schützt bei unbeaufsichtigtem Gerät. Wenn die Sperre
nicht greift, ist der Schutz nur gefühlt.

**IST-ZUSTAND** — Einstellung vorhanden; Wirkung ungeprüft.

**ZIEL** — Nach Ablauf ist der Tresor wirklich zu und der Schlüssel weg.

**DATEIEN** — Sperr-Logik, Tresor-Modul.

**SCHRITTE**
1. Ablauf prüfen: Schlüssel aus dem Speicher entfernt, entschlüsselte Inhalte
   aus dem Zustand entfernt.
2. Prüfen, dass keine entschlüsselten Reste in Komponenten hängen bleiben.

**NICHT ANFASSEN** — Standardwert nicht ändern.

**TESTS** — Zeit vorspulen → Sperre greift, kein Klartext mehr auffindbar.

**FERTIG WENN** — Test grün.

---

### 87. Datenschutz-Grenzen mit Wächter-Tests belegen · `OFFEN`

**WARUM** — Die Grenzen aus Aufgabe 10 dürfen nicht nur dokumentiert sein.
Ein künftiger Umbau könnte sie unbemerkt aufweichen.

**IST-ZUSTAND** — Teilweise getestet (Memory-Suche schliesst Privates aus).

**ZIEL** — Je Grenze ein Test, der bei Verletzung fehlschlägt.

**DATEIEN** — Testdateien neben den durchsetzenden Diensten.

**SCHRITTE**
1. Je Grenze aus Aufgabe 10 einen Test schreiben.
2. Besonders: Tagebuch/Tresor/Intima erscheinen **nie** in Modell-Kontext,
   Bericht oder Export.
3. Auch den Demo-Modus abdecken: Demo-Daten gelangen nie ins Backup oder in die
   Cloud (bereits umgesetzt, Test vorhanden — Abdeckung erweitern).

**NICHT ANFASSEN** — Keine Grenze aufweichen, um einen Test grün zu bekommen.

**TESTS** — Je Grenze ein Test; Gegentest: Grenze künstlich verletzen → Test
muss rot werden.

**FERTIG WENN** — Jede Grenze hat einen wirksamen Wächter.

---

### 88. Fremdverbindungen prüfen · `OFFEN`

**WARUM** — „Lokal-first“ ist ein Versprechen. Jede unbemerkte Verbindung nach
aussen bricht es.

**IST-ZUSTAND** — Sicherheitsrichtlinie erlaubt `connect-src 'self' https:` —
das ist weit.

**ZIEL** — Jede ausgehende Verbindung ist bekannt und begründet.

**DATEIEN** — `_headers`, alle `fetch`-Aufrufe.

**SCHRITTE**
1. Alle Aufrufe an fremde Adressen auflisten (KI-Anbieter, Wetter, Karten).
2. Je Aufruf: Zweck, ausgelöst durch Nutzerklick oder automatisch, welche Daten
   werden übertragen?
3. Prüfen, ob automatische Aufrufe abschaltbar sind.

**NICHT ANFASSEN** — Richtlinie in dieser Aufgabe nicht verschärfen (könnte
Unter-Apps brechen); erst dokumentieren.

**TESTS** — Mitschnitt beim Start ohne Nutzeraktion: keine Fremdverbindung.

**FERTIG WENN** — Liste vollständig, Start-Mitschnitt sauber.

---

### 89. Umgang mit Schlüsseln prüfen · `OFFEN`

**WARUM** — API-Schlüssel liegen unter `redOs` im Klartext. Das ist vertretbar
(lokal, vom Export ausgeschlossen), muss aber belegt sein.

**IST-ZUSTAND** — `openaiKey`, `anthropicKey`, `ollamaSecret` im Datenmodell.

**ZIEL** — Belegt, dass Schlüssel nicht abfliessen.

**DATEIEN** — `schema.ts` (KI-Teil), Export, Fehlerprotokoll.

**SCHRITTE**
1. Prüfen, dass Schlüssel in keinem Export, Bericht oder Fehlerprotokoll landen.
2. Prüfen, dass sie nicht in der Konsole erscheinen.
3. In der Oberfläche maskiert anzeigen.

**NICHT ANFASSEN** — Speicherort nicht ändern; keine Schlüssel im Repo.

**TESTS** — Schlüssel setzen, Export erzeugen, Fehler auslösen → Schlüssel
taucht nirgends auf.

**FERTIG WENN** — Test grün.

---

### 90. Wiederherstellung aus Nutzersicht prüfen · `OFFEN`

**WARUM** — Technisch korrekte Wiederherstellung nützt nichts, wenn der Nutzer
sie im Ernstfall nicht findet oder nicht versteht.

**IST-ZUSTAND** — Funktionen in den Einstellungen; Auffindbarkeit ungeprüft.

**ZIEL** — Ein Nutzer kann ohne Anleitung wiederherstellen.

**DATEIEN** — Einstellungen → Daten & Schutz.

**SCHRITTE**
1. Weg durchspielen: Wo finde ich meine Sicherungen? Was passiert beim
   Zurückspielen? Wie sehe ich, dass es geklappt hat?
2. Vor dem Zurückspielen klar sagen, was ersetzt wird.
3. Nach dem Zurückspielen bestätigen, was wiederhergestellt wurde.

**NICHT ANFASSEN** — Keine Sicherung ohne Rückfrage überschreiben.

**TESTS** — Durchlauf ohne Vorwissen; Bestätigung erscheint.

**FERTIG WENN** — Weg ist selbsterklärend.

---

# Phase 8 — Mobil, Bedienbarkeit und CI (91–100)

---

### 91. Alle Bereiche auf Handybreite prüfen · `OFFEN`

**WARUM** — Beim letzten Design-Durchgang fanden sich auf 390 px echte Fehler
(überlappende Liste im Hero, unlesbare Galaxie). Geprüft wurden dabei nur wenige
Bereiche — der Rest ist ungeprüft.

**IST-ZUSTAND** — Home und Universe korrigiert; die übrigen Bereiche offen.

**ZIEL** — Kein Bereich hat auf 390 px Überlappungen oder abgeschnittene Inhalte.

**DATEIEN** — Alle Hauptansichten.

**SCHRITTE**
1. Bei 390 px je Bereich messen: waagerechter Überlauf, überlappende Texte,
   Elemente ausserhalb des Bildes.
2. Messen statt schauen — automatisiert über Bounding-Boxen.
3. Gefundene Fehler je Bereich beheben.

**NICHT ANFASSEN** — Desktop-Darstellung nicht verschlechtern.

**TESTS** — Automatisierter Durchlauf über alle Bereiche bei 390 px: null
Überlappungen, kein waagerechter Überlauf.

**FERTIG WENN** — Durchlauf grün.

---

### 92. Sichere Bereiche und Tastatur auf dem Handy · `OFFEN`

**WARUM** — Standard §19: Feste Elemente müssen die sicheren Bereiche
berücksichtigen; die eingeblendete Tastatur darf Eingabefeld, Fehlertext und
Hauptaktion nicht verdecken.

**IST-ZUSTAND** — Teilweise berücksichtigt (Handy-Navigation, Demo-Band).

**ZIEL** — Kein verdecktes Bedienelement.

**DATEIEN** — Feste Elemente, Dialoge, Formulare.

**SCHRITTE**
1. Alle festen Elemente auf `safe-area-inset-*` prüfen.
2. Dialoge auf `100dvh` prüfen.
3. Mit eingeblendeter Tastatur prüfen, ob die Hauptaktion erreichbar bleibt.

**NICHT ANFASSEN** — Kein Scroll-Sperren, das die Bedienung verhindert.

**TESTS** — Formularprüfung mit simulierter Tastatur.

**FERTIG WENN** — Hauptaktion in allen Formularen erreichbar.

---

### 93. Touch-Ziele prüfen · `OFFEN`

**WARUM** — Zu kleine Schaltflächen sind mit dem Daumen nicht zuverlässig
treffbar.

**IST-ZUSTAND** — Beim Demo-Umbau auf 44 px geachtet; global ungeprüft.

**ZIEL** — Jedes Bedienelement ist mindestens 44 × 44 px gross.

**DATEIEN** — Alle Views.

**SCHRITTE**
1. Automatisiert alle klickbaren Elemente messen.
2. Zu kleine vergrössern oder ihre Trefferfläche erweitern.
3. Ausnahmen (dichte Tabellen) begründen.

**NICHT ANFASSEN** — Layout nicht auseinanderziehen; Trefferfläche darf grösser
sein als die Optik.

**TESTS** — Messlauf: keine Fundstelle ohne Begründung.

**FERTIG WENN** — Messlauf grün.

---

### 94. Tastaturbedienung vervollständigen · `OFFEN`

**WARUM** — Graph und 3D sind inzwischen bedienbar; andere eigengezeichnete
Ansichten (Kanban, Zeitachse, Kartenauswahl) vermutlich nicht.

**IST-ZUSTAND** — Wissens-Graph und Szene3D nachgerüstet.

**ZIEL** — Jede Funktion ist ohne Maus erreichbar.

**DATEIEN** — Eigengezeichnete Ansichten (SVG/Canvas, Ziehen-und-Ablegen).

**SCHRITTE**
1. Ansichten ohne Tastaturbedienung suchen.
2. Muster aus dem Graph übernehmen: fokussierbar, Beschriftung, Enter/Leertaste,
   Escape.
3. Bei Ziehen-und-Ablegen eine Tastatur-Alternative anbieten.

**NICHT ANFASSEN** — Mausbedienung nicht verändern.

**TESTS** — Je Ansicht ein Tastatur-Durchlauf.

**FERTIG WENN** — Keine Funktion nur per Maus erreichbar.

---

### 95. Screenreader-Beschriftungen prüfen · `OFFEN`

**WARUM** — Symbol-Knöpfe ohne Beschriftung sind für Screenreader stumm.

**IST-ZUSTAND** — Teilweise vorhanden (`aria-label` bei Symbolknöpfen).

**ZIEL** — Jedes Bedienelement hat einen zugänglichen Namen.

**DATEIEN** — Alle Views.

**SCHRITTE**
1. Automatisiert Elemente ohne zugänglichen Namen finden.
2. Beschriftungen ergänzen — beschreibend, nicht „Knopf“.
3. Dekorative Symbole als `aria-hidden` markieren.

**NICHT ANFASSEN** — Sichtbare Beschriftungen nicht durch Symbole ersetzen.

**TESTS** — Prüfung in CI aufnehmen; null Fundstellen.

**FERTIG WENN** — Prüfung grün.

---

### 96. Kontraste prüfen · `OFFEN`

**WARUM** — Das Design nutzt gedämpfte Töne. Bei „Elfenbein auf Graphit“ ist die
Grenze zur Unlesbarkeit nah.

**IST-ZUSTAND** — CI prüft Kontrast bereits („Redesign-Qualität“).

**ZIEL** — Auch die neu hinzugekommenen Flächen erfüllen die Grenzwerte.

**DATEIEN** — `wow.css`, `RedLivingGraphite.css`, neue Komponenten.

**SCHRITTE**
1. Prüfumfang auf neue Komponenten ausdehnen (Demo-Band, EmptyState,
   Galaxie-Kacheln).
2. Beide Themen prüfen — hell und dunkel.

**NICHT ANFASSEN** — Farbidentität der Bereiche.

**TESTS** — Kontrastprüfung ohne Fundstelle in beiden Themen.

**FERTIG WENN** — Beide Themen grün.

---

### 97. Deutsche Texte vereinheitlichen · `OFFEN`

**WARUM** — Standard §16: Schweizer Schreibweise, Knöpfe benennen eine
konkrete Handlung. Uneinheitliche Texte wirken unfertig.

**IST-ZUSTAND** — Überwiegend gut; Einzelfälle ungeprüft.

**ZIEL** — Einheitliche, handlungsbenennende Texte.

**DATEIEN** — Alle Views.

**SCHRITTE**
1. Knöpfe mit „OK“, „Ja“, „Weiter“ oder reinem Symbol suchen.
2. Durch konkrete Handlungen ersetzen.
3. Zahlen- und Datumsformate auf `de-CH` prüfen.

**NICHT ANFASSEN** — Sprachcodes der Sprachausgabe.

**TESTS** — Prüfskript für verbotene Knopfbeschriftungen.

**FERTIG WENN** — Prüfung grün.

---

### 98. Wackligen Leistungstest stabilisieren · `OFFEN`

**WARUM** — Gemessen: derselbe Stand ergab in drei aufeinanderfolgenden Läufen
**8, 7 und 2** Fehlschläge; ein Bereich schwankte zwischen 0 ms und 496 ms.
Ein Wächter, der zufällig rot wird, wird ignoriert — und dann übersieht man den
echten Rückschritt.

**IST-ZUSTAND** — `tools/e2e/redesign-web-vitals.mjs` misst einmal und vergleicht
gegen 200 ms. Deshalb ist `main` immer wieder rot, ohne dass sich etwas geändert
hat.

**ZIEL** — Der Test schlägt bei echten Rückschritten an und sonst nie.

**DATEIEN** — `tools/e2e/redesign-web-vitals.mjs`, `.github/workflows/ci.yml`.

**SCHRITTE**
1. Je Bereich mehrfach messen (mindestens 3×) und den **Median** verwenden.
2. Grenzwerte **nicht** anheben — die Wackligkeit ist das Problem, nicht die
   Grenze.
3. Ausreisser mitprotokollieren, damit echte Ausschläge sichtbar bleiben.
4. Falls danach noch instabil: den Test als Bericht führen und nur klar
   überschrittene Werte als Fehler werten.

**NICHT ANFASSEN** — Nicht einfach entschärfen, indem die Grenze steigt.

**TESTS** — Fünf Läufe auf unverändertem Stand → identisches Ergebnis.
Künstlicher Rückschritt (Blockierung einbauen) → Test wird rot.

**FERTIG WENN** — Beide Bedingungen erfüllt.

---

### 99. E2E-Abdeckung erweitern · `OFFEN`

**WARUM** — Der Smoke-Test öffnet alle Tabs und prüft auf Ausnahmen — das findet
Abstürze, aber keine falschen Ergebnisse.

**IST-ZUSTAND** — Smoke-Test plus einzelne Abläufe (Inventar, Notiz-Version,
Finanzbuchung).

**ZIEL** — Die wichtigsten Abläufe je Domäne sind durchgängig geprüft.

**DATEIEN** — `tools/e2e/`.

**SCHRITTE**
1. Je Domäne den wichtigsten Ablauf benennen (Termin anlegen, Note eintragen,
   Training loggen, Buchung erfassen …).
2. Als Durchlauf umsetzen: anlegen → neu laden → prüfen → ändern → löschen.
3. Der neue Demo-Modus eignet sich als Ausgangslage — er liefert gefüllte Daten
   ohne echte Nutzerdaten zu berühren.

**NICHT ANFASSEN** — Laufzeit im Blick behalten; nicht alles prüfen wollen.

**TESTS** — Alle Abläufe grün, Gesamtlaufzeit vertretbar.

**FERTIG WENN** — Je Domäne mindestens ein durchgängiger Ablauf.

---

### 100. CI-Wächter auf Wirksamkeit prüfen · `OFFEN`

**WARUM** — Aufgabe 13 hat gezeigt: Ein Wächter kann grün sein, ohne zu prüfen.
Genau das muss für **jeden** Wächter ausgeschlossen werden — sonst war die ganze
Absicherung Theater.

**IST-ZUSTAND** — Elf Prüfschritte in CI; die Wirksamkeit ist nur für die
Crawler-Dateien belegt (dort mit Gegentest).

**ZIEL** — Jeder Wächter ist nachweislich in der Lage, rot zu werden.

**DATEIEN** — `.github/workflows/ci.yml`, alle Prüfskripte.

**SCHRITTE**
1. Je Prüfschritt einen Gegentest durchführen: den Fehler künstlich erzeugen,
   den er finden soll, und bestätigen, dass er abbricht.
2. Ergebnis je Wächter dokumentieren.
3. Wächter, die nicht rot werden können, reparieren oder entfernen — ein
   unwirksamer Wächter ist schlimmer als keiner.

**NICHT ANFASSEN** — Keinen wirksamen Wächter entfernen, nur weil er stört.

**TESTS** — Je Wächter ein dokumentierter Gegentest.

**FERTIG WENN** — Für alle Prüfschritte liegt ein Gegentest-Nachweis vor.

---

## Abschluss

Nach Abarbeitung aller 100 Aufgaben gilt:

- Die Dokumentation beschreibt den realen Stand und kann nicht unbemerkt
  veralten (Aufgaben 1–12, 22, 52).
- Toter Code und unwirksame Wächter sind beseitigt (13–22, 100).
- Nutzerdaten liegen im passenden Speicher, jede Migration ist belegt
  verlustfrei, und nichts wurde gelöscht (23–42).
- Datenmodell und Migrationen sind geprüft (43–52).
- Domänen sind entkoppelt, Komponenten testbar (53–64).
- Startzeit und Bundles sind gemessen und begrenzt (65–74).
- Aktualisierungen erreichen den Nutzer ohne Datenverlust (75–82).
- Sicherung, Krypto und Datenschutz-Grenzen sind durch Tests bewacht (83–90).
- Die App ist auf dem Handy und ohne Maus vollständig bedienbar (91–99).

**Wichtigster Grundsatz über alles:** Im Zweifel kopieren statt löschen, messen
statt schätzen, und einen Wächter nie grün machen, indem man ihn blind macht.
