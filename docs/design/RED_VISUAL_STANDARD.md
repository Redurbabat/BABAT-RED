# RED Visual Standard

> **2031-Erweiterung:** Für neue und migrierte mobile Oberflächen gilt zusätzlich
> `BABAT_RED_2031_MOBILE.md`. BABAT-Rot ist die globale Brand-Farbe; iPhone-first,
> fünfteilige Bottom Navigation, Quick Capture, Bottom Sheets und hohe mobile
> Informationsdichte sind verbindlich.

> Status: verbindlich seit 2026-07-13.
> Gilt fuer jede visuelle Aenderung an BABAT RED.

## 1. Geltungsbereich

Dieser Standard gilt modell- und werkzeugunabhaengig fuer:

- Codex und ChatGPT
- Claude und Claude Code
- Gemini, Cursor, Copilot und andere Coding-Assistenten
- alle RED-Agenten
- menschliche Mitwirkende

Vor jeder UI-Aenderung muss diese Datei gelesen werden. Neue oder angefasste
Oberflaechen muessen diesem Standard folgen. Bestehende Altbereiche werden
schrittweise migriert; es gibt keinen unkontrollierten Massenumbau.

Bei Widerspruechen gilt folgende Reihenfolge:

1. Sicherheit, Datenschutz und Barrierefreiheit
2. ausdruecklicher aktueller Nutzerauftrag
3. dieser Visual Standard
4. aeltere Design-Chronik und experimentelle Design-Modi

## 2. Visuelle Identitaet

RED OS ist klassisch, ruhig, praezise, filmisch und hochwertig. Die Richtung ist
von analoger Filmtechnik, Missionskontrolle, feinen Metallen und moderner
Produktsoftware inspiriert. "Nolan-inspiriert" beschreibt Stimmung und Disziplin,
nicht das Kopieren eines Films, Studios oder fremden Produkts.

Die Oberflaeche soll sich wie ein persoenliches Betriebssystem anfuehlen:

- dunkles Graphit statt blauem Standard-Dark-Mode
- warmes Elfenbein statt reinem Weiss
- Wolfram-Gold und Champagner als seltene, wertige Akzente
- Stahlblau nur fuer sachliche oder technische Sekundaersignale
- klare Informationshierarchie statt dekorativer Show
- Bewegung und 3D nur mit Funktion, Bedeutung oder Orientierung

## 3. Verbindliche Basispalette

Globale Farben werden ueber gemeinsame Tokens genutzt, nicht als zufaellige
Hardcodes pro Komponente.

| Rolle | Token | Wert |
|---|---|---|
| Deep Space | `--red-deep-space` | `#050606` |
| App-Hintergrund | `--bg` | `#080909` |
| Graphit | `--red-graphite` | `#111214` |
| Erhoehtes Graphit | `--red-graphite-2` | `#191a1d` |
| Elfenbein | `--red-off-white` | `#ece9e1` |
| Gedimmter Text | `--muted-c` | `#838685` |
| Warmes Gold | `--red-warm-gold` | `#c9a76a` |
| Champagner | `--red-champagne` | `#e2c892` |
| Messing | `--red-brass` | `#8d6c3c` |
| Kalter Stahl | `--red-cold-blue` | `#8fa5ae` |
| Ruhige Kontur | `--red-border` | `rgba(218, 202, 169, 0.12)` |

Regeln fuer Farbe:

- Gold markiert Prioritaet, Auswahl, Fortschritt oder einen besonderen Moment.
- Gold ist kein Flaechenfueller fuer ganze Seiten.
- Statusfarben behalten ihre semantische Bedeutung: Erfolg, Warnung und Gefahr
  duerfen nicht allein durch Gold dargestellt werden.
- Space-Akzentfarben duerfen bestehen, werden aber entsaettigt und der globalen
  Graphit-Gold-Sprache untergeordnet.
- Kontrast muss auch ohne Glow, Blur oder Bewegung funktionieren.

## 4. Layout und Struktur

- Jede RED-Domaene fuehlt sich wie eine eigene App innerhalb derselben OS-Shell an.
- Globale Navigation, Space-Navigation und lokale Werkzeuge bleiben klar getrennt.
- Operative Oberflaechen beginnen mit dem echten Arbeitsbereich, nicht mit einer
  Marketing-Landingpage.
- Seitenbereiche sind ungerahmte Layout-Baender; Karten sind fuer einzelne Objekte,
  wiederholte Eintraege, Modale und echte Werkzeuge reserviert.
- Keine Karten in Karten.
- Kartenradien betragen hoechstens `8px`, sofern kein bestehendes Basiselement einen
  begruendeten anderen Radius benoetigt.
- Dichte und Abstaende unterstuetzen Scannen, Vergleichen und wiederholte Nutzung.
- Feste Formate wie Kalender, Graphen, Toolbars, Boards und 3D-Szenen erhalten
  stabile responsive Dimensionen, damit Inhalte nicht springen.
- Mobile Ansichten duerfen weder horizontal ueberlaufen noch Bedienelemente verdecken.

## 5. Typografie

- Funktionsoberflaechen verwenden `Inter`, System-UI oder die bestehende UI-Schrift.
- Eine Serifenschrift ist nur fuer echte filmische Momente, Zeitdarstellungen oder
  praegnante Cockpit-Ueberschriften erlaubt.
- Grosse Hero-Typografie gehoert nur in echte Hero- oder Fokus-Situationen.
- Panel-, Karten- und Sidebar-Titel bleiben kompakt und lesbar.
- `letter-spacing` ist `0`; negative Laufweite und viewport-basiertes Skalieren der
  Schriftgroesse sind nicht erlaubt.
- Texte muessen in jeder unterstuetzten Breite vollstaendig in ihren Containern liegen.

## 6. Komponenten

- Bekannte Aktionen nutzen Lucide-Icons oder die bereits installierte Icon-Bibliothek.
- Unbekannte Icon-Aktionen erhalten einen Tooltip und einen zugaenglichen Namen.
- Buttons sind fuer klare Befehle da; Moduswechsel nutzen Tabs oder Segmented Controls.
- Binaere Optionen nutzen Toggle oder Checkbox; Zahlen nutzen Eingabe, Slider oder Stepper.
- Panels sind ruhig, duenn umrandet und nur leicht erhoeht.
- Glas darf Tiefe vermitteln, darf Lesbarkeit und Performance aber nie verschlechtern.
- Hover-, Fokus-, Aktiv- und Disabled-Zustaende sind fuer interaktive Elemente Pflicht.
- Leere, ladende, fehlerhafte und erfolgreiche Zustaende werden bewusst gestaltet.

## 7. Motion und 3D

