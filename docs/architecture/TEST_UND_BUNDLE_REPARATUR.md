# Test- und Bundle-Reparatur

Stand: 2026-10-30 · Fortsetzung von PR #555 auf `refactor/struktur-konsolidierung`.
Vergleichsbasis: `396e3c20989de252ec8313665be9ca33121e5933`.

## Umgesetzt

- Fehlende Touch-Kit-Skill-Dateien aus dem gepinnten Commit wiederhergestellt.
- Fünf fehlschlagende Kit-Tests gezielt behoben: fehlende Symbole, fehlerhafter
  Move-to-Testleser, falsches synthetisches Pointer-Ereignis und eine Glanzregel,
  die die Hintergrundbrechung stört. Der gezielte Lauf besteht mit 145 Tests.
- Die vorhandenen Dock-Symbole und das barrierefreie Tab-Label erhalten. Sechs
  geprüfte Patches sind ausserhalb des Vendor-Baums versioniert; der Herkunfts-
  wächter rekonstruiert und prüft daraus den ursprünglichen Upstream. Der alte
  Hash-Katalog wurde nicht neu berechnet. Details: [Touch-Kit-Patches](../design/TOUCH-KIT-PATCHES.md).
- Herkunftsprüfung und zehn Gegenproben des Validators in CI aufgenommen.
- Tailwind durchsucht nur App-Quellcode und App-HTML. Die eigenständig gebauten
  iframe-Unter-Apps unter `public/` liefern weiterhin ihr eigenes CSS aus und
  erzeugen keine unbenutzten Utilities im Shell-Stylesheet mehr.
- Der Papierkorb importiert den bereits extrahierten Zustandshelfer direkt;
  der umfangreiche Wissensdienst gehört nicht mehr in seinen Startpfad.
- Profil und App-Umschalter werden beim Öffnen geladen. Die global verwendeten
  Profil-/Trigger-Styles bleiben beim Start vorhanden.
- Die Musiksteuerung lädt ihre Engines erst nach Musikaktivität oder bei einer
  vorhandenen gespeicherten Warteschlange. Ein datensatzfreies Signal schliesst
  das Zeitfenster vor der Shell-Anmeldung; die Engines bleiben Singletons und
  laufen beim Bereichswechsel weiter.

## Verifiziert

| Prüfung | Ergebnis |
| --- | --- |
| Vollständige Unit-Suite | **4016 Tests in 377 Dateien bestanden**, kein Test ausgeschlossen |
| Gezielte Kit-Tests | 145 Tests bestanden (Teil der Vollsuite) |
| Patch-/Herkunftswächter | 142 Dateien und sechs belegte Patches geprüft; zehn Gegenproben bestanden |
| TypeScript, Produktionsbuild, Lint | Bestanden; Lint meldet weiterhin Warnungen |
| Struktur und Lazy-Grenzen | Bestanden, 215 dynamische App-Imports |
| Unveränderte Bundlebudgets | Alle Shell-, CSS-, Domänen- und Einzelchunk-Grenzen bestanden |
| Allgemeiner Smoke | 145 Tabs und vier Kernabläufe bestanden, keine JavaScript-Exceptions |
| Qualitätsgate | 72 Bereichsansichten bestanden, mit 39 AA-Kontrastwarnungen |
| Start-/Profilprüfung | Acht Konfigurationen (360/390/430/1440 px, hell/dunkel), kalter Start, Fokus-Rückgabe und App-Suche bestanden |
| Audio-Handoff | Gespeicherte pausierte Queue wiederhergestellt; Musik über Bereichswechsel, Pause, Weiter und Stopp geprüft |
| Kit im echten Browser | Vier Konfigurationen: 41 Symbole, natives Pointer-Verlassen, aktive Brechung und Aufräumen der Filter bestanden |
| Visueller Snapshot | Aktuelle Hauptansichten explizit abgewartet; gegen die aus unverändertem main erhobene Referenz bestanden |
| Cloudflare-Artefakt und statische Dateien | Erstellung und Prüfung bestanden; kein Deployment |

