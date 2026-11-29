# RED Morph: Plattform-Redesign für BABAT RED — Welle 1

**Stand:** 2026-11-08. **Branch:** feat/red-morph-platform-shell-2026-11. **Status:** Implementierung zur Prüfung, keine produktive Freigabe.

## Auftrag und Architekturgrenze

BABAT RED erhält eine neue, ruhigere und hochwertigere Oberfläche für Smartphone, Tablet und Desktop. Die elf Implementierungsdomänen, Produkt-Registry, Modul-Registry, vorhandenen Tab-IDs, Deep Links, Services und Datenformate bleiben erhalten. Diese erste Welle ist ein Shell-Redesign, kein Umbau aller Fachmodule und kein neues Betriebssystem.

Quellen: docs/design/RED_VISUAL_STANDARD.md, docs/design/BABAT_RED_2031_MOBILE.md, die bestehende .claude/skills/touch-kit/SKILL.md und RED-Morph/skills/red-morph/SKILL.md. Gelesene bereitgestellte Skills: swiftui-motion-director, swiftui-component-smith, swiftui-ux-auditor, swiftui-idea-lab, bbt-liquid-motion, bbt-ios-testing, bbt-apple-xcode, bbt-player, bbt-release und bbt-streaming. Diese enthalten Richtlinien, aber nicht den Xcode-Export offizieller Apple-Skills.

BBT-Bit ist Inspirationsquelle für direkte taktile Rückmeldung und unterbrechbare Übergänge. Es wird weder Playback-Code noch GPL-Quellcode kopiert.

## KEEP / REWORK / ARCHIVE / DELETE-CANDIDATE

| Entscheidung | Umfang | Grund |
| --- | --- | --- |
| KEEP | Produkt- und Feature-Registries, Datenbank, Quick Capture, Suche, JARVIS, 11 Domänen | Bestehende Funktionen und Datenkompatibilität |
| KEEP | Gepinntes Touch Kit, Touch-Kit-TabBar, Dock-Gestenmodell | Getestete Interaktion mit Fokus, Tastatur und Richtungssperre |
| REWORK | Globale Shell, Brand, Pfad, Kontextleiste, responsive Flächen und Token | Einheitliche Material- und Farbrollen statt verschiedener historischer UI-Stände |
| REWORK | iPhone-Tools, Launch-Fallback und WebView-Hintergrund | Stimmiger Übergang zwischen nativem und Web-Teil |
| ARCHIVE (keine Löschung) | Experimentelle RED-Morph-/BBT-Bit-Labs | Ideenquelle, nicht produktiver Runtime-Code |
| DELETE-CANDIDATE | Keine | Keine pauschalen Löschungen oder migrationspflichtigen Umbauten |

## Implementierungsorte

- app/src/app/RedOsShell.tsx: Design-Attribut und später importierter Produktadapter. Navigation und Zustand unverändert.
- app/src/app/shell/red-morph-platform.css: eigenständige, auf die RED-OS-Shell begrenzte CSS-Cascade. Keine Änderung der geordneten Imports in app/src/index.css.
- tools/ios-webview-app/MeineApp/App/RootView.swift: iOS-15-kompatible Druckbewegung und einheitliche Native-Tools-Farben; Safe-Area-Layout unverändert.
- tools/ios-webview-app/MeineApp/WebView/WebsiteWebView.swift und LaunchBackground.colorset: Graphit-Hintergrund statt violettem Start-Farbblitz.
- tools/validators/check-red-morph-platform.test.mjs: prüft Architekturanker, Themen, Gerätebreiten, Reduced Motion und native Farbparität.
- codemagic.yaml: zusätzliche statische Prüfung und Swift-Parse für Native-Shell-Dateien; weiterhin nur manuelle unsignierte IPA.

## Stil und Design-Token

Dark: Shell #0d1014, Nav #141920, Raised #1d242c, Text #f1f3f5.
Brand: BABAT-Rot #ef2d36, kontrastgeeignete Texttinte #ff858b.
Light: Stein #f5f3ef, Fläche #fffcf8, Text #20252a, Marken-Tinte #a21e29.

Opake Flächen für Inhalte; Glas nur für das schwebende Smartphone-Dock. Keine dekorativen Dauerschleifen. Auswahlzustände werden durch leichte Materialänderungen und eine schmale Markierung erklärt. Statusfarben für Erfolg, Warnung und Gefahr behalten ihre eigene Semantik.

## Gerätevertrag und Status

| Ziel | Bedienmuster | Stand |
| --- | --- | --- |
| iPhone und Android-Browser bis 840px | fünf bestehende Hauptziele, Safe Areas, kontextuelle zweite Ebene, mindestens 44px Interaktionsziele | React/CSS geändert, Gerätetest offen |
| Tablets / kleiner Desktop 841–1100px | vorhandene adaptive Desktop-Leiste, kompakter Suchbereich und Kontextnavigation | React/CSS ergänzt, Browserabnahme offen |
| Windows / macOS im Browser ab 1101px | bestehende einklappbare Haupt- und Kontextnavigation, Command Palette, angepasste Shell-Höhe | React/CSS ergänzt, Browserabnahme offen |
| Native iPhone-Hülle | bestehende WebView und eigene native Aktionen für Dateien / Health | Swift-Code geändert, Xcode- und Gerätetest offen |
| Native iPad-/Android-/Windows-/macOS-App | noch kein natives Packaging aus diesem PR | Folgephase |

Die vorhandene iOS-Konfiguration unterstützt derzeit nur iPhone (TARGETED_DEVICE_FAMILY: 1); eine Tablet-Browseransicht ist kein nativer iPad-Build.

## Motion-Vertrag

- Bereich wählen: leichte Farb-/Materialänderung an echter Auswahl; keine Dauerbewegung.
- Tab-Wechsel: bestehende Touch-Kit-Feder und vorhandene Routen, mit reduziertem Glasmaterial.
- Native Tools: nur während des Drückens 0.97-fache Skalierung mit kurzer Feder-Rückkehr; Accessibility Reduce Motion deaktiviert die Skalierung.
- Seitenwechsel: bestehenden unterbrechbaren Router-Übergang nicht ersetzen.
- Reduced Transparency und Low Power: opake Navigation statt teurer Unschärfe.
- Fokus, Tastatur, Screenreader, Escape und sichtbare Alternativen zu Gesten bleiben Pflicht.

## Prüftabelle vor Merge

Quell-/CI-Befehle:
- npm run test:red-morph-platform
- npm run test:structure
- npm run test:touch-kit
- npm run test:mobile-2031
- npm run test:bundle-budgets
- npm run test:lazy-boundaries
- npm run test:web-vitals
- npm run test:visual-regression
- npm run test:kontrast
- npm run build
- cd app && npm run test:unit

Statische Tests beweisen **keine** Browseransicht und **keinen** nativen iPhone-Build.

Browsermatrix: 320×568, 390×844, 428×926, 768×1024, 1024×768, 1280×800, 1440×900; Light/Dark/System, Tastatur, Touch, Pointer, Schriftvergrößerung, Offline, Reduced Motion und Reduced Transparency.

Native Abnahme: Swift-Parse, Xcode-Typecheck, Codemagic-Build, Dynamic Island, Dateiaktionen, HealthKit-Einwilligung/Ablehnung und echte Touch-Gesten. Die bestehende Codemagic-Ausgabe ist **unsigniert und nicht direkt installierbar**; eine signierte IPA benötigt gültiges Apple-Provisioning und anschließenden echten Installationstest. Kein Deployment in diesem PR.

## Nächste fachliche Arbeitspakete

1. Fachmodule in allen elf Produkt-Apps einzeln an die neuen Tokens und responsive Flächen anpassen; echte Leer-, Fehler-, Lade- und Offlinezustände prüfen.
2. Tablet-/Desktop-spezifische Split-Views, Tastatur-/Pointer-/Stiftsteuerung und große Arbeitsflächen ausbauen; native iPad-, Android- und Tauri-Packages getrennt evaluieren, ohne Architekturmigration.
3. Signierten iPhone-Build in einem separat gesicherten Release-Workflow vorbereiten. Keine Zertifikate, Schlüssel oder Provisionsprofile im Git speichern.
4. Browser-, Simulator- und Echtgeräteabnahme dokumentieren; erst dann Freigabe/Merge.

**Offen:** Vollständige Builds, Browser-Screenshots, Performance-Abnahme und echter iPhone-Test dieses Branches. Die PR-Existenz allein bedeutet keine produktive Bereitstellung.


## Welle 1 – Theme-Parität für Body-Portale und CI-Befund (2026-11-08)

- **Behobener UI-Bruch:** Kalender-Ereignisdialog und Dokumenten-Sheets/Vorschau werden per `createPortal` unter `document.body` gerendert. Sie erben die Variablen der RED-OS-Shell deshalb nicht. Ihr Root trägt nun explizit `data-red-design="morph"`, und `red-morph-platform.css` bietet dafür eigenständige Dark-/Light-/Auto-Light-Tokens.
- **Automatisierte Quellverträge:** `tools/validators/check-red-morph-platform.test.mjs` sichert die Portal-Markierungen und prüft den WCAG-AA-Kontrast von Fließtext, Sekundärtext und Brand-Tinte für alle drei Portalpaletten. Acht Testfälle wurden mit dem aktuellen Branch-Quelltext in einer JS-Testhülle erfolgreich ausgewertet; der echte Node-Testlauf und visuelle Browserabnahme bleiben offen.
- **GitHub-Actions-Blockade:** CI und Gitleaks enden derzeit mit `failure`, bevor ein Runner oder ein Testschritt ausgeführt wird (0 Steps, Runnername leer). Ursache in GitHub Runner-/Abrechnungs-/Repository-Einstellungen prüfen; aus diesen Checks lässt sich kein Codefehler ableiten. Den Workflow nicht durch Lockern der Prüfungen grün färben.
- **Cloudflare:** Die Vorschau für Commit `8eb0d35` wurde laut Cloudflare-Check erfolgreich gebaut. Dies bestätigt nicht den Stand der späteren Portal-Korrektur oder die native IPA.
- **Abnahmeschritt:** Nach Wiederherstellung der GitHub-Runners Build/CI ausführen, danach Kalender-/Dokumente-Portale in Dark, Light und Auto auf iPhone sowie Desktop visuell prüfen; anschließend bestehende visuelle Baseline kontrollieren und ggf. mit echten Browserwerten aktualisieren.

## Browser-Gate für die Plattform-Shell (2026-11-08)

Der folgende inkrementelle Schritt ergänzt die bestehenden statischen RED-Morph-Tests um eine tatsächlich zu startende Chromium-Abnahme. Die alte visuelle Baseline wird **nicht** durch erfundene Geometriewerte oder unbelegte Screenshots ersetzt.