- Animation erklaert Zustand, Hierarchie, Ursache oder raeumlichen Zusammenhang.
- Standard-Transitions dauern etwa `150ms` bis `300ms`.
- Fuer einfache UI-Bewegung werden bevorzugt `transform` und `opacity` animiert.
- Dauerhafte Bewegung bleibt langsam, leise und pausierbar.
- `prefers-reduced-motion`, Performance-Modus und Low-Power-Modus haben Vorrang.
- 3D ist fuer Modelle, Graphen, Simulationen, raeumliche Navigation und erklaerbare
  Daten erlaubt. Eine 3D-Szene darf kein dekorativer Platzhalter sein.
- Three.js wird ueber React Three Fiber genutzt, wenn eine echte 3D-Szene gebraucht wird.
- Neue 3D-Szenen werden auf Desktop und Mobile per Screenshot sowie Canvas-Pixeltest
  auf sichtbaren Inhalt, Framing, Interaktion und Ueberlagerungen geprueft.

## 8. Nicht Erlaubt

- violette oder cyanfarbene Aurora als globaler Standard
- billiges Neon, starke Dauer-Glows oder Cyberpunk als Basissprache
- dekorative Orbs, Bokeh-Blobs oder unkontrollierte Partikelhintergruende
- grosse abgerundete Textkapseln, wenn ein bekanntes Icon ausreicht
- uebergrosse Marketing-Heroes in produktiven Spaces
- verschachtelte Karten und schwebende Karten fuer komplette Seitenabschnitte
- zufaellige Farbverlaeufe oder eine neue Palette pro Komponente
- kindliche Gamification, unruhige Effekte oder Animation ohne Informationswert
- visuelle Experimente, die Navigation, Daten oder bestehende Funktionen verdecken

Bestehende Alt-Effekte duerfen bis zur gezielten Ueberarbeitung bestehen. Neue Arbeit
darf sie nicht weiter vervielfaeltigen.

## 9. Space-Identitaet

Jeder Space darf einen eigenen Charakter haben, ohne das gemeinsame RED OS zu verlassen:

- Learning: technische Linien, kalter Stahl, sparsame elektrische Signale
- Finance: praezise Tabellen, ruhiges Gold, klare Risiko- und Statusfarben
- Brain: lebendige Beziehungen, Graph-Bewegung und hohe Informationsdichte
- Health: koerpernahe Daten, klare Leistungs- und Regenerationssignale
- Calendar: Zeitarchitektur, Elfenbein, Wolfram-Gold und taktile Kontrollen
- RED Council: operative Agentenstatus, Aufgaben, Vertrauen und Entscheidungswege

Eigene Akzente veraendern nie die globalen Grundlagen fuer Hintergrund, Text,
Konturen, Radien, Typografie und Interaktionsqualitaet.

## 10. Referenz im aktuellen Code

Die aktuelle klassische Richtung ist bereits sichtbar in:

- `app/src/index.css`
- `app/src/components/red-os/RedOsShellV2.css`
- `app/src/apps/projects/kalender/components/CalendarApp.css`
- `app/src/apps/projects/kalender/components/CalendarOverview.tsx`

Diese Dateien sind Referenz, aber keine Einladung zum Copy-and-Paste. Gemeinsame
Muster werden in Tokens oder wiederverwendbare Komponenten ueberfuehrt.

## 11. Pflichtablauf fuer jede UI-Aenderung

1. Bestehende Shell, Tokens, Komponenten und Space-Muster lesen.
2. Nutzerziel und wichtigste Arbeitsablaeufe bestimmen.
3. Bestehende Komponenten und Tokens wiederverwenden.
4. Funktionale Zustaende vollstaendig implementieren.
5. Desktop und Mobile visuell pruefen.
6. Fokus, Tastaturbedienung, Kontrast und Reduced Motion pruefen.
7. TypeScript, Lint, Unit-Tests und Build passend zum Aenderungsumfang ausfuehren.
8. Bei 3D zusaetzlich Szene, Canvas-Pixel und Interaktion pruefen.

Eine UI-Aenderung ist nicht fertig, wenn sie nur in einem Screenshot gut aussieht.
Sie muss bedienbar, responsiv, performant und mit echten Datenzustaenden stabil sein.

## 12. Ausnahmen und dauerhafte Richtungswechsel

Ein ausdruecklicher Nutzerauftrag darf fuer einen bestimmten Space einen anderen Modus
verlangen. Sicherheit, Barrierefreiheit, Performance und Bedienbarkeit bleiben trotzdem
verbindlich. Soll eine neue Richtung dauerhaft fuer ganz RED OS gelten, wird zuerst
diese Datei aktualisiert; kein Agent fuehrt still eine zweite globale Designsprache ein.

## 13. Bereichs-Welten (Nutzerauftrag 2026-07-20, verbindlich)

Ausdruecklicher Nutzerauftrag: "jeder Bereich ist eine eigene App … nicht alles
muss die gleiche Farbe haben … jeder Bereich soll sich wie sein Bereich anfuehlen,
mit passender Atmosphaere, Farben, Hintergrund, 3D".

Damit gilt als Weiterentwicklung dieses Standards:

- Die GRUNDSPRACHE bleibt: dunkles Graphit, ruhige Flaechen, klare Hierarchie,
  funktionale Motion. Kein Neon-Comeback, kein Effekt-Feuerwerk.
- NEU: Jede der 11 Haupt-Domaenen hat eine eigene, feste Farb- und
  Atmosphaeren-Identitaet ("Bereichs-Welt"). Eine Quelle der Wahrheit:
  - Akzentfarbe je Domaene: `app/src/registry/navigationRegistry.ts` (accent)
    plus `DOMAIN_MIX` in `apps/settings/palette/PaletteService.ts` (accent2/3).
  - Hintergrund-Welt je Domaene: `app/src/settings/domainAtmos.ts`
    (Basis-Verlauf, Tiefen-Blobs, Szene) — gerendert von
    `components/wow/DomainAtmosphaere.tsx`, Szenen-CSS `components/wow/domainAtmos.css`.
- Die Welten: Home Gold-Glut · Calendar Stahlblau/Zeitringe · Learning
  Petrol/Blueprint · Brain Violett/Synapsen · Projects Terrakotta/Lichtbahnen ·
  Finance Jade/Wellen · Health Terrakotta-Rose/Puls · Documents Papier-Sepia ·
  Universe Kosmos/Sterne · AI Rot/Scan · Tools Stahl/Raster · Settings Titan.
- Standard-Modi: Atmosphaere "Je Bereich" (`bereiche`) und Palette
  "Gemischt" sind DEFAULT. Der Nutzer kann beides in den Einstellungen
  (Atmosphaere-Picker bzw. RED Palette) jederzeit auf eine Einzel-Welt oder
  Einzel-Farbe zurueckstellen — diese Wahl wird respektiert.
- Neue Module verwenden `var(--accent-c)` bzw. die Domaenen-Akzentkette und
  KEINE hartkodierten Gold-Werte, damit sie in ihrer Bereichs-Welt richtig wirken.
