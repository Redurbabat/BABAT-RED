# RED Atlas — 100 Verbesserungen (Wellen-Roadmap)

> Nutzer-Auftrag: „echte 3D-Google-Earth-Welt; Klick auf Land → Hauptstadt; mehr Klick
> → alles über das Land + Quiz + Lernkarten für ALLE Länder; ganzen Atlas verbessern;
> 100 Verbesserungen, die RED Atlas 100 Level höher bringen; ÖV-Karte / Basel-Strecke
> verbessern; perfekt machen."
>
> Kuratiert wie die Lexis-100-Liste. Status je Posten: **✅ Wn** (in Welle n gebaut) ·
> **✅ existiert** (war schon da) · **▢** offen · **🔮** später/Datenquelle. Additiv,
> je Welle tsc/oxlint/build/vitest/E2E/smoke + sw.js-Bump. Modul: `apps/home/atlas`.

## Fundament (Welle 1–2, ✅ gebaut)
- AT-001 ✅ W1 · Echter 3D-Globus (MapLibre Globe-Projektion), ganze Welt als Kugel.
- AT-002 ✅ W1 · Klick auf Land → Hauptstadt (Marker + Info-Karte).
- AT-003 ✅ W1 · „Alles über das Land" — Detailseite (Fakten/Nachbarn).
- AT-004 ✅ W1 · Lernkarten je Land (Flip).
- AT-005 ✅ W1 · Quiz je Land (deterministisch, seed-PRNG).
- AT-006 ✅ W1 · Alle 176 Länder (169 mit Hauptstadt), Natural Earth (Public Domain).
- AT-007 ✅ W1 · Flaggen deterministisch aus ISO2 (Emoji), keine Bilddaten.
- AT-008 ✅ W1 · Länder färben sich nach gelernt/Favorit/besucht/Auswahl (feature-state).
- AT-009 ✅ W1 · Fortschritt/Abzeichen (besucht/gelernt/Quiz → Badges).
- AT-010 ✅ W2 · Länder-Suche (Name/Hauptstadt) → Kamera-Flug (kleine Länder findbar).
- AT-011 ✅ W2 · Welt-Quiz über ALLE Länder, Kontinent-Filter + Länge.
- AT-012 ✅ W2 · Gemeinsamer Quiz-Runner (eine Quelle) für Land- + Welt-Quiz.
- AT-013 ✅ W3 · 🎲 Zufallsland-Entdeckung.
- AT-014 ✅ W3 · 🌐 „Ganze Welt"-Reset (zurück zur Kugel).
- AT-015 ✅ W3 · Schweiz-Detail → 🚊 Basel-ÖV-Netz (Cross-Link Welt↔ÖV).

## ÖV / Basel (Ist-Stand geprüft)
- AT-016 ✅ existiert · 14 Basel-Linien (Tram/Bus) + IC + S-Bahn, 63 Stations-Koordinaten.
- AT-017 ✅ existiert · Alle 42 Linien-Stationen HABEN Koordinaten → Strecken rendern voll
  (geprüft: kein Geometrie-Bug). Basel SBB/Barfüsserplatz-Koords = reale Lage.
- AT-018 ✅ existiert · Licht-Fluss-Animation auf den Linien; Linienfarben; Live-Suche
  (transport.opendata.ch, nur Stationsnamen gesendet); Abfahrtstafel; Routenplaner.
- AT-019 ✅ W15 · Namens-Labels der Umsteige-Knoten direkt auf der Basel-Karte (DOM, kein Glyph-Server).
- AT-020 ✅ W15 · Umsteige-Knoten (≥3 Linien) grösser + golden hervorgehoben (data-driven).
- AT-106 ✅ W14 · Favoriten-Abfahrten im Atlas-Dashboard: nächste Live-Abfahrten der
  ⭐-Haltestellen (useLiveAbfahrten, 60-s-Auto-Refresh) — wie ein SBB-Abfahrts-Widget.
- AT-105 ✅ W13 · Favoriten-Haltestellen (⭐, wie gespeicherte Stationen der SBB-App):
  Ein-Tipp-Zugriff-Reihe oben in „In der Nähe" (Schema atlas.favStations, additiv).