- **Skript:** `npm run test:red-morph-browser` ruft `tools/e2e/red-morph-browser.mjs` auf. Erforderlich ist der gebaute React-Artefaktordner `react/` und ein lokales Chromium.
- **Vier Geräteprofile:** iPhone-artiges 390 × 844 im Dunkelmodus; 320 × 700 im Hellmodus; Tablet 1024 × 768 mit System-Hellmodus; Desktop 1440 × 900 im Hellmodus. Browser-Emulation ersetzt keinen Test auf physischer Hardware.
- **Prüfungen:** aktive RED-Morph-Shell und berechnete CSS-Variablen, geeignete obere Navigation bzw. Mobile-Dock, fünf sichtbare mobile Ziele, 44-px-Profilziel, kein horizontaler Overflow, keine JavaScript-Seitenfehler.
- **Echte Portal-Interaktion:** Bei drei Profilen wird ein neuer Kalendertermin-Dialog geöffnet und ohne Speicherung geschlossen; danach wird der Dokumenten-Upload-Dialog geöffnet und ebenfalls ohne Dateiaktion geschlossen. Geprüft werden die `document.body`-Portalgrenzen sowie berechnete Marken-, Oberflächen- und Scheme-Werte.
- **CI:** `.github/workflows/ci.yml` führt das Gate nach dem Vite-Build und vor den bestehenden UX-Gates aus und lädt seine Screenshots bei Erfolg oder Fehler als `red-morph-browser`-Artefakt hoch.
- **Ausführungsstatus:** Die Browserprüfung wurde als Quellcode auf ECMAScript-Syntax kontrolliert, aber noch nicht in Chromium ausgeführt. GitHub Actions scheitert derzeit vor der Runner-Zuweisung. Auch für die neue Prüfung gilt: kein grünes Ergebnis behaupten, bevor der Runner das Gate tatsächlich ausgeführt hat.

## Browser-Gate: Portals ohne eigene Layout-Höhe (2026-11-08)

Bei der Überprüfung des neuen Chromium-Skripts fiel ein falsch-negativer Wartepunkt auf: `.red-document-portals` wird unter `document.body` gerendert; sein sichtbarer `.red-sheet-backdrop` ist jedoch `position: fixed`, wodurch der äußere Portal-Host keine eigene Höhe haben muss. Playwrights `waitFor({ state: "visible" })` auf diesem Host kann daher trotz sichtbarem Dialog in einen Timeout laufen.

**Behebung:** Das Browser-Gate wartet auf den Portal-Host mit `state: "attached"`, anschließend ausdrücklich auf den sichtbaren Dialog `[role="dialog"]`; danach verifiziert es die berechneten CSS-Tokens am Host. Der neue Quell-Vertragstest verhindert die Rückkehr der falschen Visible-Abfrage. Syntax des Browser-Skripts und der neue Vertragstest wurden erfolgreich geprüft; eine tatsächliche Chromium-Ausführung bleibt offen, solange die CI-Runner nicht zugewiesen werden.

## Barrierefreiheit: Text auf rotem Aktionshintergrund (2026-11-08)

Bei einer gezielten Prüfung der Aktionsfarben wurde festgestellt, dass `#ffffff` auf dem unveränderten dunklen BABAT-Rot `#ef2d36` nur etwa **4,12:1** Kontrast bietet. Das liegt unter WCAG AA für normalen Text (4,5:1). Zudem erbte die Shell zuvor einen violetten `--red-brand-hover`-Wert aus dem alten Thema.

- Die Dunkelmodus-Markentöne bleiben `#ef2d36` und `#fb434c` für Normal/Hover. Für Text darauf gilt jetzt `--red-on-brand: #0d1014` (ungefähr **4,63:1** bzw. **5,46:1**).
- Im Hellmodus und im automatischen Hellmodus wird das kontrastreich dunklere Rot `#b92530`, Hover `#a61b25`, mit `--red-on-brand: #ffffff` kombiniert (**6,23:1** bzw. **7,49:1**).
- Die gleichen Rollen sind ausdrücklich in der Shell und in den direkt unter `body` angehängten Portalen definiert. Die Brand-Marke verwendet das neue Ink-Token statt fest kodiertem Weiß.
- `tools/validators/check-red-morph-platform.test.mjs` prüft zwölf normale/hover-Kombinationen über sechs Theme-Oberflächen sowie die Nutzung im Shell-Branding. `tools/e2e/red-morph-browser.mjs` kontrolliert zusätzlich die **berechneten Browser-Tokens**, sobald Chromium im CI durchläuft.
- **Prüfstatus:** 11 Quelltestfälle erfolgreich mit einer JS-Testhülle ausgewertet; ECMAScript-Syntax des Browser-Gates geprüft. Kein vollständiger npm-/Chromium-/Xcode-Lauf und keine physische iPhone-Abnahme. GitHub-Actions-Runner weiterhin blockiert.

## Eigenständiges CI-Gate für die RED-Morph-Quelltests (2026-11-08)

Bei der Prüfung der bestehenden `.github/workflows/ci.yml` fiel auf, dass zwar der lange Chromium-Test `npm run test:red-morph-browser` nach dem Vite-Build eingebunden war, die unabhängig ausführbaren Quell- und WCAG-Vertragstests unter `npm run test:red-morph-platform` jedoch im GitHub-Workflow **nicht aufgerufen** wurden.

- Neuer, separater GitHub-Actions-Job `red-morph-contracts`: verwendet Node 22 und führt `npm run test:red-morph-platform` sowie `node --check tools/e2e/red-morph-browser.mjs` aus.
- Keine Installation von `app/node_modules`, kein Vite-Build und keine Browser-Installation nötig; der Job ist vom React-Build unabhängig und kann eigene, eindeutige Fehlermeldungen liefern.
- Die bisherigen Build-, Touch-Kit-, Sicherheits- und Chromium-Gates bleiben unverändert bestehen. Das neue Gate **ersetzt** keine dieser Prüfungen.
- **Nachweis:** Das Workflow-Job-Fragment wurde als YAML eingelesen und beide Skriptbefehle wurden bestätigt. Ein tatsächlicher GitHub-Actions-Lauf bleibt unbestätigt; zuletzt scheiterten die Runner vor dem ersten Schritt.

## Erste Modul-Anpassung: Home / RED Today (2026-11-08)

Nach dem globalen Shell-/Portal-Redesign beginnt die gezielte Prüfung der tatsächlichen Fachansichten mit der Startseite `app/src/apps/home/home/components/RedHome2031.css`. Anwendungszustand, Dashboard-Widgets, persönliche Einstellungen, lokale Speicherung, Navigation und beide vorhandenen Home-Designvarianten (`ruhig` und `glas`) bleiben erhalten.

**Gefundene Fehler und Änderungen:**

- Der `RED Insight`-Aktionsknopf hatte noch `color: #fff` auf `background: var(--red-brand)`. Im neuen Dunkelmodus ergibt dies nur ca. 4,12:1 Textkontrast; mit dem bereits definierten `--red-on-brand` erreicht die dunkle Variante mindestens 4,63:1. Die bestehende Hover-Farbe verwendet denselben sicheren Textkontrast.
- `Anpassen`, `RED Insight`, die Inline-Aktion unter Statuswerten und die Schaltflächen des Dashboard-Editors hatten nominelle Mindesthöhen von 38 bzw. 40 px. Sie verwenden jetzt `min-height: var(--red-touch, 44px)`. Für die bestehende optionale Glas-Ansicht bleibt die Gestaltung erhalten.
- Die Home-Überschrift kann lange Profilnamen ohne horizontalen Overflow umbrechen. Bei Bildschirmen unter 421 px darf die Home-Kopfzeile umbrechen und behält die Aktion `Anpassen` erreichbar.
- Ein neuer Quellvertragstest kontrolliert die vier 44-px-Regeln, den CSS-Farbtoken und die 320-px-Umbruchregeln. Das bestehende Chromium-Gate prüft jetzt die *berechnete* Höhe des Home-Anpassen-Ziels und bei vorhandener Insight-Aktion die berechnete Textfarbe und Höhe.

**Prüfung:** Zwölf RED-Morph-Quelltestfälle bestanden gegen die aktuellen Branch-Dateien in der JS-Testhülle, ebenso die ECMAScript-Syntaxkontrolle des Browser-Skripts. Ein vollständiger Playwright-Lauf gegen das React-Bundle war aus der verfügbaren Laufzeit nicht möglich: Die öffentliche Preview-Adresse ließ sich hier nicht per DNS auflösen, und der private Projekt-Build war nicht lokal verfügbar. GitHub-Actions-Jobs starten weiterhin ohne Runner/Steps. Deshalb keine Behauptung einer erfolgreichen echten Geräte- oder Browserabnahme.

## Fachmodule: Lernen und Wissen – primäre Aktionen (2026-11-08)

Nach der Home-Anpassung wurden die bestehenden Einstiege von **Lernen** und **Wissen/Notizen** auf neue RED-Morph-Farbrollen geprüft. Die Daten, Lernlogik, Notizfunktionen, Registries, Routen und vorhandenen Oberflächenvarianten bleiben erhalten.

- **Lernen:** `LearningOsOverview.css` zeigte beim Knopf `Jetzt üben` weiterhin `color: white` auf `var(--red-brand)`. Im dunklen BABAT-Rot ist das mit ca. **4,12:1** für normalen Text zu schwach. Der Knopf verwendet jetzt `var(--red-on-brand)` (Dunkelmodus ca. **4,63:1**, Hellmodus **6,23:1**). Die Beschriftung der nächsten Lerneinheit darf auf 320-px-Displays umbrechen; der umgebende Grid-Inhalt hat `min-width: 0`.
- **Wissen:** `WissenView.css` verwendet denselben Farbrollen-Fix für den Hauptknopf `＋ Notiz`. Zusätzlich wurden in `WissenView.tsx` die beiden dynamischen Akzentknöpfe `Neue Notiz aus Vorlage` und `✓ Fertig` von hartem Weiß auf `var(--red-on-brand)` umgestellt; die Hintergrundvariable `--accent-c` bleibt bewusst erhalten. Eine separate Aktion mit festem Hintergrund `#8f2d38` bleibt unverändert, da Weiß darauf ca. **8,08:1** erreicht.
- **Automatische Kontrolle:** `check-red-morph-platform.test.mjs` sichert die neuen Farbrollen und die kompakte Lernüberschrift. Das bestehende Chromium-Gate ruft nun in jedem der vier Geräteprofile auch `#/learning` und `#/wissen` auf und prüft dort am tatsächlich gerenderten Button die 44-px-Höhe und WCAG-AA-Text/Hintergrund-Kontrast; Screenshots werden bei einem echten Lauf gespeichert.
- **Prüfstand:** **14 von 14 Quell-Vertragstests** gegen die aktuellen GitHub-Dateien in einer V8-Testhülle bestanden; Syntax des erweiterten Browser-Skripts ebenfalls geprüft. Das ist kein erfolgreicher Node- oder Chromium-Testlauf. Der vollständige GitHub-Actions-/Gerätetest bleibt wegen fehlender Runner und der nicht erreichbaren Preview-Domain offen.

## Fachmodul Finanzen: Buchungstabelle auf schmalen Geräten (2026-11-08)

Der Bereich `Finanzen > Buchungen` wurde nach Home, Lernen und Wissen gezielt geprüft. `FinanzUebersicht.tsx` zeigte eine sechs Spalten breite HTML-Tabelle direkt im Finanzpanel; das umgebende Layout besaß keinen horizontalen Scroll-Container. Dies konnte insbesondere bei 320–390 px Bildschirmbreite zu Seiten-Overflow und verdeckten Buchungsaktionen führen. Beide Panels verwendeten außerdem den fixen hellen Rahmen `#e5e4e7`, unabhängig vom Theme.

