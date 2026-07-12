# Roadmap: 100 Funktionen

Status: ✅ umgesetzt · 🟡 teilweise/als Grundlage umgesetzt · 🔜 geplant (Phase in Klammern)

## Globus & Navigation

| # | Funktion | Status |
|---|---|---|
| 1 | Vollständig navigierbarer dreidimensionaler Globus | ✅ |
| 2 | Stufenloses Zoomen vom Weltraum bis zur Straßenebene | 🟡 stufenlos bis Bodennähe; Straßendaten folgen (Phase 3) |
| 3 | Hochauflösende Satelliten-/Luftbildansichten | 🔜 (Phase 3, lizenzierte Bildquellen) |
| 4 | Realistische 3D-Geländedarstellung | ✅ (reale Höhendaten via Terrain Tiles/AWS im Spaziermodus; prozeduraler Offline-Fallback) |
| 5 | Berge, Täler, Hochebenen, Schluchten | ✅ (reales Relief aus DEM-Daten am jeweiligen Ort) |
| 6 | 3D-Modelle von Städten und Gebäuden | ✅ (reale OSM-Gebäudegrundrisse extrudiert, via Overpass; prozeduraler Fallback · Detailmodelle Phase 4) |
| 7 | Begehbarer Fußgänger-/Spaziermodus | ✅ |
| 8 | Freie Bewegung durch Straßen, Plätze, Landschaften | ✅ (reale OSM-Straßen als begehbare Bänder im Gelände; prozeduraler Fallback) |
| 9 | Ich-Perspektive | ✅ (Spaziermodus) |
| 10 | Third-Person-Perspektive | ✅ (Avatar-Ansicht, Taste V oder HUD-Button) |
| 11 | Freier Flugmodus | ✅ (Flugmodus im Gelände + freie Orbit-Kamera) |
| 12 | Drohnenperspektive mit einstellbarer Höhe | ✅ (Flugmodus, R/F = steigen/sinken, Höhenanzeige) |
| 13 | Fahrzeugmodus (Auto, Motorrad, Fahrrad) | 🟡 vereinfachter Fahrmodus mit Auto (Third-Person, drehende Räder) ✅; echte Straßen (Phase 3) |
| 14 | Zugmodus entlang realer Strecken | ✅ (reale OSM-Gleise mit Schotterbett und Schienen; fahrender Zug zum Mitfahren) |
| 15 | Schiffsmodus | 🟡 Bootsmodus auf Seen (Ufer-Kollision, Wellengang) ✅; Meere/Schiffe (Phase 3) |
| 16 | Flugzeugmodus mit Start/Landung | 🟡 steuerbares Flugzeug im Flugmodus (Kurvenneigung, Propeller) + Flugbögen ✅; Start-/Landeanimationen (Phase 4) |
| 17 | Geh-, Lauf- und Sprunganimationen | ✅ (gehen, laufen, springen im Spaziermodus) |
| 18 | Animationen für Fahrzeuge/Flugzeuge/Schiffe/Züge | ✅ (fahrende Autos, Flugbögen, schaukelndes Boot, fahrender Zug) |

## Himmel, Wetter & Natur

