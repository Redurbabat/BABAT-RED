# Datenschutz & Sicherheit

> PHASE 0 — Planungsdokument für das native Modul **RED Fitness**
> (`app/src/apps/health/fitness/`, Health-Domäne mit geerbter Domainwelt und CSS-Tokens).
> RED Fitness ist ein natives React/TS/Vite-Modul der bestehenden PWA — **keine
> separate App, keine zweite PWA, keine neue Auth/DB.** Es baut auf dem
> bestehenden `apps/health/ernaehrung`-Modul auf und gliedert es ein, statt es zu
> doppeln.
> Verbindlich sind CLAUDE.md (harte Regel 6: Tresor-Krypto nie abschwächen) und
> `RED_CONSTITUTION.md`. Sicherheitsregeln gewinnen bei jeder Kollision.

---

## 0. Sicherheits-Audit auf `main`

**Basis:** `origin/main` `69f587de1a6fc2b75c83effc813a6f725d901d74`,
geprüft am 2026-07-25.

**Sicher vorhanden**

- `db.redOs.fitness` ist vom unverschlüsselten KI-Datenpaket ausgeschlossen,
  weil der gesamte `redOs`-Baum tabu ist.
- Fitness besitzt derzeit keinen automatischen KI-Aufruf. Der bestehende
  `health`-Consent ist standardmäßig `false`.
- Cloud-Backup verwendet vorhandene PBKDF2-/AES-GCM-Pfade; die Kryptografie
  wurde durch Fitness nicht verändert.

**Mit Phase 2.1 geschlossen**

1. Ausschließlich `ConsentService.darfAnKi(db, "health")` autorisiert.
   Ein altes `FitnessSettings.kiFreigabe` wird nie als Berechtigungsnachweis
   gelesen.
2. Dashboard und Datenkontrolle nutzen dasselbe versionierte Envelope;
   Legacy-Formate bleiben lesbar. ID-basierter Merge sowie Snapshot mit
   optimistischer Payload-Revision schützen Replace und Merge.
3. `sanitizeFitnessState()` läuft an allen realen Lade-/Restore-Grenzen;
   bekannte Strukturen werden rekursiv auf zerstörerische Grundtypen geprüft.
4. Cloud Sync besitzt genau eine App-Subscription, Dirty-Replay,
   Retry/Backoff, gemeinsame Upload-Queue/Lock und PostgREST-CAS. Remote- und
   Lokalbasis werden per SHA-256-Fingerprint statt Geräteuhr bewertet; bei
   Unklarheit pausiert Auto-Sync bis zur bewussten Entscheidung.
5. Der medizinische Disclaimer ist im Fitness-Einstellungsblatt sichtbar.

**Weiterhin offen vor den jeweiligen Fachfeatures**

1. Manuelle Voll-Backups und lokale Tages-Snapshots enthalten die DB inklusive
   Fitness-/Health-Daten im Klartext. Das muss vor Download sichtbar gewarnt
   werden; „verschlüsseltes Backup“ gilt nur für den Cloud-E2E-Pfad.
2. Fortschrittsfoto-IndexedDB, Löschung, Downscale, Speicherbudget und
   verschlüsseltes Blob-Backup sind nur Zielarchitektur, nicht implementiert.
   Metadaten dürfen erst persistiert werden, wenn verwaiste `blobRef`s beim
   Restore/Löschen behandelt werden.
3. Kalender, Einkaufsliste und Rezepte werden im Datenpaket unabhängig vom
   geschützten `redOs.fitness`-Teilbaum exportiert. Fitness-/Health-Inhalte, die
   eine Bridge dorthin kopiert, können dadurch die erwartete Health-Grenze
   semantisch umgehen. Jeder Bridge-Export braucht einen eigenen Test und
   nötigenfalls Klassifizierungs-/Redaktionsschritt.
4. `FitnessActivityLog.detail` ist ein freies Textfeld. Logs dürfen nur
   Ereignis-Metadaten aufnehmen; Messwerte, Notizen, Zutaten-/Gesundheitsdetails
   und Klartext-Prompts sind technisch auszuschließen.