- Szenen-Ebenen sind CSS-only, langsam (>= 5 s Zyklen), leise (Opacity <= 0.5)
  und respektieren `prefers-reduced-motion` vollstaendig.

## 14. Living Graphite und Bereichs-Apps (Nutzerauftrag 2026-08-01, verbindlich)

Der neue Shell-Standard heißt **RED Living Graphite**. Er ersetzt reines Schwarz
oder Weiß durch warmes Graphit, Elfenbein, zurückhaltende Metalltöne und den festen
Akzent der aktiven Domäne.

- Dunkle Flächen verwenden warmes Graphit statt `#000`; helle Flächen warmes
  Elfenbein statt `#fff`.
- Die Domänenfarbe dient als Orientierung, nicht als großflächiger Neon-Effekt.
- Shell, Profil, Bereichswechsler und Navigation verwenden gemeinsam definierte
  Oberflächen-, Text-, Kontur- und Fokusfarben.
- Große dekorative Einstiegsflächen werden zugunsten von Aufgaben, Status und
  echten Daten kompakter gehalten.
- Das Profil ist im globalen App-Header verankert: mobil in der Brand-Zeile, auf Desktop in der Topbar. Der Bereichswechsel bleibt dort gebündelt; es gibt keinen zweiten schwebenden Profil-FAB.
- Im Einzel-App-Modus bleibt die interne Navigation der aktiven Domäne vollständig
  sichtbar; globale Bereiche werden ausgeblendet und durch den Route-Guard gesperrt.
- Favorisierte Bereichs-Apps stehen im Wechsler immer vor Verlauf und Gesamtkatalog.
- Die genaue Interaktions- und Speicherlogik steht in
  `docs/design/RED_APP_NAVIGATION.md`.

## 15. Typografische Skala und Inhaltsdichte

Verbindliche Skala für Funktionsoberflächen:

| Rolle | Größe | Zeilenhöhe | Einsatz |
|---|---:|---:|---|
| Fokus-H1 | `clamp(30px, 4vw, 58px)` | `0.98–1.08` | nur Hero, Command Center, Fokusmoment |
| Seiten-H1 | `24–32px` | `1.1–1.2` | Modulname und primäre Aufgabe |
| Abschnitt-H2 | `18–24px` | `1.2` | Hauptabschnitt |
| Karten-H3 | `14–17px` | `1.3` | Objekt oder Werkzeug in einem Abschnitt |
| Fließtext | `14–16px` | `1.55–1.7` | Erklärung und Inhalt |
| Metadaten | `11–13px` | `1.4–1.55` | Datum, Status, Kontext |
| Micro-Label | mindestens `10px` | `1.35` | nur kurze Status- oder Achsenlabels |

- Serifenschrift bleibt auf Zeitdarstellungen, filmische Fokusüberschriften und
  einzelne Command-Center-Momente beschränkt. Formulare, Tabellen, Navigation,
  Karten und operative Überschriften verwenden die UI-Schrift.
- Große Textblöcke sind auf `68ch` begrenzt.
- Desktop nutzt `--content-gap: 18px` und `--content-pad: 18px`; bis `640px`
  gelten `12px`. Dichte entsteht durch klare Gruppen, nicht durch kleinere Schrift.
- Zahlen in Kennzahlen, Tabellen und Zeitangaben verwenden tabellarische Ziffern.
  Zahl und Einheit werden durch ein geschütztes visuelles Leerzeichen getrennt.

## 16. Sprache, Formate und Zustände

- UI-Locale ist immer `de-CH`. Neue Zahlen, Daten und Zeiten verwenden die Helfer
  in `app/src/utils/format.ts`; Sprachsynthese darf weiterhin passende BCP-47-
  Sprachcodes wie `de-DE` verwenden.
- Primärbuttons benennen eine konkrete Handlung: `Speichern`, `Termin erstellen`,
  `Bereich öffnen`, `Export herunterladen`. Verboten sind isolierte Bezeichnungen
  wie `OK`, `Ja`, `Weiter` oder nur ein unbekanntes Symbol.
- Technische Begriffe erhalten beim ersten Auftreten eine kurze Erklärung über
  Fließtext oder `HelpTerm`; Abkürzungen verwenden `<abbr title="…">`.
- Leere Zustände bestehen aus Ursache, nächstem sinnvollen Schritt und höchstens
  einer Primäraktion. Der gemeinsame `EmptyState` ist der Standard.
- Formularfehler stehen sichtbar direkt am Feld und werden mit `ErrorMessage`
  (`role="alert"`) ausgegeben. Speicher-/Ladezustände verwenden `StatusMessage`
  (`role="status"`, `aria-live="polite"`). Farbe ist nie das einzige Signal:
  Status braucht zusätzlich Text, Icon, Muster oder Form.

## 17. Diagramme und Datenflächen

- Recharts-Diagramme verwenden ausschließlich
  `app/src/components/standard/chartTheme.ts`.
- Serienfarben sind auf dunklem Graphit und warmem Elfenbein unterscheidbar;
  Achsen, Raster, Labels und Tooltips lesen Werte aus den Chart-Tokens.
- Legenden nennen jede Serie als Text. Kritische Werte erhalten zusätzlich ein
  Icon oder eine direkte Beschriftung.
- Tabellen nutzen Living-Graphite-Flächen. Bis `640px` werden sie horizontal
  scrollbar; Tabellenköpfe bleiben mindestens `11px`, kontrastreich und umbrechbar.

## 18. Motion-, GPU- und 3D-Budget

Verbindliche Motion-Tokens:

| Token/Rolle | Dauer | Regel |
|---|---:|---|
| direktes Feedback | `140–180ms` | Hover, Fokus, Press |
| Karten/Panel | `180–240ms` | nur `transform` und `opacity` |
| Dialog/Wechsel | `220–300ms` | ein Fokuswechsel, kein Kameraflug danach |
| Ambient | mindestens `5s` | nur nicht-operative Szenen, pausierbar |

- Produktive Karten bewegen sich beim Hover höchstens `3px` und skalieren
  höchstens `1.01`.
- `visibilitychange` pausiert Animationen, Datensparen/2G/niedriger Akku schaltet
  Dauerbewegung, Übergänge und Backdrop-Blur ab.
- Canvas-DPR wird über `adaptiveCanvasDprForBrowser` begrenzt: Mobile und schwache
  Geräte maximal `1.25`, Sparmodus maximal `1.0`.
- Operative Ansichten enthalten keine dekorativen Partikel. Jede 3D-Szene braucht
  verständlichen statischen Inhalt oder eine beschriftete Fallback-Fläche.
- Neue GPU-Filter (`blur`, `backdrop-filter`, große `drop-shadow`) müssen im
  Low-Power-Modus deaktiviert werden. Pro Hauptbereich ist höchstens eine dauerhaft
  animierte Ambient-Ebene gleichzeitig erlaubt.

