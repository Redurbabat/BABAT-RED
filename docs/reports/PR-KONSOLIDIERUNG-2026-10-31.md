# PR-Konsolidierung — 31. Oktober 2026

## Auftrag und Freigaben

Redur verlangt alle offenen BABAT-RED-PRs auf main, am Ende keine offenen PRs.
Er bestätigt für die bekannten Performance-Probleme und sechs Windows-
Messabweichungen: „Ja, bekannte Probleme dokumentiert übernehmen“.
Neue Fehler sind davon nicht ausgenommen. Für die Juli-PRs entscheidet er:
„Fehlende Funktionen gezielt übertragen“. Daher keine pauschale Schliessung
aller alten PRs und kein blindes Wiederherstellen früherer App-Strukturen.

## Ausgangsstand

17 offene PRs: #338, #366, #379, #380, #385, #386, #391, #396, #397, #398,
#548, #549, #550, #551, #552, #553, #554.
Während der ersten Prüfung wurden #555 (Struktur) und #556 (Codemagic) bereits
auf GitHub gemergt. Neu abgerufener main: `e3fc8283e`. Der lokale Prüfbranch
`codex/babat-red-codemagic-ios-20261031` enthält diese main-Historie zusätzlich
zur eigenen dokumentierten Integration. Kein Force-Push, keine Branch-Löschung.

## Laufender Abgleich (noch kein Abschlussbericht)

### Fortsetzung nach externem Merge #557

GitHub hat den zuvor gepushten Zwischenstand über PR #557 nach main übernommen:
`62c609136`. Der Arbeitsbranch wurde konfliktfrei auf diesen Commit vorgezogen.
Damit sind die sieben modernen PRs auf main enthalten und geschlossen; acht
alte PRs bleiben offen. Dies war keine neue eigene Main-Freigabe und beseitigt
weder den historischen Secret-Befund noch die ausstehende native Abnahme.

Kalender #391, Teil A, wird gezielt in die heutige Oberfläche übertragen:

- Das Bearbeiten eines expandierten Vorkommens lädt die ursprüngliche Serie
  mitsamt allen optionalen Feldern. Checklisten und Serienausnahmen sind tiefe
  Entwurfskopien; Abbrechen, Speichern und Duplizieren teilen keine Unterobjekte.
- Optionale eigene Farbe, verständlicher Status, geprüfter HTTP-/HTTPS-Link
  und auslassbare/wieder einschliessbare Serientage. Keine automatische
  Netzwerkabfrage; Zugangsdaten und aktive URL-Schemata werden zurückgewiesen.
- Tages-, Wochen-, Monats- und Jahresserien beachten Ausnahmen; Vorschau und
  tatsächliche Ausgabe werden gemeinsam getestet. Jahresserien beachten jetzt
  auch Beginn und inklusives Ende statt rückwärts Geistertermine zu erzeugen.
- Die vorhandene echte Erinnerungsfunktion bleibt erhalten; keine zweite
  Erinnerungsdatenhaltung. Verbundene Bereichstermine bleiben schreibgeschützt.
- CSV behält die ersten zehn Spalten; ein optionaler versionierter Anhang
  erhält Details. ICS nutzt EXDATE mit passendem Datentyp und zusätzliche
  X-RED-Metadaten mit enger Import-Allowlist. Bestehende Backups/DB benötigen
  keine destruktive Migration. Lokale Ganztagsdaten und UTF-8-Zeilenfaltung
  wurden repariert. Das ist kein neuer vollständiger Zeitzonen-/RRULE-Importer.
- Touch-Kit-Modalmechanik für Fokusfang, Escape, Inert und Fokus-Rückgabe;
  44-Pixel-Bedienung, vorhandener Theme-Portaladapter, Safe-Area-Abstand und
  dynamische Viewporthöhe. Keine Vendor-Änderung oder neue Laufzeitabhängigkeit.