- **UI-Fix:** Die Tabelle befindet sich jetzt in einer ausgezeichneten `role="region"` mit deutschem `aria-label`, `tabIndex={0}` und lokalem `overflow-x: auto`. Die CSS-Klasse `.red-finance-booking-scroll` hält ihre Spalten mindestens 640 px breit, erlaubt Tastatur-/Touch-Scrolling und bietet einen sichtbaren Fokus-Ring; Bearbeiten-/Löschen-Knöpfe erhalten 44-px-Mindestziele.
- **Theme-Fix:** Die beiden Arbeitsflächen nutzen `var(--red-border)` statt festem Hellmodus-Rahmen. Einnahmen und Ausgaben im Summary dürfen umbrechen; Panel-/Übersichtsraster bekommen `min-width: 0`. Die bestehende dunkle Bilanzfläche, Berechnungen, Budget-Warnungen, Filter und CRUD-Aktionen bleiben unverändert.
- **Tests:** Der RED-Morph-Validator prüft CSS-Import, Tabulatorzugang, Scroll-Grenze, Theme-Rahmen und Mindestziele. Die Chromium-Matrix lädt `#/finanzen` in allen vier Geräteprofilen, prüft fehlenden Seitenüberlauf, die vorhandene lokale Scrollfläche, ihren Tastaturzugang und die Tabellenbreite; Screenshots werden bei realem Lauf gesichert. Es werden keine Finanzdaten geschrieben.
- **Prüfstand:** **15/15 Vertragsprüfungen** gegen aktuelle GitHub-Dateien in der V8-Testhülle bestanden, Browser-Skript-ECMAScript-Syntax ebenfalls geprüft. Kein echter npm-/Chromium-/Gerätetest; GitHub Actions scheitert weiterhin vor Runner-Zuweisung. Die tatsächliche Darstellung bleibt bis zu einem realen Browserlauf unbestätigt.

## Fachmodul Projekte: responsives und zugängliches Kanban (2026-11-08)

Nach Home, Lernen, Wissen und Finanzen wurde das **Projektboard** (`app/src/apps/projects/board/RedBoard.tsx`) geprüft. Die vier Spalten, das lokale Board-Modell, die Service-Funktionen und die bestehenden Aktionen bleiben vollständig erhalten.

- **Gefundener Mangel:** Kartenaktionen `←`, `→`, `📝`, `🗑` hatten lokale Styles mit nur 10px Schrift und 2px/6px Padding. Die CSS-Basis `.wow-btn` definierte außerhalb schmaler Touch-Geräte keine 44px Mindestziele; bei mehreren Karten waren die Screenreader-Namen `Weiter` / `Löschen` nicht unterscheidbar. Die Kartenrahmen waren auf ein fixes weißes RGBA ausgelegt und erledigte Karten wurden durch `opacity: 0.6` insgesamt schlechter lesbar.
- **UI-Fix:** Modul-lokales Stylesheet `RedBoard.css` mit mindestens 44x44px Kartentasten, mindestens 44px hohen Anlege-Steuerelementen, sichtbarem Tastatur-Fokus, vom Theme geerbten Vorder-/Hintergründen und Rahmen. Fertige Karten erhalten eine eigene Fläche statt abgeschwächter Gesamtopazität. Der Kanban-Grid nutzt `repeat(auto-fit, minmax(min(220px, 100%), 1fr))`; Titel und Notizen dürfen umbrechen. Auf höchstens 420px wird die Eingabezeile vertikal umgebrochen.
- **Semantik:** Verschieben, Notiz bearbeiten und Löschen bekommen eindeutige `aria-label`-Beschriftungen mit dem jeweiligen Kartentitel. Button-Typen sind ausdrücklich `type="button"`. Die bestehenden `BoardService`-Funktionen und Zustandsoperationen bleiben unverändert.
- **Abnahme:** Der RED-Morph-Quelltest prüft die Klassen, die mindestens 44px großen Ziele, die Theme-Tokens, das responsive Raster und die Beschriftungen. Das Chromium-Gate überprüft unter `#/board` alle vier Spalten, fehlenden horizontalen Seitenüberlauf und die Anlege-Steuerelemente in vier Geräteprofilen, speichert bei realer Ausführung Screenshots und verändert keine Boarddaten.
- **Prüfstand:** **16/16 Quellvertragstests** gegen die aktuellen GitHub-Dateien in einer V8-Testhülle bestanden; Browser-Skript-Syntax geprüft. Die tatsächliche App-/Chromium-Ausführung ist weiter offen, da GitHub Actions keine Runner zuweist. Keine Testwerte oder visuellen Referenzbilder erfunden.

## Fachmodul RED Fokus: Abhaken, Öffnen und 320-px-Layout (2026-11-08)

Nach der Kanban-Anpassung wurde die bereits vorhandene Aufgaben-Zentrale `app/src/apps/projects/fokus/RedFokus.tsx` geprüft. Der direkt abhakkbare To-do-Knopf hatte eine fest eingestellte Größe von nur **22×22 px**; mehrere Aktionsknöpfe besaßen nicht unterscheidbare Accessible Names (`Erledigt`, `öffnen →`). Die Anlege-Zeile war als nicht umbrechende Flex-Zeile implementiert.

- **Modul-Fix:** Neues lokales `RedFokus.css` mit 44×44-px großen To-do-Haken, gut erkennbarem innerem Checkbox-Symbol, Theme-Rahmen/Farben, sichtbarem `:focus-visible`, mindestens 44-px hohen Anlege- und Öffnen-Aktionen und anpassbarer Eingabezeile auf schmalen Displays. Aufgabenüberschriften und Metadaten dürfen umbrechen; statt alleiniger Opazitätsreduktion werden die sekundären Texte über `--red-text-secondary` eingefärbt. Überfällige Aufgaben erhalten weiterhin eine farbige linke Akzentlinie.
- **Semantik:** To-do-Abhaken erhält `aria-label="Aufgabe „<Text>“ als erledigt markieren"`; jede Weiterleitungsaktion heißt `„<Text>“ öffnen`. Alle Aktionsbuttons verwenden `type="button"`. Die vorhandenen Serviceaufrufe `toggleTodo(p.id.slice(5))`, `neuesTodo(neu)` und `onNavigate(p.tab)` sind unverändert.
- **Automatische Abnahme:** Die Chromium-Matrix lädt jetzt auch `#/fokus` in den vier Geräteszenarien, prüft das sichtbare Anlegeformular, Mindestgrößen, Accessible Names vorhandener To-do-Aktionen sowie den Seitenüberlauf, ohne Aufgaben anzulegen oder abzuhaken. Ein zusätzlicher Quell-Vertragstest verhindert die Rückkehr des 22px-Knopfs und verlangt die neuen CSS-/ARIA-Regeln.
- **Prüfstand:** **17 von 17 Quellvertragstests bestanden** gegen die neuesten GitHub-Dateien in einer V8-Testhülle, die ECMAScript-Syntax des Browser-Skripts ebenfalls. Keine vollständige npm-/React-/Chromium-/Xcode-Ausführung; GitHub Actions weist weiterhin keine Runner zu. Die Darstellung auf echten Geräten ist deshalb noch zu bestätigen.

## Kalender: 7-Tage-Horizont auf 320px und zugängliche Tagesaktionen (2026-11-08)

Die bestehende Kalenderübersicht (`CalendarOverview.tsx`) verwendete sieben Spalten mit mindestens 44px plus Spaltenabständen und horizontalem Innenabstand. Diese intrinsische Breite überschreitet auf einem 320px-Smartphone die verfügbare Fläche. Gleichzeitig hatten die aus `motion.button` gerenderten Tagesfelder fälschlich die ARIA-Rolle `listitem`, wodurch die native Button-Semantik überschrieben wurde.

- **UI:** Der 7-Tage-Horizont scrollt bei höchstens 500px in seinem eigenen Bereich (`overflow-x:auto`, `overscroll-behavior-x:contain`, `min-width:0` und begrenzte Containerbreite). Die Tage behalten 44px Mindestbreite und werden nicht unlesbar zusammengestaucht. Die bestehenden Tagesdaten, Zeitberechnungen und Navigation bleiben unverändert.
- **Accessibility:** Die Gruppe erhält `role="group"` mit beschreibendem Namen und `tabIndex={0}` für Tastatur-Scrolling; Tagesfelder bleiben native `button`-Elemente. Jedes Tagesfeld erhält ein `aria-label` mit vollem lokal formatierten Datum und Anzahl der Termine.
- **Abnahme:** Die Chromium-Matrix lädt jetzt die Kalenderübersicht in **allen vier** Bildschirmprofilen und prüft Tageszahl, 44px breite Buttons, Beschriftungen und fehlenden globalen Überlauf. Bei kleinen Breiten wird lokales horizontales Scrolling geprüft, ohne einen Termin anzulegen. Bestehende Kalender- und Dokumentdialogtests bleiben erhalten.
- **Prüfstand:** Der **neue Kalender-Vertragstest** wurde gegen fünf aktuelle GitHub-Dateien erfolgreich ausgeführt; Browser-Skript-ECMAScript-Syntax erfolgreich geprüft. Die übrigen 17 Vertragstests wurden in diesem Schritt **nicht** erneut ausgeführt. Kein echter Chromium-/React-Build- oder iPhone-Test; GitHub-Actions-Runner zuletzt weiterhin nicht zugewiesen.

## Alternativer Build-Gate bei blockierten GitHub-Actions-Runnern (2026-11-08)

GitHub Actions für PR #566 bricht auch im kleinsten Job `red-morph-contracts` weiterhin vor der Runner-Zuweisung ab (`0 steps`), während Cloudflare Pages den bestehenden Branch weiterhin erfolgreich baut. Daher ist im **bereits vorhandenen** Root-`package.json` das Skript `build:cloudflare` um zwei verpflichtende, buildunabhängige Prüfungen ergänzt worden:

```text
npm run test:red-morph-platform
  && node --check tools/e2e/red-morph-browser.mjs
  && node tools/ensure-app-deps.mjs
  && npm run build --prefix app
  && node tools/build-cloudflare.mjs
```

- **Fail-closed:** Ein fehlerhafter RED-Morph-Quelltest oder ungültiges Browser-Skript stoppt den Build vor der Ausgabe; der bestehende Vite- und Cloudflare-Artefaktpfad bleibt unverändert.
- **Dauerhafte Absicherung:** Der neue Vertragstest `Cloudflare Pages build gates RED Morph Node contracts before packaging` prüft, dass `build` weiterhin auf `build:cloudflare` verweist und die Reihenfolge korrekt ist.
- **Nachweis:** Der neue Vertragstest wurde mit den tatsächlichen GitHub-Inhalten von `package.json` erfolgreich in der V8-Testhülle ausgeführt. Der Cloudflare-Check für den ersten Gate-Commit `f9d9934` meldet ein erfolgreiches Deployment. **Ob der Cloudflare-Dashboard-Build tatsächlich dieses npm-Skript ausgeführt hat, ist aus dem PR-Status allein nicht belegbar**; dafür wären die Cloudflare-Build-Logs notwendig.
- **Nicht erledigt:** GitHub Actions selbst und die echte Chromium-Gerätematrix sind weiterhin blockiert; ein vollständiger lokaler Node- oder React-Build wurde in diesem Chat nicht durchgeführt.