| # | Funktion | Status |
|---|---|---|
| 19 | Dynamischer Tag-und-Nacht-Wechsel | ✅ (Echtzeit + Regler) |
| 20 | Sonnenauf-/-untergang | ✅ (Terminator, Himmelsfarbe im Spaziermodus) |
| 21 | Realistische Mondphasen | ✅ (Mond mit berechneter Phase, beleuchtet aus Sonnenrichtung) |
| 22 | Sternenhimmel | ✅ |
| 23 | Dynamische Wolkenbewegungen | ✅ (driftende Wolkenschicht) |
| 24 | Echtzeitnahe Wetterdarstellung | ✅ (Live-Wetter via Open-Meteo am Ort des Spaziergangs inkl. Temperatur; manuell übersteuerbar) |
| 25 | Regen, Schnee, Nebel, Sturm | ✅ (Partikel, Sichtweite, Blitz & Donner im Spaziermodus) |
| 26 | Windbewegung bei Vegetation | ✅ (Baumkronen wiegen sich, stärker bei Sturm) |
| 27 | Jahreszeitenwechsel | ✅ (Auswahl: Sonnendeklination, Schneegrenze, Vegetationsfarben) |
| 28 | Schneebedeckung nach Höhe/Jahreszeit | ✅ (Schneegrenze je Jahreszeit im Gelände) |
| 29 | Wasseroberflächen mit Wellen/Reflexion | ✅ (Wellen + Sonnen-Glanzlichter auf Seen; Sonnenglanz auf den Ozeanen des Globus) |
| 30 | Flüsse, Seen, Wasserfälle, Küsten | 🟡 Küsten, OSM-Flüsse/Kanäle, Seeflächen und Großseen (is_in + DEM-Spiegel, z. B. Vansee) ✅; Wasserfälle (Phase 4) |
| 31 | Unterwassermodus | ✅ (Eintauchen in Seen: Unterwassersicht und -licht) |
| 32 | Meeresboden/Unterwasserlandschaften | 🟡 prozeduraler Seegrund ✅; reale Meeresdaten (Phase 3) |
| 33 | Vegetation je Klimazone | ✅ (Klimazonen aus Breitengrad + Live-Temperatur steuern Baumdichte, Artenmix und Farbe: tropisch/arid/gemäßigt/boreal/tundra) |
| 34 | Wälder mit animierten Pflanzen | ✅ (Baumbestände je Klimazone; Kronen wiegen sich im Wind, stärker bei Sturm) |
| 35 | Wüsten, Steppen, Tundren, Regenwälder | 🟡 als Klimazonen auf dem Globus ✅ |
| 36 | Regionaltypische Tierarten | ✅ (weidende Schaf-/Ziegenherden in gemäßigten und ariden Zonen, Vogelschwärme) |
| 37 | Animierte Vögel, Wild- und Meerestiere | 🟡 Vogelschwärme, weidende Herden + Tierstimmen ✅; Meerestiere (Phase 4) |
| 38 | Realistische Umgebungsgeräusche | ✅ (prozedural: Wind, Böen – Web Audio) |
| 39 | Stadtgeräusche | ✅ (prozedural: Verkehrsbrummen und Hupen beim Stadtspaziergang) |
| 40 | Naturgeräusche | ✅ (Wind, Regen, Donner, Vogelstimmen je Wetter/Tageszeit) |

## Sprache, Suche & Barrierefreiheit

| # | Funktion | Status |
|---|---|---|
| 41 | Mehrsprachige Benutzeroberfläche | ✅ |
| 42 | Deutsch, Englisch, Kurdisch, Arabisch, Türkisch, Persisch | ✅ (inkl. RTL-Layout) |
| 43 | Kurdische Varianten Kurmandschi und Sorani | ✅ |
| 44 | Sprachsuche nach Ländern/Städten/Sehenswürdigkeiten | ✅ (Text + Mikrofon-Sprachsuche; browserabhängig) |
| 45 | Suche über alternative/historische/regionale Namen | ✅ (z. B. „Amed“, „Hewlêr“, „عين العرب“) |
| 46 | Automatische Übersetzung von Karteninformationen | 🟡 UI, Ortsnamen + Definitionen der sensiblen Kurdistan-Ebenen in allen 7 Sprachen ✅; übrige Volltexte (Phase 3) |
| 47 | Vorlesefunktion | ✅ (Sprachausgabe des Infopanels; kurdische Stimmen browserabhängig) |
| 48 | Barrierefreie Navigation | ✅ (Tastatursteuerung des Globus, ARIA-Labels, Fokus-Bedienung) |
| 49 | Untertitel für audiovisuelle Inhalte | 🟡 Tour-Erzählung mit mitlaufendem Text im Infopanel ✅; Video-Untertitel (Phase 3) |
| 50 | Anpassbare Schrift/Kontraste/Bedienelemente | ✅ (Schriftgröße, Hochkontrast-Modus) |