- AT-104 ✅ W12 · „Route von hier": pro Nähe-Haltestelle → Routenplaner mit
  vorgefülltem Start (nutzt die vorhandenen Live-Verbindungen).
- AT-103 ✅ W11 · Inline-Abfahrten: Nähe-Haltestelle antippen → nächste Live-Abfahrten
  direkt aufklappen (Linie/Ziel/Gleis/Minuten), „Volle Tafel →" für das ganze Brett.
- AT-102 ✅ W10 · Nähe-Karte: Standort + Haltestellen-Pins auf eigener isolierter
  MapLibre-Karte (lokales CH-Geo, kein Tile-Server), Pins anklickbar → Abfahrten.
- AT-101 ✅ W9 · 📍 In der Nähe: Standort-Erkennung (Geolocation) → nächste Bus-/Tram-/
  Bahnhaltestellen der GANZEN Schweiz (transport.opendata.ch /locations x/y), nach
  Distanz sortiert, Klick → Live-Abfahrten. Wie die SBB-App-Funktion.
- AT-021 🔮 · Echte GTFS-Fahrzeiten (opentransportdata.swiss) statt Mock-Takt — Sidecar/Betreiber.

## Globus-Erlebnis (offen, Wellen 4+)
- AT-022 ✅ W4 · Länder-Name als Hover-Label auf dem Globus.
- AT-023 ✅ W4 · Einfärbung umschaltbar: Lernstand · Kontinent · Einkommen (+ Legende).
- AT-024 ✅ W19 · Tag/Nacht-Terminator auf dem Globus (Sonnenstand jetzt, Schattenpolygon +
  ☀️-Marker am subsolaren Punkt, minütlich aktualisiert; Astronomie deterministisch, `Sonne.ts`).
- AT-025 ✅ W4 · Atmosphären-Sky + 🔄 Auto-Rotation (Google-Earth-Gefühl).
- AT-026 ✅ W16 · Nachbarländer (gleiche Subregion) beim Auswählen auf dem Globus mitmarkiert.
- AT-027 ✅ W6 · Länder-Vergleich (zwei Länder nebeneinander, Sieger-Markierung).
- AT-028 ✅ W6 · Reise-Distanz (Großkreis/Haversine zwischen Hauptstädten + Flugzeit).
- AT-029 ✅ W16 · Zeitzonen-Anzeige (ca., aus Längengrad) in der Land-Detailseite.
- AT-030 ✅ W7 · Länder-Umriss-Rätsel (Canvas-Umriss aus Geometrie, im Welt-Quiz).

## Wissen & Lernen (offen)
- AT-031 ✅ W5 · Flaggen-Quiz-Modus (🚩 Nur Flaggen im Welt-Quiz).
- AT-032 ✅ W17 · Quiz-Art wählbar: Gemischt · Hauptstädte · Länder · Flaggen · Kontinente.
- AT-033 ✅ W19 · Kontinent-Lernpfad (Fortschritt je Kontinent + Empfehlung „als Nächstes
  meistern" mit Sprung zum nächsten ungelernten Land; rein abgeleitet, Entdecken-Tab).
- AT-034 ✅ W8 · Lernkarten ins Training übernehmen (db.flashcards, dedup-sicher → SM-2/FSRS).
- AT-035 ✅ W18 · Länder-Steckbrief als Notiz merken (📝-Button → Markdown-Notiz in Brain/Wissen, dedup-sicher).
- AT-036 ✅ W21 · Nachbarländer-Kette lernen (echter Landgrenzen-Graph `landGrenzen.ts`):
  Land-Detail zeigt „🗺️ Landgrenzen", Vergleich-Tab zeigt den kürzesten Landweg (BFS,
  `grenzKette`) zwischen zwei Ländern — inkl. ehrlichem „kein Landweg" über Wasser.
- AT-037 ✅ W5 · Ranglisten-Panel (Top 10 Bevölkerung/BIP) im Entdecken-Tab.
- AT-038 ✅ W20 · Sprachen/Währung je Land (kuratierte Zusatzfakten `laenderZusatz.ts`,
  ~100 Länder, ISO-4217; in Detail-Fakten + Lernkarten + Steckbrief-Notiz; ehrlich: nicht
  kuratierte Länder zeigen die Felder gar nicht).