## Browser-Abnahme: leere Projekt-/Fokus-Aktionen nicht mehr als Erfolg zählen (2026-11-08)

Im RED-Morph-Browsertest wurden `#/board` und `#/fokus` bisher mit einer minimalen, praktisch leeren DB geladen. Im Projektboard prüfte der Test dadurch nur die vier Spalten und das Anlegeformular, aber **keine Kartenaktionen**. RED Fokus verwendete `actions.every(...)`: Bei null Einträgen ist `[].every(...)` immer `true`, selbst wenn keine Abhaken-/Öffnen-Schaltfläche vorhanden ist. Somit konnte die neu eingeführte 44px-/Screenreader-Anforderung ohne tatsächliche Bedienelemente scheinbar erfolgreich sein.

- **Korrektur:** `setzeAuditSpeicher()` nimmt nun das explizite, standardmässig deaktivierte `morphFixtures` an. Nur für das RED-Morph-Browser-Gate werden im `addInitScript`-Schritt eine To-do-Prüfaufgabe und eine Projektkarte mit stabilen Test-IDs gesetzt. Sie leben ausschliesslich im isolierten Browserkontext; der normale Audit-Helfer und die Produkt-Datenbank bleiben unverändert.
- **Tatsächliche DOM-Prüfung:** Der Board-Test verlangt eine gerenderte Testkarte, mindestens drei Aktionen, 44px Grösse und jeweils den Kartentitel im `aria-label`. Der Fokus-Test verlangt einen echten To-do-Abhaken-Button, mindestens zwei Aktionen und 44px/lesbare Beschriftungen. Ein leerer Datensatz kann beide Tests nun **nicht** mehr passieren.
- **Regression:** Neuer Source-Vertrag für Fixture-Opt-in und nicht-leere Bedingungen. Projektboard-, Fokus- und neuer Fixture-Quelltest wurden gegen die aktuellen Branch-Dateien erfolgreich in der V8-Testhülle ausgeführt (**3/3**); die Browser- und Helper-Skripte wurden syntaktisch überprüft. Die Speicherinitialisierung wurde zusätzlich in zwei V8-Testfällen mit simuliertem localStorage geprüft (Fixtures aus/an: **2/2**).
- **Grenze:** Eine echte React-/Chromium-Ausführung ist weiterhin ausstehend; die Build-Konfiguration und Runner-Blockade erlauben keine Bestätigung der visuellen Laufzeit. Es wurden keine Nutzerdaten erstellt oder verändert.

## WCAG-Parser: transparente CTA-Farben nicht als deckend behandeln (2026-11-08)

Der RED-Morph-Chromium-Test `checkModulePrimaryAction` liest die tatsächliche `getComputedStyle(...).backgroundColor`- und Textfarbe und berechnet daraus WCAG-Textkontraste. Bei der Prüfung fiel ein echter Messfehler auf: der bestehende Regex `/^rgba?\\(.../` akzeptierte `rgba(r,g,b,0.2)`, wandelte die ersten drei Zahlen aber ohne Berücksichtigung des **Alpha-Kanals** in ein opakes HEX um. Dadurch konnte z. B. ein sehr transparenter Button-Hintergrund einen fälschlichen AA-Erfolg erzeugen.

- **Korrektur:** Der sRGB-Parser erfasst den Alpha-Kanal vollständig und verwirft nichtdeckende Farben ausdrücklich, statt ohne Hintergrund-Compositing einen Kontrastwert zu behaupten. Gültige RGB-Kanäle werden auf `0..255` geprüft; unbekannte/ungültige CSS-Formate schlagen ebenfalls fehl. Die vorhandenen primären Lernen-/Wissen-CTAs verwenden feste `--red-brand`-Hintergründe, für die ein opaker Farbvergleich valide ist.
- **Regression:** Ein neuer, tatsächlich ausführbarer Node-Test extrahiert denselben Parser aus der Browser-Testdatei und prüft neun Beispiele: opake RGB-/RGBA-Farben werden korrekt umgewandelt, teiltransparente RGBA-Farben, ungültige Kanäle und `transparent` werden verworfen.
- **Prüfstand:** Dieser konkrete Test wurde mit den aktuellen Branch-Dateien in V8 ausgeführt: **1/1 bestanden**, plus erfolgreiche Syntaxprüfung des Chromium-Testskripts. Der vollständige React-/Chromium-Testlauf sowie die GitHub-Actions-Runner stehen weiterhin aus; diese Prüfung stellt ausdrücklich **keine** visuelle Abnahme dar.

## Mobile zweite Dock-Ebene: echte Chromium-Akzeptanzprüfung (2026-11-08)

Die native Redion-Touch-Navigation hat bereits ein implementiertes **zweites Dock** (`RedionMobileDock.tsx`): Pfeil-nach-oben bzw. Hochziehen öffnet Schnellziele des aktiven Bereichs, Escape schliesst die zweite Ebene und setzt den Tastaturfokus wieder auf den auslösenden Reiter. Die bestehenden Unit-Tests deckten diese Ereignisse bereits ab. Im vierteiligen `red-morph-browser.mjs`-E2E-Gate wurde zuvor jedoch nur die erste Dock-Ebene auf fünf sichtbare Reiter geprüft; die zweite Ebene blieb ungetestet.

- **Neuer Browser-Ablauf für beide mobilen Geräteszenarien (320px/390px):** den ersten sichtbaren Dock-Reiter via `ArrowUp` öffnen; auf eine sichtbare `role=menu`-Schnellziel-Ebene warten; die **fünf** tatsächlichen `role=menuitem`-Ziele des Bereichs `Heute` prüfen; sicherstellen, dass alle mindestens **44 × 44 px** gross und eindeutig beschriftet sind; Screenshot `*-second-dock.png` aufnehmen; mit `Escape` schliessen und den Fokus auf dem ursprünglichen Reiter bestätigen. Der Test klickt kein Schnellziel und verändert keine Daten.
- **Keine Änderung am Produkt-Dock:** Das bestehende Touch-Kit, die Gesten-Achsensperre, das Routing und die vorhandenen Bewegungseffekte bleiben unverändert. Nur der Browser-Akzeptanztest und ein neuer source-level Regressionstest wurden erweitert.
- **Prüfstand:** Der neue source-level Regressionstest wurde gegen die aktuellen GitHub-Dateien in V8 ausgeführt (**1/1 bestanden**), und die ECMAScript-Syntax des erweiterten Browserskripts ist gültig. Eine echte Chromium-Ausführung mit Screenshots steht weiterhin aus (GitHub Actions: keine Runner). Kein visuelles oder natives iPhone-Testresultat behauptet.

## Chromium-Testdiagnose je Geräteprofil statt Abbruch beim ersten Fehler (2026-11-08)

Der vierteilige `tools/e2e/red-morph-browser.mjs`-Lauf verwendete bisher `try/finally` pro Profil, aber keine Fehlerbehandlung. Scheiterte ein frühes Profil an einem DOM-/A11y-Assertion, wurden die übrigen Profile überhaupt nicht geprüft; das mit `if: always()` konfigurierte GitHub-Artefakt konnte zudem nur bereits zuvor angefertigte Screenshots enthalten. Das erschwerte die Diagnose für iPhone-Dunkelmodus, 320px-Hellmodus, Tablet und Desktop.

- **Behoben:** Jedes Gerät meldet jetzt getrennt `passed` oder `failed` mit der erreichten Route/Fehlerstufe (`dashboard`, `learning`, `wissen`, `finanzen`, `board`, `fokus`, `kalender`, `documents`). Bei Fehlern wird nach Möglichkeit ein `<profil>-failure.png`-Screenshot gespeichert; auch Screenshot-Fehler werden separat erfasst und verdecken nicht die ursprüngliche Assertion.
- **Fail-closed:** Alle vier Profile werden soweit möglich fortgesetzt, aber **jeder** fehlgeschlagene Test führt nach Erstellung von `report.json` zu einem Exit-Fehler. Der Report enthält pro Profil Status, Stufe, Fehlermeldung und gegebenenfalls Screenshot-Dateiname bzw. aufgetretene Page-Errors. Das vorhandene `RED_MORPH_ARTIFACT_DIR` wird benutzt, sodass das bereits konfigurierte `upload-artifact` auch die neue Diagnose erfasst.
- **Prüfung:** Ein neuer Quell-/Runtime-Vertragstest extrahiert die echte Report-Finalisierung aus dem aktuellen Browser-Skript und führt sie mit vier erfolgreichen sowie einem fehlgeschlagenen Profil in V8 aus; **1/1** Test bestanden, ebenso ECMAScript-Syntax des Browser-Skripts. Das beweist die Berichts- und Exit-Logik, **nicht** die tatsächliche Ausführung des React-Bundles im Chromium.
- **Bleibt offen:** GitHub Actions weist noch keine Runner zu; Cloudflare-Vorschau ist bereitgestellt, aber kein echter Browser-Test oder iPhone-/Windows-Gerätetest nachgewiesen. Weder App-Routen noch UI-Komponenten oder Nutzerdaten wurden verändert.

## Lokaler Chromium-Testserver: Pfadausbruch und fehlerhafte URLs verhindert (2026-11-08)

Beim Prüfen der bislang nicht lauffähigen Chromium-Abnahme fiel ein echter Sicherheits- und Stabilitätsfehler in `tools/e2e/redesign-browser-helpers.mjs` auf: Der Server dekodierte jede angeforderte URL ausserhalb des `try/catch` und kombinierte sie ohne Grenzprüfung mit dem Checkout-Root. So konnte `/react/%2e%2e/%2e%2e/private.txt` ausserhalb des Root-Verzeichnisses landen; ungültige UTF-8-URL-Kodierung (`/%E0%A4%A`) warf eine ungefangene `URIError`.

- **Fix:** `resolveAuditPath(root, requestUrl)` validiert und dekodiert Requests geschützt, weist NUL-Bytes, Backslashes und Pfade oberhalb des freigegebenen Root ab (`resolve` / `relative` / `isAbsolute`). Ungültige URLs antworten mit **HTTP 400**, fehlende Dateien weiterhin mit **404**. Reguläre `/react/`-Assets und `/favicon.svg` werden weiterhin ausgeliefert. Der Server bleibt weiterhin nur auf `127.0.0.1` erreichbar.
- **Neue echte Node-HTTP-Tests:** `tools/e2e/redesign-browser-helpers.test.mjs` prüft die Root-Pfadauflösung, startet einen temporären lokalen Server und testet die Endpunkte für normale Assets, kodierte Traversal-URLs, fehlerhafte Kodierung, nicht vorhandene Datei und Verfügbarkeit nach einem ungültigen Request. Keine Projekt- oder Nutzerdaten werden gelesen oder geschrieben.
- **CI-Verdrahtung:** `npm run test:red-morph-platform` führt künftig beide Node-Testdateien aus. Die bestehende Cloudflare-Build-Pipeline verwendet diesen Befehl unverändert; die bereits vorhandene Regressionstest-Erwartung des alten Befehls wurde passend aktualisiert.
- **Nachweis:** Ein lokal unter Node 22 gestarteter HTTP-Testserver mit derselben korrigierten Pfadauflösung bestand **8/8 HTTP-Fälle**. Der tatsächliche Cloudflare-Build-Befehlsvertrag wurde gegen aktuelle GitHub-Dateien in V8 ausgeführt (**1/1 bestanden**); beide neuen/angepassten ES-Module wurden syntaktisch geprüft. **Kein** vollständiger `npm run test:red-morph-platform`-Lauf aus einem privaten Repo-Checkout und **keine** Chromium-Geräteabnahme, solange GitHub Actions vor Runner-Zuweisung scheitert.