**Release-Gate vor Phase 3:** Die Sicherheitsmechanismen und ihre
Typecheck-/Lint-/Unit-/Build-/E2E-/Browser-/Offline-Abnahme sind grün. Die
PostgREST-CAS-Antworten sind deterministisch gemockt getestet; ein Schreibtest
gegen produktives Supabase war bewusst nicht Teil dieser lokalen Abnahme.

---

## 1. Grundhaltung: Local-first & „privat ist Standard"

RED betreibt **keinen eigenen Server**. Alle Fitnessdaten leben zuerst lokal im
Browser des Nutzers:

- **Haupt-DB**: `localStorage["meinOrganizer_v4"]` (`database/store.ts:4`), ein
  einziges JSON-Objekt, in-place mutiert über `useDB()` →
  `dbStore.update((db)=>void)` (`hooks/useDB.ts:5-8`, `store.ts:114-118`).
- **Binärdaten (Bilder)**: eigene IndexedDB-Stores (Muster `redOsDokumente`,
  `redOsAutoBackup`, `redOsMedienBg`, `redCodeFs`), nie in localStorage.
- **Geräte-lokale UI-Zustände**: freistehende `redOs.<key>`-localStorage-Keys
  (Muster `redOs.ernaehrungEinkauf`, `ErnaehrungService.ts:113`).

**Klassifizierung der RED-Fitness-Daten (verbindlich):**

| Datenklasse | Beispiele | Schutzstufe |
|---|---|---|
| **Fortschrittsbilder** | Vorher/Nachher-Fotos, Physique-Fotos | **privat** (nie KI, nie Klartext-Export, nur IndexedDB) |
| **Körpermaße** | Gewicht, Bauch/Brust/Arm-Umfänge, Körperfett-% | **privat** (im MVP nie KI) |
| **Gesundheits-/Trainingsnotizen** | Verletzungen, Schmerz, Zyklus, freie Notizen | **privat** (im MVP nie KI) |
| Trainings-Logs, Makro-Ziele, Meal-Prep | Sätze/Wdh/Gewicht, kcal/P/F/KH-Ziele | **opt-in** (Health-Consent) |

Diese Einteilung folgt der bestehenden `DATENKLASSEN[]`-Systematik aus
`apps/documents/datenschutz/services/ConsentService.ts` (Stufen
`privat | optin | lokal`), in der `tresor`, `tagebuch`, `intima` bereits als
`privat` geführt sind. **Fortschrittsbilder, Körpermaße und Gesundheitsnotizen
werden derselben harten `privat`-Klasse zugeordnet.**

---

## 2. Speicherorte & warum

Der Daten-Audit belegt **drei Speicherorte** mit unterschiedlichen
Backup-/Export-Eigenschaften. RED Fitness nutzt sie bewusst getrennt:

| Fitness-Daten | Speicherort | Backup/Migration | Export-Verhalten |
|---|---|---|---|
| Makro-Ziele, Trainings-/Verzehr-Logs, Körpermaße (Zahlen), Notizen | **`db.redOs.fitness`** (Haupt-Store; selbstheilend per Service, Writes über `ros(db)`, nie `leseRedOs()`) | im Voll-Backup & Cloud-E2E enthalten | **KI-Export-tabu** (siehe §4) |
| Fortschrittsbilder (Blobs) | **eigene IndexedDB** `redOsFitnessBilder` (Muster `DokumenteService.putFile/getFile`, `documents/dokumente/services/DokumenteService.ts:35,44`) | **nicht** im JSON-Backup, **nicht** im Datenpaket | nie in unverschlüsselte Exporte |
| Reine UI-Zustände (aktive Ansicht, Filter, Häkchen) | freistehende `redOs.<key>`-localStorage-Keys | geräte-lokal, nicht migrations-erfasst | nie exportiert |

**Begründung Bilder → IndexedDB, nie localStorage:** localStorage ist ~5 MB
knapp (bekannte LEXIS-Warnung in CLAUDE.md); Fotos würden es sprengen und in
jedes JSON-Backup wandern. Blobs gehören in IndexedDB — genau wie im
Dokumente-Modul, das beliebige Blobs unverändert ablegt und **nichts** parst
(`DokumenteService`).