TypeScript/Produktionsbuild, 41 Kalender-Tests und der gesamte Unit-Lauf mit
4068 Tests in 386 Dateien bestanden. Struktur, 215 Lazy-Grenzen und sämtliche
unveränderten Bundlebudgets bestanden. Lint meldet weiterhin Warnungen.
Die neue reale Browserprüfung `tools/e2e/kalender-portierung.mjs` verwendet
nur isolierte Profile und synthetische Termine: ursprünglicher Serienanker,
Abbrechen, Checkliste, Fokus, Ausnahmen/Wiederherstellen, Status/Farbe, echte
CSV-/ICS-Downloads, Wiederöffnen und Überlauf. 390/430/1440 Pixel hell/dunkel
werden geprüft; Screenshotbefunde führten zusätzlich zur Portal-Farbkorrektur.
Der abschliessende Lauf bestand alle sechs Profile, einschliesslich gemessener
Dialogflächen und primärer Aktionsfarben. Touch-Kit: 142 Dateien, sechs belegte
Patches und zehn Gegenproben bestanden; keine neuen Vendor-Abweichungen.
Weitere Kalenderwerkzeuge und die semantische Abnahme der acht alten PRs
bleiben offen; keine pauschale PR-Schliessung aus dem Unit-Ergebnis.

### Kalender Teil B und zwei belegte Alt-PR-Abschlüsse

Teil A ist als `da52ac64e` gesichert. Teil B ergänzt die fehlenden
Zusatzfilter und Schnellzugriffe im bestehenden Kalender:

- Datumsphrasen sind ausdrücklich zuschaltbar; normale Textsuche bleibt der
  Standard. Erkannte Daten werden angezeigt und können gezielt geöffnet werden.
- Kombinierbare Datums-, Status-, Prioritäts-, Tag-, Personen-, Orts-, Notiz-,
  Ganztags- und Dauerfilter. Tags/@Personen werden bedarfsweise aus den gerade
  angezeigten Terminen gelesen, nicht extern indiziert. E-Mail-Adressen und
  URL-Fragmente sind keine Personen/Tags. Unbekannte Dauern werden nicht als
  fiktive 30 Minuten eingesetzt.
- Anheften und die acht zuletzt geöffneten Termine verweisen auf bestehende
  Datensätze. Die alten optionalen Settings-Schlüssel bleiben kompatibel;
  ungültige/gelöschte IDs werden nicht angezeigt. Agenda-Pins sortieren stabil.
- Die neue Datums-/Dauerprüfung deckte zwei Altfehler auf: Serien verschwanden
  nach 2000 vergangenen Schritten, und expandierte Mehrtagstermine behielten
  das ursprüngliche Ende. Fenstersuche und mitverschobene Enddaten beheben
  beides ohne Änderung gespeicherter Originale; vier Rhythmen und Überlappungen
  am Fensterrand sind durch Tests abgesichert.

63 Kalender-Tests und der vollständige Lauf mit 4090 Tests in 388 Dateien
bestanden. Der gebaute Browser prüfte Teil A+B in sechs Profilen
(390/430/1440, hell/dunkel), inklusive tatsächlicher Filterausgabe,
44-Pixel-Felder, Anheften, Verlauf und Wiederöffnen. TypeScript, Build,
Struktur und unveränderte Bundle-/Lazy-Grenzen grün.

#379 und #396 sind nach weiterem Quell-/UI-Abgleich mit Begründung geschlossen;
Quellbranches erhalten. `tools/e2e/alt-pr-module.mjs` prüft zusätzlich bei
390/1440 Pixeln lokale Klangwiedergabe/Pause (Testaudio stumm), Visualizer-Escape,
15 Musikbereiche, Bibliothek/DJ/Playlists und 14 Atlasbereiche. Das ist keine
Online-/Konten-, Mikrofon-, Standort- oder physische iPhone-Abnahme.
Damit verbleiben sechs alte PRs: #380, #385, #386, #391, #397 und #398.

Kalender A/B sind inzwischen extern über #558 auf main (`66e84a499`)
übernommen. Der Arbeitsbranch wurde ohne Quelländerung darauf vorgezogen;
dies ersetzt weder die restliche PR-Abnahme noch eine Sicherheitsfreigabe.

### Lern-/Synapse-Abnahme und weitere echte Lernlücken