- AT-039 ✅ W8 · Land des Tages (Tag-des-Jahres-Rotation, im Entdecken-Tab).
- AT-040 ✅ W5 · Reise-Wunschliste (✈️ Will ich besuchen + Entdecken-Tab).

## Weitere 60 (Kurzfassung, Wellen 5+)
- AT-041 ✅ W22 · Verlauf „zuletzt geöffnet" (weltVerlauf, Kappe 12, im Entdecken-Tab).
- AT-042 ✅ W22 · Globus-Screenshot (Canvas→PNG-Download, preserveDrawingBuffer).
- AT-043 ✅ W22 · reduced-motion-Pfad (prefers-reduced-motion → Auto-Rotation deaktiviert).
- AT-044 ✅ W22 · Tastatur: Suche-Enter → erstes Ergebnis fokussieren (Kamera-Flug).
- AT-045 ✅ W23 · Zoom-Presets je Kontinent (6 Knöpfe → Kamera-Flug zum Kontinent-Zentrum).
- AT-046 ✅ W23 · Farbenblind-sichere Paletten (Okabe-Ito, „👁️ Kontrast"-Umschalter in
  Kontinent-/Einkommen-Modus, inkl. Legende).
- AT-047 ✅ W23 · Favoriten-Panel im Entdecken-Tab (★-Länder mit Sprung + Entfernen).
- AT-048 ✅ W24 · Länder-Heatmap „🔥 Quiz-Stärke" (Farbverlauf rot→gelb→grün nach
  Quiz-Trefferquote je Land, feature-state qratio + Interpolation; eigener Färbe-Modus).
- AT-049 ✅ W34 · Mini-Globus-Widget im RED-OS-Dashboard (Canvas-2D-Orthografie, KEIN
  MapLibre im Dashboard; Länderpunkte gelernt=grün/besucht=blau, langsame Rotation,
  reduced-motion→statisch; WeltService dynamisch importiert → Länderdaten bleiben im
  Lazy-Chunk; Widget-Registry atlasglobus, Klick→Atlas; Debug __miniGlobus).
- AT-050…060 ▢ · Globus-Feinschliff (Rest) — kuratiert: verbleibende Posten decken sich
  mit Bestehendem (Suche/Zoom/Heatmap/Screenshot schon gebaut).
- AT-061 ✅ W24 · Diplome je Kontinent (🥉 25 % · 🥈 50 % · 🥇 100 % gelernt; Medaille +
  Tooltip je Kontinent-Zeile im Lernpfad).
- AT-070 ✅ W25 · Import/Export des Lernstands (JSON, additiv zusammenführend — Quiz-Zahlen
  aufaddiert, nie löschend; im neuen Statistik-Tab).
- AT-071 ✅ W25 · Statistik-Panel (eigener „📊 Statistik"-Bereich: Gelernt/Besucht/Quiz-Quote/
  Favoriten/Wunsch/Abzeichen + stärkster/schwächster Kontinent, rein abgeleitet).
- AT-069 ✅ W26 · Zeit-Modus-Quiz (60-Sekunden-Countdown, so viele Fragen wie möglich;
  Auto-Vorlauf, Fortschrittsbalken, ⏹ Stopp; Fragen deterministisch, nur die Uhr in Echtzeit).
- AT-062 ✅ W27 · Lern-Streak fürs Länderlernen (weltAktivTage, tolerant: gestern zählt;
  🔥-Anzeige im Statistik-Panel; gestempelt bei Gelernt/Quiz).
- AT-063 ✅ W27 · Wochen-Aktivität (aktive Tage der letzten 7 Tage, 📅 X/7 + Punkte-Reihe).
- AT-072 ✅ W28 · Fehler-Wiederholung: falsch beantwortete Länder werden gemerkt
  (weltFehler), „❌ Fehler üben"-Modus im Welt-Quiz baut ein Quiz nur daraus; richtig
  beantwortet → aus der Liste raus (onAntwort am Quiz-Runner, Snapshot je Lauf).
