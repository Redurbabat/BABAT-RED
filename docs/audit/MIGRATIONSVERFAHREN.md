# Migrationsverfahren — verbindlicher Ablauf je Bereich

Das Verfahren wird **einmal** festgelegt und für jeden der acht Bereiche aus
`docs/audit/SPEICHER-KLASSIFIZIERUNG.md` **identisch** angewandt. Bereichsweise
Sonderwege sind der sicherste Weg zu Datenverlust.

> **Stand 2026-08-04.** Master-Audit Nr. 27. Als Code umgesetzt wird das hier
> Beschriebene in `app/src/database/migrationRunner.ts` (Nr. 28); die Bereiche
> werden danach einzeln angeschlossen (Nr. 30–36).

---

## Der eine Satz, der alles trägt

**Eine Migration ist ein Kopiervorgang, kein Umzug.** Die Originaldaten in
`localStorage` bleiben nach jeder Migration vollständig erhalten. Gelöscht wird
frühestens in einer späteren, **gesondert freigegebenen** Version (Nr. 42).

Daraus folgt die wichtigste Eigenschaft: **Es gibt keinen Zeitpunkt, an dem die
Daten nur an einer halbfertigen Stelle liegen.** Bricht der Vorgang irgendwo ab,
sind die Originaldaten unberührt — die App ist dann nicht „halb migriert“,
sondern schlicht „noch nicht migriert“.

## Wer ist die Wahrheit?

Zu jedem Zeitpunkt gilt **genau eine** Quelle als massgeblich:

| Marker | Massgeblich ist | Die andere Seite ist |
|---|---|---|
| nicht gesetzt | `localStorage` (Original) | Ziel existiert evtl. teilweise — **wird nicht gelesen** |
| `"kopiert"` | IndexedDB (Ziel) | Original bleibt als passive Kopie liegen |

**Niemals zusammenführen.** Ein Leser, der beide Seiten mischt, erzeugt bei jedem
Abbruch Doppel- oder Geistereinträge. Der Marker entscheidet — sonst nichts.

---

## Die acht Schritte

### 1 · Originaldaten lesen

Das Quellfeld wird aus der Datenbank gelesen (reiner Lesevorgang). Es wird nichts
geschrieben — nirgends.

### 2 · Snapshot anlegen

`sichereSnapshotJetzt("vor-migration-<bereich>-<ISO-Zeit>")`
(`app/src/settings/autoBackup.ts`). Das legt eine vollständige Kopie der
**gesamten** Datenbank in der IndexedDB `redOsAutoBackup` ab — unter einem
eigenen Schlüssel, der nie einen Tages-Snapshot überschreibt. `vor-`-Stände
rollieren bei 20.

**Harte Bedingung:** Liefert der Snapshot `false`, wird die Migration
**abgebrochen**. Ohne Sicherheitsnetz wird nicht kopiert — auch nicht
„wahrscheinlich geht es gut“.

### 3 · Daten nach IndexedDB kopieren

Ziel ist eine **eigene** Datenbank je Bereich — **nicht** `redOsAutoBackup`. Das
Auto-Backup ist ein rollierendes Sicherheitsnetz; Nutzdaten dürfen dort niemals
allein liegen, weil ältere Stände planmässig verworfen werden.

Geschrieben wird **je Datensatz mit `put` unter seiner Id**, nie mit `add` und
nie als ein grosser Block. Damit ist ein zweiter Lauf harmlos: Er überschreibt
dieselben Datensätze, statt Dubletten anzulegen (Wiederanlauf-Festigkeit).

### 4 · Anzahl vergleichen

Anzahl der Datensätze in der Quelle gegen Anzahl im Ziel. Bei Abweichung:
abbrechen, **Marker nicht setzen**, Fehler melden.

Verglichen wird dabei gegen die aus dem Ziel **zurückgelesenen** Ids — nicht
gegen das, was der Lauf zu schreiben glaubt. Ein Vergleich gegen die eigene
Absicht beweist nichts.

Eine Abweichung der Anzahl hat immer genau eine von drei Ursachen (fehlend,
Waise, doppelt gemeldet). Gemeldet wird deshalb direkt die **Ursache** statt
einer nackten Zahl — die Prüfung ist dieselbe, die Fehlersuche kürzer.

### 5 · Ids vergleichen

**Vollständig, nicht als Stichprobe** — und in **beide Richtungen**:

- Jede Quell-Id muss im Ziel liegen → sonst fehlen Daten.
- Jede Ziel-Id muss in der Quelle liegen → sonst hat das Ziel einen Waisen,
  typischerweise aus einem früheren Lauf, dessen Quelldatensatz inzwischen
  gelöscht wurde. Ein solcher Waise würde nach dem Markerwechsel als
  **wiederauferstandener Eintrag** erscheinen.

Nur bei **mengengleicher** Übereinstimmung geht es weiter.

### 6 · Migrationsmarker setzen

`migrationen.<bereich> = "kopiert"` in der Datenbank — ein einziger, kleiner
Schreibvorgang. Erst ab hier liest irgendein Leser das Ziel.

Der Marker ist **getrennt** von `migrationLog`/`schemaVersion` aus
`app/src/database/migrations.ts`: Jene beschreiben die Schema-Versionskette,
dieser den Speicherort eines Bereichs. Zwei Fragen, zwei Felder.