Die zuvor portierten Notiz-/Lernwege sind nun bei 390/1440 Pixeln hell/dunkel
real geprüft: gespeicherte Suchen, Verlauf, Merkzeichen, sofortiges Kopieren
eines entprellten Entwurfs, korrekter Original-/Folgenotiz-Inhalt, fehlende
Linkziele und Themenumbenennung unter Erhaltung von IDs/SRS/anderer Sprache.
Zwei weitere tatsächliche Lücken aus #385 wurden ergänzt: lokaler JSON-
Kartenset-Import mit lesender Vorschau und Datenerhalt, sowie reversible
Facharchivierung im vorhandenen optionalen Modellfeld. Die Sprachstatistik
enthält nun auch echte Kanten je Sprache. Details und Zuordnung alter Namen:
[Lern-Abgleich](PR385-LERN-ABGLEICH-2026-10-31.md).

Eine echte Gegenprobe mit gegensätzlichem System-/App-Thema fand eine falsche
Kit-Farbwahl. Korrigiert wird ausschliesslich der Produktadapter, kein Vendor-
Code. Nach Screenshotprüfung ist auch die Fokus-/Themenübernahme nach dem
nativen Dateidialog explizit abgesichert. Alle vier Lern-Browserprofile
bestanden einschliesslich ungültiger JSON-Datei und simuliertem Speichermangel:
gespeicherte und aktive Karten bleiben unverändert, die globale Speicherwarnung
wird nicht umgangen. 4106 Unit-Tests in 390 Dateien und vollständiger lokaler
Web-/Offline-Build bestanden. Der breite App-Smoke überschritt bei
`weltkarte/weltkarte` 45 Sekunden; eine Gegenprobe mit separat gebautem,
unverändertem main `66e84a499` endete mit derselben Grenze bei derselben Route.
Der Befund tritt damit bereits ohne die Lernänderungen auf; weiterhin keine
vollständige Smoke-Freigabe. Eine isolierte Prüfung zeigt den Kartenrahmen,
aber nach 25 Sekunden noch keine initialisierte Sprachauswahl im Frame;
keine offenen lokalen Requests und keine gemeldete JS-Exception. Ursache noch
offen; `tools/e2e/weltkarte-regression.mjs` hält die Diagnose reproduzierbar.
Graphify-Update versucht, aber wegen verweigertem uv/Python-Cachezugriff
abgebrochen; kein aktueller Graph-Nachweis daraus abgeleitet.

### Abschluss der begonnenen Datumsabsicherungen vor angefordertem Main-Push

Lernpaket `da39306c0` ist auf dem Arbeitsbranch gesichert. Aus #386 fehlen
ausserdem tatsächlich zwei Datums-Guards: `weekday` interpretiert reine
Kalendertage bisher als UTC (in New York wird Montag zu Sonntag), und der
Widerspruchsvergleich nimmt beschädigte Monate als NaN oder erfundenen Abstand.
Die neuen Tests scheiterten vor der Korrektur in zwölf Fällen. Jetzt werden
lokale Tagesangaben samt unmöglichen Tagen geprüft und unbekannte Zeiträume
ehrlich als unbekannt angezeigt; kein erfundenes Ersatzdatum, keine DB-Änderung.
22 gezielte Tests, danach der gesamte Lauf mit 4119 Tests in 390 Dateien,
TypeScript und Produktions-/Offlinebuild bestanden. Die korrigierte Anzeige
wurde mit synthetischen Notizen bei 390/hell und 1440/dunkel im Browser geprüft:
unbekannt statt gleicher Zeitraum, keine Exceptions und kein Überlauf. PWA-Cache 135.
Struktur, 215 Lazy-Grenzen, statische Dateien und unveränderte Bundlebudgets
bestanden.

### Ausdrückliche Main-Ausnahme des Betreibers am 31. Oktober 2026

