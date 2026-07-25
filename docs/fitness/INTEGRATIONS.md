# System-Integrationen

> PHASE 0 — Planungsdokument für das Modul **RED Fitness** (`app/src/apps/health/fitness/`).
> RED Fitness ist ein **natives Modul** der bestehenden React/TS/Vite-PWA — keine separate App, kein Next.js, keine zweite PWA, keine neue Auth/DB. Es dockt an die bestehenden Systeme an und **baut auf `apps/health/ernaehrung` auf, statt es zu doppeln**.
> Alle Andockpunkte sind mit konkreten Datei/Export/Feld-Referenzen aus dem Repo-Audit belegt. Offenes ist als **(offen/zu entscheiden)** markiert.

Dieses Dokument beschreibt, wie RED Fitness mit den sieben bestehenden Querschnittssystemen zusammenspielt. Datenmodell, UI und Import werden in separaten PHASE-0-Dokumenten behandelt; hier geht es ausschließlich um **Integrationen an bestehende Systeme**.

## 0. Verifizierte Integrationsmatrix

**Basis:** `origin/main` `69f587de1a6fc2b75c83effc813a6f725d901d74`,
Audit 2026-07-25.

| Bereich | Ist-Stand | Nächster belastbarer Schritt |
|---|---|---|
| Health | Adapter + gemeinsame Wassersumme/-Defaultquelle (2000 ml) | Phase-3-UI ausschließlich auf diesen Eigentümern aufbauen |
| Navigation | Subview-Router, App-Modus, Ctrl-K und Health-Dashboard-Einstieg browser-/E2E-abgenommen | Phase-3-Inhalte ausschließlich über das View-Manifest ergänzen |
| Ernährung | Bestehender Plan und Bridges werden verlinkt | Quellen zusammenführen, nicht Plan-/Rezeptdaten duplizieren |
| Kalender | Bestehende `ErnaehrungBridge` als Muster vorhanden | Fitness-IDs vereinheitlichen, Dedup sowie Nutzeränderungen/-löschungen testen |
| Finance | Generischer `addEintrag()` vorhanden | Nur sichtbarer Klick; Konto/Kategorie wählen; atomare Idempotenz ergänzen |
| Dashboard/Suche | Minimaler Health-/Ctrl-K-Einstieg vorhanden | Inhaltsindex/Widget erst mit Phase-3-Daten datenschutzgeprüft ergänzen |
| Erinnerungen | Nur Datensätze/Kalendereinträge | Nicht als laufende Notification-Engine darstellen; `RedPings` ist ein Lazy-Leaf |
| Backup/Restore | Kanonisches Envelope + Legacy-Parser, ID-Merge, Sanitizer, Snapshot-Revision/CAS; Regressionskadenz grün | Neue Fachschreibpfade an dieselbe Revision-Grenze anbinden |
| Cloud | E2E-Chiffrat, eine Subscription, Dirty/Retry, Fingerprint-Basis und Upload-CAS | Supabase-Konfliktpfade in CI/Preview beobachten |
| PWA/Offline | React-SW `v51`, 38-Datei-Build-Precache, getrennte Cache-Namespaces; kalter/warmer Browserpfad grün | Manifest bei neuen Phase-3-Lazy-Zielen gezielt erweitern |

**Geschlossener Hochrisiko-Befund:** Dashboard und Datenkontrolle exportieren
dasselbe versionierte Envelope; Legacy-Varianten bleiben lesbar. Merge verbindet
Arrays nach stabiler ID. Replace/Merge/Cloud-/AutoSnapshot-Restore schreiben nur
nach erfolgreicher Vorab-Sicherung und passender Payload-Revision.

Der Cloud-Pfad vergleicht keine Geräteuhren mehr: SHA-256-Fingerprints bilden
die angewendete Remote-/Lokalbasis. Eine gemeinsame Queue plus Web Lock
(Fallback: kurzlebige localStorage-Lease) serialisiert Uploads; PostgREST-CAS
stoppt einen veralteten Writer. Bei unbekannter Basis oder beidseitiger
Änderung pausiert Auto-Sync bis zur bewussten Nutzerentscheidung.

