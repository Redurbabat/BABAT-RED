# BABAT RED auf Codemagic bauen

Die `codemagic.yaml` liegt im Repository-Root. Sie verwendet die bereits lokal
vorhandene native SwiftUI-/WKWebView-Hülle unter `tools/ios-webview-app/`;
diese Quellen werden mitgeliefert, weil sie bisher nicht auf GitHub lagen.
Es entsteht keine zweite Web-App, kein neues Datenmodell und kein Website-Deploy.
Der ältere lokale Arbeitsbranch wird nicht mit dem aktuellen main vermischt.

## Gemeinsamer Stand vom 31. Oktober 2026

Auf ausdrückliches Ja des Nutzers enthält dieser Branch jetzt zusätzlich alle
sechs Commits aus `refactor/struktur-konsolidierung` bis `5af7dbcfe`.
Basis bleibt `main` (`783470bd1`); die Codemagic-Ergänzung aus `180dcd926`
bleibt vollständig erhalten. Die Zusammenführung war konfliktfrei.

Die Web-Quellen unter `app/` sind gegenüber dem Refactor-Branch unverändert;
Codemagic-Datei und native iPhone-Quellen sind gegenüber `180dcd926`
unverändert. Keine zusätzlichen Datenmigrationen, Abhängigkeitsänderungen oder
Eingriffe in den alten lokalen Ordner `C:\Projects\BABAT-RED`.

**Wichtig:** Dies ist ein gemeinsamer Quellcode-Branch, kein Website-Deployment.
Die iPhone-Hülle lädt weiterhin `https://babat-red.pages.dev/`. Solange die
Webänderungen nicht separat nach main übernommen und veröffentlicht werden,
zeigt diese Adresse weiter den bisherigen veröffentlichten Stand. GitHub
gleicht keine persönlichen IndexedDB-/App-Daten zwischen Geräten ab.

### Neu geprüfter Integrationsstand

- Allgemeiner Browser-Smoke: 145 Tabs, Brain-Erfassung, Inventar, Notizversionen
  und Finanzbuchung mit Wiederladen bestanden; keine JavaScript-Exceptions.
- Vollständige Unit-Suite: **4016 Tests in 377 Dateien bestanden**.
- TypeScript und Produktionsbuild erfolgreich; Lint erfolgreich mit Warnungen.
- 12 Codemagic-Tests, zehn Herkunfts-Gegenproben, 142 Kit-Dateien mit den sechs
  dokumentierten Patches, Struktur und 215 Lazy-Imports erfolgreich geprüft.
- Alle unveränderten Bundlebudgets bestanden: Shell-JS 648,8 KB roh /
  206,5 KB gzip; Shell-CSS 289,8 KB.
- Start-/Profil-/Such-/Fokusprüfung bei 360, 390, 430 und 1440 px jeweils in
  Hell/Dunkel bestanden; gespeicherte und aktive Musik über Bereichswechsel geprüft.
- Touch-Kit-Browserprüfung bei 390/1440 px in Hell/Dunkel bestanden: 41 Symbole,
  Pointer-Verlassen, Brechung und Filter-Cleanup.
- Cloudflare-Artefakt lokal erstellt, statische Dateien und Grabstein-Worker
  geprüft. **Nicht veröffentlicht.**

Die ersten Sandbox-Läufe scheiterten an Windows-Schreibrechten für temporäre
Dateien (Vitest/Browser) bzw. Symlinks; die Wiederholung mit normalen
Windows-Rechten bestand. Es wurden dafür keine Tests, Grenzwerte oder
Sicherheitsregeln abgeschwächt.

**Nicht grün:** Der visuelle Strukturvergleich meldet unter Windows sechs
Abweichungen im isolierten Lern-App-Modus: workspace/mainContent/primaryContent
sind jeweils 17 px nach rechts verschoben und 17 px schmaler als die gespeicherte
Referenz. Die Shell-Gegenprobe meldet keine Abweichung. **Wahrscheinlich:** Ein
plattformabhängiger Scrollbar-Unterschied; die Ursache ist damit noch nicht
abschliessend belegt. Die Web-Quelle entspricht bytegleich dem Refactor-Stand,
es gibt keine zusätzliche Produktcode-Änderung durch die Zusammenführung.
Baseline und Toleranz wurden nicht geändert. Keine pauschale Freigabe aller
Browserprüfungen und kein Deployment aus den bestandenen Unit-Tests ableiten.

Die bekannte Laufzeit-Performance-Freigabe aus dem Refactor-Bericht bleibt
offen; `test:web-vitals` wurde in dieser Zusammenführung nicht erneut gefahren.
Ebenso stehen echter Xcode-Build, Signierung und physischer iPhone-Test weiter aus.

### Erweiterter Nutzerauftrag: PRs auf main übernehmen

Während der Prüfung wurden PR #555 und #556 bereits auf GitHub gemergt;
`main` steht damit auf `e3fc8283e`. Der Nutzer verlangt anschliessend ausdrücklich
alle offenen PRs auf main und bestätigt die begrenzte Prüfausnahme:
„Ja, bekannte Probleme dokumentiert übernehmen“. Die bekannte Performance-
Freigabe und die sechs Windows-Messabweichungen dürfen dokumentiert offen
bleiben; neue Produktfehler sind davon nicht ausgenommen. Die obige Notiz
„kein main-Merge“ beschreibt den vorherigen Auftrag, nicht eine dauerhafte Sperre.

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