Auf die konkrete Rückfrage zum weiterhin roten historischen Secret-Scan,
zum auch auf unverändertem main belegten Weltkarten-Smoke-Problem sowie zur
offenen Signierungs-/physischen iPhone-Abnahme antwortet Redur:
„Ja, dokumentiert jetzt auf main pushen“.
Damit ist die Übernahme des geprüften Stands bis `530049182` einschliesslich
dieser Freigabedokumentation ausdrücklich erlaubt. Der Schlüssel bleibt auf
Betreiberwunsch unverändert; kein Test seiner Gültigkeit, keine Rotation und
kein History-Rewrite. Die Befunde werden nicht als behoben oder grün bezeichnet.
Die Ausnahme gilt für diesen Push, nicht pauschal für spätere Änderungen.
Die sechs noch nicht vollständig abgeglichenen Alt-PRs bleiben offen; dieser
Push enthält alle bisherigen Arbeitsänderungen, nicht ungeprüfte Restfunktionen.

| PR | Befund / Umsetzung | Stand |
| --- | --- | --- |
| #548 | Feste Trefferflächen und korrekte Fokus-Rückgabe; lokaler Merge `538186f60` | integriert, gemeinsam geprüft |
| #549 | Richtungs-Sperre, Abbruch, assistive Aktivierung; Testkonflikt durch Erhalten beider Testgruppen gelöst; `0c1eaaf0a` | integriert, 13 Dock-Tests bestanden |
| #554 | Native Chromium-Toucheingaben und Tastatur-Subnavigation; `dc23a526d` | integriert; Browser-Gegenprobe findet auch alten Akzentfehler |
| #550 | Fünf kleinere Paketupdates; `4bf42f64f`; MapLibre-Adapter statt Grenze anheben | integriert; TypeScript/Build, Budgets und Adaptertests bestanden |
| #551 | Web-Vitals 6.2.3, verwendete APIs onCLS/onINP/onLCP geprüft; `932058cb2` | lokal integriert |
| #552 | Motion 14.6.0; `41155b138`; Startbudget durch `6881c84a2` wieder eingehalten | lokal integriert, nativer Dock-Test bestanden |
| #553 | Vitest 5.0.5; Node-/Vite-Voraussetzungen geprüft; `bb9abaea2` | vollständiger Unit-Lauf erfolgreich; finale Wiederholung nach Ports ausstehend |
| #366 | Einziger eigener Patch `f1708c3` patchgleich auf main; SpeakButton und MicButton in aktuellen apps/-Pfaden vorhanden | mit Begründung geschlossen, Branch erhalten |
| #338 | Alle fünf Lexis-Bausteine aktuell importiert und gerendert; Recording/Sammlungen/Kollokationen-Kerne identisch, Ziele mit späterer Datumsreparatur | als bereits umgesetzt geschlossen, Branch erhalten |
| #379 | Alle geprüften Exportnamen vorhanden, 18 Quelldateien identisch; aktuelle Komponenten erhalten Funktionen und ergänzen Kontrast/A11y/Worker | als bereits umgesetzt mit Browsernachweis geschlossen, Branch erhalten |
| #396 | Alle geprüften Exportnamen vorhanden; 17 Quelldateien identisch; MusicService nur neue Zustandsquelle; Bereiche im Browser geprüft | als bereits umgesetzt geschlossen, Branch erhalten |
| #380 | Sieben historische Dokumente erneut gegen Original geprüft; Unit-/Struktur-CI und lesender Secret-Scan auf main vorhanden | als ersetzt geschlossen, Quellbranch erhalten; historischer Sicherheitsfund unverändert offen |
| #385 | Themen-/Merkzeichen-Werkzeuge, reale Sprachfortschritte, duplikatsichere Elektro-Sammelkarten, Nullteiler-/Misch-Reparaturen, Grammatik-Mastery und Schulprüfungs-Verknüpfung portiert | gezielte Tests grün, vollständiger Rest-/UI-Abgleich offen |
| #386 | Sichere Notiz-Ports plus zugängliche/robuste Ringe, echter Skeleton-/Retry-Zustand, benannte Graph-Verbindungen und Rand-/Kontrastkorrektur | 4153 Unit-Tests, fünf Qualitäts-Browserprofile grün; Komponentenpaket auf Arbeitsbranch, übriger Abgleich offen |
| #391 | Sehr viele neue alte Kalenderbauteile; fehlender Dateiname ist kein Beweis für fehlende Funktion | gegen aktuellen Kalender abgleichen, echte Lücken portieren |
| #397 | Importvorschau mit Bestätigung und Allowlist, tab-lokaler qualifizierter Sitzungs-Hinweis, begrenzte lokale Systemmeldungen ergänzt | gezielte Tests grün, Browserabnahme läuft; destruktive Alt-Reparatur bewusst nicht übernommen |
| #398 | Notiz-/Statistik- und Synapse-Restports über #559 extern auf main `78a564966` übernommen | nach Inhaltsgleichheit als ersetzt geschlossen; Quellbranch erhalten |