## Leitregeln für alle Integrationen (aus dem Auftrag, bindend)

1. **Kein Auto-Finance.** RED Fitness schreibt **niemals** automatisch in `db.finanzen.eintraege`. Jede Ausgabe entsteht nur im `onClick` eines sichtbaren Buttons — nie in einem Effekt, Boot-Hook oder Automatismus.
2. **Keine doppelten Kalender-Events.** Übernahmen sind **deduplizierend** über stabile, deterministische Präfix-Ids (Muster `mahlzeit_<datum>` aus `ErnaehrungBridge.ts`). Erneutes Übernehmen erzeugt kein Doppel; die Events bleiben editier-/löschbar.
3. **Keine neue Notification-Engine.** Erinnerungen laufen ausschließlich über den bestehenden `addErinnerung`-Pfad (`db.erinnerungen`). RED Fitness erfindet keinen zweiten Notification-Weg, keinen `setInterval`-Timer, keine eigene `Notification`-Auslösung.
4. **Fitnessdaten sind KI-tabu ohne explizite Freigabe.** Alle neuen Fitness-Daten fallen unter die Datenklasse `health` bzw. liegen unter `redOs` — im Datenpaket-Export ausgeschlossen bzw. opt-in. Kein Fitness-Datensatz geht ohne Consent an externe KI.
5. **Local-first mit klarer Backup-Klasse.** Kern-Fitnessdaten liegen im
   migrations-/backup-fähigen Store; Cloud-Backup ist E2E-verschlüsselt,
   manuelle/lokale Snapshots sind Klartext. Geräte-lokale UI-Zustände bleiben
   in freistehenden `redOs.<key>`-Keys.

---

## 1. Kalender-Integration

**Ziel:** Meal-Prep-Termine, Wiege-Erinnerungen, Trainingstermine und Einkaufstage als **echte, editierbare** Kalender-Einträge übernehmen — nach dem bewährten Modell B (ErnaehrungBridge), nicht als synthetische read-only Events.

### Andockpunkte

- **Typ `KalenderEvent`** (`schema.ts:1355-1370`): Pflichtfelder `id, title, date, endDate, time, endTime, ort, catId, recur, note`; optional `prio?, erledigt?, checklist?`. Feldnamen-Fallen: `title` (nicht `name`), `catId` (nicht `kategorie`), Checklist-Item-Feld heißt `text` (nicht `title`).
- **Mutator `addEvent(input: NeuesEvent)`** (`KalenderService.ts:47-51`) — `NeuesEvent` = alle Felder ohne `id`. Für deduplizierende Bridge-Übernahme wird **nicht** `addEvent` genutzt (das vergibt `uid()`), sondern direktes `db.kalender.push({ id: <stabil>, ... })` nach Set-Prüfung — exakt wie `ErnaehrungBridge.ts:23,45-50`.
- **`recur`-Werte** (`schema.ts:1364`): `"none" | "daily" | "weekly" | "monthly" | "yearly"`, Expansion via `expandEvents` (`KalenderService.ts:151-184`), `recurUntil` als Obergrenze.

### Stabile Präfix-Ids (dedup, editierbar)

Analog zu `mahlzeit_<datum>` vergibt eine neue `FitnessBridge.ts` deterministische Ids:

| Präfix | Zweck | Id-Schema |
|---|---|---|
| `fitness_prep_` | Meal-Prep-Sessions (So/Mi) | `fitness_prep_<datum>` |
| `fitness_einkauf_` | Einkaufstage (Woche A/B) | `fitness_einkauf_<datum>` |
| `fitness_wiegen_` | Wiege-Termine | `fitness_wiegen_<datum>` |
| `fitness_training_` | Trainingstermine | `fitness_training_<datum>` bzw. `fitness_training_<planId>` bei wiederkehrend |

**Dedup-Muster** (Pflicht, aus `ErnaehrungBridge.ts:35-38`): vor jedem `push` gegen `new Set(db.kalender.map(e => e.id))` prüfen. Erneutes Übernehmen ändert nichts → kein Doppel.

