# RED Clean – iPhone-Ordner sortieren

## Im bestehenden BABAT RED

Die iPhone-App unter `tools/ios-webview-app/` ist bereits ueber Codemagic
konfiguriert. RED Clean wurde **direkt in die bestehende native SwiftUI-Huelle**
integriert. Keine zweite App, keine neue Cloud-Infrastruktur, keine Aenderung
an der `codemagic.yaml` oder der bestehenden Website-Navigation.

Nach dem Neubau einer *signierten* iPhone-App:

1. Unten rechts in der iPhone-App **Clean** oeffnen (auch bei offline Website).
2. **Ordner freigeben** tippen und in der iOS-Dateien-App genau einen
   gewuenschten Ordner auswaehlen.
3. In der **Vorschau** die Dateien kontrollieren. Optional kann die
   Zielkategorie pro Datei manuell geaendert werden.
4. Auf **Start** tippen. Alle regulaeren, direkt im ausgewaehlten Ordner
   liegenden Dateien werden unter `RED Sortiert/<Kategorie>/` verschoben.
   Bestehende Unterordner werden nicht angeruehrt.
5. **Rueckgaengig** stellt die letzte Sortierung wieder her, soweit sich
   keine Dateien zwischenzeitlich geaendert haben und Zugriffsrechte bestehen.

Dateitypen werden lokal anhand ihrer Dateiendung erkannt. Die Kategorien
umfassen PDF, Dokumente, Praesentationen, Tabellen, Bilder, Videos, Musik,
Archive, Programmcode und Sonstiges. Es gibt keine 500-Dateien-Grenze;
die Vorschau zeigt aus Performancegruenden nur die ersten 100 Einzelnamen,
aber die Sortierung arbeitet auf der gesamten ausgewerteten Menge.

## Jev (optional, kein Muss)

Das Textfeld fuer den **neuen** TypeSafe-Jev-API-Key erscheint bei nicht
zuordenbaren Dateien. Nur wenn der Nutzer **Jev fragen (Dateinamen senden)**
drueckt, werden bis zu zehn solche Dateinamen an die externe API gesendet.
Die Dateiinhalte und vollen Pfade werden nicht hochgeladen. Jev schlaegt
Kategoriezuordnungen vor; der eigentliche Start bleibt davon getrennt.
Der Schluessel wird weder eingecheckt noch dauerhaft in der App gespeichert.
Der zuvor im Chat preisgegebene Schluessel sollte widerrufen werden.

## Sicherheitsgrenzen

- Kein Sortieren allein durch Ordnerauswahl; **Start** ist erforderlich.
- Kein Loeschen, Ueberschreiben, rekursives Sortieren oder Zugriff auf
  andere Ordner ohne Systemfreigabe.
- Symbolische Links und versteckte Dateien werden uebersprungen.
- Bereits vorhandene gleichnamige Ziele werden **nicht** ueberschrieben;
  diese Dateien bleiben an ihrem Ausgangsort.
- Die Sortierung verwendet `NSFileCoordinator` fuer iOS-Dateianbieter.
  Je nach Drittanbieter und iCloud-Verfuegbarkeit kann das Verschieben
  trotzdem fehlschlagen; der Fehler wird angezeigt.
- Auch eine native App kann nicht das gesamte iPhone-Dateisystem
  durchsehen. Nur einzelne freigegebene Ordner sind erreichbar.
- Ein iPhone kann auf diesem Weg nicht automatisch die Dateien deines
  Windows-Laptops verschieben. Das braucht eine separate Laptop-Verbindung.
- Die Rueckgaengig-Liste ist nur waehrend der aktuellen App-Sitzung vorhanden.

## Geaenderte Dateien

- `MeineApp/App/RootView.swift`: nativer Einstiegsknopf.
- `MeineApp/Files/RedCleanView.swift`: SwiftUI-UI und iOS-Ordnerdialog.
- `MeineApp/Services/FolderOrganizer.swift`: freigegebener
  Ordner, Vorschau, Dateikoordination, Start und Rueckgaengig.
- `MeineApp/Services/CleanCategory.swift`: lokale Dateityp-Kategorien.
- `MeineApp/Services/JevFileClassifier.swift`: optionale Anfrage nur
  nach Klick, ueber den angegebenen Key.
- `tools/ios-webview-app/red-clean.test.mts`: statische Tests.

`project.yml` nimmt den gesamten bestehenden Ordner `MeineApp` als
Swift-Quellen auf; keine separate Xcode-Registrierung noetig.

## Pruefen

```bash
node --test tools/ios-webview-app/red-clean.test.mts
node --test tools/ios-webview-app/codemagic.test.mts
```

Die Tests pruefen die Integration und wichtige Sicherheitsbedingungen
statisch. Ein erfolgreicher **Xcode-/Codemagic-Build**, die Installation
einer signierten IPA und ein praktischer Test mit **Auf meinem iPhone**,
**iCloud Drive** und einem Dateianbieter stehen noch aus. Die vorhandene
Codemagic-Konfiguration baut weiterhin **unsigniert** und stellt weder
einen App-Store-Upload noch ein automatisches Deployment bereit.