### 1. November 2026 — vier Alt-PRs und Qualitäts-Komponenten

Synapse-Paket inzwischen extern über #559 auf main; Arbeitsbranch darauf
vorgezogen, keine eigene erneute Main-Freigabe. #398 begründet geschlossen.
Vier Alt-PRs bleiben offen: #385, #386, #391 und #397.
[Qualitäts-Teilpaket](PR386-QUALITAET-2026-11-01.md): 4153 Tests in 397 Dateien,
fünf reale Browserprofile und unveränderte Budgets grün. Skeleton-Startkosten
und 44-Pixel-Übersteuerung nach Gegenproben korrigiert; kein Vendor-Eingriff.
Restabgleich und bekannte historische/native Prüfgrenzen bleiben offen.

### Fortsetzung nach `3cecbaf32`

#380 ist nach erneuter Gleichheitsprüfung aller sieben Archivtexte und des
heutigen CI-/Secret-Workflows als ersetzt geschlossen; Quellbranch erhalten.
Das beseitigt weder den historischen Scanbefund noch die CI-/native Grenze.
Fünf Alt-PRs bleiben offen: #385, #386, #391, #397 und #398.

Die noch fehlenden Synapse-Wege sind modular im aktuellen Produkt ergänzt.
[Zuordnung und Grenzen](PR398-SYNAPSE-ABGLEICH-2026-10-31.md): 4139 Tests in
394 Dateien, TypeScript, Web-/Offlinebuild, Lint mit Warnungen und fünf reale
Browserprofile bestanden. Kein neuer Main-Push oder Deployment aus der nur
für den vorherigen Push gewährten Ausnahme abgeleitet.

Der Exportnamen-Abgleich ist nur ein Suchwerkzeug, kein Funktionsbeweis.
Unterschiedliche Namen, entfernte tote Dateien und durch neue Module ersetzte
Komponenten werden manuell geprüft. Generierte alte react/-Bündel werden nicht
wieder eingecheckt. Persönliche Obsidian-/App-Daten bleiben ausserhalb des Auftrags.

## Neue Reparaturen während der Integration