## Kurdistan: Region, Kultur & Geschichte

| # | Funktion | Status |
|---|---|---|
| 51 | Detaillierte Darstellung Kurdistans | ✅ (eigene Ebenen, Infotexte, Quellen) |
| 52 | Einblendbare Karte kurdisch geprägter Regionen | ✅ |
| 53 | Wichtige Städte (Erbil, Duhok, Sulaimaniyya, Diyarbakır, Van, Mahabad, Kermanschah, Qamischli, Kobane …) | ✅ (15 Städte mit Infos) |
| 54 | Kurdische Ortsnamen zusätzlich zu offiziellen | ✅ (Kurmancî + Soranî) |
| 55 | Historische Kartenebenen zur Region | ✅ (Mederreich, Fürstentümer, Republik Mahabad, KRI) |
| 56 | Infos über kurdische Geschichte und Kultur | ✅ (Regionsinfo, Städte, Kulturstätten, historische Ebenen) |
| 57 | Kurdische Kulturstätten und Denkmäler | ✅ (12 Stätten mit Einzelquellen, eigene Ebene) |
| 58 | Traditionelle kurdische Architektur | 🟡 Basar/Zitadelle/Höhlenstadt beschrieben; 3D-Modelle (Phase 3) |
| 59 | Regionale Kleidung und Kunstformen | 🔜 (Phase 3) |
| 60 | Musik, Tänze und Feste | 🟡 Infos (Dengbêj, Sanandaj-Musikstadt, Newroz); Medien (Phase 3) |
| 61 | Virtuelle Newroz-Feierlichkeiten | 🟡 Newroz-Kulturpunkt Akrê ✅; virtuelle Feier (Phase 3) |
| 62 | Infos zu Sprachen und Dialekten | ✅ (eigene Ebene: Kurmancî, Soranî, Südkurdisch, Zazakî, Goranî/Hewramî – mit Quellen und Kontinuum-Hinweis) |
| 63 | Archäologische Fundstätten | ✅ (Shanidar, Göbekli Tepe, Bisotun, Taq-e Bostan, Hasankeyf) |
| 64 | Historische Handels-/Wanderungsrouten | ✅ (illustrative Routen mit Quellen: Seidenstraßen-Zweig, Karawanenroute Bagdad–Diyarbakır) |

## Grenzen, Neutralität & Geschichte

| # | Funktion | Status |
|---|---|---|
| 65 | Neutrale Darstellung anerkannter Staatsgrenzen | ✅ (Natural Earth, eigene Ebene) |
| 66 | Optionale historische/administrative/kulturelle Grenzen | ✅ (kulturell, KRI, 4 historische Perioden) |
| 67 | Klare Kennzeichnung umstrittener Gebiete | ✅ (⚠-Kennzeichnung, z. B. Kirkuk) |
| 68 | Quellenangaben für politische/historische Daten | ✅ (je Ebene: Definition, Datum, Quellen) |
| 69 | Zeitreise-Modus | ✅ (Perioden-Auswahl mit eigenen Karten) |
| 70 | Zeitschieberegler für Perioden | ✅ (Jahresregler 700 v. Chr. – heute, aktiviert die passende Ebene) |
| 71 | Historische Stadtentwicklung | 🔜 (Phase 3) |
| 72 | Rekonstruktion historischer Gebäude | 🔜 (Phase 3) |
| 73 | Virtuelle Rundgänge durch historische Orte | 🟡 geführte Kamera-Tour ✅; begehbare Rekonstruktionen (Phase 3) |
| 74 | Informationspunkte (Text, Bild, Ton, Video) | 🟡 Text + Quellen + Vorlesen ✅; Bild/Video (Phase 3) |
| 75 | Geführte Touren mit Erzählerstimme | ✅ (Kurdistan-Tour, 15 Stationen, Sprachausgabe) |

## Persönliches, Community & Bildung