**(offen/zu entscheiden):** exakter Key-String der Bild-IndexedDB
(`redOsFitnessBilder` vorgeschlagen) und ob Körpermaße als eigene Zeitreihe in
`db.redOs.fitness` oder additiv in `db.gesundheit` (Muster `gewicht:
GewichtEintrag[]` `{id,date,kg}`, `schema.ts:1511-1515`) liegen. Empfehlung: das
reine Gewicht bleibt die bestehende Quelle der Wahrheit `db.gesundheit.gewicht`
(nicht doppeln); zusätzliche Umfänge/Körperfett neu unter `db.redOs.fitness`.

---

## 3. Regeln für KI-Übertragung (hart)

1. **Keine automatische Übertragung an KI.** Es gibt im Repo aktuell **keinen**
   Effekt/Boot-Hook, der Fremdmodul-Daten selbstständig an ein Modell schickt —
   jeder KI-Aufruf läuft am Choke-Point `kiChat` und ist klick-getrieben. RED
   Fitness hält dieses Muster ein: kein Boot-Hook, kein Effekt, keine
   Automation sendet Fitnessdaten.
2. **Fortschrittsbilder, Körpermaße und Gesundheitsnotizen gehen NIE ohne
   explizite Freigabe an eine KI** — auch nicht bei aktivem Master-Schalter. Sie
   sind der `privat`-Klasse zugeordnet (§1), die `darfAnKi()` **immer** blockt
   (siehe §4).