Es gibt genau **einen** gültigen Wert: `"kopiert"`. Kein `"läuft"`, kein
`"teilweise"` — ein Zwischenzustand im Marker wäre ein Zustand, den ein Leser
falsch auslegen könnte. Ein abgebrochener Lauf hinterlässt **keinen** Marker.

### 7 · Original behalten

Kein Schritt, sondern eine Zusicherung: Es wird nichts gelöscht. Weder jetzt noch
beim nächsten Start, weder automatisch noch „zum Aufräumen“.

### 8 · Bereinigung — **nicht** Teil der Migration

Kein automatisches Löschen des alten Payloads, **niemals**. Die Bereinigung ist
eine eigene Aufgabe (Nr. 42) in einer späteren Version, mit eigener Freigabe.

---

## Abbruchtest — was nach jedem Schritt gelten muss

Der Vorgang wird nach jedem der Schritte 1–6 hart abgebrochen (im Test: Fehler
werfen; in der Praxis: Tab schliessen, Akku leer). Danach wird die App neu
gestartet. In **jeder** Zeile muss gelten: alle Daten lesbar, Anzahl unverändert,
keine Dubletten.

| Abbruch nach | Zustand der Quelle | Zustand des Ziels | Marker | Beim Neustart |
|---|---|---|---|---|
| 1 Lesen | unberührt | leer | nein | App liest Quelle — als wäre nichts gewesen |
| 2 Snapshot | unberührt | leer | nein | zusätzlich existiert ein Snapshot; unschädlich |
| 3 Kopieren (mittendrin) | unberührt | **teilweise gefüllt** | nein | Quelle ist massgeblich; Teilstand wird nicht gelesen. Nächster Lauf überschreibt per `put` |
| 4 Zählvergleich | unberührt | gefüllt | nein | wie oben |
| 5 Id-Vergleich | unberührt | gefüllt | nein | wie oben |
| 6 Marker | unberührt | gefüllt **und geprüft** | ja | Ziel ist massgeblich; Quelle liegt als Kopie daneben |

Die entscheidende Zeile ist **3**: Ein halb gefülltes Ziel ist ausdrücklich ein
zulässiger Zustand, weil ihn niemand liest. Genau das macht den Ablauf jederzeit
abbrechbar.

## Zwei Tabs gleichzeitig

Beide Tabs dürfen denselben Bereich migrieren, ohne Schaden anzurichten:

- **Schritt 3** ist idempotent (`put` unter der Id) — zwei parallele Kopien
  schreiben dieselben Datensätze, nicht doppelte.
- **Schritt 6** läuft über den bestehenden Revisionsvergleich
  (`schreibeDbPayloadBestaetigt`). Der Verlierer bekommt ein `false` und
  **wiederholt seine Prüfung**, statt den Marker zu erzwingen.

Das ist die bestehende Mehr-Tab-Sicherheit (Nr. 40) — sie wird genutzt, nicht neu
gebaut.

## Der Fall, der beim ersten Bereich sichtbar wurde: alte Sicherung eingespielt

Stellt der Nutzer eine Sicherung von **vor** der Migration wieder her, fehlt der
Marker — das Ziel ist aber weiterhin gefüllt und enthält womöglich neuere
Datensätze. Das Verfahren fällt dann nicht auf die Nase, sondern **scheitert
sichtbar**: Die neueren Datensätze sind Waisen (Schritt 5), der Lauf bricht ab,
der Marker bleibt ungesetzt, und die App liest weiter aus `localStorage`.

Keine Seite verliert dabei etwas — aber der Zustand darf nicht schweigen. Die
Ansicht des Bereichs zeigt deshalb einen Hinweis mit dem gemeldeten Grund
(erstmals umgesetzt in `useDokumenteMeta.ts`, Nr. 30). Ein stiller Abbruch wäre
das Gegenteil dessen, was Nr. 29 für Speicherfehler durchgesetzt hat.

## Sonderfall Privates: Tagebuch, Tresor, Intima

- Verschlüsselte Einträge wandern **als Geheimtext**. Es wird zu keinem Zeitpunkt
  entschlüsselt — der Master-Key hat in einer Migration nichts zu suchen.
- Die Ausschlüsse hängen am **Bereichsnamen**, nicht am Speicherort. Nach der
  Migration ist erneut zu belegen, dass `darfAnKi()` für `tresor`/`tagebuch`/
  `intima` weiterhin `false` liefert und der Datenpaket-Export sie weiterhin
  auslässt. Ein Test, der das prüft, gehört zur jeweiligen Bereichsaufgabe.
- Deshalb steht `tagebuch` in der Klassifizierung an **letzter** Stelle: erst
  wenn das Verfahren an sieben harmlosen Bereichen getragen hat.

## Was das Verfahren ausdrücklich nicht tut

- Es löscht nichts (Schritt 8).
- Es ändert keine Datensätze inhaltlich — Kopieren heisst kopieren, nicht
  bereinigen, nicht normalisieren, nicht reparieren.
- Es fasst keine zwei Bereiche in einem Lauf zusammen.
- Es läuft nicht im Demo-Modus: Beispieldaten werden nicht migriert
  (`istDemoModus()`), genau wie sie nicht gesichert werden.