## 19. Mobile, Safe Area und virtuelle Tastatur

- Feste Elemente berücksichtigen alle vier `safe-area-inset-*`-Werte.
- Mobile Hauptcontainer verwenden `overscroll-behavior-y: contain`, damit kein
  unbeabsichtigter Pull-to-refresh-Konflikt entsteht.
- Dialoge verwenden bei verfügbarer Unterstützung `100dvh`; die virtuelle Tastatur
  darf Fokusfeld, Fehlertext und Hauptaktion nicht verdecken.
- Sticky Topbar, lokale Navigation und Aktionsleisten folgen der Reihenfolge
  Topbar → Bereichsnavigation → lokaler Inhalt. Sprungziele nutzen `scroll-padding`.
- Mobile 3D- und Canvas-Flächen verwenden reduzierte DPR/Geometrie und zeigen bei
  deaktiviertem 3D weiterhin Titel, Status, Erklärung und Navigation.
- Offline-Zustände werden durch `OfflineBanner` sichtbar. Ein PWA-Hinweis darf nur
  nach wiederholter Nutzung, nie modal und höchstens einmal pro Version erscheinen.

## 20. Bild-, Icon- und Font-Strategie

- UI-Schriften kommen aus dem System-Stack; keine render-blockierenden externen
  Font-CDNs. Serifenschriften verwenden installierte System-Fallbacks.
- Rasterbilder werden in der tatsächlich benötigten Auflösung als WebP/AVIF
  ausgeliefert; `width` und `height` oder `aspect-ratio` verhindern Layoutsprünge.
- SVG/Lucide ist Standard für funktionale Icons. Dekorative Bilder erhalten leeren
  Alt-Text; informative Bilder einen konkreten deutschen Alt-Text.
- Bilder unterhalb des ersten Viewports laden lazy. Hero- oder Canvas-Fallbacks
  dürfen eager laden, wenn sie den LCP bilden.
- Externe Medien brauchen einen sichtbaren Offline-/Fehlerzustand und dürfen die
  Grundnavigation nie blockieren.

## 21. Effekt-Intensitäten, Seiten-Grundtypen und Topbar (Nutzerauftrag 2026-09-12)

Der Auftrag „komplette UX/UI-Verbesserung" hat drei Festlegungen ergänzt. Sie
ersetzen keine bestehende Regel, sondern machen sie durchsetzbar.

### 21.1 Drei Intensitäten statt konkurrierender Effekt-Systeme

Atmosphäre, Aurora, Parallax, Signaturen und Bereichs-Szenen wurden bisher
unabhängig geschaltet und konkurrierten um Aufmerksamkeit. Verbindlich sind
jetzt genau drei Stufen, gesetzt als `data-red-effects` an der Shell:

| Stufe | Wirkung |
|---|---|
| `minimal` | keine Ambient-Ebene, kein Backdrop-Blur, maximale Lesbarkeit |
| `red` | eine ruhige Bereichs-Ebene, dezente Tiefe — **Standard** |
| `cinematic` | volle Atmosphäre inklusive Signatur und Parallax |

Die Stufe ist keine neue Einstellungsquelle: `app/src/settings/visualIntensity.ts`
leitet sie aus `redLook` und `atmosphaere` ab und schreibt in dieselben Quellen
zurück. Der Nutzer wählt sie unter Einstellungen → Aussehen → Visuelle Intensität;
die Feineinstellungen bleiben erhalten.

Es wird immer **höchstens eine** Ambient-Ebene gerendert (§18).
`prefers-reduced-motion` nimmt Bewegung, nicht die Farbwelt: CSS-only-Szenen
bleiben sichtbar und pausieren.

**Lazy nur für schwere Ebenen.** Canvas-Szenen (Gargantua, Space-Signatur) werden
lazy geladen; die leichten CSS-Ebenen bleiben statisch. Grund ist gemessen: Sind
auch sie lazy, suspendiert die Shell im Standardpfad und rendert erneut — der
3D-Bereichsstart baut seinen WebGL-Kontext dann bei jedem Durchlauf neu auf
(12 Kontexte statt 1, rund +800 ms Total Blocking Time). Wer hier etwas lazy macht,
prüft danach `npm run test:web-vitals` im verschränkten A/B gegen `main`.

### 21.2 Fünf Seiten-Grundtypen

Neue und angefasste Modulseiten verwenden `components/standard/RedPage`:
`overview` · `workspace` · `detail` · `data` · `immersive`. Breite, Rhythmus,
Kopfzeile und Abschnittslogik kommen von der Variante. Dazu gehören
`RedPageSection` (Überschrift + Linie, kein Rahmen), `RedPageGrid`,
`RedPagePanel` (genau ein Objekt, nie geschachtelt) und `RedPageMetric`.
Kein Modul erfindet dafür eine eigene Layout-Sprache.

### 21.3 Topbar und Sidebar

- Die Topbar hat vier Aufgaben: Suche, Schnellerfassung, Hinweise, Profil.
  Keine zweite Hauptnavigation, kein Dauerstatus-Text.
- Die Sidebar zeigt die elf Produkt-Apps in fünf Gruppen
  (`app/src/app/shell/navigationGroups.ts`). Die technische Domänen-Struktur
  bleibt unverändert; jede Domäne steht in genau einer Gruppe.
- Unterfunktionen erscheinen erst im jeweiligen Bereich.

### 21.4 Token-Regel (wichtige Falle)

Eine Custom Property mit `var()` wird dort aufgelöst, **wo sie deklariert ist**.
Ein Alias wie `--red-surface-2: var(--red-bg-2)` auf `:root` friert deshalb den
dunklen Wert ein und bricht im hellen Theme und in jedem Block, der `--red-bg-*`
tiefer im Baum neu setzt (z. B. der Einzel-App-Modus). Module verwenden deshalb
`--red-bg-*`, `--red-text-*` und `--red-border*` **direkt**. Neue Tokens sind nur
erlaubt, wenn sie themeunabhängig sind (Motion, Fokus, Touch, Breiten, Tiefe).

### 21.5 Kontrast wird gemessen, nicht geschätzt

Kontraste werden an echten Bildschirmpixeln geprüft, nicht aus CSS abgeleitet:
halbtransparente Ebenen über dunklem Grund ergeben sonst falsche Werte. Im hellen
Theme lagen Sekundär- und Metatexte dadurch bei 3,7:1; die Tokens
`--red-text-secondary`/`--red-text-muted` wurden entsprechend nachgezogen.
Laufendes Gate: `npm run test:ux` sowie `npm run test:redesign-quality`.

## 22. Nocturne — der Redion-Stil als Grundsprache (Nutzerauftrag 2026-09-12)