- MapLibre 6.15.0 überschritt zunächst 1050 KB (1068,7 KB). Nur vier tatsächlich
  benötigte Exporte werden nun über einen lazy Adapter geladen; der von Vite
  gebündelte Worker erhält eine lokale, versionierte URL und wird separat bei
  Kartenbedarf geladen. Keine neue Abhängigkeit, kein CDN, keine CSP-Aufweichung.
  Der Adapter liegt mit 1048,2 KB wieder unter der unveränderten Grenze;
  alle übrigen Budgets bestanden ebenfalls. Zwei Tests prüfen einmaliges Setup
  und erneuten Versuch nach Fehler. Quelle: [MapLibre/Vite-Installation](https://maplibre.org/maplibre-gl-js/docs/).
- Der native Dock-Browsertest wies vor der Korrektur eine leere Akzentfarbe nach.
  Ursache: `--accent-c` und `--red-brand` referenzierten einander auf der Schale.
  `redion-accent.css` erbt nun den echten Root-Akzent direkt; der unverändert
  strenge Vergleich erhält danach `#20b5a6` und besteht. Kein Vendor-Edit.
- Motion 14 vergrösserte die Startlast zunächst auf 665,2 KB. Die eager Schale,
  MotionShell und Aurora verwenden nun `motion/react-m` mit synchronem
  `domAnimation`-Provider. Layout-/Drag-Funktionen der Fachansichten bleiben
  unverändert verfügbar, liegen aber nicht mehr pauschal im React-Vendor-Chunk.
  Ergebnis nach Ports: 624,8 KB roh / 203,8 KB gzip; alle unveränderten Bereichs-
  und Einzelchunk-Budgets bestanden. Erneuter nativer Dock-Test: 19 Prüfungen grün.
  Quelle: [Motion LazyMotion](https://motion.dev/docs/react-lazy-motion).

## Gezielte Juli-Portierungen (Zwischenstand)

- #386: unverlinkte Erwähnungen sind ein aufklappbares Werkzeug im bestehenden
  Notizeditor. Vorschau verändert nichts; erst der einzelne Klick setzt einen
  Wikilink über `updateNotiz` und erhält die vorherige Version. Unicode-Grenzen,
  Code, Frontmatter, vorhandene Links und Wiederholung werden getestet.
  Graph-Pflege nutzt dieselbe Erkennung; ein inhaltsgebundener WeakMap-Cache
  vermeidet wiederholtes Parsen desselben Textes beim Graph-Scan.
- #397: Einstellungen werden zunächst nur validiert und angezeigt. Abbrechen
  und Escape wenden nichts an; erst „Übernehmen“ importiert. Die Allowlist lässt
  keine fremden Sync-Zugänge, Freigaben oder privaten Nutzdaten mitreisen.
  Bestehende partielle eigene Profile bleiben partiell erhalten.
- Die ursprüngliche Crash-Wacht benutzte ein gemeinsames localStorage-Flag und
  konnte andere Tabs als Absturz melden. Der Port ist tab-lokal und spricht nur
  von einem möglicherweise unerwarteten Ende; er behauptet nicht, dass alle
  Änderungen sicher gespeichert wurden. Reguläres Hintergrund-/Seitenverlassen
  wird gesondert behandelt. Meldungen bleiben lokal und inhaltfrei (maximal 30).
- Die alte `repariereIntegritaet`-Variante löschte alle bis auf den ersten
  Datensatz mit gleicher ID und leerte Finanz-Verweise. Sie verletzt die
  Datenerhaltungsregel und ist im neuen Dexie-Finanzbestand fachlich falsch.
  Keine solche Automatik wurde eingebaut. Die vorhandene lesende Prüfung
  erklärt nun Sicherung, unterschiedliche Inhalte und die Legacy-Spiegel-Grenze.
- 40 gezielte Tests über fünf Dateien bestanden; TypeScript nach Anpassung der
  Test-DOM-Typen ebenfalls grün. Der neue UI-Test hat eine 40-Pixel-Altregel an
  einem neuen Knopf aufgedeckt; der Produktadapter mit Touch-Kit-Button wird
  dagegen eingesetzt. Die Abnahme wird nicht als bestanden vorweggenommen.

### Verifizierter Zwischenstand und noch offene Abnahme

Notiz-Erwähnung inklusive Versionssicherung sowie Importvorschau, Escape und
explizites Übernehmen bestanden im gebauten Browser bei 390/1440 Pixeln jeweils
hell/dunkel, ohne Laufzeitfehler/Überlauf. Die 44-Pixel-Trefferfläche ist mit dem
unveränderten Touch-Kit-Button korrigiert. Atlas bestand die echte Prüfung einer
geladenen lokalen GeoJSON-Quelle, gerenderter Geometrie und des versionierten
lokalen Workers. `map.loaded()` ist während der laufenden Kartenanimation kein
geeignetes Bereitschaftssignal; geprüft werden deshalb Quelle und echte Ausgabe.

Nach den weiteren Lern-/Synapse-Portierungen bestanden TypeScript und 162
gezielte Tests in 19 Dateien. Diese späteren UI-Erweiterungen sind noch nicht
vollständig im Browser abgenommen. Kein abschliessender Gesamtlauf oder
Main-Push wird daraus abgeleitet. Kalender #391 ist analysiert, aber noch nicht
portiert. Alle nur teilweise abgeglichenen alten PRs bleiben offen.

## Sicherheitsblocker vor Main-Push

### Nachtrag: unveränderter Schlüssel und angeforderter Branch-Push

Der Betreiber antwortet zur Schlüsselklärung „ja lasse es so sein“: keine
Rotation, kein Widerruf und keine Änderung des Schlüssels. Dies ist kein
Nachweis seiner Ungültigkeit; der Befund bleibt offen. Anschliessend fordert
er „pusche alles auf github jetzt“. Der lokale Zwischenstand wird deshalb auf
dem bestehenden Arbeitsbranch gesichert, einschliesslich des vorbereiteten
Secret-Workflows und des Browser-Produkttests. Kein Main-Merge und keine
Behauptung vollständiger Abnahme; Kalender-Port und Restprüfungen bleiben offen.
CLI, redigierte Scanberichte, lokale Schlüssel und generierte Testbilder werden
nicht eingecheckt. Der historische Scan bleibt rot und wird nicht umgangen.

Die offizielle, anhand ihres Release-Hashes geprüfte Gitleaks-CLI 8.30.1
meldet beim historischen lokalen Vollscan 1188 Verdachtsfunde über 1968 Commits.
Das sind keine 1188 verschiedenen Schlüssel: 1177 Treffer sind JWT-Muster,
viele in früher eingecheckten generierten React-Bündeln. Der lokale Abgleich
dieser Quellen fand zwei unterschiedliche JWTs: einen öffentlichen Supabase-
Anon-Key und einen historischen Vercel-OIDC-Token. Anon-Keys sind laut
[Supabase-Dokumentation](https://supabase.com/docs/guides/database/secure-data)
keine geheimen Service-Role-Schlüssel; korrekte RLS-Regeln bleiben Voraussetzung
und wurden hier weder geprüft noch geändert. Der Vercel-Token ist laut seinem
lokal gelesenen exp-Feld seit 03.07.2026, 21:28:41 UTC abgelaufen.

Zusätzlich existiert ein generischer API-Key-Treffer in einer historischen
`.env.local` (`5df8ed781ffa63242872a72a371f1be3e74ef413`, Feld
`VITE_ABACUS_API_KEY`). Dessen Gültigkeit wurde nicht durch eine externe
Anmeldung/API-Anfrage getestet. Der Betreiber muss bestätigen, dass dieser
Schlüssel widerrufen oder ungültig ist, beziehungsweise ihn beim Anbieter
widerrufen. Eine entsprechende Rückfrage wurde gestellt, ohne Schlüsselwerte
anzuzeigen oder anzufordern. Die weiteren generischen Treffer liegen in
Hash-Manifesten, Testdateien und statischen Wörterbuchdaten und sind noch nicht
vollständig einzeln klassifiziert.

Keine pauschale Allowlist, keine Schlüsselrotation, kein History-Rewrite und
keine Account-/Supabase-Änderung vorgenommen. Der rote Scan wird nicht als grün
ausgegeben. Redigierter lokaler Scanbericht und heruntergeladene CLI liegen nur
im ignorierten `tools/ios-webview-app/build/` und werden nicht eingecheckt.
Der vorbereitete Secret-Workflow bleibt bis zur Klärung ausdrücklich ungeprüft
für die Main-Freigabe. Die bisherigen Ausnahmen für Performance/Windows decken
diesen neu entdeckten Sicherheitsbefund nicht ab.

## Prüfungen und Grenzen

Der erste kombinierte Struktur-/Codemagic-Stand bestand 4016 Unit-Tests,
TypeScript, Build, Lint mit Warnungen, Herkunft/Struktur, Bundle-/Lazy-Grenzen,
145 Browser-Tabs und vier Kernabläufe. Diese Zahlen ersetzen keinen erneuten
Gesamtlauf nach den weiteren Portierungen und Paketupdates.

Die GitHub-CI startet wegen einer Account-Abrechnungs-/Limit-Sperre nicht;
die abgerufenen Job-Annotationen melden dies vor jedem Checkout/Node-Schritt.
Es wurden keine Account-, Zahlungs- oder Sicherheits-Einstellungen verändert.
Lokale Prüfungen benötigen für Temp-Dateien/Symlinks normale Windows-Rechte;
Sandbox-EPERM-Fehler wurden nicht als Produktfehler ausgegeben oder verborgen.
Bekannte Performance-Freigabe, sechs Windows-Geometrieabweichungen und echte
Xcode-/Signierungs-/iPhone-Abnahme bleiben ausdrücklich offen.
