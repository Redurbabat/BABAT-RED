# TEAM LEARNING — Zähl-Log (Ziel ≥ 400)

> 1 Zeile pro Verbesserung. Format: `NNN. TL-W<Welle> · <Idee#|kuratiert> · <was>`
> Branch: `team/learning`. Revier: `app/src/apps/learning/` + zugehörige Daten/Services.

## Zähler: 25

1. TL-W1 · #101 · Lern-Graph: Ref-Knoten springen zur Wortseite/GrammatikStudio (Deep-Link `redOs.lexisSprung`, LexisView-Empfänger)
2. TL-W1 · #102 · Lern-Graph: ℹ️ Kanten-Legende einblendbar (alle 8 Relationen erklärt)
3. TL-W1 · #106 · Lern-Graph: 🎨 Knoten-Farbe nach Sprache (Toggle, deterministische Sprach-Palette)
4. TL-W1 · #108 · Lern-Graph: „Warum empfohlen?"-Tooltip an Empfehlungs-Chips (erfüllte Voraussetzungen)
5. TL-W1 · #109 · Lern-Graph: 📈 Statistik-Karte je Sprache (Knoten/Kanten/gemeistert-%, `graphStatistik`)
6. TL-W1 · #111 · Lern-Graph: ⏳ Countdown-Badge an Prüfungs-Knoten (Tage bis zur echten Prüfung)
7. TL-W1 · #112 · Lern-Graph: 🎯 Fokus-Modus — Mini-Karte zeigt nur prerequisite-Kanten
8. TL-W1 · #117 · Lern-Graph: Suche findet jetzt auch die Knoten-Beschreibung
9. TL-W1 · #120 · Lern-Graph: 🧩 „lose"-Filter (Knoten ohne jede Kante, zum Aufräumen)
10. TL-W1 · #122 · Lern-Graph: 🕰 Zuletzt-geändert-Datum im Knoten-Detail (Als-gelernt protokolliert)
11. TL-W1 · #124 · Lern-Graph: Zyklus-Abweisung sichtbar (Toast statt stillem Ignorieren, `wuerdeZyklusErzeugen`)
12. TL-W2 · #103 · Mini-Karte: Zoom (Rad/＋/－) + Pan (Ziehen) ab >60 Knoten, ⟲ Reset
13. TL-W2 · #104 · Mini-Karte: Barycenter-Layout-Pass — deutlich weniger Kanten-Kreuzungen
14. TL-W2 · #105 · Lern-Graph: 🔗 Kante per 2-Klick ziehen (Verbinde-Modus mit Relations-Wahl + Zyklus-Schutz)
15. TL-W2 · #107 · Lern-Graph: 📄 Lernpfad-Export als Markdown-Checkliste (abgehakte Bausteine = [x])
16. TL-W2 · #115 · Lern-Graph: Kante auch im „Schaltet frei"-Panel lösbar (🗑 je Kante)
17. TL-W2 · #118 · Graph-Quiz: falsche Antwort verlinkt den richtigen Baustein (📌 ansehen)
18. TL-W3 · #110 · Lern-Graph: 🌱 Türkisch-A1-Seed (12 Knoten, Vokalharmonie/Suffixe zuerst, `seedTuerkisch.ts`)
19. TL-W3 · #113 · Lern-Graph: 🏁 Wochen-Sprint am Knoten startet echte 7-Tage-Challenge (ChallengeService wiederverwendet)
20. TL-W3 · #114 · Lern-Graph: 🌱 Seed-Pakete-Übersicht (geladen ✅ / verfügbar ⬜ je Paket, in der Statistik-Karte)
21. TL-W3 · #116 · Lern-Graph: ⚖️ Import-Konflikt-Ansicht (gleiche Id, anderer Inhalt → je Knoten wählen)
22. TL-W3 · #119 · Lern-Graph: 📈 Mastery-Verlauf je Knoten (letzte 5 Änderungen, Schema-Feld `verlauf` additiv)
23. TL-W3 · #121 · Grammatik-Studio: Übungs-Quote hebt die Knoten-Mastery im Lern-Netz (`hebeMastery`, nur anheben)
24. TL-W3 · #125 · Lern-Graph: 🧪 Schul-Prüfungen einlesen (je Fach ein Thema-Knoten + tests-Kanten, idempotent)
25. TL-W3 · #123 · Lern-Graph: Community-Seed-Vorstufe — Export trägt Name + Datum (Rest bleibt Future/Entscheid)