**Wichtig:** Diese Präfixe kommen **NICHT** in `SYNTH_PREFIXES` (`KalenderView.tsx:109`). Dort stehen nur die read-only Live-Ableitungen (`geb_, ziel_, erin_, kreditrate_, abo_, wdk_, pruefung_, hausaufgabe_, arzt_`). Fitness-Events sind echte DB-Events und sollen durch `openEditGuarded` (`KalenderView.tsx:230-249`) normal editier-/löschbar bleiben — genau wie `mahlzeit_` (das bewusst nicht in `SYNTH_PREFIXES` steht).

### Wiederkehrende Trainings

Ein wöchentliches Training als **ein** Event mit `recur:"weekly"` + `recurUntil` anlegen (driftfreie Expansion via `expandEvents`), **nicht** als N Einzel-Events — weniger DB-Volumen, konsistent mit der Kalender-Konvention.

### Kategorie

- **`Kategorie`** (`schema.ts:70-74`): `{ id, name, color }` — Feldname `color` (nicht `colour`). Liste in `db.kategorien`.
- **Zwei Optionen (offen/zu entscheiden):**
  - **(a) `ensureKat`-Muster** wie Ernährung (`ErnaehrungBridge.ts:14-21`): eigene Kategorie „🏋️ Fitness" per Name-Match anlegen. ⚠️ **Filter-Konsequenz** (`KalenderView.tsx:57,187,305-313`): Sobald der Nutzer je einen Kategorie-Filter gesetzt hat (`redOs.calendarCategoryFilter` ≠ `null`), ist eine **neu angelegte Kategorie NICHT im Set → ihre Events sind unsichtbar**, bis der Nutzer sie aktiv einschaltet. Bei dieser Option muss der Übernahme-Toast darauf hinweisen.
  - **(b) Seed-Kategorie `k4 Privat`** (`schema.ts:1891-1897`) wiederverwenden — kein Filter-Risiko, aber weniger klare Zuordnung.
  - **Empfehlung:** Kohärenz mit dem Ernährungsplan (`🍽 Ernährung`, `#dd7f6e`) spricht für **(a)** mit eigener Fitness-Kategorie im Health-Koralle-Ton `#dd7f6e` — inkl. Filter-Hinweis im Toast. Da RED Fitness den Ernährungsplan eingliedert, sollten Meal-Prep-Termine idealerweise **dieselbe** `🍽 Ernährung`-Kategorie nutzen wie die bestehenden `mahlzeit_`-Events, um doppelte Kalender-Kategorien zu vermeiden.

### Toast-Zählung

Wie `neueKalenderTage(db, tage)` (`ErnaehrungBridge.ts`): vor der Übernahme die Menge der wirklich neuen Ids zählen, damit der Toast „N Termine hinzugefügt" korrekt ist.

---

## 2. Finance-Integration (OPTIONALE Ausgabe-Übernahme)

**Ziel:** Nach einem Fitness-Einkauf **optional** eine Ausgabe in den Finanzen anlegen — ausschließlich per sichtbarem Button, nie automatisch.

### Andockpunkte

- **Typ `FinanzEintrag`** (`schema.ts:76-87`): `id, betrag, typ ("ein"|"aus"), kat, date, note, quelle, kontoId?`. Feldnamen-Fallen: `kat` (nicht `kategorie`), `date` (nicht `datum`). Array `db.finanzen.eintraege`.
- **Mutator `addEintrag(input: NeuerFinanzEintrag)`** (`FinanzenService.ts:36-53`): `NeuerFinanzEintrag = { betrag, typ, kat, date, note, kontoId? }`; setzt automatisch `id: uid()`, `quelle: "manuell"`, ruft `lerneKategorie(note, kat)` und `emit("buchung.neu")`.
- **Kategorisierung** (`KategorieEngine.ts:70`): `erkenneKategorie(text, db.finanzenExtra)` — die eingebaute CH-Händlererkennung `FIN_HAENDLER` enthält bereits eine Kategorie **`Fitness`** (`KategorieEngine.ts:16`). Vorschlag via `vorschlagFuer(note, db)` (`FinanzenService.ts:56`).

