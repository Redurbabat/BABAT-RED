# Lern-PR #385 — gezielter Funktionsabgleich

Arbeitsbranch: `codex/babat-red-codemagic-ios-20261031`.
Keine Wiederherstellung der alten Modulstruktur und keine Rückkehr zu alten
Scheduler-Versionen. Fehlende Exportnamen sind Suchhinweise, nicht automatisch
fehlende Funktionen. Die folgende Zuordnung ergänzt die Hauptübersicht.

| Alter Baustein | Heutiger Produktort / Entscheidung |
| --- | --- |
| Themen umbenennen, Merkzeichen, Vorschläge | `LexisThemenService` und `LexisThemenWerkzeuge`: ausgewählte Sprache, unveränderte IDs/SRS, sichere Namen und Graphemgrenzen |
| Sprachfortschritt | Reale Wörter-/Wiederholungszahlen im Themenwerkzeug, keine Beispielstatistik |
| Elektro-Sammelimport | Fehlende eindeutige Karten aus den vorhandenen Paketen; bestehende Karten und Lernstände bleiben unverändert |
| Grammatik-Mastery / Schulprüfungen | Bestehende Lernknoten werden erhöht bzw. echte künftige Prüfungen auf ausdrücklichen Klick verknüpft; keine zweite SRS-Datenhaltung |
| `setzeFavoritFuerWoerter`, `setzeThemaFuerWoerter` | Bereits als `setzeFavoritBulk` / `setzeThemaBulk` vorhanden und in der Wörterbuchauswahl eingebunden |
| `importiereAnkiTxtKarten` | Bereits als `importiereAnkiKarten` mit lokalem Anki-TXT-Dateipfad vorhanden; nicht doppelt eingebaut |
| JSON-Kartensets | Fehlte tatsächlich. `KartenJsonImportService` / `KartenJsonImport` ergänzt: Vorschau, Abbruch, bestätigter lokaler Write, Duplikatsprüfung beim Anwenden, keine Überschreibung von Antworten/IDs/SRS |
| JSON-Grenzen | Höchstens 2000 Karten / 2 MiB, sonst verständlicher Fehler statt stiller Abschneidung. Fremde IDs, Fach- und Schedulerfelder werden nicht importiert; ungültige Einträge werden vorher gezählt |
| `toggleFachArchiv` | Fehlte in der aktuellen Fächerliste. Vorhandenes optionales Archivfeld wird nun benutzt; aktive Liste filterbar, jederzeit wieder öffnen/aktivieren. Noten, Karten, Stundenplan und Auswertungen bleiben erhalten |
| `setFachIcon` | Bereits als `setzeFachIcon` im Fachdetail mit Icon-Auswahl und Entfernen vorhanden |
| `aehnlicheBasis` | Bereits im `LexikonPanel` als echte Levenshtein-Nachbarn mit anklickbaren Basiswörtern vorhanden; kein zweiter Index nötig |
| `graphStatistik` | Knoten/Mastery pro Sprache waren schon sichtbar. Fehlende Kanten je Sprache in `GraphMetrikService` ergänzt; sprachübergreifende Kante zählt einmal in jeder beteiligten Sprache |
| `schrittMinuten` | Session-Schätzung bereits in `PathZusammenfassung.schaetzeDauerMin`, sichtbar in `RedPath` und mit eigenen Tests; alte Parallelformel nicht wieder eingeführt |
| FSRS-`intervall` | Intervall-/Fälligkeitsfunktion im heutigen `FsrsService` vorhanden. Kein Rückbau des neueren getesteten Schedulers nur für einen alten Exportnamen |
| Audio-`langCode` | Sprachzuordnung bereits über `SPRACH_CODE` im Audiomodul. Keine erfundenen Aufnahmen oder externen Medienquellen |
| Arena-/Exam-/Reader-/Prüfungs-Konstanten | Heutige Poolgrössen, Mindestmengen, Bewertungs- und Lesewege prüfen; ein vormals öffentlicher Konstantenname allein ist kein fehlendes Produktmerkmal |
| Alte Schul-Komponentenexporte | Fächerliste/-detail und Stundenplan heute in `SchuleView`, Hausaufgaben/To-do in vorhandenen Tabellen, Bericht weiterhin erreichbar; keine zweite Schul-App |