Ausdrücklicher Nutzerauftrag: BABAT RED soll aussehen wie **Redion**. Nach §12
wird eine dauerhafte Richtungsänderung zuerst hier festgehalten — das ist dieser
Abschnitt. Er ersetzt die warme Graphit-Elfenbein-Fläche als Grundsprache; die
Abschnitte 13 (Bereichs-Welten) und 21 (Intensitäten, Grundtypen) gelten weiter.

### 22.1 Was übernommen wird

**Die Flächen (Nocturne).** Näher an Schwarz, ruhiger, Ränder aus Licht statt
aus Grau:

| Rolle | dunkel | hell |
|---|---|---|
| tiefer Grund | `#0f1012` | `#f4f4f2` |
| Grundfläche | `#141414` | `#fbfbfa` |
| Fläche | `#1a1a1a` | `#ffffff` |
| gehobene Fläche | `#202020` | `#f7f7f5` |
| berührt | `#2d2d2d` | `#efefee` |
| Linie ruhig / tragend | `rgba(255,255,255,.08)` / `.12` | `#f1f1ef` / `#e9e9e7` |
| Text / gedämpft / Beiwerk | `#f2f2f2` / `#a7a7a7` / `#8c8c8c` | `#37352f` / `#55534d` / `#66655f` |

Durchscheinende Ränder statt fester Grauwerte: Ein Grauwert stimmt auf genau
einer Fläche; dieselbe Linie auf einer Karte ist zu dunkel oder zu hell.

**Die Haltung.** Ruhig, textlastig, feine Linien statt Kästen, fast keine
Schatten, kleine Radien (6 · 8 · 12), viel Weissraum am Rand und wenig
innerhalb dichter Flächen. **Keine Farbverläufe — nirgends.** Kein
Backdrop-Blur in der Schale.

**Die Schrift.** Abschnittsnamen werden **normal geschrieben**, nicht als
gesperrte Versalien: 11,5–14px, Gewicht 600, `letter-spacing: .3px`.
Gesperrte Grossbuchstaben sind lauter als der Inhalt darunter.

**Die Masse.** Seitenleiste 240px (eingeklappt 60), Topbar 54px, Navigationszeile
30px hoch mit 5px/8px Polster und Radius 6. Bewegung in vier Stufen
(80 · 140 · 200 · 320 ms) mit **einer** Kurve `cubic-bezier(.2,.8,.3,1)`:
zwei Beschleunigungen nebeneinander wirken wie zwei Programme.

### 22.2 Akzent und Schale (Nachtrag: vollständige Übernahme)

