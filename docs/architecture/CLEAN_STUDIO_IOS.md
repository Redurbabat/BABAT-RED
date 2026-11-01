# BABAT RED · Clean Studio (iPhone, Codemagic)

## Funktion

Die bestehende iOS-WebView-Hülle unter tools/ios-webview-app/ bekommt einen nativen
Button **Aufräumen**. Der Button ist auch offline erreichbar. Der Nutzer wählt
im iOS-Dateien-Dialog einen Ordner aus, sieht eine Vorschau der Klassifizierung
und startet die Verschiebung ausdrücklich mit **Start**.

- Nur reguläre Dateien **direkt** im gewählten Ordner (keine feste 500-Dateien-Grenze).
- Kein Zugriff auf andere Ordner oder den gesamten iPhone-Speicher.
- Ziel: im ausgewählten Ordner \`RED Sortiert/<Kategorie>/<Dateiname>\`.
- Kategorien: PDF, Dokumente, Präsentationen, Tabellen, Bilder, Videos,
  Musik, Archive, Programmcode, Sonstiges.
- Bei Kollisionen, fehlerhafter Freigabe, Verknüpfungen oder verweigerter
  Schreibberechtigung wird die Datei übersprungen. **Keine Löschungen**.
- **Rückgängig** funktioniert für erfolgreich durchgeführte Verschiebungen,
  solange die Ansicht und damit der flüchtige Verlauf geöffnet bleiben und
  die ursprünglichen Namen noch frei sind.
- Kein automatischer Hintergrundlauf: erneutes Tippen auf Start ist nötig.
- Dateisortierung erfolgt lokal ohne Netzwerk.
- Einige File Provider (z. B. schreibgeschützte Cloud-Dienste) erlauben
  die Verschiebung nicht. Dann wird ein Fehler angezeigt.

## Jev (optional)

Unter **Jev AI** kann ein **neu erzeugter** Jev-API-Schlüssel manuell im
SecureField eingetragen werden. Er wird nicht gespeichert und nicht in den
Build oder GitHub aufgenommen. Ausschließlich beim Tippen auf
**Jev-Vorschläge holen** sendet die App höchstens zehn unklare **Dateinamen**
(keine Inhalte, Dateigrößen, vollständigen Pfade) an
\`https://api.typesafe.ai/v1/systemone\`. Vorschläge ändern noch keine Dateien.
Jev kann Internet und bezahltes Kontingent erfordern. Der früher im Chat
geteilte Schlüssel muss widerrufen werden.

## Codemagic

Der bestehende manuelle, unsignierte iOS-Workflow
\`babat-red-ios-unsigned\` baut die bestehende App weiterhin.
Im Workflow laufen zusätzlich eine Swift-Syntaxprüfung, 10 echte
Kategorie-Tests sowie statische Schutzprüfungen mit Node.

1. In Codemagic Repository \`Redurbabat/BABAT-RED\` verbinden.
2. Branch des Pull Requests wählen, Workflow \`babat-red-ios-unsigned\` starten.
3. Den Build und die Tests in Codemagic kontrollieren.
4. Für **Installation auf einem echten iPhone** ist eine gültige
   Apple-Entwicklersignatur / ein korrekt signierter Build erforderlich;
   die bestehende unsignierte IPA ist **nicht direkt installierbar**.

Diese Änderung baut und veröffentlicht **keine** Android-App. Die bestehende
RED-OS-Webseite / Cloudflare-Deployment bleibt unverändert. Für Android
ist eine eigene SAF-basierte Implementierung nötig.

## Tests

- \`node --test tools/ios-webview-app/codemagic.test.mts tools/ios-webview-app/cleanstudio.test.mts\`
- \`swiftc -frontend -parse tools/ios-webview-app/MeineApp/Services/*.swift tools/ios-webview-app/MeineApp/Views/CleanStudioView.swift\`
- \`swiftc tools/ios-webview-app/MeineApp/Services/CleanCategory.swift tools/ios-webview-app/Tests/CleanCategoryTests.swift -o /tmp/clean-category-tests && /tmp/clean-category-tests\`
- Der vollständige iOS-Xcode-Build erfordert einen Mac/Codemagic; ohne
  ausgeführten Codemagic-Job **nicht** als geprüft kennzeichnen.

## Datenschutz

Die App führt Dateiveränderungen ausschließlich im vom Benutzer freigegebenen
Ordner durch. Den Ordnerzugriff erhält sie über Apples Security-Scoped URLs
und koordiniert Schreibvorgänge per NSFileCoordinator. Jev ist ausschließlich
opt-in; vor Einwilligung werden keine Namen extern übertragen.
