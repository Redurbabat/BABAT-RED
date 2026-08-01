# RED Visual Standard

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
- Das Profil ist ein fester Bedienanker unten rechts. Bereichswechsel liegen nur dort.
- Im Einzel-App-Modus bleibt die interne Navigation der aktiven Domäne vollständig
  sichtbar; globale Bereiche werden ausgeblendet und durch den Route-Guard gesperrt.
- Favorisierte Bereichs-Apps stehen im Wechsler immer vor Verlauf und Gesamtkatalog.
- Die genaue Interaktions- und Speicherlogik steht in
  `docs/design/RED_APP_NAVIGATION.md`.
