# BABAT RED – neue Projektanalyse und Übergabe

## Ausgangspunkt

Quelle: originale vom Nutzer bereitgestellte `BABAT-RED-main(1).zip`.
Bestehende Architektur: React 19, TypeScript und Vite; local-first Web-App,
SwiftUI/WKWebView als iPhone-Hülle mit nativen Modulen, Codemagic als iOS-CI.
Die Windows-Lösung ist eine zusätzliche lokale Electron-Verpackung.
Die vorhandenen fachlichen Module und App-Routen wurden **nicht entfernt**.

## Neu eingearbeitete Komponenten

- **ORBIT / 02 für Windows/Desktop:** unten fixiertes, halbtransparentes Dock mit
  Bereichen, anheftbaren Schnellzugriffen, Drag-and-Drop-Sortierung, Suche,
  Wischbewegung nach oben, Tastaturzugang (`Strg+Alt+O`), Zurücksetzen,
  reduziertem Bewegungseffekt und Barrierefreiheitsbeschriftungen.
- **iPhone-Zweitdock:** Bereichsabhängige Schnellziele, anpassbare Favoriten,
  native SwiftUI-Leiste für Dateiverwaltung und Apple Health. Das Zweitdock
  bleibt nach einer einfachen Aufwärts-Wischbewegung sichtbar; ein Ziel kann
  anschließend per Tippen gewählt werden. Schließen über explizite Schaltfläche,
  Pfeil, Außen-Tipp oder Escape.
- **Windows:** `tools/windows-desktop/` enthält eine Electron-App, die den
  gebauten React-Inhalt **lokal** unter `red://desktop` lädt. Die Browser-API
  ist von Node getrennt; externe Links werden außerhalb geöffnet. Es ist kein
  fertiger Windows-Installer im Quellcode-ZIP enthalten.
- **iPhone-CI:** `codemagic.yaml` ist weiterhin ein unsignierter Diagnose-Build.
  Eine **optionale** Vorlage zur Ad-Hoc-Signierung liegt unter
  `docs/deployment/codemagic-signed.example.yaml`. Für echte Installation
  müssen Apple-Zertifikate und Geräte-Profile in Codemagic hinterlegt sein.

## Tests und Grenzen

**Auf dieser Ausführungsumgebung durchgeführte Tests:**

1. `node --test tools/windows-desktop/test/*.test.cjs`: 2 bestanden.
2. `node --experimental-strip-types --test tools/ios-webview-app/codemagic.test.mts tools/ios-webview-app/cleanstudio.test.mts tools/ios-webview-app/health-native.test.mts`: 21 bestanden.

Nicht durchgeführt: vollständiger React-Build (npm-Abhängigkeiten fehlten in der
Umgebung), interaktive Playwright-/Touch-Tests, Windows-Electron-Packaging,
Xcode-Kompilierung und installierbare signierte IPA. Die Ergebnisse sind deshalb
**Quellcode-Stand mit Teiltests**, keine fertig zertifizierten Store-Binaries.

## Windows-Build auf Windows 10/11

Im entpackten Projektverzeichnis:

```powershell
npm ci --prefix app
npm install --prefix tools/windows-desktop
npm run dist:win --prefix tools/windows-desktop
```

Ergebnis unter `release/windows/`. Es handelt sich ohne eigenes Zertifikat um
ungezeichnete Windows-Binaries. Offline-Verfügbarkeit gilt für den verpackten
App-Code; Funktionen mit externen APIs benötigen weiter Internetzugriff.

## iPhone mit Codemagic

1. Das Projekt als Git-Repository bei Codemagic einbinden.
2. Bestehenden Workflow `babat-red-ios-unsigned` aus der Root-`codemagic.yaml`
   für einen **Kompilierungs- und Diagnosetest** ausführen. Unsigned ist nicht
   als normale, auf einem iPhone installierbare Distribution gedacht.
3. Für eine signierte Ad-Hoc-IPA: Apple Developer Program, Zertifikat und
   Provisioning-Profil für `com.redurbabat.meineapp`, mit den Testgeräten
   registriert; diese in Codemagic unter **Code signing identities** hinterlegen.
4. Den Workflow aus `docs/deployment/codemagic-signed.example.yaml` unter
   `workflows:` der Root-Datei ergänzen und den Build auswählen.
5. `WEBSITE_URL` auf die **tatsächlich veröffentlichte** HTTPS-Adresse setzen.
   Die iPhone-Hülle lädt eine Website – das ZIP allein veröffentlicht sie nicht.

Für TestFlight/App Store statt Ad-Hoc ist ein `app_store`-Signaturprofil plus
App-Store-Connect-Verteilung erforderlich. Es ist bewusst kein automatischer
Upload ohne Genehmigung und Zugangsdaten eingebaut.

Offizielle Dokumentation:
https://docs.codemagic.io/yaml-code-signing/signing-ios/
https://docs.codemagic.io/yaml-quick-start/building-a-native-ios-app/

## Noch erforderliche Produktarbeit

- React-Code mit den Versionen aus dem Lockfile installieren und `tsc`, Vite,
  Vitest, Lint und Web-E2E laufen lassen; auftretende Fehler bereinigen.
- Auf verschiedenen iPhone-Größen prüfen: Safe Areas, Dock-Layering,
  VoiceOver, schnelle und langsame Swipe-Gesten und Tastaturbedienung.
- Auf Windows testen: DPI-Skalierung, Fenstergrößen, Speicherpersistenz,
  externe Links, Installation/Deinstallation, Geräteberechtigungen.
- Vor öffentlicher Verteilung Signierung, Datenschutztexte und Release-Pipeline
  aufsetzen. Sync zwischen Geräten muss sicher und ausdrücklich konfiguriert
  werden; local-first-Speicher allein synchronisiert nichts.

## Designprinzip

**RED Orbit:** Ein ruhiges Basis-Dock zeigt nur essentielle Bereiche und
Favoriten. Durch Ziehen nach oben entfaltet sich ein zweiter, kontextbezogener
Raum mit weiteren Zielen. Transparenz, subtiler Glanz, Tiefenstaffelung,
kurze Übergänge und haptisch wirkende Reaktionen unterstützen die Navigation,
mit Fallbacks für `prefers-reduced-motion`, reduzierte Transparenz und
Tastaturzugang. Komplexe Effekte dürfen Übersicht, Leistung und Kontrast nicht
beeinträchtigen.