Der erste Schritt behielt BABAT-Rot als Akzent. Auf ausdrückliche Nachforderung
(„mache komplett wie Redion") ist jetzt auch die Farblogik übernommen:

- **Violett ist der Akzent des INHALTS.** Zwei Rollen, zwei Werte: Fläche
  `#6d4aff` (3,57:1, reicht für ein Bedienelement), Tinte `#9b87ff`
  (6,41 auf dem Grund, 5,67 auf der Karte). Wer für Text `--red-brand`
  statt `--red-brand-ink` nimmt, fällt auf der Karte auf 3,16 zurück.
- **Gold ist die Farbe der SCHALE.** Reiter, Kanten, Fokusringe.
  `--red-gold` #d8b767 als Fläche und Tinte, `--red-gold-bright` als
  Hervorhebung, `--red-gold-deep` als Rahmen. Im Hellmodus kann Gold nicht
  sich selbst sein (2,26:1 auf Weiss) — dort gilt `--red-gold-ink`.
- **Rot ist wieder frei für das Unwiderrufliche.** Genau das war Redions
  Begründung: Ist Rot Akzent und Gefahr zugleich, sieht „Speichern" aus wie
  „Löschen".

Die elf Bereichs-Welten aus §13 sind **nicht entfernt**. Der Gemischt-Modus
bleibt in den Einstellungen wählbar und behält seine Bereichsfarben; nur der
Vorgabewert ist umgedreht, weil Redions Akzent EIN Violett über die ganze App
ist. Die Bereichsfarben je Symbol im Dock bleiben unverändert sichtbar.

### 22.3 Die Bereichs-Welten in der neuen Grundsprache

Die Welten bleiben, treten aber zurück: In der Standardstufe „RED" liegt die
Bereichs-Ebene bei 16 % statt 46 %, Korn und Raster sind aus. Im **Hellmodus
ist sie ganz aus** — ein dunkler Schleier über Weiss macht die Fläche grau und
kostet den Text seinen Kontrast. Wer die volle Welt will, wählt „cinematic".

### 22.4 Wo der Stil steht

`app/src/app/shell/red-shell-2031.css` trägt die Farbwerte,
`app/src/app/shell/red-design-system.css` die Haltung, die Masse und die
Überschreibungen der älteren Graphit-Flächen. Beide laden nach
`RedOsShellV2.css` und `RedLivingGraphite.css`.


## 23. Der untere Bereich ist geschützt (Nutzerauftrag 2026-09-12)

Dock und Bottom-Navigation haben eine eigene, gewachsene Bewegungssprache:
Anheben auf `-9px` mit Skalierung `1.22`, der leuchtende Punkt unter dem
aktiven Symbol, die Glasfläche, und je Symbol die Farbe seines Bereichs.

**Diese Bewegung wird nicht ersetzt.** Ausdrückliche Ansage des Nutzers. Neue
Bewegungen dürfen dort ergänzt werden, müssen sich aber mit der bestehenden
VERBINDEN — der Hub bleibt in jedem Zustand enthalten:

| Ergänzung | wie sie sich verbindet |
|---|---|
| Druckpunkt | `translateY(-9px) scale(1.08)` — federt im Hub, statt ihn aufzugeben |
| Nachbarschaft | Nachbarn des berührten Symbols heben auf `-4px` mit |
| Einzug | die Leiste kommt beim Erscheinen von unten herein |
| Atmender Punkt | der aktive Punkt pulst langsam, statt still zu stehen |

Eine allgemeine Regel, die `button` in der ganzen Shell trifft, überschreibt
den Dock sonst still — gemessen hat ein globaler Übergang seine 0,18 s auf
0,08 s heruntergezogen. Der Schutzblock steht deshalb am **Ende** von
`red-design-system.css`: Wer dort oben etwas Globales ergänzt, sieht unten
nach, ob der untere Bereich getroffen wird.

## 24. Ordnung: ein Maß für jede Seite (Welle „klare Ordnung")

Vor dieser Welle wurde über 63 Module gemessen, wie eine Modulseite beginnt.
Das Ergebnis war der Beleg für die Unruhe:

| Merkmal | vorher | jetzt |
|---|---|---|
| Titelgrößen | 7 (16/20/24/38/40/44/60 px) | 2 (Seitentitel 24, Abschnitt 18) |
| Schriften im Titel | 2 (Inter + Georgia) | 1 (Inter) |
| Strichstärken | 5 (500/600/650/680/800) | 2 (650 / 620) |
| Titel-Oberkante | 120…234 px | 120…209 px |
| Inhaltsbreiten | 23 (420…1180 px, je Modul frei) | 3 (schmal 640 · standard 880 · weit 1120) |

**Die drei Breiten** stehen als Token in `red-design-system.css`
(`--red-b-schmal`, `--red-b-standard`, `--red-b-weit`) und werden von den
Modulseiten über den Inline-Stil `maxWidth: "var(--red-b-…)"` gezogen. Wer eine
vierte Breite braucht, ändert den Token — nicht das Modul.

**Keine Karte in der Karte.** Es gibt genau eine Kartenebene. Was darin liegt,
ist Inhalt: kein zweiter Rahmen mit eigenem Schatten und eigenem Verlauf. Die
innere Karte bleibt sichtbar und anklickbar, sie hört nur auf, sich als eigene
Ebene auszugeben.

**Diese Ebene entfernt nichts.** Kein Titel, kein Hero, keine Grafik und kein
Text verschwindet — nur Größe, Schrift, Strichstärke, Abstand und Kante werden
überall dieselben.

## 25. RED Quiet Shell — fünf Wege (Master-Auftrag Stufe A)

Die permanente Navigation zeigt **fünf** Wege, auf Desktop wie mobil:

```
Heute · Lernen · Wissen · Körper · Mehr
```

`app/src/app/shell/quietAreas.ts` ist die einzige Quelle. Jeder der zwölf
gewachsenen Bereiche wohnt in genau **einem** Weg (Test deckt das ab):

| Weg | gewachsene Bereiche |
|---|---|
| Heute | home, calendar |
| Lernen | learning |
| Wissen | brain, documents, projects |
| Körper | health |
| Mehr | finance, universe, ai, tools, settings |

**Es verschwindet nichts.** Alle 263 Module bleiben erreichbar: über ihren Weg,
über „Mehr" (App-Bibliothek mit Kategorien, Suche und Favoriten), über die
globale Suche und über ihren alten Deep-Link. Routing, TabIds und Registry sind
unangetastet — die Quiet Shell ist eine Anzeigeschicht.

**Schrittweise Offenlegung:** „Mehr" hat selbst keine zweite Ebene. Wer von dort
eine App öffnet, sieht deren eigene Abschnitte und deren Namen im Pfad.

**JARVIS** sitzt als fünfter Platz im Band und öffnet mit `Strg/⌘ + J` ein
Panel — kein Bereich, kein Dashboard. Er führt aus, was er versteht
(`jarvisIntents.ts`), sucht sonst lokal über den `KernelSearchService` und sagt
ehrlich, wenn er etwas nicht versteht. Tresor, Intima und das private Tagebuch
bleiben ausgeschlossen.

## 26. Der Hellmodus ist kein Nachgedanke

`wow.css` trug bis zu dieser Welle nur eine dunkle Palette: `--wow-ink` #f4f6fb
und `--wow-muted` #aab4c4 — zwei Werte, die die Schrift von über 47 Modulen
tragen. Im Hellmodus stand damit fast weisse Schrift auf weissem Grund.
Gemessen, nicht geschätzt:

| Stelle | vorher | jetzt |
|---|---|---|
| Finanzen „Geldfluss im Blick" | 1,05 : 1 | über AA |
| Finanzen Reiter „Tabelle" | 1,16 : 1 | über AA |
| Lexis „Heute fällig" | 1,30 : 1 | über AA |
| Lexis Ringzahl | 2,07 : 1 | über AA |

Drei Regeln daraus:

1. **Jede Marke, die Schrift färbt, braucht eine helle und eine dunkle
   Fassung.** Eine Farbe ohne Gegenstück ist ein Fehler, der erst im anderen
   Thema sichtbar wird.
2. **Status ist Schrift, nicht Fläche.** `--red-ink-gut`, `--red-ink-warn`,
   `--red-ink-schlecht`, `--red-ink-info` stehen an EINER Stelle. Vorher waren
   dieselben vier Bedeutungen als feste Hex-Werte in 86 Dateien verstreut
   (176 Stellen).
3. **Farbregeln mit `!important` müssen ihr Thema nennen.** Die Dunkel-Regeln in
   `RedLivingGraphite.css` tragen jetzt `:not([data-theme-mode="hell"])`; die
   hellen Entsprechungen stehen in `red-design-system.css`.

Nachgewiesen an **30 Modulen in beiden Themen**: keine Stelle unter WCAG AA.
Messung durch echte Pixel/Computed-Styles mit Alpha-Überlagerung — `color-mix()`
liefert `color(srgb 0.51 …)` mit Werten von 0 bis 1, nicht 0 bis 255, und
halbtransparente Flächen müssen überlagert werden. Wer das übersieht, misst
Fehlalarme statt Fehler.

## 27. Erst die Aufgabe, dann die Werkzeuge (Nutzerauftrag 2026-09-13)

Weniger gleichzeitig sichtbar, ohne Funktionen zu entfernen:

- Startseite: „Mein Tag“ zeigt Termine, Fokus und Lernen. „Überblick“ enthält
  Körper, Finanzen und zusätzliche Schnellzugriffe; dieselben Daten und
  gespeicherten Ein-/Ausblendewünsche bleiben erhalten.
- Mobile Bereichsnavigation: ein beschrifteter aufklappbarer Wechsler statt
  einer ständig sichtbaren horizontalen Reihe. Auswahl schliesst ihn,
  Escape schliesst mit Fokus am Auslöser.
- „Mehr“: Kategorien vor App-Kacheln. Die Suche durchsucht weiterhin alle
  Registry-Einträge, weitere Ergebnisse sind ausdrücklich nachladbar.
- Lernstart: eine Hauptaktion, zwei Fach-Einstiege. Weitere Lernwege,
  Fortschritt und Raumansicht werden bewusst geöffnet.
- Schule: eine benannte Ansichtsauswahl hält alle neun Arbeitsweisen bereit.
  Fach- und Semesterformulare erscheinen erst nach dem Öffnen.

Gemeinsames Muster: `components/standard/RedDisclosure` verwendet native
Details/Summary-Semantik, bestehende Tokens und Reduced Motion. Keine neuen
Datenmodelle und keine eigene parallele Anwendung. Die 3D-Raumansicht bleibt
als auswählbare Darstellung erhalten und startet nicht automatisch.

## 28. Bewegung erklärt den Wechsel (2026-09-13)

`components/standard/RedMotion.css` bündelt kurze Inhaltsübergänge für
RedDisclosure, Bibliothekskategorien und mobile Bereichsauswahl. Bestehende
Tokens: 80 ms Druckreaktion, 140 ms Zustandswechsel, 200 ms Eintritt;
nur transform/opacity animieren. Keine Dauerschleifen, keine neuen Abhängigkeiten.
Das Hauptdock behält seine eigene bestehende Bewegung.

Der Indikator zwischen „Mein Tag“ und „Überblick“ gleitet per transform;
keine animierte Breite. Sheets erscheinen mobil von unten, am Desktop mit
kleinem Fade/Scale. Ihre Fläche bleibt neutral, ohne Vollbild-Blur.
Reduced Motion, Minimal und Energiesparen schalten diese neuen Bewegungen ab.

In „Mehr“ ist über native details/name-Gruppierung höchstens eine Kategorie
gleichzeitig geöffnet (Browser ohne diese Unterstützung können mehrere öffnen).
App-Ziele bleiben erreichbar; Icon und Beschriftung haben getrennte Rasterspalten.
Der Fokus-Loop berücksichtigt Summary, nicht versteckte Kinder geschlossener
Details. Escape gibt den Fokus zurück; Sucheingabe behält ihn bei Render-Updates.

Nachweis: `tools/e2e/quiet-motion.mjs`, fünf isolierte Browserprofile mit
Desktop/Mobile, Hell/Dunkel und den drei Bewegungspräferenzen; Screenshots
unter `artifacts/quiet-motion/`. Keine Behauptung einer physischen Geräteabnahme.

## 29. Wissen beginnt bei der Notiz (2026-09-19)

Der Wissenseinstieg verwendet RedPage, RedPageSection und RedPageMetric:
Erfassen, Notizen/Dokumente und die letzten Einträge stehen zuerst. Die zwölf
Wissenswerkzeuge, Kennzahlen/Themen und Obsidian-Verwaltung liegen in benannten
RedDisclosure-Gruppen. Alle bisherigen Ziele bleiben erreichbar; „Zuletzt“
öffnet weiterhin die Notizliste und nennt dies im zugänglichen Button-Namen.

RedDisclosure meldet optional seinen nativen Öffnungszustand. Die BrainPulseMap
wird nur bei geöffneter Netz-Ansicht montiert und beim Schliessen abgebaut;
ihr bestehendes Cleanup stoppt damit die Animationsschleife. Andere Inhalte
bleiben montiert: Filtereingaben und vorhandene Sync-Funktionalität bleiben erhalten.

Die Notizoberfläche bietet eine beschriftete Auswahl für alle fünf Ansichten.
Ordner/Tags und Schreibkalender sind aufklappbar; die Notizliste und der Editor
erhalten den Platz der früheren permanenten dritten Spalte. Verwaltung und
Hinweise auf unverknüpfte Notizen folgen unter der Arbeitsfläche. Neue Notizen
öffnen aus jeder Ansicht den Editor; mobile Auswahl scrollt ihn ohne Animation
in Sicht. Keine Änderung am Notiz-Datenmodell oder an Import-/Exportdiensten.

Hell-/Dunkel-Farben der Kennzahlen und Analyse verwenden dieselben Tokens wie
die übrige Oberfläche. Nachweis: `quiet-knowledge.mjs` mit sechs Bildschirm-
Profilen, synthetischen gespeicherten Notizen, zwölf Werkzeugen, fünf Ansichten,
Editorwechsel, aufklappbaren Filtern und Graph-Lebenszyklus.

## 30. Dokumente zuerst, Verwaltung bei Bedarf (2026-09-20)

Die Dokumentübersicht zeigt Bibliothek, PDF-Werkzeuge und die letzten Dateien.
Speicherzahlen und zusätzliche Ziele sind aufklappbar. Die bisherige Raumansicht
bleibt explizit auswählbar, mit Rückweg zur ruhigen Übersicht. Übersicht und
Bibliothek lesen dieselbe bestehende Metadatenquelle über useDokumenteMeta;
kein zweiter Speicher und kein Rückgriff auf eine veraltete Legacy-Liste.

Die Bibliothek verwendet einfache Dateizeilen statt Einzelkarten. Suche und
Hinzufügen stehen zuerst; Filter, Sortierung und Speicherzahlen folgen in
RedDisclosure. Ein aktiver Tag bleibt auch bei geschlossenen Filtern sichtbar
und entfernbar. Upload und Dateiaktionen nutzen BottomSheet, mit optionalen
Tags/Notizen und mindestens 44 px hohen Controls. Abgebrochene Upload-Dialoge
behalten den eingegebenen Entwurf. Datei-Löschung verlangt weiterhin Bestätigung.

PDF/Bild/Text-Vorschauen liegen als Portal über der gesamten App, nicht nur im
Inhaltsbereich. Dokumentpapier bleibt weiss auf dunklem Leserahmen. Schliessen,
Escape und Fokus-Rückgabe sind angebunden; asynchrone Vorschau-Ergebnisse werden
nach Schliessen/Unmount ignoriert. Der bestehende native PDF-Viewer bleibt erhalten:
dies ist keine neue PDF-Ink-Engine und keine Zusicherung zur internen Tastatursteuerung
des Browser-PDF-Viewers. Originaldateien werden nicht umgeschrieben.

Portale teilen die Hell-/Auto-Farb-Tokens der Shell. Bewegung verwendet die
bestehenden kurzen Fade-/Press-Tokens; Reduced Motion, Minimal und Energiesparen
schalten die neuen Effekte aus. Keine neuen Schriften, Frameworks oder Abhängigkeiten.
Der Redesign-Leitfaden beeinflusst hier Hierarchie, reduzierte Container und Zustände;
die verbindlichen Red-Farben und Systemschrift bleiben massgeblich.

Nachweis: tools/e2e/quiet-documents.mjs, sechs isolierte Bildschirmprofile mit
synthetischem Text, PNG und PDF. Import, Filter, Sortierung, Portal-Thema,
Vollbildgrenzen, Fokus, bytegleicher PDF-Download, abgebrochene Löschung und
gemeinsame Metadaten geprüft. Screenshots unter artifacts/quiet-documents/.

## 31. Suche und Erfassung als Systemoberflächen (2026-09-20)

Die zentrale Suche verwendet die vorhandenen neutralen Hell-/Dunkel-Flächen
statt einer fest dunklen Fläche mit Vollbild-Blur. Zweizeilige Treffer haben
mindestens 64 px Höhe, getrennte Titel-/Detailzeilen und eine aktive Fläche
plus Öffnen-Pfeil. Bereichskennzeichnung, Suchverlauf, lokale Suche, globale
Inhaltssuche und alle bestehenden Befehle bleiben erhalten.

Eintritt: 200 ms Fade mit 8 px Versatz und Scale .985; Auswahlpfeil: 140 ms;
Druckpunkt: 80 ms. Bestehende Red-Kurve, kein Bounce und keine Endlosschleife.
Mobil bleibt die Suche bildschirmfüllend. Pfeiltasten halten den ausgewählten
Treffer im sichtbaren Ausschnitt. Enter gehört nur im Eingabefeld zur Suche;
andere Controls behalten ihre eigene Tastaturaktion. Gemeinsamer Fokus-Loop,
Fokus-Rückgabe, Scroll-Sperre und IME-Kompositionsschutz sind angebunden.

Die Schnellerfassung zeigt Aufgabe, Notiz, Termin und Foto/Dokument zuerst.
Sechs weitere Erfassungsarten stehen unter „Weitere Einträge“. Die Auswahl
bleibt während der Formulare montiert: der aufgeklappte Bereich und die
Eingaben bleiben beim Wechsel zurück erhalten; der Fokus kehrt zur gewählten
Aktion zurück. Das bisherige Verhalten beim vollständigen Schliessen bleibt.
Auswahl/Formular erscheinen mit 6 px Fade-Übergang. Der mobile Plus-Knopf
verwendet die Akzentfläche und bleibt auch bei Hover/Druck horizontal zentriert.
Dock und Bottom-Navigation behalten ihre eigene bestehende Choreografie.

Reduced Motion, Minimal und Energiesparen unterdrücken die neuen Bewegungen.
Keine Änderungen an Erfassungsdiensten, gespeicherten Inhalten oder Berechtigungen.
Der Redesign-Leitfaden beeinflusst die Gruppierung und ruhigeren Flächen, nicht
die verbindliche Schrift-/Farbwahl. Nachweis: quiet-command-capture.mjs mit sieben
Desktop/Tablet/Mobile- und Bewegungskonfigurationen; 14 synthetische Screenshots
unter artifacts/quiet-command-capture/.

## 32. Hinweise und Tastaturhilfe sind ruhige Systemoberflächen (2026-09-25)

Benachrichtigungen sind eine konzentrierte Liste, keine Sammlung gleichwertiger
Karten: Zuerst erscheinen acht ungelesene Hinweise, weitere Einträge werden
explizit nachgeladen. Die Segmentauswahl trennt „Alle“ von „Warnungen“, ohne eine
zweite Datenquelle zu erzeugen. Ein Klick markiert nur den vorhandenen Datensatz
als gelesen; er löscht ihn nicht. „Alle als gelesen markieren“ erklärt seinen
Geltungsbereich vor dem Ausführen. Scheitert eine lokale Speicherung, bleibt das
Sheet offen und meldet den Fehler mit einer zugänglichen Live-Fehlermeldung.

Die sichtbare Kürzelhilfe existiert genau einmal als gemeinsames BottomSheet.
Die zentrale Shell zeigt die täglichen Wege und Fensteraktionen; seltene Ziele
stehen bewusst hinter „Weitere Ziele“. Die ergänzende globale Kurzbefehlslogik
führt nur noch nicht kollidierende Ziele aus. Dadurch öffnen `?`, Escape,
Focus Trap und Fokus-Rückgabe keine konkurrierenden Dialoge. Alle Ziele,
Routen und die Befehlspalette bleiben erhalten.

Listen treten mit dem bestehenden 200-ms-Token ein, der Segmentindikator mit dem
140-ms-Zustandstoken. Keine Vollbild-Blur-Fläche und keine Dauerschleife.
Reduced Motion, Minimal und Energiesparen lassen die neuen Bewegungen aus.
Nachweis: `tools/e2e/quiet-notifications.mjs` mit sieben isolierten
Desktop-/Tablet-/Mobil- und Bewegungsprofilen. Es verwendet ausschließlich
synthetische lokale Testhinweise und prüft Paging, Filter, Schreibfehler,
Wiederholung, Persistenz ohne Löschung, eine einzige Kürzelhilfe sowie
Tab-/Shift-Tab-/Escape-Fokus. 21 Screenshots liegen unter
`artifacts/quiet-notifications/`.

## 33. Einstellungen beginnen mit einer klaren Auswahl (2026-09-26)

Der Systemeinstieg verwendet RedPage mit drei direkten Zielen: Erscheinungsbild,
Bedienung/Sprache und Daten/Sicherung. Geräte, Diagnose, Module, Datenschutz und
Tresor stehen unter „Weitere Bereiche“. Die bestehende räumliche Übersicht bleibt
dort ausdrücklich auswählbar und wird erst beim Öffnen montiert; der Rückweg baut
die Szene wieder ab. Profilname und Sicherung öffnen die tatsächlich zuständigen
bestehenden Formulare. Der Sprungmarker aus Systemhinweisen erreicht die Kategorie
in RedSettings, die ihn bereits verwaltet und entfernt.

Der Status benennt ausdrücklich den Backup-Export: settings.lastBackup belegt den
Exportzeitpunkt, nicht die separaten automatischen Snapshots. Ungültige und zukünftige
Zeitpunkte werden nicht als aktuell dargestellt. Keine zusätzliche Datenhaltung.

Zeilen und Zustandswechsel verwenden die bestehenden 80/140/200-ms-Tokens.
Reduced Motion, Minimal und Energiesparen deaktivieren neue Bewegung. Mobile
Aktionen erhalten mindestens 44 px Treffhöhe und Scroll-Abstand zur Schnellerfassung.
Die lokal begrenzte CSS-Ausnahme überschreibt die ältere Shell-Regel mit 40 px;
Dock und globale Navigation bleiben unberührt.

Browsernachweis: tools/e2e/quiet-settings.mjs mit sieben isolierten Darstellungs-
und Bewegungsprofilen; aktuelle, alte, fehlende, ungültige und zukünftige Exportdaten,
echte Routen, mobile Bedienung, Raumansicht und System-Sprungmarker. Testdaten sind
synthetisch. Screenshots: artifacts/quiet-settings/.

Die eigentliche Bedienungsansicht beginnt mit der Suche über alle Kategorien.
Auf Desktop steht die Kategorienliste neben dem Formular, auf schmalen Ansichten
ersetzt eine beschriftete Auswahl die lange horizontale Leiste. Einstellungen
bleiben in ihren bestehenden Gruppen und verwenden dieselben Handler.
Favoriten, Schnellschalter, Setup-Profile, Empfehlung, Kategorienreihenfolge und
Änderungsverlauf sind einzelne RedDisclosure-Gruppen unter dem Formular.
Ein offener Profilentwurf bleibt beim Einklappen erhalten. Suchtreffer bleiben
kategorieübergreifend; leere Suche kehrt zur zuvor gewählten Kategorie zurück.
Kategoriewechsel erhalten einen kurzen Fade/Versatz und einen sichtbaren
Auswahlmarker; die drei Bewegungspräferenzen schalten neue Effekte ab.
Zusätzlicher Nachweis: tools/e2e/quiet-settings-controls.mjs, mit synthetischem
Theme-Wechsel, Favorit, Setup-Profil, Reihenfolge und Suche. Screenshots liegen
unter artifacts/quiet-settings-controls/.