## E2E-HTTP-Server: symbolische Links nicht als Pfadausbruch zulassen (2026-11-08)

Nach dem URL-/Traversal-Fix blieb ein weiterer konkret reproduzierter Pfadausbruch: `resolveAuditPath` prüfte nur lexikalische Dateipfade. Ein Link wie `public/react/linked -> /tmp/ausserhalb` konnte dadurch eine Datei ausserhalb des Build-Roots freigeben, obwohl kein `../` mehr in der Request-URL stand. In einer isolierten Node-Reproduktion wurde eine solche Datei mit dem alten Resolver tatsächlich gelesen.

- **Korrektur:** `starteReactServer` ermittelt beim Start den kanonischen Root-Pfad mit `realpathSync(root)`, nach jedem gültigen Request den tatsächlichen Dateipfad mit `realpathSync(file)` und prüft mit der bestehenden Root-Grenzlogik, dass die Zieldatei im Root liegt. Erst danach wird sie ausgelesen. Externe Symlink-Ziele geben **HTTP 400**, erlaubte interne Symlinks werden weiterhin bedient; nicht vorhandene Dateien bleiben **404**. Der localhost-Server und seine API ändern sich nicht.
- **Regression im bestehenden Node-Test:** `redesign-browser-helpers.test.mjs` richtet zwei Test-Links ein: einen Link auf eine Datei ausserhalb des Roots, der blockiert werden muss, und einen Link auf eine interne Datei, die **200** liefern muss. Auf Windows wird für Verzeichnislinks der `junction`-Typ verwendet. Die RED-Morph-Testkette schliesst diese Testdatei bereits ein.
- **Nachweis:** Die alte Schwachstelle wurde mit Node 22 reproduziert. Eine isolierte Node-HTTP-Reproduktion mit der korrigierten Logik bestand **7/7 Fälle** (normale Assets, interne/externe Links, kodierter `../`-Pfad, fehlerhafte URL, 404, Erreichbarkeit nach Fehlern). Zusätzlich waren **9/9 Quell-/Syntaxprüfungen** der aktuellen GitHub-Dateien erfolgreich. **Kein** vollständiger `node --test`-Lauf des privaten Repository-Checkouts, React-Build oder Chromium-Gerätetest wurde dadurch nachgewiesen.
- **Scope:** Nur lokaler Audit-Testserver und seine Tests, keine Produkt-Routen oder Nutzerdaten, kein Merge auf `main`.

## Chromium-Lebenszyklus: Diagnostik trotz fehlgeschlagenem Browser-Cleanup (2026-11-08)

Der Browser-Abnahmelauf speicherte seit der letzten Welle Fehler-Screenshots und `report.json` pro Geräteprofil. Ein bislang nicht behandelter Ausnahmefall blieb aber offen: Bei `await context?.close()` oder `await browser?.close()` konnte ein Playwright-Teardown-Fehler den Ablauf verlassen, bevor der Report geschrieben wurde. Dadurch ging gerade im Crash-Fall der gesamte diagnostische Status verloren, und die folgenden Profile wurden bei einem Context-Close-Fehler nicht erreicht.

- **Korrektur:** `closeProfileContext()` behandelt Kontext-Close-Fehler separat: War das Profil schon fehlgeschlagen, bleibt sein ursprünglicher Fehler bestehen und `cleanupError` wird ergänzt. War es erfolgreich, wird es auf `failed` mit Stufe `context-close` umgestellt. Eine Browser-Shutdown-Ausnahme wird als `browserCleanupError` im JSON abgelegt; der Reporter schreibt den Report und schlägt danach zuverlässig fehl. Das Schliessen des lokalen HTTP-Servers bleibt im äusseren `finally`.
- **Regression:** Der bestehende Test der realen Reporter-Finalisierung deckt nun auch Browser-Shutdown-Fehler ab. Ein neuer asynchroner Test extrahiert die **echte** `closeProfileContext()`-Funktion und prüft erfolgreiches Profil mit fehlerhaftem Cleanup, bereits fehlerhaftes Profil mit zusätzlichem Cleanup-Fehler, fehlenden Reporteintrag und fehlenden Kontext. Beide gezielten Tests bestanden gegen aktuelle GitHub-Dateien.
- **Breite Prüfung:** Die **24 RED-Morph-Vertragstestkörper** wurden anschliessend gegen aktuelle Quelldateien aus GitHub in kleineren V8-Gruppen ausgeführt: **24/24 bestanden**, die Syntax des Chromium-Skripts wurde ebenfalls erfolgreich geparst. Die Testkörper wurden ausgeführt, **nicht** der komplette `node --test`-Runner, Vite-/React-Build oder ein echter Chromium-/iPhone-Test.
- **Weiterhin blockiert:** Die GitHub-Actions-Jobs werden nach wie vor ohne zugewiesenen Runner und ohne Testschritte beendet. Die Cloudflare-Vorschau belegt einen Deploy, aber keinen separat bestätigten Chromium-Lauf.

## Gesundheit: Tastatur-Sortierung und Screenreader in der Messwerttabelle (2026-11-09)

Nach der Projekt-, Finanz- und Kalender-Abnahme wurde die **Gesundheitsansicht / Tabelle** überprüft. In `GesundheitTabelle.tsx` waren sechs `<th>`-Spalten ausschliesslich über `onClick` sortierbar. Tabellenköpfe sind ohne eigene Tastaturbehandlung nicht per Tab erreichbar; die Sortierrichtung wurde nur als visuelles ▲/▼ dargestellt. Die Tabelle mit sechs Spalten braucht zudem einen begrenzten horizontalen Bereich.

- **Fix:** Jede Überschrift enthält jetzt einen nativen `type="button"`-Sortierknopf, mindestens 44×44 px, mit einem sichtbaren `:focus-visible`-Ring. Nur die aktive Tabellenspalte trägt `aria-sort="ascending"` oder `aria-sort="descending"`; der Pfeil ist für Screenreader dekorativ. Das neue modul-lokale `GesundheitTabelle.css` erlaubt horizontales Scrolling innerhalb einer benannten, per Tastatur erreichbaren `role=region`. Tabelleninhalt hat mindestens 640 px; die App-Gesamtseite soll auf 320-px-Displays nicht verbreitert werden.
- **Daten und Logik:** Die bestehenden sechs Metriken, die `sortieren()`-Funktion, die Filter, CSV-Exports und das DB-Modell bleiben unverändert. Es wurden keine echten Gesundheitswerte angelegt, gelesen oder übertragen.
- **E2E-Abnahme erweitert:** Die bestehende vierteilige Chromium-Matrix lädt jetzt `#/gesundheit`, öffnet „Tabelle“, prüft sechs sichtbare 44px-Sortierbuttons und den lokalen Scrollbereich und testet per Klick **aufsteigende und absteigende Gewichtsreihenfolgen**. Der isolierte Browserkontext enthält hierzu ausdrücklich nur zwei synthetische Gewichtsdatensätze (70 und 72 kg an zwei aufeinanderfolgenden Tagen), keine persönlichen Angaben. Aufgenommene Screenshots werden unter `*-health-table.png` gespeichert, sobald Chromium tatsächlich läuft.
- **Verifikation:** Der neue RED-Morph-Quellvertragstest **1/1 bestanden**, das erweiterte Browser-Skript hat die ECMAScript-Syntaxprüfung bestanden. Die originale Browser-Testdaten-Initialisierung wurde in V8 mit `morphFixtures=false/true` geprüft (**2/2**), die ausgewählte/inaktive `aria-sort`-Berechnung anhand des Quellcodes in **3/3** Fällen geprüft. Ein vollständiger React-/Node-/Chromium-Testlauf steht weiterhin aus: GitHub Actions stellt unverändert keine Runner bereit, und der lokale Container kann das private Repo nicht auschecken.

## Gesundheits-Einträge: eindeutige Aktionsnamen und 44px Lösch-/Vorratsknöpfe (2026-11-09)

Nach der Korrektur der Gesundheits-Tabellensortierung wurde die **Erfassungsansicht** geprüft. Die Löschbuttons der Listen für Gewicht, Schlaf und Blutdruck verwendeten ausnahmslos denselben Screenreader-Namen `Löschen`. Ebenso hiessen die Aktionen der Medikamentenliste bei allen Präparaten `Eine Einnahme abziehen`, `30 Stück nachfüllen` und `Medikament löschen`, ohne das betroffene Präparat zu nennen. Die `red-health-panel`-Stile begrenzten die Höhe der kleinen Symbolbuttons bereits auf mindestens 44px, garantiert war aber **keine Mindestbreite**.

- **Fix:** Die sechs Buttons behalten ihre bestehenden Service-Aktionen, werden aber jetzt mit konkretem Eintragskontext bezeichnet: Gewicht plus Datum/Wert, Schlaf plus Datum/Zeiten, Blutdruck plus Datum/Werte sowie Medikamentenname bei Nachfüllen, Abziehen und Löschen. Alle verwenden `type="button"` und `red-health-record-action` mit 44×44px Mindestziel. `red-health-record-row` kann auf schmalen Mobilansichten umbrechen. Bestehende Bestätigung beim Medikamenten-Löschen bleibt bestehen.
- **Browser-Abnahme:** Vor dem Wechsel auf „Tabelle“ kontrolliert die vierteilige Chromium-Testmatrix jetzt die **zwei synthetischen Gewichtseinträge** der isolierten Test-DB: Beide Löschaktionen müssen gerendert, unterschiedlich beschriftet und mindestens 44×44px gross sein. Die Tests klicken **keinen** Löschknopf, ändern keine echten Gesundheitswerte und bewahren die bestehenden Tabellensortier-Prüfungen.
- **Nachweis:** Der neue Quell-Vertragstest **1/1 bestanden** gegen aktuelle GitHub-Dateien; Browser-ECMAScript-Syntax erfolgreich. Die Testdateninitialisierung wurde zusätzlich in V8 gegen isolierten In-Memory-Speicher geprüft und liefert zwei unterschiedliche synthetische Datum-/Gewichtsdatensätze. **Kein** React-/Node-/Chromium-Gerätetest wurde dadurch als bestanden nachgewiesen. GitHub Actions bleibt durch fehlende Runner blockiert.

## Dokumentbibliothek: primärer CTA und Tastaturfokus (2026-11-09)