### Umsetzungsmuster (klick-getrieben)

Im `onClick` eines sichtbaren „Als Ausgabe übernehmen"-Buttons:

```
update(addEintrag({
  betrag, typ: "aus", kat: "Fitness",   // oder vorschlagFuer(note, db)
  date: iso(einkaufDatum), note: "<Produkt/Shop>", kontoId?
}));
```

Dadurch laufen `quelle: "manuell"`, Kategorie-Lernen und der Event-Bus automatisch mit. Alternativ ein dünner Bridge-Mutator mit `quelle: "fitness"` (Muster `FinanzenBridgeService` / `importCsvZeilen`).

### Referenzfeld gegen Doppel-Übernahme

`FinanzEintrag` hat **kein** `refModul`/`refId`-Feld (nur `id, quelle, note, kontoId`). Zwei Optionen:

- **(a) Additives optionales Schema-Feld** `refModul?: string; refId?: string` an `FinanzEintrag` (Muster wie `kontoId?` — alte Einträge bleiben gültig; additiv, keine Migration nötig). Idempotenz-Prüfung vor dem Anlegen: `eintraege.some(e => e.refId === einkauf.id)` (analog `istDuplikat`, `FinanzenService.ts:285`).
- **(b) Ohne Schema-Änderung:** `quelle: "fitness"` + Übernahme-Flag im Fitness-Einkauf selbst (`inFinanzUebernommen: true`), Button danach ausgegraut (Muster `letzteBuchungYm`).
- **(offen/zu entscheiden):** Empfehlung **(a)**, da es die Rückreferenz sauber persistiert und die Idempotenz nicht vom Fitness-Store abhängig macht; **(b)** wenn eine Schema-Änderung an `FinanzEintrag` vermieden werden soll.

### Regel-Konformität

Im Repo gibt es **keine** automatische Fremd-Modul→`finanzen.eintraege`-Schreibung; alle Schreibpfade (`addEintrag`, `importCsvZeilen`, `bucheWiederkehrend`) sind klick-getrieben. RED Fitness hält dieses Muster strikt ein: **kein Finance-Datensatz ohne explizite Nutzeraktion.**

---

## 3. Dashboard-Widgets

