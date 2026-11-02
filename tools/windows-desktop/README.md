# BABAT RED – Windows Desktop (Electron)

Diese Ausgabe verpackt **die vorhandene React-App** mit denselben lokalen Modulen,
Dock-Routen, IndexedDB-Speichern, Animationen und Design-Tokens. Sie lädt keine
öffentliche Website; die Web-Ressourcen liegen innerhalb der Windows-App.

## Auf Windows bauen

Voraussetzungen: Windows 10/11, Node.js 22+, npm und Internetzugang für die
**erste Installation der Build-Abhängigkeiten**.

```powershell
# Im Wurzelverzeichnis des ZIP-Projekts:
npm ci --prefix app
npm install --prefix tools/windows-desktop
npm run dist:win --prefix tools/windows-desktop
```

Output: `release/windows/BABAT-RED-Windows-1.1.0-x64.exe` (der exakte
Dateiname wird vom Builder festgelegt). Dies ist ein **unsignierter**
Windows-Installer: SmartScreen kann beim ersten Start eine Warnung zeigen.

Zum Entwickeln: zuerst `npm run build:cloudflare` im Repo-Root,
danach `npm start --prefix tools/windows-desktop`.

## Datenschutz und Sicherheit

* Standard-/Secure-Origin `red://desktop` für persistenten lokalen Browser-Speicher.
* Kein Node-Zugriff aus React und kein beliebiger IPC-Zugriff.
* Externe HTTPS-Links öffnen im Standardbrowser, nicht innerhalb des App-Fensters.
* Geräteberechtigungen sind standardmäßig gesperrt; betroffene Module
  (z. B. Kamera, Mikrofon, Gesundheit) brauchen spezifische native Freigaben.
* Daten der Windows-App sind **nicht automatisch** mit iPhone/Website synchron.
* Windows-Build und Installation müssen tatsächlich auf Windows verifiziert werden.

## Bekannte Unterschiede zur iPhone-App

Die iPhone-App bleibt das vorhandene SwiftUI-/WKWebView-Projekt unter
`tools/ios-webview-app/`. Sie wird mit Codemagic gebaut und verwendet derzeit
weiter `WEBSITE_URL=https://babat-red.pages.dev/`. Neue Web-Änderungen
müssen also zuerst auf der Website veröffentlicht werden, damit die
Codemagic-App die neue Oberfläche zeigt. Der vorhandene Workflow erzeugt
standardmäßig eine unsignierte IPA und keine installierbare Release-App.

## Projektanalyse und iPhone-Signierung

Siehe `docs/deployment/BABAT-RED-NEUSTART-ANALYSE.md` sowie die optionale
Codemagic-Vorlage unter `docs/deployment/codemagic-signed.example.yaml`.