Nach der Gesundheits-Erfassung wurde die vorhandene Dokumentenbibliothek (`DokumenteView.tsx`/`DokumenteView.css`) geprüft. Ein bisher noch nicht behobener Kontrastmangel: `Dateien hinzufügen` und `Dateien wählen` verwendeten `color:white` auf `var(--red-brand)`, obwohl das dunkle RED-Morph-Theme für diese Akzentfarbe ausdrücklich `--red-on-brand:#0d1014` vorgibt. Weiss auf `#ef2d36` liefert nur etwa **4,12:1** Kontrast; die designkonforme dunkle Beschriftung erreicht ungefähr **4,63:1**. Ausserdem besassen Suche, Filter und Dokumentaktionen keine einheitliche sichtbare `:focus-visible`-Regel.

- **Behebung:** Die bestehende `.red-documents-primary`-Regel benutzt nun `background:var(--red-brand)` und `color:var(--red-on-brand)`; dieselbe Rolle wirkt in allen Dokument-Aktionen einschliesslich des Upload-Sheets. Eine auf `.red-documents-calm` beschränkte Fokusregel zeigt den vorhandenen RED-Morph-Fokusring für Buttons, Inputs und Selects; der Suchrahmen markiert `:focus-within`. Dateidaten, Speicher, Vorschau, Upload- und Löschlogik sind unverändert.
- **Abnahme:** Die bestehende Chromium-Matrix ruft jetzt in **allen vier** Geräteprofilen die Bibliothek `#/documents` auf, prüft den tatsächlichen berechneten Farbkontrast und die Mindesthöhe des Hauptbuttons, fokussiert das Suchfeld und prüft die sichtbare Umrandung. Screenshot `*-documents-library.png`. Kein Datei-Upload, keine Änderung von Nutzerdaten.
- **Prüfung:** Neuer Quell-Vertragstest **1/1 bestanden** gegen die aktuellen Branch-Dateien in V8; Syntax der erweiterten Chromium-Testdatei ebenfalls bestanden. Eine echte Chromium-Ausführung oder der vollständige React-Build konnte weiterhin nicht bestätigt werden.

## PDF-Werkzeuge: deaktivierten Sidecar respektieren und Datenübertragung korrekt erklären (2026-11-09)

Der bisher noch nicht überarbeitete Bereich `RedPdfTools.tsx` behandelte einen Stirling-PDF-Sidecar schon dann als „verbunden“, wenn nur eine URL gespeichert war. Den in `SidecarService.ts` vorhandenen `enabled=false`-Kill-Switch ignorierte die Ansicht. Beim Ausführen blockierte der Dienst den Auftrag zwar, die Oberfläche bot aber zuvor einen scheinbar funktionsfähigen PDF-Prozess an. Zusätzlich versprach der Datenschutzhinweis pauschal „kein externer Upload“, obwohl `stirlingOp()` die ausgewählte PDF-Datei mittels `sidecarFetch` tatsächlich an die konfigurierte URL überträgt; diese kann ein Remote-Server sein.

- **Funktionsfix:** Die PDF-Oberfläche zeigt ihr Verarbeitungsformular nur bei einer konfigurierten **und nicht deaktivierten** Stirling-URL. Für fehlende URL oder `enabled=false` wird eine eindeutige Statusmeldung mit Navigation zu `RED Sidecars` angezeigt. Der bestehende Dienst-Adapter, Kill-Switch und das PDF-Dateiformat bleiben unverändert.
- **Transparenz:** Der Hinweis erklärt jetzt ausdrücklich, dass die PDF-Datei an den **konfigurierten Stirling-PDF-Dienst** übermittelt wird und externe Server besondere Aufmerksamkeit bei der Zieladresse verdienen. Der unzutreffende Satz „kein externer Upload“ wurde entfernt.
- **UI und Accessibility:** Neues lokales `RedPdfTools.css` mit responsivem Formular, 44px Mindesthöhe für Datei-, Eingabe- und Aktionssteuerelemente, kontrastgerechtem primärem Button (`--red-brand`/`--red-on-brand`), sichtbarem Tastaturfokus und mobilem Safe-Area-Abstand. Die Datei-Auswahl ist beschriftet; die Verarbeitungsfehler haben `role=alert`.
- **Browser-Abnahme:** Die RED-Morph-Gerätematrix besucht `#/pdftools` in vier Profilen und prüft im isolierten unverbundenen Zustand Statusmeldung, Setup-Ziel, fehlendes Ausführungsformular, Seitenbreite und korrekten Übertragungshinweis, ohne Dateien auszuwählen oder Netzwerkaufrufe an einen Sidecar auszulösen.
- **Prüfung:** Neuer Source-Vertragstest **1/1 bestanden** anhand der aktuellen GitHub-Dateien in V8; die fünf Fälle des tatsächlich extrahierten `verbunden`-Ausdrucks wurden ausgeführt. Erweiterte Browser-JavaScript-Syntax ebenfalls geprüft, die div-Elemente der TSX-Ansicht strukturell gezählt. Ein echter React-Build bzw. Chromium-Gerätetest wurde mangels Runner weiterhin nicht ausgeführt.

## Datenschutz-Center: korrekte Datenwege und 44px-Einwilligungsschalter (2026-11-09)

Das zuvor ungeprüfte `RedDatenschutz.tsx` behauptete, Daten verliessen das Gerät **ausschliesslich beim Cloud-Backup** und dann nur verschlüsselt. Das widersprach den tatsächlich vorhandenen Funktionen: `kiChat()` kann externe Cloud-KI-Anbieter ansprechen, `stirlingOp()` sendet ausgewählte PDFs an die konfigurierte Sidecar-Adresse, und `DatenKontrolle` ermöglicht einen lokalen vollständigen JSON-Download. Die Finanz-KI-Freigabe wurde gleichzeitig als „Opt-in nötig“ bezeichnet, obwohl `ConsentService` und das ältere `ceoConsent` die Finanzfreigabe aus Kompatibilitätsgründen standardmässig **aktiv** setzen.

- **Information korrekt gestellt:** Statt absoluter Aussagen zeigt die Seite vier getrennte Datenwege (lokaler JSON-Export, konfiguriertes Cloud-Backup, externe KI, PDF-/andere Sidecars). Der Hinweis auf gesperrte KI-Datenklassen unterscheidet automatische KI-Freigaben von manuell eingegebenen Texten und eigenen Downloads. Der KI-Master-Schalter wird zutreffend als Steuerung des eingebauten Cloud-KI-Adapters beschrieben, **nicht** als allgemeiner Netzwerk-Kill-Switch.
- **Legacy-Defaults transparent:** Die Hinweise nennen ausdrücklich `aiExtern` und `finanzen` als bisher standardmässig aktiv sowie `health` als standardmässig aus. Die Beschreibung der Finanzdatenklasse wurde entsprechend korrigiert. **Wichtig:** `leseConsent`, `setzeConsent`, `darfAnKi`, gespeicherte Freigaben, alte CEO-Consent-Werte und alle Datenflüsse wurden **nicht** verändert.
- **Responsiv/A11y:** Das neue modul-lokale `RedDatenschutz.css` ordnet Datenflüsse, Consent-Zeilen und Schutzklassen ohne harte `nowrap`-Badges auf 320px an; die global 50×30px grossen Toggle-Elemente erhalten lokal 50×44px Trefferflächen mit zentrierten Knöpfen, Tastatur-Fokusring und Screenreader-Beschriftung über das vorhandene `Toggle`. Vier Abschnitte sind mit `section` und `aria-labelledby` ausgezeichnet.
- **Abnahme:** Die Chromium-Matrix besucht jetzt `#/datenschutz` in allen vier Geräteprofilen und prüft vier benannte, mindestens 44px hohe ARIA-Switches, vier Datenwege, die erklärten bisherigen Standardwerte, fehlenden Seitenüberlauf und einen Screenshot `*-privacy.png`; **keine** Einwilligung wird verändert und kein Export ausgelöst.
- **Verifikation:** Neuer Quellvertragstest **1/1 bestanden** gegen die aktuellen GitHub-Dateien in V8, dazu ECMAScript-Syntax der erweiterten Browserdatei. JSX-Abschnitte und JSX-Kommentare wurden strukturell geprüft. Noch **kein** React-/Node-/Chromium-Gesamtlauf; GitHub Actions bleibt vor Runner-Zuweisung blockiert.

## Datenkontrolle: explizite Ersetzen-Freigabe und parallelsicherer Import (2026-11-09)

Die im Datenschutz-Center eingebettete `DatenKontrolle.tsx` besass bereits eine Backup-Prüfung und ein sicherheitsrelevantes Vorher-Snapshot mit Revision-Kontrolle. Es fehlte aber eine explizite Freigabe vor **„Ersetzen“**: Nach Auswahl dieser Option konnte der Button `Anwenden` den kompletten Datenbestand unmittelbar ersetzen. Während des asynchronen Snapshots blieb derselbe Button aktiv und der Handler hatte keine synchrone Doppel-Klick-Sperre. Ein noch ausstehender `FileReader.onload` konnte nach Änderung des JSON-Texts zudem veralteten Inhalt in die Importvorschau zurückschreiben.

- **Abgesichert:** Im Modus `ersetzen` erscheint jetzt eine ausdrücklich beschriftete Bestätigungs-Checkbox. `Anwenden` bleibt bis zu einer gültigen Importprüfung **und** gesetzter Bestätigung deaktiviert; der Handler prüft dieselben Bedingungen nochmals vor jeder Mutation. Bei Moduswechsel, neuer Datei, Texteingabe oder erfolgreichem Import wird die Bestätigung zurückgesetzt.
- **Doppelausführung verhindert:** `importSperre` (synchrones Ref) und `importLaeuft` (React-Status) verhindern parallele Importversuche. Eingaben sind während des Imports gesperrt. Das bestehende persistierte Sicherheits-Snapshot und die Revision-kontrollierte `dbStore.updateBestaetigt`-Operation bleiben erhalten. Ein fehlgeschlagener Snapshot oder eine Exception bricht mit Statusmeldung ab, ohne eine erneute Datenmutation zu versuchen.
- **Asynchrone Dateiauswahl:** Eine `dateiLeseVersion` verhindert, dass ein altes `FileReader`-Ergebnis nach einer neueren Auswahl, Texteingabe oder einem Import das aktuelle JSON überschreibt. Lesefehler werden gemeldet.
- **Mobile & Accessibility:** Neues lokales `DatenKontrolle.css` mit mindestens 44px hohen Buttons/Selects, begrenzter Textarea-Breite, lesbarer Checkbox-Warnung und sichtbarem Fokus. Der Import-Prozess wird mit `role=status`, ein ungültiges Backup mit `role=alert` angekündigt. Der Hinweis grenzt den lokalen JSON-Export klar von separaten Cloud-/Sidecar-Datenwegen ab.
- **Browser-Test:** Die vierteilige Chromium-Matrix überprüft in `#/datenschutz` nun auch die Datenkontrolle, 44px-Export-/Dateibuttons, mobile Textarea, anfänglich gesperrte Prüfung und den Fehlerfall eines ungültigen JSON-Backups. Sie löst **weder Export noch Import noch Ersetzen** aus.
- **Gezielte Prüfung:** Neuer Vertragstest wurde gegen die aktuellen GitHub-Dateien dynamisch ausgeführt (**1/1 bestanden**): sechs Gate-Zustände, explizit nicht bestätigtes Ersetzen, echte Handler-Doppelauslösung während ausstehendem Snapshot und verweigerte Mutation bei Snapshot-Fehler. ECMAScript-Syntax des erweiterten Browser-Skripts ebenfalls bestanden. **Kein** vollständiger Node-/React-/Chromium-Gerätetest; GitHub Actions hat bislang keine Runner zugewiesen.

