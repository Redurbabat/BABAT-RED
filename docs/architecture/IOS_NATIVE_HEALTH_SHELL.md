# iPhone-Shell: Safe Areas, RED Clean und Apple Health (2026-11-01)

## Anlass: Screenshot vom iPhone

Vorher: Die WebView hatte \`.ignoresSafeArea()\`, die native App versteckte die
iOS-Statusleiste, und der schwebende Aufräumen-Button lag über der bestehenden
5-Tab-Navigation der RED-OS-Webseite. Das führte zu abgeschnittenem oberen
Bereich und überlagerten Touch-Zielen unten.

Jetzt:
- iOS-Statusleiste und Dynamic-Island-/Notch-Sicherheitszone sichtbar.
- WebView bleibt im von SwiftUI vorgegebenen sicheren Bereich.
- Native Funktionen erhalten per \`.safeAreaInset(edge: .bottom)\` **eigenen
  Platz** statt absolut über der Webseite zu schweben.
- Die vorhandene Web-Navigation bleibt funktionsfähig. **Es sind weiterhin
  zwei getrennte Navigationsschichten einer Hybrid-App**, keine komplette
  native Neuentwicklung der RED-OS-Weboberfläche.
- Die zusätzliche native Leiste enthält **Dateien** (bestehendes Clean Studio)
  und **Apple Health**. Zurück erscheint nur bei vorhandener Web-Historie.
- Touch-Ziele mindestens 46 pt; WCAG-orientierte Farben; keine Animation
  erzwungen.

## Apple Health – echte iOS-Integration

Neues SwiftUI-Sheet \`AppleHealthDashboard\` mit \`AppleHealthReader\`
(HealthKit). **Nur nach explizitem Tippen auf „Mit Apple Health verbinden“**
fragt die App beim iPhone nach Leserechten für:
- Schritte (\`stepCount\`)
- Aktive Energie (\`activeEnergyBurned\`)
- Ruhepuls (\`restingHeartRate\`)
- Schlaf (\`sleepAnalysis\`)

Die App fordert **keine Schreibrechte** an. \`HKHealthStore.isHealthDataAvailable()\`
wird vor jeder Verwendung überprüft. \`Info.plist\` enthält die HealthKit-
Nutzungstexte, \`MeineApp.entitlements\` setzt
\`com.apple.developer.healthkit\`, und \`project.yml\` referenziert diese
Entitlement-Datei.

### Lokale Auswertung

Nach der Systemfreigabe liest die App die letzten sieben Kalendertage:
- Tageswerte und Durchschnitte für Schritte, aktive Energie, Ruhepuls, Schlaf.
- Balkendiagramm mit sieben Tagen Schrittzahlen.
- Vergleich der **letzten drei abgeschlossenen Kalendertage** mit den drei
  Tagen davor, sofern in **beiden** Zeiträumen mindestens zwei Tage mit
  Messwerten existieren.
- Tage ohne vorhandene Messwerte sind **unbekannt (–)**, nicht automatisch
  Null. Der aktuelle Tag gilt noch nicht als vollständig.
- Überlappende Schlafabschnitte werden innerhalb einer Nacht zusammengeführt
  und dem Tag des Aufwachens zugeordnet.

**Keine Diagnosen, medizinische Handlungsanweisungen oder Health-AI.**

### Datenschutz und Grenzen

- Gesundheitswerte nur in flüchtigem SwiftUI-Speicher während der
  App-Sitzung; kein LocalStorage, IndexedDB, Export, Tracking oder Cloud-Upload.
- Keine Weitergabe der Health-Daten an das RED-WebView, Jev, Qwen, andere
  Modelle, GitHub oder Codemagic.
- Kein automatischer Health-Zugriff im Hintergrund.
- Apple gibt einer lesenden App absichtlich **keinen eindeutigen Status für
  verweigerte HealthKit-Leserechte**. Deshalb zeigt die Oberfläche bei
  fehlenden Werten „nicht vorhanden oder nicht freigegeben“, niemals eine
  erfundene erfolgreiche Verbindung.
- Die **Webseite** (auch die Körper-Webansicht) erhält diese Health-Werte
  nicht automatisch. Diese erste Integration ist ausschließlich im
  **nativen iPhone-Sheet** sichtbar.
- Der iOS-Build ist weiterhin **unsigniert**. Für HealthKit auf einem
  tatsächlichen iPhone sind ein gültiges Apple-Provisioning-Profil und
  eine zum App-Identifier passende **HealthKit-Capability** bei der
  App-Signierung notwendig. Eine unsignierte IPA ist nicht direkt installierbar.
- Kein Zugriff auf HealthKit über Android, Laptop oder die öffentliche
  Cloudflare-Seite.

## Prüfung

Automatisiert in Codemagic:
- \`node --test tools/ios-webview-app/codemagic.test.mts tools/ios-webview-app/cleanstudio.test.mts tools/ios-webview-app/health-native.test.mts\`
- \`swiftc -frontend -parse\` der neuen nativen Swift-Quelldateien
- \`swiftc\` und Ausführung der neun reinen \`HealthAnalysisTests\` und zehn
  \`CleanCategoryTests\`
- \`plutil -lint\` für \`Info.plist\` und die Entitlement-Datei
- Der bisherige komplette Xcode-/Codemagic-iOS-Build

Noch auf einem **signierten echten iPhone** zu prüfen:
Statusleiste/Dynamic Island, unterschiedliche Displaygrößen, bestehende
Web-Dock-Navigation und beide Native-Buttons, Apple-Health-Freigabedialog
(auch Ablehnung), echte Schritt-/Schlafdaten und erneutes Öffnen.

Offizielle API-Verträge: [Apple HealthKit Setup](https://developer.apple.com/documentation/healthkit/setting-up-healthkit),
[HealthKit-Berechtigungen](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data),
[Safe Areas](https://developer.apple.com/documentation/uikit/positioning-content-relative-to-the-safe-area).
