# 🌍 Welt-Karte 3D

**Interaktive, realistische 3D-Weltplattform – Prototyp (Phase 2)**

Ein frei erkundbarer 3D-Globus im Browser: vom Weltraum bis zur Bodenperspektive, mit
mehrsprachiger Oberfläche (Deutsch, Englisch, Kurmancî, Soranî, Arabisch, Türkisch, Persisch),
Städtesuche, Tag/Nacht- und Wettersystem, historischen Kartenebenen, Werkzeugen und einer
quellenbasierten, neutral gekennzeichneten Darstellung der Region **Kurdistan**.
Läuft offline als PWA – ohne Build-Schritt und ohne externe Dienste.

---

## Schnellstart

Es wird **kein Build-Schritt und kein Server** benötigt – alle Bibliotheken und Geodaten
liegen im Repository:

```bash
# Variante 1: Datei direkt öffnen
index.html im Browser öffnen (Doppelklick)

# Variante 2 (empfohlen): lokaler Server
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Empfohlen: aktueller Chrome/Edge/Firefox auf dem Desktop. Mobil funktionieren Globus,
Suche und Ebenen (Touch: ziehen = drehen, Pinch = zoomen); der Spaziermodus ist für
Desktop mit Maus und Tastatur ausgelegt.

## Bedienung

| Aktion | Eingabe |
|---|---|
| Globus drehen | Ziehen (Maus/Finger) oder Pfeiltasten |
| Zoomen | Mausrad, Pinch-Geste oder +/− |
| Ort auswählen | Klick auf Globus, Stadt-Label oder Kulturstätten-Label |
| Suchen | Suchleiste oben (auch kurdische Namen, z. B. „Hewlêr“, „Amed“, „Silêmanî“) |
| Ebenen | Seitenleiste: Grenzen, Kurdische Kulturregion, Autonome Region Kurdistan, Städte, Kulturstätten, Flugverbindungen, Wolken |
| Historische Ebene | Auswahl „Zeitreise“: Mederreich · Kurdische Fürstentümer · Republik Mahabad 1946 · KRI heute |
| Tageszeit / Jahreszeit / Wetter | Schieberegler bzw. Auswahlfelder (Wetter wirkt im Spaziermodus) |
| Spaziermodus | „Spaziermodus“ oder „Hier spazieren“ – WASD + Maus, Shift = laufen, Leertaste = springen, V = Third-Person, Esc = Maus freigeben |
| Flugmodus (Drohne) | im Spaziermodus umschalten – R/F = steigen/sinken |
| Werkzeuge | Entfernung messen (Großkreis), geführte Tour, Foto (PNG), Video (WebM), Link kopieren, Geografie-Quiz |
| Sprachsuche | 🎤-Button in der Suchleiste (browserabhängig) |
| Favoriten | im Infopanel speichern (mit Notiz), erscheinen als ♥ auf dem Globus |
| Vorlesen | 🔈-Button im Infopanel (Sprachausgabe) |

## Was der Prototyp bereits kann (Phase 1 + 2)

- **Vollständig navigierbarer 3D-Globus** mit Trägheits-Steuerung, Kameraflügen,
  Tastatursteuerung und stufenlosem Zoom vom Weltraum bis in Bodennähe
- **Prozedural erzeugte Erd-Texturen** (Klimazonen, Ozeane, Grenzen) aus gemeinfreien
  Natural-Earth-Vektordaten – keine fremden Satellitenbilder nötig
- **Himmelssimulation**: Sonnenstand (Echtzeit/Regler), Jahreszeiten mit Deklination,
  **Mond mit berechneter Phase**, Stadtlichter auf der Nachtseite, Sternenhimmel,
  Atmosphärenglühen, driftende Wolken
- **Wettersystem im Spaziermodus**: klar, Regen, Schnee, Nebel, Gewitter – mit Partikeln,
  Sichtweite, Blitzen und **prozeduralen Umgebungsgeräuschen** (Wind, Regen, Donner, Vögel)
- **Spazier- und Flugmodus**: Ego- oder Third-Person-Perspektive (Avatar), Drohnenflug mit
  Höhenanzeige und Kompass, prozedurales Gelände je nach Region und Jahreszeit
- **Historische Kartenebenen (Zeitreise)**: Mederreich, kurdische Fürstentümer,
  Republik Mahabad 1946, Autonome Region Kurdistan – jeweils mit Definition, Periode,
  Quellen und deutlichem Näherungs-Hinweis
- **Kulturstätten-Ebene**: 12 Stätten (u. a. Zitadelle Erbil, Bisotun, Lalisch, Shanidar,
  Göbekli Tepe, Halabdscha-Denkmal, Newroz in Akrê) mit Einzelquellen
- **Geführte Tour „Kurdistan“**: 15 Stationen mit automatischer Kamerafahrt,
  Infopanels und Erzählerstimme (Sprachausgabe), pausier- und steuerbar
- **Werkzeuge**: Großkreis-Entfernungsmessung, Foto-Export (PNG),
  **Videoaufnahme** der 3D-Ansicht (WebM), teilbare Links
  (Ansicht + Sprache + Ebenen), Geografie-Quiz mit Punktewertung
- **Natur im Spaziermodus**: Seen mit animierten Wellen und Unterwassermodus,
  Vogelschwärme, im Wind schwankende Bäume; **Stadtgeräusche** (Verkehr, Hupen)
  beim Spaziergang in Städten
- **Prozedurale Stadtviertel**: beim Spaziergang aus einer Stadt heraus entstehen
  begehbare Häuserblocks mit Straßenraster und Gebäudekollision
- **Fahrzeugmodus**: vereinfachtes Auto (Third-Person, drehende Räder) zum Fahren
  durch Stadt und Gelände
- **Ebene „Historische Handelsrouten“**: illustrativer Seidenstraßen-Zweig und
  Karawanenroute Bagdad–Diyarbakır, mit Quellen und Näherungs-Hinweis
- **Ebene „Kurdische Sprachvarianten“**: ungefähre Zonen für Kurmancî, Soranî,
  Südkurdisch, Zazakî und Goranî/Hewramî mit Quellen und Kontinuum-Hinweis
- **Bootsmodus** auf Seen (Ufer-Kollision, Wellengang), **Jahresregler**
  (700 v. Chr. bis heute) für die Zeitreise und **Wissensquiz Kurdistan**
  (Mehrfachauswahl) zusätzlich zum Geografie-Quiz
- **Reiserouten**: gemessene Pfade benennen, speichern und als automatische
  Kamerafahrt abfliegen; **Live-Höhenprofil** und Höhenanzeige im Spaziermodus
- **Online-Geodaten** (abschaltbar, mit Offline-Fallback): **reale Höhendaten**
  (Terrain Tiles/AWS), **echte OSM-Gebäude und -Straßen** (Overpass) im
  Spaziermodus, **Live-Wetter mit Temperatur** (Open-Meteo) und
  **Straßen-Routenplanung** mit Distanz und Fahrzeit (OSRM)
- **Belebte Städte**: animierte Autos auf den realen Straßen und Fußgänger
  mit eigenen Zielen; **Echtzeit-Schatten** (bei hoher Grafikqualität),
  Himmelskuppel mit sichtbarer Sonne, zwei Baumtypen mit Farbvariation,
  Sonnen-Glanzlichter auf Gewässern und Ozeanen
- **Echte Flüsse und Seen** (OSM) im Spaziermodus – z. B. der Tigris bei
  Hasankeyf; **Großseen wie der Vansee** werden per Punktprobe erkannt und
  mit dem DEM-Wasserspiegel dargestellt; nachts **Straßenlaternen** und warm
  erleuchtete Gebäude, tagsüber treibende Wolken am Himmel
- **Zugfahrt auf realen Bahnstrecken** (OSM): Schotterbett und Schienen im
  Gelände, ein fahrender Zug pendelt die Strecke ab – per „Zugfahrt"-Button
  steigt man auf und fährt mit; mit **Zugrattern und Flugzeugbrummen** als
  Fortbewegungsgeräusche
- **Klimazonen-Vegetation**: Breitengrad und Live-Temperatur bestimmen
  Baumdichte, Artenmix und Farben (tropisch, arid, gemäßigt, boreal, Tundra);
  **weidende Schaf- und Ziegenherden** in ländlichen Gebieten
- **Flugzeug im Flugmodus** (Third-Person): neigt sich in Kurven, Propeller
  dreht sich
- Die **Definitionen der sensiblen Kurdistan-Ebenen** liegen jetzt in allen
  7 Sprachen vor (inkl. Kurmancî und Soranî)
- **Sprachsuche per Mikrofon** (sofern der Browser Spracherkennung unterstützt)
- **Favoriten mit Notizen** (dauerhaft im Browser) und ♥-Markern auf dem Globus
- **Animierte Flugverbindungen** zwischen Weltstädten (Simulation)
- **Suche** über Länder, Städte, Kulturstätten und Regionen – inklusive kurdischer,
  arabischer, türkischer und persischer Namensvarianten
- **Mehrsprachige Oberfläche** (7 Sprachen) inkl. **Rechts-nach-links-Layout** für
  Soranî, Arabisch und Persisch; **Vorlesefunktion** per Sprachausgabe
- **Barrierefreiheit**: Tastaturbedienung, einstellbare Schriftgröße, Hochkontrast-Modus
- **Offline-Modus (PWA)**: Service Worker speichert die komplette App beim ersten Besuch
- **Grafikqualitäts-Stufen** (niedrig/mittel/hoch)
- **Kurdistan-Ebenen** (siehe unten) mit Legende, Definition, Datum und Quellen

## Darstellung Kurdistans

Kurdistan ist als geografische, sprachliche, historische und kulturelle Region integriert –
transparent und neutral gekennzeichnet:

1. **Ebene „Kurdische Sprach- & Kulturregion“** – ungefährer Umriss der kurdisch geprägten
   Gebiete in der Türkei, im Irak, im Iran und in Syrien (gestrichelte Linie + Schraffur =
   „ungefähr, kulturell, keine politische Grenze“).
2. **Ebene „Autonome Region Kurdistan (Irak)“** – Umriss der KRG-verwalteten Gouvernements,
   verfassungsrechtlich verankert (Art. 117, irakische Verfassung 2005).
3. **Kurdische Städte** mit doppelter Beschriftung (offizieller Name + Kurmancî + Soranî),
   z. B. Erbil/Hewlêr, Diyarbakır/Amed, Sulaimaniyya/Silêmanî, Qamischli/Qamişlo, Kobane/Kobanî.
4. **Umstrittene bzw. gemischte Orte** (z. B. Kirkuk, Urmia) tragen eine neutrale
   ⚠-Kennzeichnung mit Erläuterung.
5. **Jede sensible Ebene** nennt Definition, Datenstand und Quellen – im Infopanel und
   unter „Quellen & Hinweise“.

Die vollständige Richtlinie steht in [`docs/KURDISTAN-DARSTELLUNG.md`](docs/KURDISTAN-DARSTELLUNG.md).

## Projektstruktur

```
index.html              Einstiegspunkt (keine Build-Tools nötig)
manifest.webmanifest    PWA-Manifest · sw.js: Service Worker (Offline-Modus)
css/style.css           Oberfläche (responsiv, RTL-fähig, Hochkontrast)
js/app.js               UI, i18n, Suche, Ebenen, Werkzeuge, Einstellungen
js/globe.js             3D-Globus, Kamera, Tag/Nacht-Shader, Mond, Flugbögen, Messlinien
js/walk.js              Spazier-/Flugmodus (Wetter, Jahreszeiten, Avatar, Partikel)
js/audio.js             prozedurale Umgebungsgeräusche (Web Audio, Natur/Stadt)
js/tools.js             Messung, Favoriten, Teilen-Links, Foto, Quiz
js/tour.js              geführte Touren (Kamerafahrt + Erzählerstimme)
js/texture.js           prozedurale Texturen (Tag, Nacht, Wolken, Regions-Overlay)
data/world-topo.js      Natural Earth 1:110M Länderumrisse (TopoJSON, gemeinfrei)
data/cities.js          Städte mit mehrsprachigen Namen und Kurzinformationen
data/regions.js         Regionsebenen inkl. Quellen- und Neutralitätsangaben
data/pois.js            Kulturstätten & Denkmäler mit Einzelquellen
data/history.js         historische Ebenen (Zeitreise) mit Quellen
data/routes.js          Flugverbindungen (Simulation)
data/tour.js            Stationen der geführten Kurdistan-Tour
data/i18n.js            UI-Übersetzungen (de, en, kmr, ckb, ar, tr, fa)
vendor/three.min.js     Three.js r147 (MIT)
vendor/topojson-client.min.js  TopoJSON-Client (ISC)
docs/ROADMAP.md         alle 100 geplanten Funktionen mit Status und Phase
docs/KURDISTAN-DARSTELLUNG.md  Redaktions- und Neutralitätsrichtlinie
```

## Roadmap

Die Projektbeschreibung umfasst **100 Funktionen** in vier Phasen (Prototyp → erweiterte Welt →
Simulation → globale Plattform). Stand jetzt: **66 umgesetzt, 19 teilweise, 15 geplant** – der
vollständige Katalog mit Status steht in [`docs/ROADMAP.md`](docs/ROADMAP.md). Alle offenen
Funktionen benötigen externe Datenquellen oder Dienste und sind den Phasen 3–4 zugeordnet:

- hochauflösende 3D-Tiles und Satellitenbilder (lizenzierte Quellen)
- Verkehrssimulation, Fuß-/Rad-/ÖPNV-Routing
- Zugmodus entlang realer Strecken; sichtbare Tierwelt
- Mehrspieler, virtuelle Klassenräume, VR/AR (WebXR)
- Community-Redaktionswerkzeuge und offene Entwickler-API

## Daten & Lizenzen

- **Natural Earth** (Länderumrisse über `world-atlas`): gemeinfrei (public domain)
- **Three.js**: MIT-Lizenz · **topojson-client**: ISC-Lizenz
- Regionsumrisse der Kurdistan-Ebenen: eigene, generalisierte Digitalisierung
  (Quellenangaben in `data/regions.js` und in der App unter „Quellen & Hinweise“)
- Einwohnerzahlen: gerundete Schätzwerte aus öffentlich zugänglichen Statistiken

**Meldesystem:** Fehlerhafte oder sensible Darstellungen bitte als GitHub-Issue melden.