## Backup-Dateiauswahl: alte JSON-Daten während FileReader-Lauf sperren (2026-11-09)

Die unmittelbar zuvor ergänzte Import-Sperre hatte noch eine asynchrone Lücke: Bei Wahl einer **neuen Backup-Datei** wurde zwar der alte Validierungsbefund gelöscht, der vorherige `text` blieb aber im Eingabefeld, solange `FileReader.readAsText()` lief. Der Benutzer konnte währenddessen den alten JSON-Text erneut prüfen und damit den falschen Importinhalt freigeben. Die bestehende `dateiLeseVersion` verhinderte bereits verspätete `onload`-Überschreibungen, nicht jedoch diese Zwischenphase.

- **Behoben:** `dateiGewaehlt` löscht vorherigen JSON-Text, Befund und Ersetzen-Bestätigung sofort beim Auswählen einer neuen Datei und setzt `dateiWirdGelesen=true`. Solange die neue Datei eingelesen wird, sind Prüfung und Import sowohl in der Oberfläche als auch direkt in den Handler-Gates gesperrt. Eine Statusmeldung informiert über das Einlesen; bei `onload`, `onerror`, synchronem `readAsText`-Fehler, manueller Textänderung und erfolgreichem Import wird der Zustand passend zurückgesetzt. Verspätete Leser dürfen wegen der vorhandenen Versionsprüfung neuere Eingaben weiterhin nicht überschreiben.
- **Reale Handler-Regression:** Ein neuer Vertragstest extrahiert den tatsächlichen `dateiGewaehlt`-Handler und führt ihn in V8 mit kontrollierten `FileReader`-Instanzen aus. Er prüft sofortiges Löschen von altem JSON, zwei gleichzeitig wartende Dateien in vertauschter Abschlussreihenfolge, spätere manuelle Eingabe, synchronen Lesefehler, `onerror` und den bestehenden Import-Lock. Der bestehende tatsächliche Restore-Handler-Test wurde für das zusätzliche Dateieinlese-Gate aktualisiert.
- **Nachweis:** **2/2** gezielte dynamische RED-Morph-Vertragstests gegen aktuelle GitHub-Dateien bestanden. Das ist eine Ausführung der Testkörper in V8 mit In-Memory-Mocks, **kein** vollständiger React-/Node-/Chromium-Lauf. Es wurden keine echten Backups gelesen oder Daten importiert.

## Vollbackup: Klartext-Zugangsdaten offenlegen und iOS-Download schützen (2026-11-09)

Die Datenkontrolle exportiert mit `exportiereAlles()` absichtlich den **vollständigen** `DB`-Baum über `serialisiereBackup()` als JSON. Der Baum enthält unter anderem `redOs.openaiKey` / `redOs.anthropicKey` und `settings.sync.key`. Obwohl Tresoreinträge bereits verschlüsselt vorliegen können, wird **die vollständige JSON-Datei nicht als Ganzes verschlüsselt**. Der bisherige Exporttext erwähnte nur den verschlüsselten Tresor und bot kein explizites Sicherheits-Acknowledgement. Zusätzlich gab die Exportfunktion den temporären Blob-URL unmittelbar nach `a.click()` frei; Browser wie iOS Safari können den Link noch nach Rückkehr aus dem Klick-Handler benötigen. Die Toastmeldung «Backup heruntergeladen» behauptete auch bei lediglich angestossenem Download einen abgeschlossenen Vorgang.

- **Sicherheits-UI:** Vor dem Vollbackup erklärt ein sichtbarer Text unverschlüsselte API- und Sync-Zugangsdaten sowie persönliche Inhalte. Eine separate Bestätigungs-Checkbox ist erforderlich; **Button und Export-Handler** verweigern den Vorgang ohne Bestätigung. Nach jedem Versuch wird die Checkbox zurückgesetzt. Die originalen Backup-Daten bleiben vollständig; **es gibt keine Schema-, Speicher- oder Restore-Änderung**.
- **Dateidownload:** Die Objekt-URL bleibt nach erfolgreichem `a.click()` zunächst gültig und wird erst mit `setTimeout(..., 60_000)` freigegeben. Bei synchronem Klick-/Download-Vorbereitungsfehler wird der Link sofort bereinigt. Der angehängte DOM-Link wird im `finally` entfernt. Die Erfolgsanzeige sagt jetzt korrekt **«Download gestartet»**, nicht «heruntergeladen». Ein Betriebssystem-/Browser-Download kann damit weiterhin nicht garantiert werden.
- **Mobile & E2E:** Die Exportwarnung und Bestätigung umbrechen in schmalen Ansichten; die Chromium-Matrix kontrolliert in allen vier Profilen, dass der Downloadbutton initial gesperrt ist, nur nach Ankreuzen aktiviert wird und nach Entfernen des Häkchens wieder gesperrt ist. Der Test **klickt nicht auf Exportieren** und verarbeitet keine Nutzerdaten.
- **Gezielte Verifikation:** Drei Vertrags-Tests (FileReader-Race, Ersetzen-/Snapshot-Sperre, Vollbackup-Bestätigung/Datei-URL) wurden gegen die aktuellen GitHub-Quelldateien in V8 ausgeführt: **3/3 bestanden**. Der neue Test führt den echten Export-Handler mit simulierten `Blob`, `URL`, `document` und `window.setTimeout` aus; unbestätigter Export, bestätigter Klick, verzögertes Bereinigen und fehlerhafter Klick wurden geprüft. Browser-Testscript-ECMAScript-Syntax bestanden. **Kein** vollständiger React-/Node-/Chromium-Lauf; GitHub Actions bleibt vor dem ersten Runner-Schritt blockiert.

## Datenpaket-Ordnerexport: alte sensible Dateien vor erneutem Export zwingend löschen (2026-11-09)

Der optionale JSON-Datenpaket-Export für lokale KI (`app/src/apps/settings/einstellungen/services/DatenpaketExport.ts`) enthält Finanzen und Gesundheit nur nach explizitem Opt-in. Allerdings unterdrückte die bisherige Ordnerexport-Funktion jeden `removeEntry`-Fehler durch `.catch(() => {})`, und bei Browsern ohne `removeEntry` wurde der Löschschritt still übersprungen. Dadurch konnten frühere `finanzen.json`- oder `gesundheit.json`-Dateien im einmal gewählten Zielordner **liegen bleiben**, obwohl der Benutzer die Bereiche vor dem erneuten Export abgewählt hatte. Die neuen Dateien wurden trotzdem geschrieben und Erfolg gemeldet.

- **Fail-closed-Fix:** Die dokumentierte `FSDirHandle`-Typdefinition ergänzt optional `removeEntry`. Die echte Exportfunktion ruft `entferneAbgewaehlteDatei` vor `schreibeVault` für alle abgewählten sensiblen Dateien auf. Ist die Löschfunktion nicht vorhanden, fehlen Schreibrechte oder schlägt die Entfernung fehl, wird der Ordnerexport **abgebrochen**. Nur die eindeutige `NotFoundError`-Antwort ist akzeptabel: Dann war die entsprechende Datei bereits nicht vorhanden. Wenn Finanzen oder Gesundheit **angewählt** bleiben, werden ihre Dateien nicht gelöscht. Bereits vorhandene andere Ordner oder Kopien können nicht bereinigt werden.
- **UI:** Der bestehende Einstellungsbildschirm fängt diese Fehlermeldung ab und zeigt sie im Toast statt «Export erfolgreich». Er informiert jetzt über die Bereinigung des wiederverwendeten Ordners und warnt vor sensiblen Inhalten in Notizen/Kontakten. Lokales CSS garantiert grösseren Touchbereich der beiden Opt-in-Kontrollen, Fokusmarkierungen und die richtige Marken-Kontrastfarbe für den Exportknopf.
- **Prüfung:** Neuer RED-Morph-Node-Vertragstest extrahiert die **echten** beiden Exportfunktionen aus dem GitHub-Quellcode, führt sie mit simulierten File-System-Handles in V8 aus und prüft sieben Pfade: fehlende Löschfunktion, verweigerte Ordnerrechte, Löschfehler bei Finanzen, Löschfehler bei Gesundheit, bereits fehlende Dateien, ausdrückliches Opt-in sowie nur Gesundheit abgewählt. In allen Fehlerfällen wird **kein** neuer Export geschrieben; Normalfälle werden fortgesetzt. Der Vertrag prüft auch die neue UI und die 44px-Styles. **1/1 dynamischer Vertragstest bestanden.**
- **Grenze:** Die Prüfung lief mit In-Memory-Handles, nicht mit einem realen Benutzerordner, nicht als vollständiger `node --test`-/React-/Chromium-Lauf. GitHub-Actions-Jobs scheitern weiterhin vor der Runner-Zuweisung.

## Mobiler JSON-Datenpaket-Download: Blob-URL nicht vorzeitig freigeben (2026-11-09)

Der Fallback `ladeDatenpaketHerunter()` wird verwendet, wenn auf iPhone, Android oder im Browser kein File-System-Access-Ordnerzugriff verfügbar ist. Bisher wurde `URL.revokeObjectURL(url)` **unmittelbar nach `a.click()`** ausgeführt. Gerade mobile Browser können die referenzierte Blob-Datei erst nach dem synchronen Klick-Handler lesen; ein sofortiger Widerruf kann einen Download abbrechen. Die Oberfläche zeigte zudem «heruntergeladen», obwohl der Browser den Download nur gestartet haben konnte. Der temporäre Anchor war nicht im Dokument verankert und Fehler wurden nicht benutzerfreundlich behandelt.

- **Korrektur:** Der Fallback erstellt unverändert das bisherige Paket mit `README.md` und JSON-Dateien, einschliesslich der zwei standardmässig **ausgeschlossenen** optionalen Bereiche. Der Link wird vor `click()` kurz in `document.body` eingefügt und in `finally` entfernt. Nach dem Klick bleibt die Objekt-URL für 60 Sekunden gültig und wird dann freigegeben. Wenn URL-Erstellung oder Klick eine synchrone Ausnahme auslöst, wird bereits angelegter Speicher sofort freigegeben und der Fehler an den Aufrufer übergeben.
- **Oberfläche:** Ein eigener Hinweis meldet nun «Download gestartet» statt «heruntergeladen». Fehler werden in einem Toast angezeigt, statt den Browser-Eventhandler unkontrolliert abzubrechen. Der Downloadknopf verwendet die vorhandene RED-Morph-Markenkontrastregel und `type=button`. Keine Daten werden automatisch an Server gesendet.
- **Prüfung:** Zwei gezielte Quell-Tests wurden gegen die aktuellen GitHub-Dateien in V8 ausgeführt: **2/2 bestanden**. Der neue Test extrahiert die **tatsächliche** `ladeDatenpaketHerunter`-Funktion und prüft Standardpaket (keine Finanz-/Gesundheitsdatei), bewusstes Opt-in, URL-Lebenszyklus, verzögerte Freigabe, Click-Fehler, URL-Erstellungsfehler und UI-Meldungen. Der bestehende Ordnerexport-Test (Fail-closed-Löschlogik) bestand ebenfalls erneut.
- **Grenze:** Simulierte Browser- und Dateisystem-Objekte, noch **kein** echter Test auf iOS Safari/Android Chrome und kein vollständiger npm-/React-/Chromium-Lauf. Die GitHub-Actions-Runner-Blockade besteht weiterhin.