**Ziel:** Fitness-relevante Karten im Live-Dashboard („Heutiges Training", „Makro-Fortschritt", „Nächste Meal-Prep") — als echte Sektion, self-hiding, mit Sprung ins Modul.

### Andockpunkte

- **Live-Dashboard = `NexusDashboard.tsx`** (moduleRegistry `dashboard:`). Karten sind **JSX-Sektionen direkt in NexusDashboard**, NICHT über eine Widget-Config.
- **⚠️ Totes Altcode:** `dashboardWidgets.ts` (`WidgetId`/`WIDGET_META`/`STANDARD`/`leseWidgets`) und `WowDashboard.tsx` werden vom Live-Dashboard **nicht** konsumiert. Neue Widgets **nicht** dort registrieren.
- **Widget-Barrel** (`NexusDashboard.tsx:32-37`): 16 benannte Exporte aus `DashboardWidgets50.tsx`, eingehängt in die Grid-Liste der Sektion „Dein Tag im Blick" (`:355-372`).

### Umsetzungsmuster

1. Neue Funktion `export function FitnessTrainingWidget({ onNavigate })` in `DashboardWidgets50.tsx` nach dem `TiltCard`-Muster.
2. **Self-hiding** (durchgängige Konvention, z. B. `KinoWidget:349`, `SchritteWidget:368`): `if (!daten.length) return null;` — keine leere Karte. Dauer-relevante Karten (z. B. Makro-Ampel) zeigen stattdessen einen Leer-/OK-Zustand via `leer()` (`:19`).
3. Datenquelle: `useDB()` für DB-Felder (`db.gesundheit`, `db.redOs.gym.logs`) **oder** ein Reader für den freistehenden Fitness-localStorage-Store (Muster `KinoWidget:346-362` mit `useDB(); const x = leseStore()` — `useDB()` nur zur Re-Render-Kopplung).
4. Import ins Barrel (`:32-37`) und Einfügen in die Grid-Liste (`:355-372`).
5. Navigation über die Prop `onNavigate` → `navigate("fitness")` (bzw. Ziel-Tab des Moduls).

### Einklappbarkeit (optional)

Für eine eigene Fitness-Sektion kann `KlappHeader` (`NexusDashboard.tsx:102-115`) wiederverwendet werden; Zustand geräte-lokal in `localStorage["redOs.nexusSektionZu"]` (`Record<string,boolean>`).

### Widget-Ideen (self-hiding je nach Datenlage)

- 🏋️ **Heutiges Training** — aus Trainingsplan/`db.redOs.gym.logs`, versteckt wenn kein Plan für heute.
- 🍽 **Makro-Fortschritt heute** — Soll (Ziele 4000 kcal / 200 g P / 125 g F / ~518,75 g KH) vs. Ist aus einem etwaigen Verzehr-Log; versteckt wenn kein Log geführt.
- ⚖️ **Wiegen fällig** — aus `db.gesundheit.gewicht` (letzter Eintrag), versteckt wenn heute schon gewogen.
- 🧑‍🍳 **Nächste Meal-Prep** — aus Zyklus-Logik (`ErnaehrungService`), So/Mi-Hinweis.

---

## 4. Globale Suche

**Ziel:** Fitness-Inhalte (Rezepte, Zutaten, Mahlzeiten, Übungen/Training) über die globale Suche auffindbar machen.

### Andockpunkte — zwei getrennte Systeme

- **System A — `MemorySucheService.ts`** (RED Memory, Tab `memory`/`suche`): `MemTyp` (`:16`), `MEM_LABEL` (`:27-30`), `MemTreffer = { typ, icon, titel, snippet, zielTab, text }`, Quelle `alle(db)` (`:32-69`), `sucheAlles(...)` (`:82`). RED Memory iteriert `Object.keys(MEM_LABEL)` und zeigt nur Typen mit `zahlen[t] > 0` → neuer Typ erscheint automatisch als Chip. **Kann localStorage-Stores** über Reader einspeisen (Muster `leseKino()` `:49`).
- **System B — `core/module.ts` → `sucheInhalte(db)`** (Command-Palette): **darf NUR aus der DB lesen, keine Service-Importe** (Kopf `:9`, Bundle-Schutz). → localStorage-Stores sind hier **nicht** abgedeckt.

### Umsetzung (System A, empfohlen)

RED-Fitness-Kerndaten liegen im vorhandenen `db.redOs.fitness`-Teilbaum,
bestehende Health-Zeitreihen in `db.gesundheit` und Seed-Rezepte als
Code-Asset. System A ist daher der richtige Weg, weil es diese Quellen gezielt
und mit Privat-Ausschluss zusammenführen kann. Pro neuem Typ:

1. **`MemTyp`** erweitern, z. B. um `"rezept"` (bereits vorhanden!), `"mahlzeit"`, `"training"`. ⚠️ `"rezept"` existiert schon (`db.rezepte` via `r.zutaten` `:43`) — **nicht** doppeln; Fitness-Rezepte laufen idealerweise über die bestehende `db.rezepte`-Übernahme (ErnaehrungBridge `rezepteUebernehmen`), damit sie automatisch bereits suchbar sind.
2. **`MEM_LABEL`**-Eintrag je neuem Typ (deutsche Chip-Labels).
3. In `alle(db)` eine `for`-Schleife: `t.push({ typ:"training", icon:"🏋️", titel, snippet, zielTab:"fitness", text: <volltext>.toLowerCase() })`. Bei localStorage-Store den Reader importieren (Muster `leseKino` `:6,49`).

### Privat-Ausschluss (Pflicht)

`alle()` nimmt Tresor (`db.passwoerter`), **Tagebuch** und Intima **gar nicht** auf (Kopfkommentar `:11-14`). RED Fitness fügt nur **nicht-private** Inhalte hinzu (Rezepte, öffentliche Mahlzeiten-/Trainingsdaten). **Sensible Fitness-Felder** (z. B. persönliche Körper-/Gewichtsnotizen, falls vorhanden) werden **nicht** in `alle()` gepusht — konsistent mit der KI-tabu-Regel und dem `darfAnKi`-Gate (`ConsentService.ts:53`, `health` = opt-in).

---

## 5. Command-Palette-Schnellaktionen

**Ziel:** Ein-Klick-Aktionen wie „Wasser +250 ml" oder „Mahlzeit abhaken" aus ⌘K.

### Andockpunkte

- **`RedOsCommandPalette.tsx`** — Command-Quellen zusammengeführt (`:257`): `zuletztCommands → redSignalCommands → spaceCommands → navCommands → actionCommands → inhaltCommands`.
- **`actionCommands`** (`:122-232`): fest kodiertes Array. Zwei Sorten: reine Navigation (`onNavigate("gym")`) und echte Mutationen via `update(...)` — z. B. `addWasser(250)` (`:177`), erste To-do abhaken (`:192`). Jede Aktion hat `keywords` + optional `farbe: tabFarbe(tab)` (`:49`, Farbpunkt).

### Umsetzungsmuster

Neues Objekt in `actionCommands` anhängen:

- 💧 **„Wasser +250 / +500 ml"** — nutzt den **bestehenden**
  `addWasser(ml)` via `update(...)`. Alle Systemanzeigen referenzieren den
  gemeinsamen Default `WASSER_ZIEL_ML = 2000`; das aktive Fitness-Ziel kann
  diesen Wert nutzerspezifisch überschreiben.
- ✅ **„Mahlzeit abhaken"** — schreibt in den Fitness-/Ernährungs-Häkchen-Store. Für localStorage-Mutationen ggf. lazy `import()` (Muster `neueNotiz` `:158-162`), damit der Boot-Chunk schlank bleibt.
- `farbe: tabFarbe("fitness")` bzw. `tabFarbe("gym")` für den Farbpunkt.

**Regel:** Schnellaktionen sind Mutationen nur auf **unkritische** Fitness-/Health-Daten (Wasser, Häkchen). Keine Finance-Schreibung, keine Kalender-Massenübernahme aus der Palette (das bleibt sichtbaren Buttons im Modul vorbehalten).

---

## 6. Erinnerungen

**Ziel:** Optionale Erinnerungen für Mahlzeiten, Wasser, Meal-Prep, Einkauf, Wiegen und Training — **ausschließlich** über den bestehenden `addErinnerung`-Pfad.

### Andockpunkte

- **Typ `Erinnerung`** (`schema.ts:1347-1353`): `{ id, text, zeit (Millisekunden-Timestamp), repeat: "einmal"|"taeglich"|"woechentlich", erledigt }`. Array `db.erinnerungen`.
- **Mutator `addErinnerung(text, datum, zeit, repeat)`** (`ErinnerungenService.ts:4-9`): baut `new Date(`${datum}T${zeit}`).getTime()`, `uid()`, `erledigt:false`. Dazu `erledigtErinnerung(id)`, `deleteErinnerung(id)`.

### Umsetzungsmuster (klick-getrieben)

RED Fitness ruft im `onClick` sichtbarer Buttons `update(addErinnerung(text, datum, zeit, repeat))` auf, z. B.:

- 🍽 **Mahlzeit** — `repeat:"taeglich"` zu festen Uhrzeiten (offen/zu entscheiden: Standardzeiten).
- 💧 **Wasser** — `repeat:"taeglich"` (Muster LexisStatistik „⏰ tägliche Erinnerung").
- 🧑‍🍳 **Meal-Prep** — So/Mi, `repeat:"woechentlich"`.
- 🛒 **Einkauf** — pro Woche A/B, `repeat:"woechentlich"` oder `"einmal"`.
- ⚖️ **Wiegen** — `repeat:"taeglich"`/`"woechentlich"`.
- 🏋️ **Training** — an Trainingstagen, `repeat:"woechentlich"`.

### ⚠️ Bekannte Lücke — keine neue Engine bauen

Der Audit zeigt: **`Erinnerung.zeit` wird derzeit nie in eine Benachrichtigung umgesetzt** — `ErinnerungenView.tsx` zeigt Einträge nur passiv (überfällig = rot markiert, `:72-82`), es gibt keinen Timer und keine `Notification`-Auslösung. `RedPings.tsx` (die einzige echte In-App-Notification-Engine, `redOs.pings`) ist von `db.erinnerungen` **entkoppelt** und meldet nur fällige Karten (`fsrsFaellige`) + offene Aufgaben, einmal pro Tag, nur solange die App offen ist.

**Konsequenz für RED Fitness (Auftragsregel „keine neue Notification-Engine"):**
- RED Fitness legt Erinnerungen **nur** über `addErinnerung` an — dieselbe passive Anzeige wie alle anderen Bereiche. Es baut **keinen** eigenen `setInterval`, kein eigenes `new Notification`, keine zweite Permission-Logik.
- Ein etwaiger Ausbau (fällige `db.erinnerungen`-Zeit → Benachrichtigung) gehört **nicht** in RED Fitness, sondern wäre eine separate Erweiterung von `RedPings.tsx` (bestehende Permission-/Opt-in-Logik). **(offen/zu entscheiden — außerhalb des RED-Fitness-Scopes.)**

---

## 7. Export / Backup / Datenpaket

**Ziel:** Fitness-Daten portabel machen, im jeweiligen Backup-Pfad korrekt
erfassen und im KI-Datenpaket korrekt ausschließen. Nur der Cloud-E2E-Pfad ist
derzeit verschlüsselt; manuelle JSON- und lokale Auto-Snapshots sind Klartext.

### Andockpunkte

- **`utils/portabel.ts`** (DIE eine Quelle, browser-only, keine Deps): `ladeJsonHerunter(name, obj)` (`:26`), `ladeCsvHerunter(name, kopf, zeilen)` (`:36`), `parseCsv(text)` (`:42`), `liesDateiAlsText(file)` (`:77`), `ladeIcsHerunter(...)` (`:88`). RED Fitness nutzt diese Helfer für Export/Import (Muster RED Kino `exportiere`/`importiere`) — **keine** eigene Download-/FileReader-Implementierung.
- **Auto-Backup** (`settings/autoBackup.ts`): IDB `redOsAutoBackup`, 1 Snapshot/Tag, `sichereHeuteAutomatisch()` liest `localStorage[STORAGE_KEY]` = komplette Haupt-DB.
- **Voll-JSON-Backup** (`DashboardBackup.tsx`/`DatenkontrolleService.ts`):
  exportiert die **gesamte `db`** im kanonischen
  `babat-red-backup`-Envelope v1.
- **Datenpaket** (`DatenpaketExport.ts`): `gesundheit.json` ist **opt-in** (`mitGesundheit`, `:145`); **Tabu** (nie exportiert): Tresor, Tagebuch, `settings`, **`redOs`** (`:11-15,75`).

### Konsequenz aus der getroffenen Speicherort-Wahl

Die Entscheidung ist getroffen: Neue Fitness-Kerndaten liegen in
`db.redOs.fitness`; bestehende Gewicht-/Wasser-/Schlaf-/Blutdruck-/
Schritte-Zeitreihen bleiben über Adapter in `db.gesundheit`, Kraft-Logs in
`db.redOs.gym.logs`. Ein freistehender localStorage-Key ist nur für
entbehrlichen UI-Zustand zulässig. Daraus ergeben sich drei Schutzpfade:

1. **Bestehende `db.gesundheit`-Zeitreihen** (Gewicht, Wasser, Schlaf,
   Blutdruck, Schritte): landen im **Auto-Backup** und **Voll-JSON-Backup**;
   im Datenpaket nur bei `mitGesundheit`. Fitness greift ausschließlich über
   Adapter darauf zu und legt keine parallelen Listen an.
2. **`db.redOs.fitness`** (Fitness-Ziele/State, selbstheilend via `xState(db)`-Muster + `ros(db)` für Writes): im Auto-/Voll-Backup enthalten; im **Datenpaket komplett tabu** (`redOs` ausgeschlossen) → **stärkster KI-Schutz**.
3. **Freistehender `redOs.fitness…`-localStorage-Key** (geräte-lokale UI-Zustände, z. B. Häkchen — Muster `redOs.ernaehrungEinkauf`): **NICHT** im JSON-Backup, **NICHT** migrations-erfasst, **NICHT** im Datenpaket. Nur für ephemere UI-Zustände, die kein Backup brauchen.

### Regeln

- **Kern-Fitnessdaten** (Ziele, Verzehr, Planinstanzen, Vorrat) liegen in **(2)** `db.redOs.fitness`; bestehende Health-Zeitreihen verbleiben in **(1)** `db.gesundheit`. Keine neue parallele Wiege- oder Wasserhistorie anlegen.
- **Restore-Gate:** Datei-, Cloud- und AutoSnapshot-Pfade verwenden dieselbe
  Strukturprüfung/Migration/Sanitizer-Grenze. Zusammenführen merged nach ID.
  Replace und Merge sichern vorher den Ist-Payload; ein paralleler Write lässt
  die optimistische Revision scheitern und wird nicht überschrieben.
- **Bridge-Leak prüfen:** Fitnessdaten in `redOs` bleiben aus dem Datenpaket ausgeschlossen; in Kalender, Einkauf oder Rezepte übernommene Ableitungen liegen danach außerhalb dieses Teilbaums. Der Export muss diese semantische Herkunft entweder respektieren oder sichtbar als Nutzerentscheidung behandeln.
- **Consent-Gate:** `darfAnKi(db, "health")` (`ConsentService.ts:53`) ist Default **false** (opt-in) — Fitnessdaten gehen nur nach expliziter Freigabe an KI. `intima|tresor|tagebuch` bleiben immer tabu.
- **Writes nie über `leseRedOs()`** (liefert Kopie → Writes verpuffen) — immer `ros(db)` (in-place). Für Papierkorb-Anschluss ggf. `KORB_TYPEN` (`PapierkorbService.ts`) um einen Fitness-Typ erweitern (Muster `inventar`/`challenge`), Restore via `ros(db)[feld]`.

---

## Zusammenfassung der Andock-Muster

| Integration | Muster / Quelle | Kernregel |
|---|---|---|
| Kalender | Modell B (ErnaehrungBridge), Präfix-Ids `fitness*_<datum>`, Set-Dedup, nicht in `SYNTH_PREFIXES` | Kein Doppel, editierbar |
| Finance | `addEintrag` im onClick, `refModul?/refId?` oder `quelle:"fitness"` | Nie automatisch |
| Dashboard | JSX-Sektion in `NexusDashboard`, self-hiding, `onNavigate` | Nicht `dashboardWidgets.ts` (tot) |
| Globale Suche | System A `MemorySucheService.alle()`, neue `MemTyp`/`MEM_LABEL` | Privat-Ausschluss |
| Command-Palette | `actionCommands`-Eintrag, `update(addWasser(...))`, `tabFarbe` | Nur unkritische Mutationen |
| Erinnerungen | `addErinnerung(text, datum, zeit, repeat)` im onClick | Keine neue Notification-Engine |
| Export/Backup | Kanonisches Envelope; Kern in `db.redOs.fitness`, bestehende Health-Zeitreihen per Adapter | Cloud verschlüsselt; lokale/manuelle Pfade Klartext; Snapshot-Revision vor destruktivem Write |

Alle sieben Integrationen nutzen **bestehende** Services und Muster. RED Fitness fügt hinzu und gliedert ein — es dupliziert weder den Ernährungsplan noch eine der Querschnittsschichten.
