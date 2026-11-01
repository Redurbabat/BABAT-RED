# RED Clean – iPhone-Ordner sortieren

## Funktion

RED Clean ist **eine native Erweiterung der bestehenden BABAT-RED iOS-WebView-App**
unter `tools/ios-webview-app/`. Es ist keine zweite App und kein eigener
Codemagic-Workflow. Die vorhandene `codemagic.yaml`, Bundle-ID und
Website-Adresse bleiben unverändert.

Nach Installation einer **neu gebauten und korrekt signierten** iPhone-App:

1. Unten rechts auf **Clean** tippen. Das funktioniert auch, wenn die
   BABAT-RED-Website nicht geladen werden kann.
2. **Ordner freigeben** tippen und in der iOS-Dateien-App einen Ordner wählen.
   Nur den ausdrücklich ausgewählten Ordner verwendet RED Clean.
3. Die **Vorschau** der Dateitypen und Anzahl prüfen.
4. **Start** tippen: Alle direkt in diesem Ordner liegenden, unterstützten
   regulären Dateien werden in neue Kategorie-Unterordner **verschoben**.
5. Bei Bedarf **Rückgängig** tippen, solange die Ansicht geöffnet bleibt.
   Existiert die ursprüngliche Datei bereits wieder, wird nichts überschrieben.

Kategorien: PDF, Dokumente, Tabellen, Präsentationen, Bilder, Screenshots,
Videos, Audio, Archive, Texte und Bücher, Code, Sonstige Dateien.

## Bewusste Sicherheitsgrenzen

- **Keine automatische Änderung** bei Ordnerfreigabe. Erst Start verschiebt.
- Kein Löschen, kein rekursives Bearbeiten bestehender Unterordner.
- Versteckte, symbolische und temporäre Dateien werden übersprungen.
- Namenskollisionen werden mit ` (2)`, ` (3)` usw. aufgelöst.
- Keine Datei-Inhalte oder Pfade werden zu Jev, anderen KIs oder Servern gesendet.
  Ein API-Key ist für Dateiendungs-Sortierung nicht nötig.
- Nur die aktuelle Sitzung merkt sich die Rückgängig-Liste.
- iOS-Dateizugriff gilt nur für vom System-Picker gewährte Ressourcen.
  iCloud/Dateianbieter können Verschiebungen blockieren; Fehler werden angezeigt.
  Für Dateien anderer Apps oder das gesamte iPhone kann keine globale
  Vollberechtigung erteilt werden.
- Für die ZIP-Ausgabe oder das Sortieren eines Windows-Laptops braucht man einen
  separaten, späteren Workflow; beides wird hier nicht behauptet.
- Die bestehende `codemagic.yaml` erzeugt weiterhin **eine unsignierte IPA**.
  Das ändert die Installation auf einem echten iPhone nicht: Signierung und
  Verteilung bleiben separat erforderlich.

## Technische Struktur

- `MeineApp/Files/RedCleanFolderEngine.swift`: Dateiendungs-Zuordnung,
  Vorschau, sichere Verschiebung und Rückgängig.
- `MeineApp/Files/RedCleanView.swift`: SwiftUI-Oberfläche mit
  `UIDocumentPickerViewController` für `UTType.folder`.
- `MeineApp/App/RootView.swift`: kleiner nativer **Clean**-Einstieg in der
  bestehenden App-Hülle, keine Web-Navigationsänderung.
- `project.yml` nimmt alle Swift-Quellen unter `MeineApp` automatisch auf.

## Prüfung

```bash
node --test tools/ios-webview-app/red-clean.test.mts
node --test tools/ios-webview-app/codemagic.test.mts
```

Diese Node-Tests prüfen statische Sicherheits- und Integrationsmerkmale.
Ein echter Xcode-Build und ein Test mit iCloud Drive bzw. externen
Dateianbietern sind **noch nötig**. Sie werden nicht durch die statischen
Tests ersetzt. Kein automatischer Website-Deploy oder App-Store-Upload.