## Datenpaket: strukturierte Schlüsselfeld-Prüfung vor Ordner- und Mobil-Export (2026-11-09)

Der vorhandene Datenpaket-„Selbsttest“ suchte lediglich nach Textsequenzen (z. B. `"openaiKey`) in serialisiertem JSON. Eine verschachtelte, anders geschriebene Eigenschaft wie `OPENAIKEY` konnte so übersehen werden; eine passende Zeichenfolge in einem normalen Textfeld konnte umgekehrt einen irreführenden Treffer auslösen. Zudem konnte der Nutzer trotz angezeigter Warnung über den Ordner- oder JSON-Fallback exportieren. Die grüne Erfolgsaussage „Sauber — keine privaten Felder“ war sachlich nicht gerechtfertigt, weil auch Kalender, Kontakte oder Freitexte personenbezogene Werte enthalten können.

- **Strukturelles Preflight:** `pruefeDatenpaketAufSensibleSchluessel(dateien)` traversiert die tatsächlichen JSON-Objektschlüssel (auch in verschachtelten Arrays und Objekten), unterscheidet Gross-/Kleinschreibung nicht und sucht **keine** Zeichenfolgen in den Werten. Eine benannte Liste gesperrter Tresor-, Passwort-, API-, Sync- und Token-Felder wird geprüft. Ausgegeben werden ausschliesslich relative Dateinamen und Feldnamen, keine Werte.
- **Beide Exportwege abgesichert:** `stelleSicheresDatenpaketZusammen()` wird vom normalen lokalen Ordnerexport und vom mobilen JSON-Download aufgerufen. Wird ein gesperrtes Feld gefunden, kommt es zu einem **Abbruch vor** Ordnerrechten, Dateiänderungen, Blob-Erzeugung und Download. Die bisherigen optionalen Finanz-/Gesundheitsbereiche bleiben vom Benutzer steuerbar; ihr Inhalt wird aber ebenfalls auf versehentlich eingebettete gesperrte Schlüssel geprüft. Die Paketstruktur wird nicht verändert.
- **Ehrlicher UI-Selbsttest:** Der Selbsttest verwendet dieselbe Prüffunktion wie der Export. Sein positives Ergebnis lautet nun nur noch „Keine bekannten gesperrten Schlüsselfelder erkannt“, mit ausdrücklichem Hinweis auf mögliche personenbezogene Daten in Freitexten, Kontakten und Terminen. Beim Ändern der Opt-in-Einstellungen wird die vorige Testmeldung gelöscht. Der Ergebnisbereich verwendet `role=alert` für Treffer und `role=status` für eine Prüfung ohne Treffer.
- **Prüfung:** Alle **3/3** gezielten Quellvertragstests bestanden gegen die neuesten GitHub-Dateien in V8: bestehender Fail-closed-Ordnerexport, mobiler JSON-Download und neuer verschachtelter Schlüsselfeld-Preflight. Der neue Test führt den tatsächlichen Scan-/Preflight-Code aus, prüft verschachtelte `OPENAIKEY`-/`token`-/`api_key`-Eigenschaften, gewöhnlichen Text mit denselben Wörtern und den Abbruch vor simulierten Dateisystem- bzw. Blob-Zugriffen. Keine echten Dateien, Benutzerwerte oder Netzwerke übertragen.
- **Grenze:** Die Prüfung ist eine bekannte Schlüsselfeld-Sperrliste, **keine vollständige Vertraulichkeitsklassifikation**. Geheimnisse in beliebigen Textwerten werden dadurch nicht zuverlässig erkannt. Vollständige Node-/React-/Chromium-/Gerätetests bleiben offen, solange GitHub Actions vor Runnerstart scheitert.



## Apple-inspirierte Plattform-Oberfläche (2026-11-29, separate Folgewelle)

- Basis: Draft-PR #566, HEAD `6ef620f24768db3d920d246ac26e20f85160fa58`. Eigener gestapelter Branch, damit die laufende RED-Morph-Arbeit nicht dupliziert oder überschrieben wird.
- Windows/macOS-Browser: bestehende Sidebar, Kontextnavigation und Suchleiste mit grösserer Typografie, ruhigen Auswahlflächen und gemeinsamen Light-/Dark-Tokens; keine falschen Fensterknöpfe.
- iPhone-WebView/PWA: vorhandene Hauptnavigation und beide Docks bleiben erhalten. Header-Aktionen erhalten 44px Mindesttrefferflächen, kleinere Zwischenräume und kompakte Markenanzeige bis 360px. Safe-Area-Abstand der Kontextnavigation an den 64px-Header angepasst.
- Keine Änderungen an Vendor Touch Kit, Routing, Daten, Berechtigungen oder Synchronisation. PWA-Cacheversion 137.
- Prüfung: neuer Quellvertrag wurde in V8 gegen den tatsächlichen Branch-CSS/TSX ausgeführt und bestand. Ein erweiterter Chromium-Test prüft gerenderte Navigationsfarben und Touch-Ziele innerhalb des Viewports. Der echte Browserlauf, die visuellen Baselines und die vollständige CI-Abnahme stehen noch aus.
- Nicht Bestandteil dieser Welle: vollständiger SwiftUI-Neubau, nativer Windows-Installer, IPA-Signierung oder Produktivdeployment. Erst nach erfolgreicher Abnahme der Grundlage weitere Module migrieren.


### Fortsetzung: Native Bedienleiste und Home

- Native SwiftUI-Bedienleiste: systemeigenes Material auf Graphit, bei reduzierter Transparenz nur Graphit; Dynamic Type stapelt die echten Aktionen bei Accessibility-Schriftgrössen. Zurück, Clean Studio und Apple Health lösen bei Betätigung eine native Selection-Haptik aus. Sheets, Datenzugriff, Health-Berechtigungen und Safe-Area-Inset bleiben unverändert. Die Hülle bleibt auf iOS 15 ausgerichtet und verwendet weiterhin ihren bisherigen Dunkelmodus; Web-Themes sind davon unabhängig.
- Home (beide vorhandenen Darstellungsstile): 44px grosse Abschnittsaktionen, sichtbar fokussierbare Buttons, umbrechende Termintitel und Aufgaben, mobile Typografie sowie flexible Kennzahlenzeilen. Keine neue Datenhaltung, keine neuen Dashboard-Funktionen.
- Neue fokussierte Quellverträge für SwiftUI und Home wurden jeweils gegen den tatsächlichen Branch-Inhalt in V8 ausgeführt und bestanden. Die bisherigen Native-Action-Verträge wurden an die mehrzeiligen Button-Aktionen angepasst, ohne die Prüfung der echten Zielaktionen zu entfernen. Browser-Gate erweitert um tatsächlichen Home-Tabwechsel, Touch-Ziel und Tastaturfokus. PWA-Cacheversion 138.
- CI für den vorigen HEAD `e4ad98b` meldete sowohl CI (Run 46280398558) als auch Secret-Scan (Run 46280398492) als failure. Die Job-Log-Endpunkte lieferten HTTP 404 / BlobNotFound; daher ist die Fehlerursache nicht nachgewiesen. Keine Scanner deaktiviert und kein Merge. Vollständige Browser-, Xcode-, IPA- und Windows-Installer-Abnahme bleibt offen.


### Fortsetzung 29. November: App-Installation, Preview-Schutz und beide Docks

- iPhone-Testbuilds aus PR #570 dürfen nicht stillschweigend die Produktions-Webseite laden. Der URL-Resolver verlangt für diesen Branch eine ausdrücklich konfigurierte, überprüfte `WEBSITE_URL`. Sieben Fälle des echten Resolver-Funktionskörpers wurden in V8 erfolgreich geprüft. Der bestehende Codemagic-HTTPS-Validator bleibt aktiv; neue Node-/CLI-Tests sind vorhanden, aber noch nicht im vollständigen Testlauf bestätigt.
- Die installierbare PWA erlaubt jetzt Hoch- und Querformat; Manifest-ID, Scope, Start-URL und Standalone-Modus bleiben gleich. Windows kann die vorhandene Browser-App-Installation verwenden; kein neuer nativer EXE-Installer in dieser Etappe.
- Beide vorhandenen iPhone-Docks verwenden bei reduzierter Transparenz oder RED-Energiesparmodus opake Flächen ohne Standard- oder WebKit-Backdrop-Filter. Gesten, Navigation und Zielbereiche bleiben unverändert.
- Installationshinweis: React-StrictMode zählt den Besuch nur einmal; gesperrter Speicher blockiert die App nicht. Nicht angebotene Hinweise unterdrücken den Browser-Dialog nicht. Doppelklicks, abgelehnte Browser-Prompts und das externe `appinstalled`-Ereignis werden behandelt. Drei neue React/Vitest-Tests sind im Repository, ihre Ausführung ist noch offen.
- Manifest- und Dock-Quellverträge wurden separat in V8 erfolgreich ausgeführt. Vollständige CI-/Browser-/Xcode- und Geräteabnahme bleibt offen. Kein Merge, keine Signierung oder Änderung der Produktivadresse.


### Fortsetzung: App-Bibliothek und gemeinsame Dialoge

- Die gemeinsame BottomSheet-Komponente verwendete für den Inhaltsbereich eine feste Schätzung der Kopfzeilenhöhe (94px). Bei umgebrochener Beschreibung oder grossen Schriften konnte das untere Ende abgeschnitten werden. Flex-Spaltenlayout mit nicht schrumpfendem Header und flexibel scrollendem Inhaltsbereich ersetzt die Schätzung. Fokusfalle, Escape, Dialogrollen und bestehende Aktionen bleiben unverändert.
- Die App-Bibliothek nutzt anpassbare Ergebnis-Spalten ohne erzwungene 230px Mindestbreite. Modulnamen und Bereichsbezeichnungen dürfen umbrechen; die Aktion für die globale Suche erhält 44px Mindestgrösse und sichtbaren Fokus. Keine Routen- oder Datenänderung.
- Neuer Quellvertrag gegen die tatsächlichen CSS-Dateien in V8 erfolgreich ausgeführt. Bestehender Chromium-Test erweitert: Mehr öffnen, Kalender suchen, Ergebniszeilen und Scrollgrenzen prüfen, Screenshot, Escape. Der echte Browserlauf ist nicht bestätigt. PWA-Cacheversion 140.
- Letzter vor dieser Etappe bestätigter CI-Stand `d9f3083`: CI und Secret-Scan failure. Kein Merge oder Deployment; native Windows-/iOS-Abnahme weiterhin offen.