### Startgrössen

Die Werte sind die vom bestehenden Validator ausgegebenen KB (1024 Byte).
Die Grenzwerte wurden nicht angehoben.

| Startpfad | Vorher (396e3c2) | Nachher | Bestehende Grenze |
| --- | ---: | ---: | ---: |
| JavaScript roh | 685,2 KB | **648,8 KB** | 650 KB |
| JavaScript gzip | 218,8 KB | **206,5 KB** | 210 KB |
| CSS roh | 326,1 KB | **289,8 KB** | 293 KB |

Der Profilknopf muss schon vor dem ersten Öffnen korrekt aussehen. Deshalb
bleibt sein Stylesheet bewusst im Startpfad. Farben, Abstände und Geometrie von
Knopf, Profil und App-Umschalter wurden zusätzlich in Hell/Dunkel auf 390 und
1440 px mit dem unveränderten Basisbuild verglichen: alle gemessenen Felder identisch.

### Visuelle Referenz aus main statt aus der Reparatur

Die alte Referenz erwartete unter anderem eine 60-px-Sidebar; aktuelles main
hat 240 px. Ausserdem suchte der Test die frühere Lernansicht und erfasste dort
keine Hauptfläche. Der korrigierte Test wartet ausdrücklich auf die aktuellen
Ansichten, deren Schriftladen und eine feste UTC-Testzeit. Eine fehlende
Hauptansicht ist nun immer ein Fehler, auch beim Aktualisieren der Referenz.

Mit `RED_VISUAL_BUILD_ROOT` kann derselbe lesende Test einen separaten Build
prüfen. Zuerst wurden die Werte aus dem unveränderten Commit `783470b` erhoben,
dann mit dem reparierten Build verglichen. Erst nach vollständiger Gleichheit
wurde die Referenz durch diese **main-Werte** ersetzt. Die Vergleichstoleranz
wurde nicht gelockert. Die beiden Szenarien sind Shell und isolierter Lern-App-Modus.

### Reproduktion

```sh
npm run test:touch-kit
npm run test:unit --prefix app
npm run lint --prefix app
npm run build --prefix app
npm run test:structure
npm run test:bundle-budgets
npm run test:lazy-boundaries
npm run test:startup-ui
npm run test:touch-kit-ui
npm run test:e2e
npm run test:visual-regression
```

Browsernachweise unter `artifacts/startup-boundaries/` und
`artifacts/touch-kit-repairs/` werden lokal erzeugt und nicht als Binärdateien
ins Repository aufgenommen.

## Offen: Laufzeit-Performance, nicht durch neue Grenzwerte kaschiert

**Sicher:** `test:web-vitals` scheitert sowohl auf unverändertem main als auch
nach der Reparatur an 26 Labormessungen (unter anderem TBT und Layout Shifts).
Alle Läufe verwendeten denselben vorhandenen Test und unveränderte Budgets.
Die Übertragungsgrössen sind damit verbessert, die komplette Laufzeit-Performance
ist ausdrücklich noch nicht abgenommen.

Die Zeitwerte streuen auf dieser Umgebung deutlich. Für den auffälligen
Health-Start wurden deshalb zusätzlich zwei abwechselnde Messpaare ohne
parallele Browserprüfungen gefahren:

| Health-Lauf | main LCP / TBT | Reparatur LCP / TBT |
| --- | --- | --- |
| Paar 1 | 5428 / 4602 ms | 3500 / 2847 ms |
| Paar 2 | 3596 / 2870 ms | 3220 / 3080 ms |

CLS liegt in diesen vier Läufen jeweils bei etwa 0,481. Das ist ein konkreter
bestehender Fehlerbefund, keine Zusicherung einer Laufzeitverbesserung oder
statistischen Gleichheit. Nächster eigener Arbeitsschritt: Long Tasks und
Layout-Shifts den konkreten Initialisierungen zuordnen und dort beheben.
Der PR bleibt bis zur weiteren Abnahme ein Entwurf; kein Merge/Deployment.