## Produktnahe Gegenproben

`tools/e2e/lern-synapse-ports.mjs` arbeitet ausschliesslich mit synthetischen
Daten und isolierten Browserprofilen. Bei 390/1440 Pixeln jeweils hell/dunkel
werden unter anderem diese echten Wege geprüft:

- Suchen speichern/wieder auswählen, Notiz-Verlauf zurück/vor, Merkzeichen.
- Einen noch entprellten Text sofort kopieren; anschliessend Original und
  nächste Notiz öffnen. Der Entwurf bleibt in der richtigen Notiz.
- Nicht vorhandene Linkziele anzeigen; archivierte/existierende Ziele werden
  nicht fälschlich als fehlend geführt.
- Thema umbenennen bei identischen IDs, Lernständen und unberührter anderer
  Sprache; ungültiger Name löst keine falsche Erfolgsmeldung aus.
- JSON-Vorschau verändert keine Karte; Escape importiert nichts; tatsächlicher
  Import erhält vorhandene Karte/SRS und überspringt erneute Importe.
- Fach archivieren, wieder anzeigen und reaktivieren; Noten und Karten bleiben
  vor/nach dem Vorgang identisch.

Die Betriebssystemfarbe wird bewusst entgegengesetzt zur Appfarbe gesetzt.
Diese Gegenprobe scheiterte zunächst mit `color-scheme: light dark` statt der
gewählten Appfarbe. Die Korrektur liegt im Produktadapter `RedTouch.css`, nicht
im gepinnten Kit. Der native Dateidialog kann den Fokus auf body zurücklassen;
vor der Importvorschau wird deshalb der Auslöser fokussiert, damit Portalthema
und Fokus-Rückgabe eindeutig bleiben. Alle vier Profile bestanden diese
Gegenprobe; explizite Kit-Themenvorschauen bleiben von der App-Vorgabe ausgenommen.
Ungültige JSON-Dateien und synthetischer Speichermangel verändern weder den
gespeicherten Kartenbestand noch die aktive Kartensammlung. Die vorhandene
globale Speicherwarnung bleibt dabei absichtlich wirksam.

4106 Unit-Tests in 390 Dateien, TypeScript, vollständiger lokaler Web-/Offline-
Build, Struktur, statische Dateien sowie unveränderte Bundle-/Lazy-Grenzen
bestanden. Touch-Kit-Integrität: 142 Dateien, sechs exakt belegte Patches und
zehn Gegenproben bestanden; bestehende Kit-Browserprüfung in vier Profilen grün.
Kein Xcode-/Signierungs-/physischer iPhone-Nachweis auf diesem Windows-Rechner.

Die gemeinsame Graphemfunktion liest nur die angeforderte Anzahl vollständiger
Zeichen; eine Iterator-Gegenprobe verhindert das Materialisieren eines beliebig
langen Emoji-Suffixes. Der breite App-Smoke überschritt bei
`weltkarte/weltkarte` seine neue 45-Sekunden-Grenze. Derselbe Test wird gegen
einen separat gebauten, unveränderten main-Stand `66e84a499` gegengeprüft.
Auch dort dieselbe Zeitgrenze an derselben Route: vorbestehender Befund,
aber weiterhin kein vollständiger grüner Smoke-Lauf.

PR #385 bleibt bis zur finalen Übernahme und dem vollständigen Abgleich offen.
Dieser Bericht ist keine pauschale Main-/Sicherheitsfreigabe. Der historische
Secret-Befund und die früher dokumentierten Grenzen stehen unverändert in der
[Konsolidierungsübersicht](PR-KONSOLIDIERUNG-2026-10-31.md).
