# BABAT RED auf Codemagic bauen

Die `codemagic.yaml` liegt im Repository-Root. Sie verwendet die bereits lokal
vorhandene native SwiftUI-/WKWebView-Hülle unter `tools/ios-webview-app/`;
diese Quellen werden mitgeliefert, weil sie bisher nicht auf GitHub lagen.
Es entsteht keine zweite Web-App, kein neues Datenmodell und kein Website-Deploy.
Der ältere lokale Arbeitsbranch wird nicht mit dem aktuellen main vermischt.

## Einmalige Einrichtung

1. In Codemagic das Repository `Redurbabat/BABAT-RED` öffnen.
2. Den Branch `codex/babat-red-codemagic-ios-20261031` auswählen.
3. Oben rechts **Check for configuration file** anklicken.
4. Die Startadresse ist bereits mit der vom Nutzer bestätigten Adresse
   `https://babat-red.pages.dev/` vorbelegt (`environment.vars.WEBSITE_URL`).
   Bei einem späteren Domainwechsel dort ändern; keine Passwörter oder Tokens
   in die URL setzen. Die alte Vercel-Adresse wird nicht verwendet.
5. Workflow **BABAT RED iPhone (unsignierte IPA)** manuell starten.
6. Nach erfolgreichem Xcode-Lauf das Artefakt `BABAT-RED-unsigned.ipa` laden.

Es gibt keinen automatischen Build-Trigger und keinen Publishing-Abschnitt.
Der Workflow verändert keine Apple-Zertifikate, Konten oder Provisioning-Profile.
Die bisherige Bundle-ID `com.redurbabat.meineapp` und der bisherige Produktname
„Meine App“ bleiben bewusst unverändert. Installation erfordert eine separate
Signierung. Ein erfolgreicher YAML-Scan ist noch kein erfolgreicher iPhone-Build.

## Daten und Grenzen

Die Hülle lädt die veröffentlichte Website mit persistentem WKWebView-Speicher.
Sie bündelt die Web-App nicht für den ersten Offline-Start. Ein vorheriger
Safari-/PWA-Speicher wird nicht automatisch in den getrennten App-Speicher
übernommen; vor Gerätewechsel vorhandene Sicherungswege nutzen, nichts löschen.
Bestehende native Cookies und Website-Daten werden nicht zurückgesetzt.

Der Prüfstand unter Windows kann Projektdateien, Plist, Icons und den Workflow
prüfen, aber kein Xcode ersetzen. Native Kompilierung, Signierung und echte
iPhone-Bedienung bleiben erst durch den Cloud-Build bzw. Gerätetest bestätigt.

## Lokale Prüfungen

```powershell
node --test tools/ios-webview-app/codemagic.test.mts
.\tools\ios-webview-app\validate-windows.ps1
node tools/validators/check-structure.mjs
```

Ein negativer Test prüft ausdrücklich den Fehler bei fehlender, unsicherer oder
Platzhalter-Adresse. Die echte URL wird nur im Cloud-Arbeitsstand in die Plist
geschrieben; die lokale Vorlage bleibt unangetastet.

Referenz: [Codemagic: native iOS quick start](https://docs.codemagic.io/yaml-quick-start/building-a-native-ios-app/).

## Prüfstand 31. Oktober 2026

- 12 gezielte Node-Tests erfolgreich, einschließlich negativer URL-Fälle.
- Windows-Projektprüfung und Strukturvalidator erfolgreich.
- Codemagic-YAML und XcodeGen-YAML mit einem echten YAML-Parser geprüft;
  alle vier Buildskripte bestehen `bash -n`.
- Alle 23 vorhandenen nativen Dateien bytegleich aus dem lokalen Entwurf
  übernommen; keine Änderungen an Web-Quellen oder Abhängigkeitslisten.
- Kein Xcode-/Gerätetest unter Windows; kein vollständiger Web-Regressionslauf
  für diese isolierte Build-Ergänzung. Ein erfolgreicher Codemagic-Lauf bleibt offen.
- Graphify-Aktualisierung versucht, aber lokal wegen des nicht zugänglichen
  uv/Python-Caches nicht ausführbar. Keine Graph-Dateien erzeugt oder eingecheckt.
