# 💡 Ideen-Universum: Design

Stand 2026-07-10 · **500 Ideen** für UI/UX, Look & Feel, Motion und Themes in BABAT RED — verteilt auf 10 Kategorien à 50.
Alle Ideen sind additiv zum bestehenden Wow-Baukasten (AuroraBackground, TiltCard, GlowRing, RedLook v2, Presets, Space-Signaturen etc.) gedacht: CSS/Canvas-first, lokal-first, keine schweren Dependencies.
Format je Zeile: `NNN | Titel — Nutzen | Aufwand (S=Stunden, M=Tage, L=Wochen) | Label`.

## 1. Kern-Funktionen: Design-System & Layout (001–050)

001 | Design-Tokens als CSS-Custom-Property-Katalog — alle Farben/Radien/Schatten/Abstände in einer tokens.css mit sprechenden Namen, damit jedes Modul dieselbe Sprache spricht | M | Kern
002 | Spacing-Skala 4/8/12/16/24/32 als Utility-Klassen — beendet Pixel-Wildwuchs zwischen Modulen und macht Layouts sofort ruhiger | S | Kern
003 | Typo-Skala mit clamp() — Schriftgrößen skalieren fluid zwischen Handy und Desktop ohne Breakpoint-Sprünge | S | Kern
004 | Eigener Paletten-Editor — Nutzer mischt Primär/Akzent/Flächen-Farben mit Live-Vorschau und speichert sie als eigenes RedLook-Preset | M | Kern
005 | Kontrast-Wächter im Paletten-Editor — berechnet WCAG-Kontrast live und warnt bei unlesbaren Kombinationen, bevor sie gespeichert werden | S | Kern
006 | Elevation-System mit 5 Schatten-Stufen — Karten, Dialoge und Menüs bekommen konsistente Tiefe statt individueller box-shadows | S | Kern
007 | Information-Density-Modus „Kompakt/Normal/Luftig" — ein data-Attribut skaliert Padding und Zeilenhöhen global, für Power-Nutzer vs. Ruhe-Sucher | M | Kern
008 | Karten-Anatomie-Standard (Kopf/Body/Fuß/Aktionen) — eine StandardCard-Klasse, damit alle 30+ Module dieselbe Kartenstruktur haben | M | Kern
009 | Leerraum-Regel „max. 72ch Textbreite" — lange Texte (Notizen, Handbuch) bekommen eine Lesespalte statt Vollbreite-Bandwurm | S | Kern
010 | Icon-Set-Vereinheitlichung — Emoji-Icons durch ein konsistentes Stroke-Icon-Set (inline SVG, selbst gepflegt) ersetzbar per Look-Schalter | L | Kern
011 | Zwei-Spalten-Master-Detail-Layout-Primitive — Liste links, Detail rechts, auf Mobile als Stack mit Zurück-Geste; einmal bauen, überall nutzen | M | Kern
012 | Sticky-Aktionsleiste unten in Formularen — Speichern/Abbrechen bleibt beim Scrollen sichtbar, kein Suchen des Buttons mehr | S | Kern
013 | Empty-State-Baukasten — Komponente mit Illustration + 1 Satz + primärer Aktion, damit leere Module einladen statt tot wirken | M | Kern
014 | Skeleton-Loader-Standard — schimmernde Platzhalter in Kartenform während Lazy-Chunks laden, statt weißem Flackern | S | Kern
015 | Formular-Grid mit label-über-Feld-Standard — einheitliche Feldabstände und Fehlertexte unter dem Feld in allen Modulen | M | Kern
016 | Inline-Validierungs-Sprache — Fehlertexte immer im Muster „Was ist falsch + wie beheben", rot nur am Feld statt Alert-Boxen | S | Kern
017 | Seiten-Kopf-Standard mit Kontext-Zeile — jedes Modul zeigt Icon, Titel, 1-Satz-Zweck und Primäraktion an identischer Position | S | Kern
018 | Responsive Karten-Grid mit auto-fill/minmax — Karten füllen jede Bildschirmbreite ohne manuelle Breakpoints pro Modul | S | Kern
019 | Divider-Diät — Trennlinien systemweit durch Weißraum und Gruppierung ersetzen, nur noch 1 Divider-Ton aus Tokens | S | Kern
020 | Tabellen-Standard mit Zebra-Option und sticky Header — Finanzen/Noten/Inventar sehen gleich aus und bleiben beim Scrollen lesbar | M | Kern
021 | Chip/Badge-System mit 6 semantischen Farben — Status, Tags und Zähler überall in derselben Form- und Farbsprache | S | Kern
022 | Toast-Choreografie-Standard — max. 2 Toasts gestapelt, gleiche Position, gleiche Dauer, mit Undo-Slot statt wilder Meldungen | S | Kern
023 | Dialog-Größen S/M/L als Primitive — Bestätigung, Formular und Vollbild-Editor als drei feste Dialog-Layouts | M | Kern
024 | Fokus-Reihenfolge-Audit-Overlay (Dev-Modus) — zeigt Tab-Reihenfolge als nummerierte Punkte, um Layout-Fallen zu finden | S | Kern
025 | Seitenverhältnis-Klassen für Medien — Bilder/Videos in Karten bekommen feste ratios, kein Layout-Shift beim Laden | S | Kern
026 | „Eine Primäraktion pro Screen"-Regel + Audit — pro Ansicht nur ein gefüllter Button, Rest ghost/outline; visuelle Hierarchie sofort klarer | S | Kern
027 | Numerische Tabellenschrift (tabular-nums) — Beträge und Zeiten in Finanzen/Statistik stehen ziffergenau untereinander | S | Kern
028 | Truncation-Standard mit Tooltip — lange Titel enden einheitlich mit Ellipsis und zeigen den Volltext bei Hover/Longpress | S | Kern
029 | Grid-Debug-Overlay per Tastenkürzel — 8px-Raster einblenden, um Ausrichtungsfehler in Sekunden zu sehen | S | Kern
030 | Sektionen-Akkordeon-Primitive mit Merken — eingeklappte Bereiche pro Modul in localStorage, Layout bleibt wie verlassen | S | Kern
031 | Dichte-abhängige Zeilenaktionen — in Kompakt-Modus Aktionen hinter ⋯-Menü, in Luftig als sichtbare Buttons | M | Kern
032 | Farb-Rollen statt Farb-Namen — Tokens heißen surface/ink/accent/danger statt blau/rot, damit Themes gefahrlos tauschbar sind | S | Kern
033 | Landmark-Layout (header/main/aside/footer) systemweit — semantische Struktur als Basis für Screenreader und CSS-Zonen | M | Kern
034 | Karten-Hover-Standard aus einem Guss — eine einzige Hover-Definition (Lift+Schatten) für alle Karten statt fünf Varianten | S | Kern
035 | Seiten-Übergangs-Container — jede View mountet in denselben Fade/Slide-Wrapper, damit Wechsel überall gleich wirken | S | Kern
036 | Bild-Platzhalter mit dominanter Farbe — vor dem Laden zeigt die Fläche den Durchschnittston des Bildes (aus IndexedDB-Metadaten) | M | Kern
037 | Print-Stylesheet für Berichte — Lernstand, Finanz-Monatsbericht und Tagesplan drucken sauber ohne Nav und Effekte | M | Kern
038 | Zeilen-Höhen-Harmonie 1.5/1.35/1.2 — Fließtext, UI-Text und Zahlen bekommen feste line-heights aus Tokens | S | Kern
039 | Karten-Auswahl-Modus-Primitive — Longpress/Checkbox-Mehrfachauswahl mit einheitlicher Auswahl-Leiste (Löschen/Verschieben/Tag) | M | Kern
040 | Responsive Navigations-Schwellen dokumentiert im Code — ab welcher Breite Dock/Grid/Bottom-Bar greifen, als eine Konstanten-Datei | S | Kern
041 | Sub-Nav-Tabs mit Überlauf-Scroll + Kanten-Fade — viele Tabs (Lexis!) scrollen horizontal mit sichtbarem „da ist mehr"-Verlauf | S | Kern
042 | Inhalts-Maximalbreite pro Modultyp — Dashboards voll, Formulare 640px, Lesetexte 72ch; als drei Container-Klassen | S | Kern
043 | Farbige Modul-Akzentkante — jede Domäne färbt eine 3px-Kante an Karten/Kopf, Orientierung ohne Nav-Blick | S | Kern
044 | Gruppierte Einstellungen mit Suchfeld — Settings-Seiten bekommen eine filterbare Sektion-Liste statt langem Scrollen | M | Kern
045 | Undo-first-Muster statt Bestätigungsdialog — unkritische Aktionen sofort ausführen + 5s-Undo-Toast, weniger Klick-Bremsen | M | Kern
046 | Karten-Reorder per Drag mit Fallback-Pfeilen — Widgets/Listen sortieren per Ziehen, auf Touch zusätzlich ▲▼-Buttons | M | Kern
047 | Kontextleere-Diät im Kopfbereich — redundante Titel („Finanzen > Finanzen") automatisch zusammenfalten | S | Kern
048 | System-Schrift-Stack mit optionaler Premium-Schrift — lokal gebündelte Variable-Font als Look-Option, Fallback bleibt system-ui | M | Kern
049 | Zustands-Matrix je Komponente dokumentiert — hover/active/focus/disabled/loading für Button, Chip, Karte als lebende Styleguide-Seite im Settings-Bereich | M | Kern
050 | Design-Linter-Skript — prüft im Build auf Roh-Hexfarben und Ad-hoc-Schatten außerhalb der Tokens und meldet Verstöße | M | Kern

## 2. Automatisierung & AI: adaptives Design, KI-Theming (051–100)

051 | KI-Paletten-Generator aus Stichwort — „Herbstwald am Abend" → 5 Token-Farben via kiChat, mit Kontrast-Check vor Übernahme | M | AI
052 | Theme aus eigenem Foto — dominante Farben eines hochgeladenen Bildes (Canvas-Quantisierung, lokal) werden zur Palette | M | AI
053 | Nutzungs-Wärmekarte für Nav-Sortierung — meistgenutzte Module rücken (opt-in) automatisch nach vorne im Dock | M | AI
054 | Auto-Dichte nach Bildschirm — kleine Screens starten in Kompakt, große in Luftig, jederzeit überstimmbar | S | AI
055 | Fokus-Modus-Erkennung — bei langer Tipp-Aktivität in Notizen dimmt die App Nav und Effekte automatisch weg | M | AI
056 | KI-Look-Berater im RED-AI-Panel — beschreibt den aktuellen Look in Worten und schlägt 3 konkrete RedLook-Änderungen vor | M | AI
057 | Saison-Themes mit Datumsautomatik — Winter/Frühling/Sommer/Herbst-Paletten aktivieren sich (opt-in) am Stichtag | M | AI
058 | Wetter-getöntes Ambiente — wenn Atlas-Wetter an ist, tönt Regen die Flächen kühler, Sonne wärmer (subtile Token-Verschiebung) | M | AI
059 | Energie-adaptives Design — unter 20% Akku schaltet RedLook automatisch Effekte-Stufen runter und zeigt es ehrlich an | S | AI
060 | Lern-Streak-Färbung — bei aktiver Serie bekommt der Akzentton minimal mehr Sättigung, bei Riss wird er ruhiger | S | AI
061 | KI-Empty-State-Texter — leere Module erzeugen 1× einen persönlichen Motivationssatz aus dem Nutzerkontext (lokal cachebar) | M | AI
062 | Auto-Kontrast auf eigenen Hintergründen — App misst Helligkeit des Bild/Video-BGs pro Zone und wählt Text hell/dunkel je Zone | M | AI
063 | Tageszeit-Typografie — nachts minimal größere Schrift und wärmere Ink-Farbe für müde Augen (Erweiterung Adaptive UI, eigener Schalter) | S | AI
064 | KI-Theme aus Lieblingssong-Titel — Text-Prompt „Style wie <Song>" erzeugt Palette+Ecken+Effekt-Kombi als Preset-Vorschlag | M | AI
065 | Nutzungsmuster-Report „Dein Design-Jahr" — welche Looks/Presets wie lange aktiv waren, als hübsche Jahreskarte | M | AI
066 | Automatischer Reduced-Motion-Vorschlag — erkennt OS-Einstellung und bietet passenden Effekt-Stufen-Wechsel als Banner an | S | AI
067 | Adaptive Widget-Reihenfolge nach Tageszeit — morgens Heute-Widget zuerst, abends Reflexion/Statistik (opt-in, deterministische Regeln) | M | AI
068 | KI-Farbenblind-Simulator-Feedback — KI beschreibt, wie die eigene Palette für Deuteranopie wirkt, mit Fix-Vorschlag | M | AI
069 | Stimmungs-Theming aus Tagebuch-Emoji — heutige Stimmung (nur Emoji, kein Text!) darf den Aurora-Ton wählen, streng opt-in | M | AI
070 | Auto-Aufräum-Vorschlag fürs Dashboard — erkennt nie geklickte Widgets nach 30 Tagen und schlägt Ausblenden vor | M | AI
071 | Prompt-zu-Preset-Pipeline — KI-Antwort wird als valides RedLook-JSON geparst (Reparatur-Loop wie RedMax) und 1-Klick übernommen | M | AI
072 | Kontext-Akzent je Space per Regel — „Finanzen immer grün, Prüfungswoche rot" als Wenn-Dann-Regeln im Look-Editor | M | AI
073 | Blendungs-Wächter — Ambient-Light-Sensor (wo verfügbar) hebt Kontrast im Sonnenlicht automatisch an | M | AI
074 | KI-Icon-Vorschläge für eigene Bereiche — Nutzer benennt ein Modul um, KI schlägt 5 passende Emoji/Icons vor | S | AI
075 | Semantische Farb-Konsistenz-Prüfung — KI scannt Screens (DOM-Text) auf widersprüchliche Farbnutzung („rot für Erfolg?") | M | AI
076 | Lesbarkeits-Score je Notiz-Theme — Flesch-artiger Score + Schrift/Größen-Empfehlung für lange Texte, lokal berechnet | M | AI
077 | Auto-Theme für Präsentationsmodus — beim Teilen des Bildschirms (getDisplayMedia-Erkennung) neutraler High-Contrast-Look | M | AI
078 | Gewohnheits-Farbverlauf — Gewohnheiten-Karten färben sich über Wochen von grau zu satt, je stabiler die Serie | S | AI
079 | KI-Onboarding-Stil-Quiz — 5 Bildpaare „Welches gefällt dir?" → App leitet Start-Preset ab statt Default für alle | M | AI
080 | Deadline-Puls-Automatik — Prüfungs-/Fristen-Karten bekommen ab 48h automatisch einen dezenten Puls-Rahmen | S | AI
081 | Adaptive Leseansicht-Erkennung — lange Notizen bieten automatisch den Lesespalten-Modus per Banner an | S | AI
082 | Look-Empfehlung nach Gerätewechsel — App erkennt neues Gerät (Screen-Metriken) und schlägt passendes Dichte/Effekt-Profil vor | M | AI
083 | Farb-Harmonie-Autokorrektur — Editor rastet manuell gewählte Farben optional auf harmonische Winkel (analog/komplementär) ein | M | AI
084 | KI-Mikrotext-Polierer — Button- und Hinweistexte einer View auf Knopfdruck kürzer/klarer formulieren lassen (Diff-Vorschau) | M | AI
085 | Auto-Dark-Zonen — OLED-Nutzer bekommen optional echtes Schwarz nur auf großen Flächen, Karten bleiben abgesetzt | S | AI
086 | Frust-Detektor light — 3× schnelles Zurück-Navigieren in Folge blendet dezent „Suchst du etwas?" mit Sucher ein | M | AI
087 | Theme-Vererbung mit Overrides — eigenes Preset erbt von einem Basis-Preset und speichert nur Abweichungen (kleiner, wartbar) | M | AI
088 | KI-Kontrast-Reparatur in einem Klick — unlesbare Token-Kombis werden automatisch minimal-invasiv nachjustiert statt komplett neu | M | AI
089 | Zeitbudget-Ambiente — überzogene Bildschirmzeit (opt-in Ziel) entsättigt die App schrittweise als sanftes Signal | M | AI
090 | Auto-Screenshot-Rahmen — beim Export von Ansichten legt die App automatisch Geräterahmen+Look-Name als Bildunterschrift an | M | AI
091 | Saisonale Icon-Akzente per Regel — Dezember-Schneeflocke am Logo, Prüfungszeit-Ruhe: kleine Regel-Engine statt Hardcode | S | AI
092 | KI-Duplikat-Finder für eigene Presets — erkennt nahezu identische gespeicherte Looks und schlägt Zusammenführen vor | S | AI
093 | Ankunfts-Kontext-Begrüßung — erste Ansicht nach Boot variiert Begrüßungskarte nach Wochentag/anstehendem Top-Ereignis | M | AI
094 | Adaptive Chart-Palette — Datenvisualisierungen leiten ihre Serienfarben automatisch aus dem aktiven Theme ab (eine Quelle) | M | AI
095 | KI-Beschreibung „Warum sieht das so aus?" — jedes Preset erklärt seine Design-Entscheidungen in 3 Sätzen (generiert, editierbar) | S | AI
096 | Nacht-Schicht-Modus-Erkennung — Nutzung nach 23 Uhr bietet automatisch extra-gedimmten „Nachtwache"-Look an | S | AI
097 | Regelbasierte Feiertags-Presets CH — 1. August, Newroz etc. aktivieren (opt-in) thematische Akzentfarben für einen Tag | M | AI
098 | KI-A/B-Selbsttest — App zeigt denselben Screen 1 Woche in Variante A/B (nur Look) und fragt danach, welche besser gefiel | M | AI
099 | Kontext-sensitiver Effekt-Stopp — während Texteingabe pausieren Partikel/Parallax automatisch, danach fade-in | S | AI
100 | Look-Migrations-Assistent — bei RedLook-Schema-Erweiterungen erklärt eine KI-Karte, was neu ist, und mappt alte Werte sinnvoll | M | AI

## 3. Datenvisualisierung: Chart-Ästhetik & Dashboards (101–150)

101 | Ein Chart-Stilblatt für alle — Achsen, Grid, Tooltip, Serienfarben als eine chart-tokens-Datei, jede Canvas-Grafik liest daraus | M | Viz
102 | Sparkline-Primitive (Canvas, 1 Funktion) — Mini-Trendlinien in jeder Karte (Finanzen, Gewohnheiten, Lexis) ohne Chart-Lib | S | Viz
103 | Animierte Zahl-Aufzähler — KPI-Werte zählen beim Einblenden hoch (respektiert reduced-motion), Zahlen fühlen sich lebendig an | S | Viz
104 | Donut mit Rest-Ehrlichkeit — Budget-Donuts zeigen Überschreitung als überlappendes rotes Segment statt gedeckelt bei 100% | S | Viz
105 | Heatmap-Primitive vereinheitlicht — eine Kalender-Heatmap-Komponente für Lexis/Gewohnheiten/Finanzen statt drei Implementierungen | M | Viz
106 | Tooltip-Standard mit Fadenkreuz — alle Canvas-Charts zeigen denselben Tooltip mit Datum+Wert+Delta zur Vorperiode | M | Viz
107 | Vergleichs-Geist-Linie — jede Zeitreihe kann die Vorperiode als gestrichelte Geisterlinie einblenden (Monat vs. Vormonat) | M | Viz
108 | Deltapfeile mit Bedeutung — ▲/▼ neben KPIs sind grün/rot je nach ob „mehr" gut ist (Ausgaben ▼ = grün), pro Metrik konfiguriert | S | Viz
109 | Chart-Leerzustand mit Beispielkurve — leere Charts zeigen eine graue Demo-Kurve + „Ab 3 Einträgen siehst du hier deinen Trend" | S | Viz
110 | Progressive Detail-Charts — Karte zeigt Sparkline, Tap öffnet Vollchart mit Zoom/Brush; ein Interaktionsmuster überall | M | Viz
111 | Wochen-Radar für Lebensbereiche — Spinnennetz-Chart über Lernen/Finanzen/Gesundheit/Gewohnheiten als Dashboard-Widget | M | Viz
112 | Sankey light für Geldfluss — Einnahmen→Kategorien→Sparen als vereinfachtes Fluss-Diagramm (Canvas, feste 3 Ebenen) | L | Viz
113 | Bullet-Charts für Ziele — Ist/Soll/Streckenziel in einer schlanken Leiste statt dicker Balken, Notion-ruhig | S | Viz
114 | Kleine Multiples statt Riesenchart — 12 Mini-Monatscharts nebeneinander für Jahresvergleich, sofort scanbar | M | Viz
115 | Anmerkungs-Marker auf Zeitreihen — Nutzer pinnt Ereignisse („Umzug", „Prüfung") als Punkte auf Finanz/Gewichts-Kurven | M | Viz
116 | Chart-Farbmodus „druckbar" — ein Schalter macht jedes Chart schwarzweiß-tauglich mit Mustern statt Farben | M | Viz
117 | Streak-Flammen-Verlauf — Streak-Anzeige als wachsende Flammen-Reihe mit Höhepunkt-Markierung des Rekords | S | Viz
118 | Fortschrittsringe mit Segment-Logik — Tagesziel-Ringe zeigen Teilziele als Segmente (Lexis: neu/wiederholt/gehört) | M | Viz
119 | Achsen-Diät — Charts zeigen max. 4 Y-Beschriftungen und nutzen k/M-Kürzung; weniger Tinte, mehr Daten | S | Viz
120 | Einheiten-Disziplin — CHF, Std, Wörter immer am ersten Wert der Achse statt an jedem Tick | S | Viz
121 | Slope-Chart für Vorher/Nachher — Notenschnitt oder Monatsbudget als zwei Punkte mit Verbindungslinie, stärkste Story-Form | S | Viz
122 | Kalender-Pixel-Jahr — 365 Punkte für ein gewähltes Signal (gelernt ja/nein) als meditative Jahresübersicht | S | Viz
123 | Live-Puls im Dashboard-Kopf — dezenter EKG-Strich zeigt heutige Aktivität (Einträge/Aktionen) als Ambient-Signal | M | Viz
124 | Chart-Screenshot-Knopf — jedes Chart als PNG mit Theme-Hintergrund + Titel exportieren (canvas.toBlob) | S | Viz
125 | Verteilungs-Streifen statt Boxplot — Ausgaben-Verteilung als Dichtestreifen mit Median-Kerbe, laienverständlich | M | Viz
126 | Trend-Ampelwort unter jedem KPI — „stabil / steigt / fällt" als Wort, damit Zahlen ohne Chart-Lesen verständlich sind | S | Viz
127 | Fokus-Serie per Klick — in Multi-Serien-Charts dimmt ein Klick auf die Legende alle anderen Serien auf 20% | S | Viz
128 | Ziel-Zone als Fläche — Gewicht/Budget-Charts zeigen den Zielkorridor als sanfte Fläche, Punkte darin wirken belohnend | S | Viz
129 | Chart-Erzähl-Modus — Knopf spielt die Zeitreihe animiert von links ab mit eingeblendeten Meilenstein-Texten | M | Viz
130 | Dashboard-Fokusgrößen S/M/L je Widget — Nutzer zieht Widgets auf 1/2/4 Zellen, Charts passen ihre Detailtiefe an | M | Viz
131 | Konsistente Null-Basislinie-Regel — Balken starten immer bei 0, Linien dürfen zoomen, mit Zoom-Indikator-Symbol | S | Viz
132 | Tages-Rhythmus-Uhr — 24h-Kreis zeigt, wann typischerweise gelernt/gebucht/notiert wird (Radial-Histogramm) | M | Viz
133 | Vergleichs-Kacheln „Du vs. letzter Monat" — zwei halbierte KPI-Karten mit Diagonal-Split, sofortiger Kontrast | S | Viz
134 | Waffle-Chart für Anteile — 10×10-Quadrate statt Kuchen für „7 von 10 Gewohnheiten geschafft", präziser lesbar | S | Viz
135 | Mikro-Legende im Tooltip statt daneben — Serienfarbe+Name erscheinen im Tooltip; Chartfläche bleibt clean | S | Viz
136 | Datenqualitäts-Schleier — Zeiträume mit Lücken werden schraffiert statt interpoliert; ehrliche Charts | M | Viz
137 | Perzentil-Band um Gewohnheits-Kurven — eigene Schwankungsbreite als Band, Ausreißer-Tage stechen heraus | M | Viz
138 | KPI-Hierarchie-Typografie — Hauptzahl 32px, Kontext 13px, Delta 11px als feste Stat-Tile-Anatomie überall | S | Viz
139 | Themen-Fluss im Brain — gestapelte Fläche zeigt, welche Notiz-Themen über Monate wachsen/schrumpfen | M | Viz
140 | Chart-Hover auf Touch als Scrub — Finger über Chart ziehen zeigt Werte-Lupe oberhalb des Fingers (kein verdeckter Tooltip) | M | Viz
141 | Runde Zahlen-Anker — Achsen rasten auf 5/10/25/100er-Schritte; nie krumme 37er-Ticks | S | Viz
142 | Konfetti-freier Erfolg im Chart — erreichtes Ziel färbt die Zielfläche golden statt Overlay-Feuerwerk; Eleganz statt Lärm | S | Viz
143 | Statistik-Storycards — Monatsende generiert 3 Karten „größter Sprung / stillster Bereich / neue Bestmarke" aus echten Daten | M | Viz
144 | Vergleichslineal — zwei beliebige Zeiträume per Drag markieren und als Overlay übereinanderlegen | M | Viz
145 | Sparsame Grid-Linien — nur horizontale Hilfslinien in 8%-Deckkraft; Charts wirken sofort hochwertiger | S | Viz
146 | Ausreißer-Etiketten automatisch — der höchste/tiefste Punkt jeder Kurve bekommt ein kleines Wert-Label, Rest bleibt still | S | Viz
147 | Lexis-Wortschatz-Bergpanorama — kumulierter Wortschatz als Bergsilhouette, Level-Grenzen als Höhenlinien | M | Viz
148 | Dual-Achsen-Verbot mit Alternative — statt zweiter Y-Achse zwei gestapelte Mini-Charts mit synchronem Cursor | M | Viz
149 | Dashboard-Dichtemodus für Charts — Kompakt zeigt nur Sparkline+Zahl, Luftig volle Achsen; folgt dem globalen Dichte-Schalter | M | Viz
150 | Farbsichere Standard-Serienpalette — 6 Serienfarben, die für Deuteranopie/Protanopie unterscheidbar bleiben, als einzige Chart-Palette | S | Viz

## 4. 3D & Animation: Motion, Effekte, Übergänge (151–200)

151 | Motion-Tokens (Dauer/Easing-Katalog) — 4 Dauern + 3 Kurven als CSS-Variablen; jede Animation im Haus spricht denselben Dialekt | S | 3D
152 | Shared-Element-Übergang Karte→Detail — die geklickte Karte morpht zur Detail-Ansicht (FLIP-Technik), Kontext bleibt erhalten | L | 3D
153 | Choreografie-Stagger für Listen — Karten erscheinen mit 30ms-Versatz nacheinander statt gleichzeitig; wirkt teuer, kostet nichts | S | 3D
154 | Physik-Easing für Overlays — Dialoge federn minimal über (spring via CSS linear()-Easing), fühlbar hochwertiger | S | 3D
155 | Richtungs-bewusste Seitenwechsel — Navigation „tiefer" slidet links, „zurück" rechts; räumliches Modell im Kopf | M | 3D
156 | Magnetische Buttons — Primärbuttons ziehen den Cursor in 12px-Nähe leicht an (transform), Desktop-Delikatesse | S | 3D
157 | Skeleton→Content-Morph — Platzhalter blenden nicht hart um, sondern morphen in die echten Kartenmaße | M | 3D
158 | Karten-Stapel-Physik im Training — Lernkarten liegen als 3-Karten-Stapel, Wischen wirft die oberste physisch weg | M | 3D
159 | Parallax-Tiefenstaffel für Dashboard — Hintergrund 0.5×, Karten 1×, Overlays 1.05× Scrollgeschwindigkeit; subtile Tiefe | M | 3D
160 | Flüssige Tab-Unterstreichung — der aktive Tab-Indikator gleitet und dehnt sich beim Wechsel statt zu springen | S | 3D
161 | Zahlen-Odometer — Werte rollen wie ein Kilometerzähler in die neue Zahl statt hart zu wechseln | S | 3D
162 | Eintritts-Animation nur beim ersten Sehen — IntersectionObserver animiert Karten einmalig beim Ins-Bild-Scrollen, danach Ruhe | S | 3D
163 | Erfolgs-Häkchen mit Zeichnungs-Pfad — Checkmark zeichnet sich per stroke-dashoffset; klassischer, immer guter Moment | S | 3D
164 | Tiefen-Blur bei Modals — Hintergrund bekommt backdrop-filter-Blur mit sanfter Anfahrt statt nur Abdunkeln | S | 3D
165 | Hover-Lichtkegel auf Karten — radialer Glanz folgt der Mausposition auf der Kartenfläche (CSS-Var + eine mousemove-Zeile) | S | 3D
166 | Wisch-Gesten mit Gummiband — Listen-Swipe-Aktionen (Archiv/Löschen) dehnen elastisch und rasten mit Snap ein | M | 3D
167 | Boot-zu-Dashboard-Übergabe — letztes Boot-Screen-Element (Logo) fliegt an seine Position im Header; nahtloser Start | M | 3D
168 | Orbit-Hover für Space-Icons — Dock-Icons bekommen bei Hover einen einmaligen Mini-Orbit-Ring statt Dauer-Animation | S | 3D
169 | Scroll-verknüpfte Kopf-Verdichtung — Seitenkopf schrumpft beim Scrollen flüssig zu einer schlanken Leiste (scroll-timeline) | M | 3D
170 | Trägheits-Tilt fürs Handy — TiltCard reagiert mobil auf DeviceOrientation mit Dämpfung; Desktop-Feature wird mobil erlebbar | M | 3D
171 | Element-Geburt aus Aktion — neue Einträge wachsen aus der Position des „+"-Buttons heraus statt oben aufzupoppen | M | 3D
172 | Lösch-Implosion — entfernte Karten schrumpfen zur Mitte und die Lücke schließt sich animiert (grid + FLIP) | M | 3D
173 | Ambient-Drift für Aurora-Ableger — großflächige Verläufe driften in 60s-Zyklen kaum merklich; lebendig ohne Ablenkung | S | 3D
174 | Fokus-Ring-Puls einmalig — Fokuswechsel per Tastatur pulst den Ring 1× kurz; Auge findet den Fokus sofort | S | 3D
175 | Übergangs-Vorhang pro Space-Signatur — Space-Wechsel zieht einen 200ms-Vorhang in der Signatur-Art (Puls/Netz/Blitz) des Ziel-Space | M | 3D
176 | Mikro-Schütteln bei Fehleingabe — falsches Passwort/ungültiges Feld schüttelt 2× subtil (4px); universell verstanden | S | 3D
177 | Content-Aware-Höhenanimation — auf-/zuklappende Bereiche animieren height via grid-template-rows-Trick ruckelfrei | S | 3D
178 | Verzögertes Verschwinden von Hover-Aktionen — Aktions-Icons bleiben 300ms nach Mouse-out; keine Klick-Jagd mehr | S | 3D
179 | Seiten-Tiefe per Scale-Stack — offene Modals schieben die Seite minimal nach hinten (scale .98 + dim), iOS-Sheet-Gefühl | S | 3D
180 | Erfolgs-Schimmer-Durchlauf — abgeschlossene Karten durchläuft einmal ein diagonaler Glanzstreifen statt Farbwechsel | S | 3D
181 | Atmende Leerlauf-Indikatoren — Aufnahme/Sync-Punkte atmen mit 4s-Zyklus statt hektisch zu blinken | S | 3D
182 | Kaskadierender Zahlen-Refresh im Dashboard — bei Datenupdate aktualisieren KPIs nacheinander mit Mini-Flip; „lebendes Cockpit" | M | 3D
183 | Gestenspur beim Wischen — Trainings-Swipe hinterlässt eine kurz nachleuchtende Fingerspur (Canvas-Layer) | M | 3D
184 | Perspektiv-Grid-Boden für Universum-Einstieg — Übergang in Graph-Ansichten fährt durch ein kurzes Fluchtpunkt-Raster | M | 3D
185 | FLIP-Sortierung in Boards — Kanban/Queue-Karten gleiten beim Umsortieren an ihre neue Position statt zu teleportieren | M | 3D
186 | Blick-Ziel-Animation bei Fokus-Flug — Universum-Fokusflüge easen mit Blick-voraus-Kurve (erst Rotation, dann Translation) | M | 3D
187 | Morphende Icons — Play↔Pause, Menü↔X als SVG-Pfad-Morph statt Austausch; kleine Freude, überall | M | 3D
188 | Zeitlupen-Debug-Schalter — Dev-Option verlangsamt alle Animationen 10×, um Choreografie zu prüfen | S | 3D
189 | Eintauch-Übergang für Reader — Buch öffnen zoomt sanft in die erste Seite hinein; Lesen beginnt als Bewegung | M | 3D
190 | Karten-Flip für Geheimnisse — Tresor-Einträge und Lernkarten drehen sich 3D um die Y-Achse zum Aufdecken | S | 3D
191 | Reaktive Partikel am Erfolgspunkt — Abschluss-Moment emittiert 8 Partikel exakt am Klickpunkt statt Vollbild-Konfetti | M | 3D
192 | Elastischer Scroll-Rand mit Marke — am Listenende dehnt sich ein „Ende"-Indikator kurz; klare Grenze ohne Text | S | 3D
193 | Übergangs-Kontinuität für Breadcrumb — Breadcrumb-Segmente schieben sich beim Navigieren ein/aus statt neu zu rendern | S | 3D
194 | Fokus-Zoom-Modus für Widgets — Widget-Tap hebt es zentriert vergrößert an (FLIP), Rest dimmt; Detail ohne Seitenwechsel | M | 3D
195 | Lade-Orbit statt Spinner — der GlowRing dient als einheitlicher Ladeindikator mit umlaufendem Lichtpunkt | S | 3D
196 | Handschrift-Zeichen-Animation im Lexis-Alphabet — Hawar-Buchstaben zeichnen ihre Strichfolge animiert vor (SVG-Pfade) | L | 3D
197 | Tages-Übergangs-Momente — um Mitternacht/beim ersten Öffnen des Tages weht ein kurzer „neuer Tag"-Verlauf durchs Dashboard | M | 3D
198 | Druckpunkt-Feedback — Buttons skalieren bei :active auf .97 mit schneller Feder zurück; jedes Tippen fühlt sich bestätigt an | S | 3D
199 | Sanfte Höhen-Parität bei Tab-Wechsel — Container animiert zwischen unterschiedlich hohen Tab-Inhalten statt zu springen | S | 3D
200 | View-Transition-API-Adapter — zentraler Wrapper nutzt die native View-Transition-API wo verfügbar, CSS-Fallback sonst | M | 3D

## 5. Gamification: visuelle Belohnung & Juice (201–250)

201 | Abschluss-Stempel — erledigte Tagesziele bekommen einen animiert aufgedrückten Stempel mit Datum, sammelbar im Verlauf | M | Game
202 | XP-Funken zur Statistik — abgeschlossene Aktionen senden einen kleinen Lichtfunken zur Statistik-Kachel; Fortschritt wird sichtbar verbucht | M | Game
203 | Streak-Flamme mit Wachstumsstufen — 3/7/30/100 Tage ändern Form und Farbe der Flamme; Verlust zeigt Asche statt Null | S | Game
204 | Beinahe-geschafft-Glimmen — Fortschrittsbalken ab 90% glimmen leicht; der letzte Schritt wird magnetisch | S | Game
205 | Tages-Siegel — alle Tagesziele erfüllt = das Datum im Kalender bekommt ein goldenes Wachssiegel-Icon | S | Game
206 | Kombo-Zähler im Training — richtige Antworten in Serie zeigen einen wachsenden Kombo-Badge mit Farbstufen | S | Game
207 | Level-Up-Vollbild-Moment — Levelaufstieg (Lexis/Recall) bekommt 1,5s Zeremonie: Ring schließt sich, Titel prägt sich ein | M | Game
208 | Sammelbares Abzeichen-Regal — Meilenstein-Badges als 3D-geprägte Medaillen in einem Regal-Grid mit Staub auf alten | M | Game
209 | Schatztruhen-Wochenrückblick — Sonntags öffnet sich eine animierte Truhe mit den 3 besten Momenten der Woche | M | Game
210 | Fortschritts-Pfad als Bergroute — Langzeitziele als Wanderweg mit Basislagern; Avatar-Punkt wandert mit | M | Game
211 | Juice-Regler in den Einstellungen — Stufe 0–3 skaliert alle Belohnungseffekte global; jeder findet sein Maß | S | Game
212 | Perfekte-Woche-Rahmen — 7/7-Gewohnheitswoche rahmt die Wochenzeile golden ein, dauerhaft im Verlauf sichtbar | S | Game
213 | Überraschungs-Karten-Glanz — selten (5%) schimmert eine erledigte Karte holographisch; Sammelkarten-Dopamin | S | Game
214 | Meilenstein-Konfetti mit Themen-Partikeln — 100. Wort = Buchstaben-Konfetti, Budget-Ziel = Münz-Partikel; kontextuell statt generisch | M | Game
215 | Rückkehr-Willkommen — nach 3+ Tagen Pause begrüßt eine warme Karte ohne Schuldgefühl-Design („Weiter geht's" statt roter Zahlen) | S | Game
216 | Titel-System mit Typo-Prägung — verdiente Titel („Wortschmied") erscheinen als geprägter Schriftzug im Profil | M | Game
217 | Fast-Rekord-Hinweis — „Noch 2 Wörter bis zur besten Woche" als dezenter Puls am Zähler; Rekordjagd ohne Druck | S | Game
218 | Gewohnheits-Garten — jede stabile Gewohnheit ist eine Pflanze, die über Wochen wächst; Vernachlässigung lässt hängen, nie sterben | L | Game
219 | Erfolgs-Screenshot-Karte — Meilensteine generieren eine schöne Share-Karte (Canvas) mit Zahl, Datum, Look-Farben | M | Game
220 | Quest-Marker-Ästhetik für Tagesmissionen — offene Missionen mit RPG-Ausrufezeichen-Ikonografie, erledigte mit Haken-Prägung | S | Game
221 | Ladebalken-Ehrlichkeitsbonus — lange Aufgaben zeigen Fun-Facts aus eigenen Daten während des Wartens | M | Game
222 | Fortschritts-Konstellation — jedes erreichte Ziel wird ein Stern; verwandte Ziele verbinden sich zu Sternbildern | M | Game
223 | Antippbare Belohnungs-Reste — Konfetti-Partikel bleiben 3s liegen und lassen sich wegwischen; spielerischer Abgang | S | Game
224 | Wochen-Multiplikator-Visual — konstante Wochen erhöhen einen sichtbaren ×1,1/×1,2-Ring um den Streak; Konstanz schlägt Sprints | M | Game
225 | Endgegner-Prüfungs-Countdown — nahende Prüfung als Boss-Karte mit HP-Balken, der durch Lernen sinkt | M | Game
226 | Persönlicher Bestwert-Geist — im Trainings-Timer läuft der eigene Bestwert als Geister-Marker mit | M | Game
227 | Freischaltbare Akzentfarben — bestimmte Meilensteine schalten exklusive Paletten-Farben im Editor frei | M | Game
228 | Saisonpass-Gefühl ohne Kommerz — Quartalsweise 10-stufige Gratis-„Reise" mit kosmetischen Freischaltungen (Ecken, Signaturen) | L | Game
229 | Nervosität der leeren Checkbox — heute noch offene Top-Gewohnheit wackelt 1× um 18 Uhr minimal; sanfter Stupser | S | Game
230 | Erfolgsleiter-Übergänge — Levelaufstiege zeigen kurz „Stufe 4 → 5" als kletternde Leiter-Animation statt nur neuer Zahl | S | Game
231 | Sammel-Alben für Bereiche — jedes Modul hat eine stille Abzeichen-Seite; Vervollständigung färbt das Modul-Icon golden | M | Game
232 | Mini-Feier für erste Male — erste Notiz, erste Buchung, erstes Wort: einmalige kleine Zeremonie mit Erklärkarte | M | Game
233 | Zerbrechlicher-Rekord-Rahmen — aktueller Rekord trägt einen Glasrahmen, der bei Bruch elegant zersplittert und neu gegossen wird | M | Game
234 | Tages-Energie-Balken — erledigte Aufgaben füllen einen Balken im Header; voll = kurzer Glow, kein Zwang | S | Game
235 | Ziel-Magnet-Animation — Ziele nahe der Deadline ziehen optisch verwandte offene Aufgaben als Funken an sich | M | Game
236 | Ruhmeshalle-Jahresansicht — Jahresende zeigt Galerie aller Siegel/Badges/Rekorde als Museums-Layout | M | Game
237 | Anti-Streak-Schutz visualisiert — Streak-Joker als sichtbare Schutzschild-Icons am Zähler; Sicherheit statt Angst | S | Game
238 | Aufgaben-Gewicht sichtbar — schwere Aufgaben sind größere Karten; ihr Abschluss erzeugt proportional mehr Juice | M | Game
239 | Fortschritt-Vererbung beim Neustart — abgebrochene Challenges zeigen „37% mitgenommen" statt kompletter Nullstellung | M | Game
240 | Freundlicher Platzhalter-Rivale — deterministischer „Schatten-Ich von letzter Woche" als Vergleichsbalken, rein lokal | M | Game
241 | Klang-Farb-Kopplung — Erfolgs-Sounds (opt-in) matchen die Akzentfarbe in der Tonhöhe; synästhetische Kohärenz | M | Game
242 | Meilensteine im Scrollweg — lange Listen feiern bei Eintrag 100/500 mit einer eingebetteten Jubiläumskarte | S | Game
243 | Trophäen-Physik — Badges im Regal lassen sich antippen und wackeln physisch (CSS-Spring); Haptik fürs Auge | S | Game
244 | Wortschatz-Schatzkammer — Lexis-Meilensteine füllen eine Kammer mit Münzstapeln pro 100 Wörter; Reichtum-Metapher | M | Game
245 | Aufgaben-Roulette-Rad — „Überrasch mich"-Knopf dreht ein schönes Rad über offene Klein-Aufgaben; Prokrastinations-Brecher | M | Game
246 | Momentum-Trail am Cursor — nach 3 schnellen Erledigungen zieht der Cursor 5s einen feinen Funkenschweif (Desktop, opt-in) | S | Game
247 | Erfolgs-Zeitkapsel — Meilenstein-Momente speichern Screenshot+Notiz und tauchen nach 1 Jahr als Erinnerung auf | M | Game
248 | Doppelte-Belohnung-Stunde — selbst wählbare Power-Hour färbt die App leicht golden und verdoppelt Juice-Effekte | M | Game
249 | Abschluss-Sog — letzte offene Aufgabe des Tages bekommt einen dezenten Gravitations-Glow, der zum Erledigen zieht | S | Game
250 | Nieder-Schwelle-Feier — auch Minimal-Tage (1 Aktion) bekommen ein kleines Anerkennungs-Signal; Konsistenz vor Intensität | S | Game

## 6. Elektriker & Azubi: Elektro-Ästhetik, Baustellen-tauglich (251–300)

251 | Theme „Kupfer & Messing" — Palette aus Kupferrot, Messing und Isolierschwarz mit gebürsteter Metall-Textur (CSS-Gradient) | M | Elektro
252 | Schaltplan-Look für den Lern-Graph — Knoten als DIN-Schaltzeichen, Kanten als Leiterbahnen mit rechtwinkligen Routen | L | Elektro
253 | Strompfad-Ladeindikator — Ladebalken als Leiterbahn, durch die ein Elektronen-Punktstrom fließt | S | Elektro
254 | Sicherungskasten-Modulmanager — Modul-Flags als Sicherungsautomaten zum Umlegen; ausgeschaltet = Hebel unten, Bereich grau | M | Elektro
255 | Baustellen-Modus (ein Schalter) — XL-Touchziele (56px), Maximal-Kontrast, Effekte aus, größere Schrift; für Handschuhe und Sonne | M | Elektro
256 | Handschuh-Test im Onboarding — Baustellen-Modus bietet einen Tipp-Zielgrößen-Test an und kalibriert Buttongrößen | M | Elektro
257 | Sonnenlicht-Notfall-Kontrast — Dreifach-Tap oben rechts schaltet sofort auf Schwarz/Weiß/Gelb-Maximalkontrast | S | Elektro
258 | Phasenfarben als Akzent-Set — L1-braun/L2-schwarz/L3-grau + PE-gelbgrün als authentische Elektriker-Palette im Editor | S | Elektro
259 | Spannungs-Puls-Signatur — neue Space-Signatur „Wechselstrom": 50Hz-Sinuswelle läuft dezent durch die Kopfzeile | M | Elektro
260 | Klemmen-Chips — Tags im Elektriker-Bereich als Wago-Klemmen-Optik mit Hebel-Feder-Animation beim Entfernen | M | Elektro
261 | Multimeter-KPI-Widget — Kennzahlen im Look eines Digitalmultimeters mit 7-Segment-Ziffern und Messbereichs-Ring | M | Elektro
262 | NIN-Merkkarten im Normen-Look — Lernkarten zur NIN im Stil offizieller Normseiten mit Paragrafen-Typografie | M | Elektro
263 | Kabelquerschnitt-Fortschrittsbalken — Fortschritt als Kabel, das mit Prozent an Querschnitt (1,5→2,5→4mm²) zunimmt | S | Elektro
264 | Erdungssymbol als Ruhe-Anker — Fokus-Modus zeigt das Erdungszeichen als Icon; „geerdet arbeiten" als Metapher | S | Elektro
265 | Stromlaufplan-Breadcrumb — Navigationspfad gezeichnet als Stromlaufplan-Linie mit Abzweig-Punkten | M | Elektro
266 | Betriebsanleitung-Empty-States — leere Elektriker-Bereiche zeigen technische Explosionszeichnungs-Illustrationen mit Anleitung-Ton | M | Elektro
267 | Prüfprotokoll-Ästhetik für Checklisten — Abhak-Listen im Look eines Mess-/Prüfprotokolls mit Stempelfeld bei Abschluss | M | Elektro
268 | LED-Statusleuchten — Systemstatus (Sync/Backup/Fehler) als Gerätefront-LEDs: grün stetig, orange blinkend, rot | S | Elektro
269 | Werkzeugkoffer-Schnellzugriff — Favoriten-Aktionen als aufklappbarer Werkzeugkoffer mit Schaumstoff-Einlagen-Optik | M | Elektro
270 | Isolierband-Highlights — Markierungen in Notizen wahlweise als Isolierband-Streifen in Phasenfarben | S | Elektro
271 | Lichtschalter-Toggles — Schalter im Elektriker-Space als authentische Feller-Wippschalter mit sattem Kipp-Gefühl | S | Elektro
272 | Leuchtstoffröhren-Boot — alternativer Boot-Screen: Röhre flackert 2× und zündet dann das Dashboard | S | Elektro
273 | Kabelkanal-Layoutlinien — Sektionen im Elektriker-Bereich durch Kabelkanal-Profile getrennt statt Divider | S | Elektro
274 | Arbeitstag-Dämmerungs-Autoprofil — Mo–Fr 6–17 Uhr automatisch Baustellen-Kontrast, abends Lern-Ruhe-Look (opt-in Regel) | M | Elektro
275 | Berufsschul-Stundenplan-Skin — Schulbereich im Look eines laminierten Stundenplans mit Fach-Farbcodes | M | Elektro
276 | Drehstrom-Loader — dreiphasiger Lade-Indikator: drei um 120° versetzte Kreise pulsieren im Drehfeld | S | Elektro
277 | Messleitungs-Verbindungslinien — im Universum-Graph Elektriker-Knoten mit rot/schwarzen Messleitungs-Kanten | M | Elektro
278 | Ex-Schutz-Warnfarben-System — Warnhinweise nutzen normgerechte Signalfarben (RAL 1003/3001) mit Schraffur-Rand | S | Elektro
279 | Staub-und-Kratzer-Textur (opt-in) — Baustellen-Modus darf einen subtilen Gebrauchsspuren-Look tragen; Werkzeug-Charakter | S | Elektro
280 | Schutzleiter-Check-Animation — sicherheitskritische Aktionen (Tresor öffnen) zeigen eine Durchgangsprüfungs-Animation mit Piep (opt-in) | M | Elektro
281 | Azubi-Lernjahr-Rangabzeichen — Lehrjahr 1–4 als Schulterklappen-Icons im Profil, aus Schuljahr-Daten abgeleitet | S | Elektro
282 | Betriebsstunden-Zähler — App-Nutzungszeit als analoger Betriebsstundenzähler im Settings-Fuß; Geräte-Nostalgie | S | Elektro
283 | Verteiler-Dashboard-Layout — Dashboard-Widgets optional in Hutschienen-Reihen angeordnet wie im Verteilerkasten | M | Elektro
284 | Adernfarben-Kategorisierung in Finanzen — Ausgabekategorien optional mit Adernfarben-Codes; Berufsbezug im Alltag | S | Elektro
285 | Spannungsfall-Warnvisual — überzogenes Budget zeigt „Spannungsfall"-Metapher: Balken dimmt zum Ende hin ab | S | Elektro
286 | Handbuch-Diagramm-Stil — eigene Doku-Seiten im Stil technischer Datenblätter mit Rahmen, Revisionsfeld und Symbolleiste | M | Elektro
287 | Krokodilklemmen-Pins — angepinnte Notizen hängen an gezeichneten Krokodilklemmen von einer Leitung am Seitenkopf | M | Elektro
288 | Baustellen-Tagesbericht-Formular — Baustellen-Modul im Look eines Rapport-Blocks mit Durchschlag-Ästhetik | M | Elektro
289 | Kurzschluss-Fehlerseite — 404/Fehlerkarte als durchgebrannte Sicherung mit „Sicherung tauschen"-Reset-Knopf | S | Elektro
290 | Lehrabschluss-Countdown-Monument — LAP-Termin als große Schaltschrank-Anzeige mit Resttagen in Segment-Ziffern | S | Elektro
291 | Farbcode-Widerstands-Trainer-Skin — Widerstands-Farbringe als eigenes Lern-Widget-Design mit drehbaren Ringen | M | Elektro
292 | Regen-Modus fürs Handy — extra hohe Touch-Toleranz und Wisch-statt-Präzisions-Gesten bei nassem Display (manueller Schalter) | M | Elektro
293 | Blitz-Signatur nur für Prüfungswoche — Space-Signatur „Blitz" verstärkt sich automatisch in der LAP/Prüfungswoche | S | Elektro
294 | Leiterplatten-Hintergrund-Preset — dezentes PCB-Leiterbahn-Muster als eigener Hintergrund mit langsamen Signal-Pulsen | M | Elektro
295 | Arbeitshose-Farbthema — Preset in Mascot/Snickers-Grau mit Warnorange-Akzenten; der Look der eigenen Zunft | S | Elektro
296 | Poliere-dein-Werkzeug-Ritual — Wochenabschluss „wartet" die App visuell: Karten werden kurz poliert, Zähler zurückgesetzt | M | Elektro
297 | Einhand-Daumen-Modus — Bottom-Sheet-Navigation und erreichbare Aktionszonen für die Leiter-Situation (eine Hand frei) | M | Elektro
298 | Dosen-Löcher-Lochraster — Grid-Hintergrund optional als 68mm-Dosen-Bohrraster; subtiler Insider | S | Elektro
299 | Pausen-Timer im Baustellenlook — Znüni/Zmittag-Timer als Baustellenuhr-Karte mit Warnweste-Streifen | S | Elektro
300 | Meister-Modus-Vision — freischaltbares Premium-Theme „Eidg. Diplom" in Gold/Anthrazit nach bestandener LAP (Datum aus Schulbereich) | M | Elektro

## 7. Offline & PWA: Performance-Budgets, 60fps (301–350)

301 | Performance-Budget-Datei im Repo — max. Chunk-Größen und LCP-Ziele als JSON, Build warnt bei Überschreitung | M | PWA
302 | FPS-Meter im Dev-Overlay — eingebauter Frame-Zähler pro View, um Animations-Sünder auf Mittelklasse-Handys zu finden | S | PWA
303 | compositor-only-Animations-Regel — Audit + Umbau: nur transform/opacity animieren, nie top/height in Loops | M | PWA
304 | content-visibility für lange Listen — Off-Screen-Karten überspringen Layout/Paint; lange Module scrollen butterweich | S | PWA
305 | Virtuelle Liste als Primitive — eine schlanke Windowing-Komponente (ohne Dependency) für Lexikon/Buchungen/Notizen | M | PWA
306 | Canvas-Layer-Deckelung — globale Regel max. 2 aktive Canvas-Animationen; weitere pausieren automatisch via IntersectionObserver | M | PWA
307 | requestIdleCallback-Warteschlange — nicht-kritische Berechnungen (Statistik, Index) laufen nur in Leerlauf-Frames | M | PWA
308 | Schriften-Subsetting — gebündelte Fonts auf Latin+Hawar-Zeichen subsetten; kleinerer Download, schnellerer Erst-Paint | M | PWA
309 | Bild-Thumbnails in IndexedDB — eigene Hintergründe zusätzlich als 64px-Vorschau speichern; Galerie lädt sofort | M | PWA
310 | prefers-reduced-data-Respekt — bei Datensparmodus keine Video-Hintergründe und kleinere Assets automatisch | S | PWA
311 | Offline-Zustand mit Würde — Offline-Banner als ruhige Statuszeile mit „alles lokal gespeichert"-Beruhigung statt Warn-Rot | S | PWA
312 | Skeleton-Zeitbudget — Platzhalter erscheinen erst nach 150ms; schnelle Loads flackern gar nicht erst | S | PWA
313 | GPU-Layer-Hygiene-Audit — will-change nur während Animationen setzen und danach entfernen; Speicher auf Handys schonen | S | PWA
314 | Interaktions-Vorrang — Partikel/Ambient-Effekte pausieren während Scroll und Touch (pointer-aktiv-Flag) global | S | PWA
315 | Lazy-Signaturen — Space-Signaturen starten erst 300ms nach Navigationsende; Übergang bleibt flüssig | S | PWA
316 | Kritisches CSS inline — Shell-Styles (Nav, Kopf) inline im HTML; erster Paint ohne CSS-Wartezeit | M | PWA
317 | Longtask-Wächter — PerformanceObserver loggt Tasks >100ms in den Fehler-Log-Bereich mit View-Kontext | S | PWA
318 | Bilder als AVIF/WebP-Pipeline — Asset-Skript konvertiert PNG-Illustrationen automatisch; halbe Größe, gleiche Optik | M | PWA
319 | Route-basiertes Effekt-Preloading — beim Hover über Dock-Icon lädt der Chunk der Ziel-View vor | M | PWA
320 | Frame-Zeit-adaptive Partikel — Partikelanzahl regelt sich selbst nach gemessener Frame-Zeit (Regelkreis, nicht Gerätetyp-Raten) | M | PWA
321 | Batch-DOM-Schreiben in Widgets — Dashboard-Refresh sammelt alle DOM-Writes in einem rAF; kein Layout-Thrashing | M | PWA
322 | Speicherdruck-Reaktion — bei device-memory <4GB automatisch Kompakt-Effekt-Profil als Startwert | S | PWA
323 | SW-Update-Toast mit Eleganz — neue Version zeigt dezenten „Neu laden"-Chip statt stillem Cache-Mysterium | S | PWA
324 | Instant-Back mit bfcache-Freundlichkeit — keine unload-Handler, damit Zurück-Navigation nativ-schnell bleibt | S | PWA
325 | Adaptive Auflösung für Canvas — devicePixelRatio auf Mittelklasse auf max. 2 deckeln; Universum-Graph doppelt so schnell | S | PWA
326 | Übergangs-Frame-Garantie — Seitenwechsel-Animationen starten erst nach dem Commit des neuen DOM (double-rAF) | S | PWA
327 | Idle-Vorberechnung des Dashboards — nächtliche/erste Leerlaufzeit berechnet Widget-Daten vor und cached sie pro Tag | M | PWA
328 | Touch-Reaktions-Budget 100ms — jede Touch-Aktion zeigt binnen 100ms sichtbares Feedback (mindestens :active-State) | S | PWA
329 | Blur-Sparsamkeits-Regel — backdrop-filter nur auf max. 1 Element gleichzeitig; Blur ist der teuerste Effekt auf Handys | S | PWA
330 | Skalierbare Schatten-Fakes — große Schatten als Pseudo-Element mit Gradient statt teurem box-shadow-Blur bei Animationen | S | PWA
331 | Netzwerk-freier Demo-Modus — kompletter App-Rundgang mit Beispieldaten offline; zeigt PWA-Stärke beim Vorführen | M | PWA
332 | Installations-Einladung mit Kontext — PWA-Install-Prompt erscheint erst nach 3. Besuch als schöne eigene Karte | S | PWA
333 | Standby-Erkennung — nach Tab-Rückkehr aus Stunden refresht das Dashboard einmal weich statt eingefrorener Daten | S | PWA
334 | Selektive Hydration der Widgets — Widgets unterhalb des Folds mounten erst bei Annäherung; schnellerer Dashboard-Start | M | PWA
335 | Wake-Lock im Trainings-Modus — Bildschirm bleibt im Lern-Training an (Screen Wake Lock API, opt-in) | S | PWA
336 | Animations-Zensus-Seite — Dev-Ansicht listet alle laufenden Animationen/Timer der aktuellen View; Leck-Suche in Minuten | M | PWA
337 | Sofort-Schrift-Strategie — font-display: optional für Zierschrift; Text erscheint immer sofort in Systemschrift | S | PWA
338 | Icon-Sprite statt Einzel-SVGs — alle Symbole in einem Sprite-Sheet; weniger Requests, ein Cache-Eintrag | M | PWA
339 | Deterministischer Low-End-Testlauf — E2E-Profil mit 4× CPU-Throttle misst Interaktionszeiten und schlägt bei Regression an | M | PWA
340 | Paint-Holding bei Theme-Wechsel — Look-Umschaltung friert einen Frame ein und blendet über; kein Farb-Flackern | M | PWA
341 | Passive Event-Listener-Audit — alle scroll/touch-Listener passiv; Scroll-Ruckler durch Handler eliminiert | S | PWA
342 | Zeit-bis-Interaktiv-Anzeige im Fehlerlog — App misst eigenen Start (Navigation→erster Klick möglich) und trendet ihn | M | PWA
343 | OffscreenCanvas für Universum — Graph-Rendering in Worker auslagern wo unterstützt; UI-Thread bleibt frei | L | PWA
344 | CSS-Containment für Module — contain: layout style auf Modul-Wurzeln; Änderungen in einem Modul kosten die anderen nichts | S | PWA
345 | Ladereihenfolge-Dramaturgie — Kopf → Kernzahl → Rest; das Wichtigste jeder View erscheint garantiert zuerst | M | PWA
346 | Reduzierte Ambient-Loops bei Verdeckung — Page Visibility pausiert alle Loops komplett; Akku-Respekt im Hintergrund-Tab | S | PWA
347 | Ein-Frame-Diagnose-Export — Knopf exportiert Performance-Marks der letzten Minute als JSON für Fehlerberichte | M | PWA
348 | Vorgerenderte Verläufe — komplexe Aurora-Verläufe einmal in Canvas rendern und als Bild wiederverwenden statt Live-Gradient-Layern | M | PWA
349 | Interaction-to-Next-Paint-Ziel 200ms — INP je View im Leistungs-Monitor tracken und rote Ausreißer benennen | M | PWA
350 | Zwei-Stufen-Detail beim Zoomen — Universum/Karten rendern beim Bewegen low-detail und schärfen im Stillstand nach | M | PWA

## 8. Sozial & Teilen: Looks teilen (351–400)

351 | Look-Teilen als Bild-Karte — aktives Theme als schöne Vorschaukarte (Canvas-PNG) mit Farbchips und Preset-Name exportieren | M | Sozial
352 | Look-Code zum Abtippen — Theme als kurzer Base64-Code („RED-7F3A…") teilbar per Messenger, Import via Eingabefeld | S | Sozial
353 | Look-QR-Code — Theme-JSON als lokal gerenderter QR (eigener kleiner Generator); Handy-zu-Handy in Sekunden | M | Sozial
354 | Galerie mitgelieferter Community-Looks — kuratierte Look-Sammlung als statisches Asset mit Vorschau-Kacheln und 1-Klick-Anwenden | M | Sozial
355 | Look-Remix-Kennzeichnung — importierte Looks tragen „basiert auf X"; eigene Änderungen erzeugen einen Remix-Namen | S | Sozial
356 | Duell-Quiz-Ergebniskarte — FamilienQuiz-Ergebnis als teilbares Bild mit Punkteständen und Sieger-Prägung | M | Sozial
357 | Wochen-Recap-Poster — Statistik-Woche als vertikales Poster-Bild (Story-Format) mit Theme-Farben generieren | M | Sozial
358 | Lernstand-Zertifikatkarte — Lexis-Level-Test-Ergebnis als elegantes Zertifikat-Bild (klar als inoffiziell gelabelt) | M | Sozial
359 | Geschenk-Look — Theme mit persönlicher Widmungszeile exportieren; Empfänger sieht die Widmung beim Import einmalig | S | Sozial
360 | Look-der-Woche-Rotation — App kürt wöchentlich deterministisch einen mitgelieferten Look mit Vorschau-Banner | S | Sozial
361 | Familien-Farbprofil — zweites gespeichertes Look-Profil „für gemeinsames Anschauen" mit einem Wechsel-Knopf im Header | M | Sozial
362 | Vorher/Nachher-Look-Vergleichsbild — Export zeigt denselben Screen in altem und neuem Theme nebeneinander | M | Sozial
363 | Erfolgs-Postkarten — Meilenstein-Karten (Streak 100) im Postkarten-Design mit Briefmarken-Ecke zum Verschicken als Bild | M | Sozial
364 | Look-Bewertungs-Tagebuch — eigene Looks mit Sterne-Bewertung und Notiz versehen; hilft beim Kuratieren der Sammlung | S | Sozial
365 | Duett-Themes — zwei komplementäre Looks als Paar exportieren („dein Look + Partner-Look"); geteilte Identität | M | Sozial
366 | Klassen-Quiz-Beamer-Modus — Quiz-Ansicht in XXL-Typo mit hohem Kontrast für Berufsschul-Projektor | M | Sozial
367 | Look-Zeitkapsel — Theme-Historie speichert jeden gespeicherten Look mit Datum; „so sah RED im Januar aus"-Galerie | M | Sozial
368 | Signatur-Farbe im Export — alle teilbaren Bilder tragen dezent die persönliche Akzentfarbe als Wiedererkennung | S | Sozial
369 | Import-Vorschau-Quarantäne — geteilte Looks zeigen erst eine Live-Vorschau auf Beispiel-Screens vor dem Anwenden | M | Sozial
370 | Mentor-Ansichts-Paket — ausgewählte (nicht-private) Dashboards als Read-only-HTML-Export für Lehrmeister/Eltern | L | Sozial
371 | Look-Sammler-Abzeichen — Anzahl gesammelter/erstellter Looks als kleines Sammler-Level im Paletten-Editor | S | Sozial
372 | Sprach-Tandem-Karte — Lexis-Fortschritt als zweisprachige Share-Karte (DE+KU) für Familien-Motivation | M | Sozial
373 | Thematische Look-Pakete — Looks gebündelt exportieren („Winter-Paket: 3 Themes + Widget-Layout") als eine Datei | M | Sozial
374 | Widget-Layout teilen — Dashboard-Anordnung als eigener Share-Code getrennt vom Farb-Look | M | Sozial
375 | Ausdruckbare Lernposter — Lexis-Themenfeld als A4-Poster-PDF-Layout (print-css) für die Werkstatt-Wand | M | Sozial
376 | Rezept-Karten-Export — Rezepte als hübsche Bild-Karte mit Zutaten-Grid; das meist-geteilte Alltagsformat | M | Sozial
377 | Erfolgs-Kalender-Export — Monats-Heatmap als Bild mit Titel „Mein Juli"; Zahlen bleiben optional anonym | S | Sozial
378 | Look-Duell — zwei Looks nebeneinander stellen und per Tap den Sieger wählen; Turnier-Modus kürt den Haus-Look | M | Sozial
379 | Abschieds-Screenshot beim Look-Wechsel — beim Überschreiben eines Looks automatisch eine Vorschau in die Zeitkapsel legen | S | Sozial
380 | Gruppen-Challenge-Blatt — 30-Tage-Challenge als ausdruckbares Blatt mit Feldern für mehrere Namen (Familie/Lehrbetrieb) | M | Sozial
381 | Universelle Teilen-Schicht — eine Share-Komponente (navigator.share + Fallback Download/Copy) für alle Exportkarten | M | Sozial
382 | Anonymisier-Schalter im Export — jede Share-Karte kann Zahlen durch Prozentbalken ersetzen; teilen ohne Detail-Preisgabe | S | Sozial
383 | Look-Bewerbungs-Screenshot-Set — ein Klick erzeugt 3 Screens (Dashboard/Lernen/Finanzen) im aktuellen Look als Bildserie | M | Sozial
384 | Fortschritts-Duell-Vorlage — „Ich vs. Bruder"-Wochenblatt mit zwei Streak-Spalten als generiertes Bild, manuell ausfüllbar | S | Sozial
385 | Look-Adventskalender — 24 mitgelieferte Mini-Looks im Dezember, täglich einer freischaltbar; Ritual-Charme | M | Sozial
386 | Werkstatt-Modus-Visitenkarte — Profilkarte mit Name, Lehrjahr, Betrieb als Bild für den Berufsschul-Kontext | S | Sozial
387 | Zitat-Karten-Generator — Tageszitat als typografisch schönes Bild im eigenen Theme; tägliches Share-Material | S | Sozial
388 | Look-Kompatibilitäts-Check — Import prüft Schema-Version und meldet freundlich, welche Effekte das Gerät nicht schafft | S | Sozial
389 | Geteilte Galerie-Wand lokal — importierte Looks anderer als „Wand" mit Herkunfts-Namen; die eigene Mini-Community | S | Sozial
390 | Sticker-Bogen-Export — verdiente Badges als Sticker-Bogen-PNG (transparent) für Messenger-Nutzung | M | Sozial
391 | Lehrmeister-Wochenrapport-Design — Baustellen-Woche als sauber formatierter Rapport-Export; Design überzeugt den Chef | M | Sozial
392 | Look-Streufaktor — Zufalls-Knopf erzeugt aus 2 gespeicherten Looks einen Misch-Look; Remix als Spiel | S | Sozial
393 | Countdown-Einladungskarte — Ereignis (Prüfung/Feier) als Countdown-Bild mit Theme-Hintergrund zum Verschicken | S | Sozial
394 | Familien-Dashboards-Umschalter-Optik — mehrere lokale Personen-Profile mit je eigenem Look, Wechsel über Avatar-Ring | L | Sozial
395 | Übergabe-Paket beim Gerätewechsel — Look+Layout+Favoriten als eine „Umzugskiste"-Datei mit hübschem Assistenten | M | Sozial
396 | Erfolgs-Feed nur für dich — chronologische Wand aller Share-Karten, die je erzeugt wurden; privates Trophäen-Album | M | Sozial
397 | Beifahrer-Modus — vereinfachte Großansicht einer Liste (Einkauf) zum Rübergeben des Handys an Dritte | M | Sozial
398 | Look-Signaturen im Datenpaket — geteilte Looks tragen Hash-Signatur; Import erkennt Manipulation/Beschädigung | M | Sozial
399 | Mini-Podium fürs FamilienQuiz — Ergebnis-Ansicht als animiertes 3-Stufen-Podium mit Konfetti nur für Platz 1 | S | Sozial
400 | Teilen-Vorschau-Ehrlichkeit — jede Share-Aktion zeigt exakt das ausgehende Bild in Originalgröße vor dem Export | S | Sozial

## 9. Barrierefreiheit & Komfort (401–450)

401 | Globale Schriftgrößen-Stufen 5-stufig — von 87% bis 130% als Setting mit Live-Vorschau; wirkt auf alle rem-basierten Größen | S | Komfort
402 | Echter High-Contrast-Modus — eigenes Token-Set mit 7:1-Kontrasten und sichtbaren Rahmen statt nur „dunkler" | M | Komfort
403 | Farbenblind-Paletten (3 Varianten) — Deutan/Protan/Tritan-sichere Akzent-Sets als 1-Klick-Presets | M | Komfort
404 | Nie-nur-Farbe-Regel — jeder Status trägt zusätzlich Icon oder Muster (✓/!/Schraffur); systemweiter Audit + Fix | M | Komfort
405 | reduced-motion-Vollausbau — alle Canvas-Loops und Autoplay-Effekte respektieren die OS-Einstellung mit statischen Alternativen | M | Komfort
406 | Lesemodus-Schalter für jede Textansicht — Serifenoption, 1.8-Zeilenhöhe, Sepia-Ton für lange Lesesitzungen | M | Komfort
407 | Dyslexie-freundliche Option — erhöhte Buchstabenabstände + markierte Wortanfänge als Schalter im Komfort-Bereich | S | Komfort
408 | Tastatur-Kurzbefehl-Übersicht — „?"-Taste öffnet ein Cheat-Sheet aller Shortcuts der aktuellen View | M | Komfort
409 | Kommandopalette (Ctrl+K) — jede Aktion/Navigation über ein Suchfeld erreichbar; Power-Komfort und Motorik-Hilfe zugleich | L | Komfort
410 | Skip-Links — „Zum Inhalt springen" als erster Tab-Stopp; Tastatur-Nutzer sparen sich die Nav bei jedem Screen | S | Komfort
411 | Live-Region-Standard für Toasts — Statusmeldungen als aria-live höflich angesagt; Screenreader bleiben informiert | S | Komfort
412 | Beschriftete Icon-Buttons überall — Audit: jedes Icon-only-Element bekommt aria-label; Messlatte 100% | M | Komfort
413 | Fokus-Falle-freier Dialog-Standard — Fokus-Management (rein, gefangen, zurück) in der Dialog-Primitive zentral gelöst | M | Komfort
414 | Große-Ziele-Modus — Touch-Ziele global auf 48px+ anheben unabhängig vom Baustellen-Modus; Motorik-Komfort | S | Komfort
415 | Einäugige-Prüfung-Simulator — Dev-Overlay simuliert Blur/Kontrastverlust, um Lesbarkeit realistisch zu testen | M | Komfort
416 | Zeitlimit-Freiheit — nichts in der App (Quiz-Timer etc.) ohne Option „ohne Zeitdruck"; Prüfungsangst-freundlich | S | Komfort
417 | Kontrast-Schnellregler — Slider hebt globalen Textkontrast in 3 Stufen an ohne Theme-Wechsel | M | Komfort
418 | Sanfte-Farben-Modus — Alternative mit entsättigten Signalfarben für Reizempfindlichkeit (Migräne-freundlich) | S | Komfort
419 | Vorlese-Knopf für Notizen — SpeechSynthesis liest lange Texte mit Absatz-Hervorhebung mit; Pendeln-tauglich | M | Komfort
420 | Einstellbare Startseite — welche View nach Boot erscheint, ist frei wählbar; jeder startet in seinem Kraftraum | S | Komfort
421 | Bestätigungs-Stufen-Regler — Nutzer wählt: viel bestätigen (Sicherheit) vs. wenig (Tempo) mit Undo-Ausgleich | M | Komfort
422 | Zoom-Stabilität bis 200% — Layout-Audit bei Browser-Zoom 200%: nichts überlappt, nichts verschwindet | M | Komfort
423 | Kontexthilfe-Punkte — dezente ?-Punkte an komplexen UI-Stellen mit 2-Satz-Erklärung im Popover; lernbare App | M | Komfort
424 | Fehlertoleranz bei Eingaben — Datum/Betrag-Felder verstehen „morgen", „14.7.", „12.50" gleichermaßen; Parser statt Format-Zwang | M | Komfort
425 | Ruhige-Ecke-Garantie — mindestens ein Screen (Tagebuch) bleibt immer effekt-frei, egal welcher Look aktiv ist | S | Komfort
426 | Konsistente Zurück-Semantik — Android-Back, Browser-Back und UI-Back tun überall exakt dasselbe; Vertrauen in Navigation | M | Komfort
427 | Formular-Wiederherstellung — abgebrochene Eingaben überleben Navigation/Reload als Entwurf mit Wiederaufnahme-Chip | M | Komfort
428 | Farbe-Benennung im Paletten-Editor — jede gewählte Farbe wird benannt („dunkles Petrol"); hilft Farbschwäche und Kommunikation | S | Komfort
429 | Erinnerungs-Stil-Wahl — Hinweise wahlweise als Banner, Punkt oder Liste; Reiz-Level selbst bestimmen | M | Komfort
430 | Screenreader-Tour durchs Dashboard — logische Überschriften-Hierarchie h1–h3 in jedem Widget; Struktur-Audit | M | Komfort
431 | Wortabstands-Regler für Lexis — einstellbarer Abstand in Lerntexten; Lesefluss-Hilfe beim Zweitsprache-Lesen | S | Komfort
432 | Nicht-stören-Fenster — Zeitfenster ohne jede Badge/Puls/Hinweis-Optik; die App ist dann einfach still | M | Komfort
433 | Klare Ladezustands-Sprache — „Lädt…" nie allein: immer was lädt und ob Warten nötig ist („Lexikon lädt, du kannst weiterarbeiten") | S | Komfort
434 | Einstellungs-Suche mit Synonymen — „dunkel" findet auch „Theme/Modus/Nacht"; kleiner Synonym-Index | M | Komfort
435 | Touch-Alternativen für alle Hover-Funktionen — Audit: jede Hover-Info hat Longpress/Tap-Pendant | M | Komfort
436 | Verlässliche Scroll-Positionen — jede Liste merkt ihre Position beim Zurückkommen; nie wieder oben anfangen | M | Komfort
437 | Abkürzbare Animationen — jede Zeremonie (Level-Up, Truhe) per Tap überspringbar; Respekt vor Eile | S | Komfort
438 | Ein-Auge-freundliches Farb-Doppel — wichtige Vergleiche (Ist/Soll) zusätzlich durch Position/Form unterscheidbar | S | Komfort
439 | Alters-Sehen-Preset — Kombination größere Schrift + höherer Kontrast + reduzierte Transparenzen als 1 Schalter (für Eltern) | S | Komfort
440 | Verstecktes-nie-verloren-Prinzip — per Modul-Flags ausgeblendete Bereiche in Suche/Kommandopalette weiter auffindbar mit Hinweis | S | Komfort
441 | Sanfter Theme-Übergang bei OS-Wechsel — Auto-Dark folgt dem OS mit 1s-Crossfade statt hartem Umschlag | S | Komfort
442 | Deutliche aktive Zustände — ausgewählte Chips/Tabs unterscheiden sich durch Füllung UND Form, nicht nur Farbton | S | Komfort
443 | Rechenweg-Transparenz — abgeleitete Zahlen (Score, Quote) zeigen per Tap ihre Formel in Worten; Vertrauen durch Erklärung | M | Komfort
444 | Pausierbare Auto-Rotationen — alles was automatisch wechselt (Zitate, Banner) hat einen Pausen-Punkt | S | Komfort
445 | Fingerfreundliche Datums-Eingabe — großes Rad/Kachel-Datumspicker statt nativer Mini-Kalender auf Touch | M | Komfort
446 | Konsistente Icon-Bedeutung — ein Icon = eine Bedeutung app-weit (Stift immer bearbeiten); Icon-Glossar als lebende Seite | M | Komfort
447 | Motorik-Toleranz bei Gesten — Swipe-Schwellen und Wackel-Toleranz einstellbar; Tremor-freundlich | M | Komfort
448 | Immer-sichtbarer-Speichern-Status — „gespeichert ✓" Mikro-Text nach jeder Auto-Speicherung; lokale App verdient Vertrauen | S | Komfort
449 | Erweiterte Fokus-Sichtbarkeit-Option — 3px-Ring + Hintergrundwechsel für Sehschwäche statt Standard-Ring | S | Komfort
450 | Barrierefreiheits-Selbstaudit-Seite — eingebaute Checkliste testet die eigene Konfiguration (Kontrast, Größen) und gibt Empfehlungen | M | Komfort

## 10. „Verrückt aber geil" (451–500)

451 | Wetter im Fenster — echtes Atlas-Wetter als Ambient-Layer: Regentropfen laufen übers UI-Glas, Schnee legt sich auf Kartenkanten | M | Wild
452 | App-Puls nach Herzschlag — Gesundheitsbereich-Ruhepuls (manuell erfasst) taktet das Ambient-Atmen der App | S | Wild
453 | Terminal-Boot-Sequenz — alternativer Boot: grüne Konsolen-Zeilen „RED KERNEL LOADING…" mit echten Modulnamen | S | Wild
454 | Papier-Modus — komplettes Theme als Bleistift-auf-Papier: Skizzen-Rahmen, Schraffur-Füllungen, Kritzel-Icons | L | Wild
455 | Zen-Garten-Leerlauf — nach 2 Minuten Inaktivität harkt ein feiner Sand-Effekt still über den Hintergrund | M | Wild
456 | Retro-CRT-Look — Wölbung, Phosphor-Nachleuchten und Kanal-Wechsel-Flackern beim Space-Wechsel (rein CSS/Canvas) | M | Wild
457 | Tages-Soundtrack-Visualizer — opt-in Ambient-Sound erzeugt reaktive Wellenlinien im Header (AudioContext-Analyser) | M | Wild
458 | Gravitations-Spielzeug — Shake-Geste lässt alle Karten kurz physisch fallen und wieder einrasten; sinnlos, unvergesslich | M | Wild
459 | Zeitraffer-Ich — App zeichnet (lokal) täglich 1 Dashboard-Screenshot und spielt das Jahr als 20s-Film ab | M | Wild
460 | Kurdischer Teppich-Modus — Border-Ornamente aus generativen Kelim-Mustern (Canvas, deterministisch aus Nutzer-Hash) | M | Wild
461 | Blaupausen-Röntgenblick — Longpress auf leere Fläche zeigt die View als Architektur-Blaupause mit Modul-Grenzen | M | Wild
462 | Lebende App-Ikone — PWA-Badge/Titel wechselt mit Tageszustand (Streak-Flamme im Titel bei aktiver Serie) | S | Wild
463 | Anti-Schwerkraft-Scroll — am Listenende schweben die letzten 3 Karten kurz schwerelos; Ende als Erlebnis | S | Wild
464 | Datenregen-Bildschirmschoner — Matrix-Regen aus echten eigenen Wörtern/Zahlen (nicht-privat) nach 5 Min Leerlauf | M | Wild
465 | Jahreszeiten-Baum im Dashboard — ein Baum-Widget durchlebt das Jahr und trägt Früchte pro Meilenstein | M | Wild
466 | Doppelgänger-Cursor — Desktop-Ostern: der Cursor bekommt selten (1%) einen kleinen Schatten-Begleiter für 10s | S | Wild
467 | Synthwave-Fahrmodus — Auto-Modul-Theme mit Retro-Sonne, Gitterboden und Fahrt-Parallax | M | Wild
468 | App-Wetterbericht — „Heute in RED: 3 fällige Karten, Finanz-Hoch, Lern-Front zieht auf" als Meteo-Moderation gestylt | M | Wild
469 | Piraten-Karten-Navigation — App-Grid als vergilbte Schatzkarte, Module als Inseln, besuchte Wege als Kielwasser | L | Wild
470 | Nordlicht bei Bestleistung — persönlicher Rekord löst einmalig ein großes Aurora-Ereignis über der ganzen App aus | S | Wild
471 | Tamagotchi-Sicherung — ein kleiner Sicherungsautomat als Maskottchen reagiert mimisch auf App-Zustand (Backup alt = besorgt) | M | Wild
472 | Geheimer Freefall-Modus — Konami-Code lässt Partikel der Space-Signatur 10s als spielbaren Fangen-Klick-Regen fallen | S | Wild
473 | Röhrenverstärker-Aufwärmen — Sound-System (opt-in) „wärmt auf": erste Sekunde leicht gedämpft mit Glüh-Visual am Lautstärke-Icon | S | Wild
474 | Zwillings-Dimension — Taste hält gedrückt = die App zeigt sich spiegelverkehrt im Alternativ-Theme; Blick in die andere Welt | S | Wild
475 | Lebender Hintergrund aus Lernstoff — Hintergrund-Nebel formt langsam schemenhaft das Wort des Tages (Canvas-Morphing) | M | Wild
476 | Kartenhaus-Statistik — Wochenbilanz stapelt sich als Kartenhaus; instabile Wochen wackeln sichtbar (aber fallen nie) | M | Wild
477 | ASCII-Modus — kompletter Screen als ASCII-Art-Rendering für 10 Sekunden per Geheim-Geste; Screenshot-Gold | M | Wild
478 | Zeitlupen-Regen im Fokus-Timer — Pomodoro-Countdown als fallende Tropfen, die im Fokus einfrieren und in Pausen fließen | M | Wild
479 | Kompass der Prioritäten — Dashboard-Kompassnadel zeigt physisch auf das Widget mit der höchsten Dringlichkeit | M | Wild
480 | Museum der gelöschten Dinge — Papierkorb als kleines Museum mit Sockeln und Messingschildern („Notiz, 3 Tage alt") | M | Wild
481 | Echtzeit-Schatten nach Sonnenstand — Kartenschatten wandern im Tagesverlauf mit dem realen Sonnenwinkel (Datum+Uhrzeit, lokal) | S | Wild
482 | Herzschlag-Deadline — die letzte Stunde vor einer Prüfung pulsiert der App-Rahmen im ansteigenden Ruhepuls-Takt | S | Wild
483 | Bonsai-Branch-Ansicht für Notizen — ein Notiz-Themenbaum als pflegbarer Bonsai; Beschneiden = Archivieren | L | Wild
484 | Glückskeks-Longpress — Longpress aufs Tageszitat zerbricht einen Keks-Visual und zeigt ein zweites, seltenes Zitat | S | Wild
485 | Traumtagebuch-Nachtmodus — zwischen 0 und 5 Uhr bekommt das Tagebuch einen Sternenhimmel-Editor mit Schweif-Cursor | S | Wild
486 | Aufzieh-Uhr-Wochenstart — Montag früh will die App symbolisch „aufgezogen" werden: eine Dreh-Geste spannt die Woche | M | Wild
487 | Farben hören — Paletten-Editor spielt (opt-in) zu jeder Farbe einen passenden Ton; Palette als kleine Melodie | M | Wild
488 | Infinite-Zoom-Logo — aufs Logo zoomen öffnet eine Fraktal-Reise durch alle Space-Icons bis zurück zum Dashboard | L | Wild
489 | Statik-Modus bei Gewitter — meldet Atlas-Wetter Gewitter, knistert (visuell) feine Elektrostatik an Kartenrändern | S | Wild
490 | Origami-Übergänge — Seitenwechsel faltet die alte View als Papier zusammen und entfaltet die neue (CSS 3D-Transforms) | L | Wild
491 | Gedanken-Nebel beim Tippen — im Notiz-Editor steigen getippte Schlüsselwörter als verblassende Nebelwörter auf | M | Wild
492 | Discokugel-Freitag — Freitag 17 Uhr: einmalige 5s-Lichtpunkte-Rotation über dem Dashboard als Wochenend-Einläutung | S | Wild
493 | Persönliches Wappen-Generator — aus Initialen, Lieblingsfarbe und Top-Bereich entsteht ein deterministisches SVG-Wappen fürs Profil | M | Wild
494 | Schwerelos-Erfolgsmodus — 100%-Tage lassen alle Häkchen der View einmal langsam nach oben davonschweben | S | Wild
495 | Radio-Tuner-Navigation — alternative Space-Wahl als Drehregler mit Frequenz-Skala und Rausch-Übergängen (opt-in Gimmick) | M | Wild
496 | Eiskristall-Wachstum im Winter — bei Frost (Atlas) wachsen aus Kartenecken langsam feine Frost-Fraktale | M | Wild
497 | Lambda-Sonde [Transfer] — Performance-Monitor als Auspuff-Messgerät-Optik: die App „läuft fett/mager" je nach FPS | S | Wild
498 | Türklingel für neue Tage [Transfer] — der erste App-Start des Tages klingelt (opt-in) wie eine Werkstatt-Türglocke mit Licht-Schwung | S | Wild
499 | Paralleluniversums-Vorschau [Transfer] — „Was wäre wenn"-Knopf zeigt das Dashboard mit den Daten von vor 1 Jahr im Retro-Filter | M | Wild
500 | RED-Sternwarte — einmal pro Nacht (erster Start nach 22 Uhr) öffnet sich ein Vollbild-Sternenhimmel, in dem die eigenen Meilensteine als benannte Sterne stehen | M | Wild

## ⭐ TOP 20

1. **151 · Motion-Tokens** — Ein Nachmittag Arbeit, danach spricht jede Animation im Haus dieselbe Sprache; Fundament für alles Weitere.
2. **001 · Design-Tokens-Katalog** — Beendet Ad-hoc-Farben und macht alle Theme-Ideen (Paletten-Editor, Saison-Themes) überhaupt erst sauber möglich.
3. **255 · Baustellen-Modus** — Der eine Schalter, der die App für den echten Alltag des Nutzers (Handschuhe, Sonne, Staub) tauglich macht.
4. **013 · Empty-State-Baukasten** — 30+ Module profitieren sofort; leere Bereiche werden von toten Enden zu Einladungen.
5. **004 · Paletten-Editor** — Das fehlende Herzstück der Personalisierung; macht aus 12 Presets unendlich viele.
6. **409 · Kommandopalette (Ctrl+K)** — Ein Feature, das Power-Nutzung, Motorik-Hilfe und Auffindbarkeit gleichzeitig löst.
7. **102 · Sparkline-Primitive** — Eine kleine Canvas-Funktion verwandelt Dutzende statische Zahlen-Karten in lebendige Trends.
8. **153 · Choreografie-Stagger** — 30 Minuten CSS, und jede Liste wirkt wie eine teure App.
9. **304 · content-visibility für Listen** — Größter Scroll-Performance-Gewinn pro Zeile Code auf Mittelklasse-Handys.
10. **211 · Juice-Regler** — Löst den Zielkonflikt „Wow vs. Ruhe" elegant: jeder stellt sein eigenes Belohnungs-Niveau ein.
11. **352 · Look-Code zum Abtippen** — Teilen ohne Server, ohne Bild, ohne Aufwand; die lokal-first-Antwort auf Theme-Stores.
12. **105 · Heatmap-Primitive vereinheitlicht** — Konsolidiert drei Implementierungen und gibt allen künftigen Modulen Heatmaps geschenkt.
13. **427 · Formular-Wiederherstellung** — Unsichtbar bis zu dem Moment, in dem sie einen Wutanfall verhindert; purer Vertrauensgewinn.
14. **200 · View-Transition-API-Adapter** — Native, flüssige Seitenwechsel fast gratis auf modernen Browsern, mit sauberem Fallback.
15. **007 · Information-Density-Modus** — Ein data-Attribut, drei Zielgruppen (Power/Normal/Ruhe) glücklich.
16. **254 · Sicherungskasten-Modulmanager** — Verwandelt eine trockene Einstellung in das charmanteste berufsbezogene UI-Stück der App.
17. **150 · Farbsichere Serienpalette** — Eine Entscheidung, die jedes Chart für Farbenblinde lesbar macht — für immer.
18. **320 · Frame-Zeit-adaptive Partikel** — Effekte regeln sich selbst nach echter Leistung statt Geräte-Raterei; Wow ohne Ruckeln.
19. **143 · Statistik-Storycards** — Aus vorhandenen Daten entstehen monatlich drei Momente von echtem Stolz; hoher emotionaler ROI.
20. **462 · Lebende App-Ikone** — Winziger Aufwand, täglicher Berührungspunkt: die App lebt schon im Tab-Titel.

## 🚀 5 Killer-Features

**255 · Baustellen-Modus** — BABAT RED gehört einem Elektriker-Lehrling, und keine App der Welt hat einen Modus für seine Realität: pralle Sonne, Arbeitshandschuhe, eine Hand an der Leiter. Ein einziger Schalter (XL-Touchziele, Maximalkontrast, Effekte aus, Einhand-Zonen) macht RED zum einzigen Organizer, der auf der Baustelle wirklich funktioniert — und erzählt gleichzeitig die stärkste Produkt-Story.

**004 + 051 · Paletten-Editor mit KI-Generator** — Die Kombination aus handwerklichem Farb-Editor (mit Kontrast-Wächter) und KI-Prompt („Herbstwald am Abend" → fertige Palette) macht aus dem Look-System eine kreative Spielwiese. Zusammen mit dem Look-Code (352) entsteht ein kompletter Erstellen-Teilen-Sammeln-Kreislauf — ohne einen einzigen Server.

**152 + 200 · Shared-Element-Übergänge auf View-Transition-Basis** — Wenn die geklickte Karte in ihre Detail-Ansicht morpht statt hart zu schneiden, springt die gefühlte Qualität der ganzen App eine Klasse nach oben. Die native View-Transition-API liefert das auf modernen Browsern fast gratis; der Adapter mit CSS-Fallback macht es risikofrei einführbar.

**254 + 252 · Elektro-Ästhetik-Paket (Sicherungskasten + Schaltplan-Graph)** — Module als Sicherungsautomaten umlegen, den Lern-Graph als DIN-Schaltplan mit Leiterbahnen lesen: Das ist Personalisierung, die tiefer geht als Farben — die App spricht die Berufssprache ihres Besitzers. Kein generisches Theme kann das nachmachen.

**500 · RED-Sternwarte** — Der eine „verrückt aber geil"-Moment mit Seele: Beim ersten Start nach 22 Uhr öffnet sich ein Sternenhimmel, in dem jeder eigene Meilenstein als benannter Stern steht. Rein aus lokalen Daten, ein Canvas, keine Dependency — und ein Ritual, das aus einem Organizer ein persönliches Universum macht.