| # | Funktion | Status |
|---|---|---|
| 76 | Individuelle Reiserouten | ✅ (Routen aus Messpunkten speichern, benennen und als Kamerafahrt abfliegen) |
| 77 | Speicherung von Lieblingsorten | ✅ (Favoriten, dauerhaft im Browser) |
| 78 | Eigene Markierungen und Notizen | ✅ (Favoriten mit Notizen, ♥-Marker auf dem Globus) |
| 79 | Teilen von Orten/Routen über Links | ✅ (Link enthält Ansicht, Sprache, Ebenen, Zeit) |
| 80 | Gemeinsame virtuelle Erkundung | 🔜 (Phase 4) |
| 81 | Mehrspieler-Spaziergänge mit Avataren | 🟡 Avatar ✅; Mehrspieler (Phase 4) |
| 82 | Anpassbare Avatare | 🔜 (Phase 4) |
| 83 | Text-/Sprachchat | 🔜 (Phase 4) |
| 84 | Virtuelle Klassenräume | 🔜 (Phase 4) |
| 85 | Lernaufgaben und Quiz | ✅ (Geografie-Quiz + Wissensquiz Kurdistan mit Mehrfachauswahl) |

## Werkzeuge, Verkehr & Technik

| # | Funktion | Status |
|---|---|---|
| 86 | Messwerkzeuge (Entfernung, Fläche, Höhe) | 🟡 Entfernung (Großkreis, Mehrpunkt) ✅; Fläche/Höhe (Phase 3) |
| 87 | Höhenprofile | ✅ (Live-Höhenprofil auf realen DEM-Höhen im Spaziermodus) |
| 88 | Routenplanung (Fuß, Rad, Auto, ÖPNV) | 🟡 Straßenroute (Auto) über OSRM mit Distanz/Dauer ✅; Fuß/Rad/ÖPNV (Phase 3) |
| 89 | Straßenverkehr und Verkehrsfluss | 🟡 animierte Autos auf realen OSM-Straßen + Fußgänger ✅; echte Verkehrsdaten (Phase 4) |
| 90 | Bus-, Bahn- und Flugverbindungen | 🟡 animierte Flugverbindungen ✅; Bahn/Bus (Phase 3) |
| 91 | Offline-Modus | ✅ (PWA mit Service Worker; App läuft nach erstem Besuch offline) |
| 92 | Automatische Grafikqualitätsanpassung | ✅ (Qualitätsstufen + Pixel-Ratio-Begrenzung) |
| 93 | Echtzeit-Streaming großer 3D-Daten | 🟡 bedarfsgesteuertes DEM-Kachel- und Gebäude-Streaming ✅; 3D-Tiles (Phase 4) |
| 94 | Virtual-Reality-Unterstützung | 🔜 (Phase 3, WebXR) |
| 95 | Augmented-Reality-Modus | 🔜 (Phase 3, WebXR) |
| 96 | Fotomodus mit freier Kamera | ✅ (PNG-Export der aktuellen Ansicht, auch im Spaziermodus) |
| 97 | Videoaufnahme/Kamerafahrten | ✅ (WebM-Aufnahme der 3D-Ansicht, auch im Spaziermodus) |
| 98 | Entwickler-Schnittstelle für externe Kartendaten | 🟡 modulare Datenschicht (`data/*.js`) + `window.WeltKarte`-API ✅; dokumentierte Plugin-API (Phase 4) |
| 99 | Redaktionssystem für geografische Inhalte | 🟡 Richtlinie in `docs/KURDISTAN-DARSTELLUNG.md`; Werkzeug (Phase 4) |
| 100 | Quellen-, Transparenz- und Meldesystem | ✅ Quellen-Dialog + Einzelquellen je Inhalt + Meldung via GitHub-Issues |

**Zwischenstand:** 66 ✅ · 19 🟡 · 15 🔜 — alle 🔜-Funktionen benötigen externe Datenquellen/Dienste
(DEM, 3D-Tiles, Live-Wetter/Verkehr, Mehrspieler-Server, WebXR-Hardware) und sind den Phasen 3–4 zugeordnet.