3. **AI-Council-Integration nur opt-in mit Vorschau + Bestätigung.** Bevor
   irgendetwas an das Council (`RedCeoService`/`kiChat`) geht, zeigt RED Fitness
   dem Nutzer **genau die Textzeilen**, die übermittelt würden (Muster: der
   RED-Mitarbeiter-Button „🤖 RED nach dem Tag fragen" schickt nur nicht-private
   Signal-Titel). Fotos sind grundsätzlich ausgeschlossen; freigegeben werden
   höchstens aggregierte, nicht-sensible Kennzahlen (z. B. „Trainingsvolumen der
   Woche"), und nur nach sichtbarer Bestätigung.
4. **Ops-Trace greift automatisch:** Jeder tatsächlich erfolgte KI-Aufruf wird
   über den bestehenden `kiChat`-Choke-Point in RED Ops (`redOs.ops`)
   protokolliert — ohne sensiblen Klartext (siehe §7).

---

## 4. Datenpaket-/KI-Export: was ausgeschlossen wird (echter Mechanismus)

Der maßgebliche Ausschluss-Mechanismus ist bereits vorhanden und wird **nicht
neu erfunden**:

### (a) Zentrales KI-Gate — `ConsentService.darfAnKi(db, kat)`
`apps/documents/datenschutz/services/ConsentService.ts:53`:
```
intima | tresor | tagebuch  →  IMMER false  (kein Schalter hebt das auf)
sonst: Master-Schalter aiExtern nötig; health/finanzen/analytics je eigenes Opt-in
```
**RED Fitness im MVP — keine neuen Consent-Enums, keine Änderung an `darfAnKi`.**
Die sicherheitskritische `ConsentKategorie`-Union (`allgemein | health |
finanzen | intima | tresor | tagebuch | analytics`, `ConsentService.ts:14`) und
die harte `false`-Liste in `darfAnKi` (`intima/tresor/tagebuch`) bleiben
**unangetastet**. Reine Trainings-/Makro-Kennzahlen laufen ausschließlich über die
**bestehende Klasse `health`** — `darfAnKi(db, "health")` (Default `false`,
opt-out-sicher). **Fortschrittsbilder, Körpermaße und Gesundheitsnotizen werden
NIE an KI gesendet; sie bleiben immer lokal.** Das ist eine **harte UI-/Gate-Regel
im Fitness-Modul** — die betreffenden Textzeilen/Blobs werden gar nicht erst in
einen KI-Aufruf aufgenommen —, **kein neuer Consent-Enum**, sondern eine
Modul-interne Sperre über der bestehenden `health`-Prüfung.

> **Nur ZUKUNFTS-Option (nicht MVP):** Feinere Consent-Granularität mit eigenen
> Unterflags (z. B. getrennte Freigaben für Bilder/Maße/Notizen) wäre ein
> **bewusster Eingriff in sicherheitskritischen Code** — Erweiterung der
> `ConsentKategorie`-Union **und** der `darfAnKi`-Hard-Liste. Das wird im MVP
> **ausdrücklich nicht** gemacht und bliebe eine separat zu beschließende,
> gesondert zu prüfende Änderung.

### (b) Datenpaket-Export — `DatenpaketExport.ts`
`apps/settings/einstellungen/services/DatenpaketExport.ts` schreibt
unverschlüsselte JSON-Dateien für lokale KI. **Tabu (nie exportiert, L11-15/75):**
Passwort-Tresor (`passwoerter`, `passwordVault`), **Tagebuch**, `settings`
(Sync-Zugangsdaten) und der **gesamte `redOs`-Baum** (API-Keys). Da
`db.redOs.fitness` **unter `redOs` liegt, ist es damit bereits vollständig vom
Datenpaket ausgeschlossen** — genau wie `intima`. Fitness-Bilder liegen in einer
eigenen IndexedDB, die vom `baueDatenpaket`-Datei-Set gar nicht berührt wird.

> **Doku-Lücke aus dem Audit beheben:** Der Kommentar in `DatenpaketExport.ts`
> nennt `intima` nicht namentlich als Tabu (faktisch via `redOs` ausgeschlossen).
> RED Fitness ergänzt den Kommentar um `fitness` **und** `intima` explizit, damit
> die Doku dem tatsächlichen Verhalten entspricht.

### (c) Selektiver Export (Nutzer entscheidet)
Wie `mitFinanzen`/`mitGesundheit` (Opt-in-Dateien im Datenpaket, abgewählte
werden per `removeEntry` aktiv gelöscht) bekommt RED Fitness einen selektiven
Export: der Nutzer wählt bewusst, ob **nicht-sensible** Fitness-Kennzahlen (z. B.
Trainings-Logs) in ein Datenpaket dürfen. **Bilder/Körpermaße/Notizen sind aus
diesem Selektor ausgenommen** (hart privat).

---

## 5. Backup

### Cloud-Backup — nur verschlüsselt (bestehendes E2E-System)
Es wird **kein neuer** Cloud-Pfad gebaut. Das bestehende
`apps/settings/cloud/services/CloudService.ts` verschlüsselt die **komplette DB**
(`BACKUP_CHECK("BABAT_RED_BACKUP_V1|") + JSON.stringify(db)`) mit
`vaultEncrypt`/`vaultDerive` (PBKDF2 250 000 Iter → AES-GCM-256, Salt im Payload)
und legt in Supabase-Tabelle `user_backup_e2e` **nur Chiffrat** ab. Das
Backup-Passwort lebt **nur im Arbeitsspeicher**. Da `db.redOs.fitness` Teil der DB
ist, wird es hier **automatisch mitverschlüsselt** — es verlässt das Gerät nie im
Klartext.

**Fitness-Bilder (IndexedDB) sind im DB-JSON nicht enthalten** und damit auch
nicht im Cloud-Backup. **(offen/zu entscheiden):** ob Bilder überhaupt cloud-fähig
sein sollen; falls ja, dann **ausschließlich** als eigenes, mit demselben
E2E-Verfahren verschlüsseltes Blob-Backup — nie unverschlüsselt.

### Auto-Backup (lokal, IndexedDB)
`settings/autoBackup.ts` (Store `redOsAutoBackup`, `MAX_STAENDE=7`) sichert 1×/Tag
die localStorage-DB — schließt `db.redOs.fitness` ein, bleibt aber lokal.

### ⚠️ Warnung Voll-JSON-Backup
Der Audit weist ausdrücklich darauf hin: Das **Voll-JSON-Backup**
(`DashboardBackup.tsx:54`) exportiert die **gesamte `db` unverschlüsselt** —
inklusive `redOs` (und damit `redOs.fitness`) sowie Tresor-Chiffrat und API-Keys.
RED Fitness zeigt im Zusammenhang mit diesem Backup einen deutlichen Hinweis:
**„Dieses Voll-Backup enthält deine Fitness-Daten (Körpermaße/Notizen) im
Klartext — nur lokal/verschlüsselt aufbewahren."** Bilder sind **nicht** enthalten
(IndexedDB), was ebenfalls kommuniziert wird.

---

## 6. Speicherverbrauch, Löschen, Warnungen

- **Speicherwarnung:** Vor jedem Bild-Upload prüft RED Fitness den Verbrauch
  (Muster `navigator.storage.estimate()`, wie in `settings/leistung`) und warnt
  bei knappem Speicher. Bilder werden vor der Ablage clientseitig verkleinert
  (Canvas-Downscale, (offen/zu entscheiden): Zielkantenlänge/Format), um IndexedDB
  nicht zu fluten.
- **Löschfunktion je Datum/Bild:** einzelne Fortschrittsbilder, Maß-Einträge und
  Notizen sind einzeln löschbar (harte IndexedDB-`delete` bzw. Array-Filter im
  Mutator über `ros(db)`).
- **„Alle Fitnessdaten löschen":** ein bewusster, bestätigungspflichtiger Knopf
  (Muster `confirm()`-Guard / Undo-Snackbar) entfernt **vollständig**:
  `db.redOs.fitness` (Mutator) **und** die Bild-IndexedDB (`indexedDB` leeren).
  Diese Aktion ist irreversibel (kein Papierkorb für Bilder) und wird klar so
  benannt.
- **Papierkorb (optional, Zahlen-Daten):** Für nicht-Bild-Einträge kann das
  bestehende `PapierkorbService`-Muster (`redOs.papierkorb`, Cap 30, 30 Tage,
  `inPapierkorb`/`stelleWiederHer` über `ros(db)`) genutzt werden.
  **(offen/zu entscheiden):** ob ein `KORB_TYP` `fitness` ergänzt wird —
  **Fortschrittsbilder bleiben bewusst außen vor** (Privatsphäre > Undo-Komfort).

---

## 7. Aktivitätslog ohne sensiblen Klartext

Ein optionales lokales Aktivitätslog (z. B. „KI-Vorschau bestätigt am …",
„Export erstellt", „Bild gelöscht") protokolliert **nur Ereignis-Metadaten** —
**nie** Bildinhalte, Körpermaße, Notiztexte oder Klartext-Prompts. Vorbild:

- **RED Ops** (`redOs.ops`) verbucht KI-Aufrufe nur als Token-Schätzung/Kosten,
  nicht die Nachricht.
- **RED Sidecars** (`redOs.sidecarLog`, Cap 50) loggt Health/Execute-Aufrufe
  ohne Payload.

RED Fitness folgt exakt diesem Muster: das Log speichert `{ zeit, aktion,
zielTyp }` — keinen sensiblen Klartext.

---

## 8. Consent-Gates (Zusammenfassung)

`ConsentService` (`redOs.consent`, rückwärtskompatibel zu `ceoConsent`) steuert:

- **`health`** (Default `false`, korrekt opt-in) → Voraussetzung, damit
  aggregierte Fitness-**Kennzahlen** überhaupt an KI dürfen.
- **`aiExtern`** (Master-Schalter) → zusätzlich nötig für externe Cloud-KI.
- **Fitness-Privatdaten** (Bilder/Maße/Notizen) → **kein Schalter hebt den
  Ausschluss auf**: harte Modul-interne Gate-Regel, die diese Daten nie in einen
  KI-Aufruf aufnimmt — kein neuer Consent-Enum, `darfAnKi` unverändert (§4a).

> **Audit-Befund (bewusst adressiert):** `aiExtern` und `finanzen` haben derzeit
> Default `true` (opt-out) trotz „Opt-in"-Doku. RED Fitness verlässt sich deshalb
> **nicht** auf den Master-Default, sondern verlangt für Fitness immer das
> **explizite `health`-Opt-in + die Pro-Aufruf-Vorschau/Bestätigung** (§3.3).
> **(offen/zu entscheiden):** ob im Zuge dessen `health` als weiterhin harter
> Opt-in-Default (`false`) auch für RED Fitness verbindlich dokumentiert wird —
> Empfehlung: ja.

---

## 9. Tresor-Krypto: nie abschwächen

RED Fitness fügt **keine eigene Kryptografie** hinzu und ändert nichts an der
bestehenden. Verbindlich unverändert (CLAUDE.md Regel 6, `VaultService.ts`):

- **PBKDF2 250 000 Iterationen, SHA-256, AES-GCM-256, 12-Byte-IV je Box**,
  Prüfwert `BABAT_RED_VAULT_V1`.
- Master-Key/Backup-Passwort leben **nur im React-State/RAM**, nie in
  `localStorage`.
- Cloud-Backup nutzt dieselbe Ableitung (`vaultDerive`) mit separatem
  Backup-Passwort.

Falls Fitness-Bilder je verschlüsselt gesichert werden (Cloud, §5), geschieht das
**ausschließlich** über dieses bestehende Verfahren — keine schwächere Variante,
keine eigene Schlüsselableitung.

---

## 10. Medizinischer Disclaimer

RED Fitness ist ein **persönliches Organisations- und Trainings-Werkzeug**, keine
medizinische Anwendung. Es stellt **keine Diagnose**, gibt **keine
Behandlungsempfehlung** und ersetzt **keine ärztliche/therapeutische Beratung**.
Makro-Ziele (Seed: 4000 kcal/Tag, 200 g Protein, 125 g Fett [Bereich 120–130 g],
Rest-KH ≈ 518,75 g; Kalorien = P×4 + KH×4 + F×9, Meal-Prep So+Mi), Kraft-/1RM-
und Kalorien-Rechner sind **vereinfachte Orientierungswerte**. Bei
gesundheitlichen Fragen, Beschwerden, Verletzungen oder besonderen Ernährungs-/
Trainingsbedürfnissen ist qualifizierter Fachrat einzuholen. Dieser Hinweis wird
im Modul sichtbar geführt (Muster: Promille-/Ernährungs-Module „nur informativ").

---

## 11. Prüf- & Abnahme-Checkliste (PHASE 0 → Umsetzung)

- [ ] `db.redOs.fitness` liegt unter `redOs` → automatisch Datenpaket-tabu (§4b).
- [ ] Fitness-Privatdaten (Bilder/Maße/Notizen) über harte Modul-Gate-Regel immer
      lokal & KI-tabu — MVP ohne neuen Consent-Enum, `darfAnKi`-Hard-Liste und
      `ConsentKategorie`-Union unverändert (§4a).
- [ ] Bilder ausschließlich in IndexedDB (`redOsFitnessBilder`), nie
      localStorage, nie Voll-JSON-Backup, nie Klartext-Export (§2/§5).
- [ ] Kein Effekt/Boot-Hook/Automation sendet Fitnessdaten an KI (§3.1).
- [ ] Council/KI-Aufruf nur nach sichtbarer Vorschau + Bestätigung, ohne Fotos
      (§3.3).
- [ ] „Alle Fitnessdaten löschen" leert `db.redOs.fitness` **und** die
      Bild-IndexedDB (§6).
- [ ] Speicher-Warnung + Bild-Downscale vor Upload (§6).
- [ ] Aktivitätslog nur Metadaten, kein sensibler Klartext (§7).
- [ ] Voll-Backup-Warnung sichtbar (§5).
- [ ] Tresor-Krypto unverändert, keine zweite Krypto eingeführt (§9).
- [ ] Medizinischer Disclaimer sichtbar (§10).
- [ ] Verifikations-Kadenz: `tsc -b` + `oxlint` = 0, `vitest run` grün, Build,
      `smoke.mjs` (`health/fitness` in `TABS`), `check-structure.mjs`,
      `sw.js`-Cache-Bump.