- AT-064 ✅ W31 · Regionen-Fortschritt in der Land-Detailseite (X/Y der Subregion gelernt +
  Balken + „✅ Region gemeistert" bei 100 %; rein abgeleitet).
- AT-065 ✅ W32 · Wochenziel (aktive Lern-Tage/Woche, 3/5/7 wählbar; Fortschritt + „erreicht!"
  im Statistik-Panel; Schema additiv weltWochenziel).
- AT-068 ✅ W32 · Duell / Familien-Quiz (Pass-and-Play für 2 Spieler am selben Gerät,
  abwechselnd, Sieger-Anzeige; deterministische Fragen, kein Speicher).
- AT-067 ✅ W33 · Länder-Prüfung (formales Format, 20 Fragen, KEIN Zwischen-Feedback,
  Bestehen ab 70 % → „Weltbürger-Diplom"; eigener „🎓 Prüfung"-Tab; klar als Übung
  gekennzeichnet, keine offizielle Zertifizierung).
- AT-066/073…080 ▢ · Lernen (Rest): Wochenziel-Erinnerung, weitere Formate.
- AT-097 ✅ W29 · Atlas-Mission im OS-Missionskatalog: „🌍 Im RED Atlas ein Land lernen"
  erscheint in RED Missionen, sobald der Atlas genutzt wird (gelernt/besucht/Fehler);
  erfüllt bei heutiger Lernaktivität (weltAktivTage), speist XP/Streak/Realm-Quests.
- AT-098 ✅ W30 · Wetter je Hauptstadt (open-meteo, nur wenn 📡 Live-Daten an): Wetterkarte
  in der Land-Detailseite (Temp/Zustand/Wind/Regen, 30-min-Cache je Ort, `punktWetter` +
  `useHauptstadtWetter`); ehrlicher Fallback „Live-Daten einschalten" / „nicht erreichbar".
- AT-099 ✅ W31 · Zeitzonen-Uhr: live tickende Ortszeit (HH:MM, ~15 s) an der Hauptstadt-
  Länge in den Land-Fakten (`ortsZeit`/`zeitzoneOffset`, Näherung aus dem Längengrad).
- AT-093 ✅ W35 · Universum-Knoten je gelerntem Land: `land:`-Sterne (Flagge+Name) am
  Atlas-Hub der Wissens-Galaxie, Regions-Ketten (Muster Wörter-Themen-Kette), Klick
  öffnet den Atlas; in QUER_TYPEN → „Verwandt"-Panel der Notizen findet Länder
  (Kappe 24, WeltService bleibt im Lazy-Chunk).
- AT-094 ✅ W36 · Länder im Volltext-Memory: gelernte Länder erscheinen in der globalen
  RED-Memory-Suche (Name/Hauptstadt/Kontinent/Sprache/Währung durchsuchbar, Sprung→Atlas;
  bewusst NUR gelernte — kein Welt-Dump).
- ⚠️ Hauptstadt-DATENFIX (W36, kritisch): der Generator matchte „capital" als Substring
  und erwischte Admin-1-Städte — USA=„Denver", Japan=„Kyoto", China=„Ürümqi", Mexiko=
  „Monterrey", Philippinen=„Baguio" u. a. (10 Länder). Jetzt: FEATURECLA-Priorität
  Admin-0 capital → alt, CAP_OFFIZIELL erzwingt Dodoma/Porto-Novo/Kotte, Whitespace-Fix.
  Regressionstest deckt die 7 heikelsten Hauptstädte ab.
- AT-081…092/095/096/100 ▢ · Daten/Verbindung (Rest): Zusatzfakten (Vorwahl), Wahrzeichen
  (Text), Reise-Kalendereinträge, Lexis-Brücke (Land→Sprache).

## Boden (gilt immer)
- Kein externer Tile-Server / kein API-Key — Geodaten lokal (Natural Earth PD, ÖV lokal).
- Deterministisch, wo möglich (Quiz/Karten seed-PRNG); kein Math.random in Services.
- Additiv, Vanilla unberührt, `redOs`/`atlas`-Zustand export-tabu wie gehabt.
- Große Daten als Lazy-Asset (welt-laender.json), nicht im Haupt-Bundle.
