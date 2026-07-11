# RED Tools — 100 Verbesserungen

Nutzer-Auftrag 2026-07-10: „100 Verbesserungen im Tools-Bereich". Umsetzung
wellenweise (je Welle E2E + Smoke + Deploy), Status hier gepflegt.
Tags: ⚡ ohne KI · 🖼 Illustration/Engine · 🎓 Lernen · 🔧 Modul · 🔮 später.
Status: leer = offen · ✅ = gebaut (Welle N).

## A. Explorer-Engine / Bild-Modus (wirkt über alle 9 Welten)
1. ⚡🖼 Sanftes Schweben der Illustration (reduced-motion-Guard) ✅ W1
2. ⚡🖼 Horizont-Glow der Bühne pulsiert dezent ✅ W1
3. ⚡🖼 Entdeckt-Fortschritt „X/Y Teile" je Szene (localStorage) ✅ W1
4. ⚡🖼 Voll-entdeckt-Badge bei 100 % ✅ W1
5. ⚡🖼 Bauteil-Durchblättern „‹ ›" im Panel ✅ W1
6. ⚡🖼 „Überrasch mich" — zufälliges Bauteil öffnen ✅ W1
7. ⚡🖼 Hover-Tooltip mit Bauteilname am Hotspot ✅ W1
8. ⚡🖼 Unentdeckte Hotspots pulsieren, entdeckte ruhig + Haken ✅ W1
9. ⚡🖼 Vollbild-Knopf für die Szene ✅ W1
10. ⚡🖼 „Bild als PNG speichern" ✅ W1
11. ⚡🖼 Schichten „Alle an/aus"-Schnellschalter ✅ W1
12. ⚡🖼 Bauteil-Suche (Filter → Hotspot hervorheben) ✅ W5
13. ⚡🖼 Tastatur: Pfeile blättern Teile, Esc schliesst ✅ W6
14. ⚡🖼 Panel merkt zuletzt geöffnetes Teil je Szene (↩-Chip) ✅ W10
15. ⚡🖼 Fade-in der Szene beim Laden ✅ W6
16. ⚡🖼 Deep-Link zu Bauteil (Hash `#teil=`)
17. ⚡🖼 Mini-Legende Schichten mit Teile-Anzahl
18. ⚡🖼 Klick-Ton beim Öffnen (opt-in, redSound-Regel)
19. ⚡🖼 Kontrast/A11y: aria-live für Panel-Titel
20. ⚡🖼 Fortschritt-Zurücksetzen je Szene (🔄, mit Bestätigung) ✅ W10

## B. Bewegung / Leben in den Szenen
21. ⚡🖼 Drohne: Rotoren drehen ✅ W2
22. ⚡🖼 Engineer: Zahnräder drehen (gegenläufig) ✅ W2
23. ⚡🖼 Engineer: Turbine dreht ✅ W4 (untere Zahnrad-Grafik)
24. ⚡🖼 Electric: LED blinkt sanft ✅ W2
25. ⚡🖼 Lab: Blasen steigen auf ✅ W4
26. ⚡🖼 Home: Schornstein-Rauch zieht ✅ W4
27. ⚡🖼 Garage: Auspuff-Abgas-Puff ✅ W4
28. ⚡🖼 Robotics: Augen-Glow atmet ✅ W5
29. ⚡🖼 Builder: Kran-Last schaukelt ✅ W5
30. ⚡🖼 Home: Wolken driften ✅ W4

## C. Lern-Integration
31. 🎓 Selbst-Check je Bauteil aus dessen Fakten (Werte verdeckt, antippen deckt auf) ✅ W3
32. 🎓 Bauteil → Lernkarten-Sprung (Panel-Knopf) ✅ W7
33. 🎓 Entdeckt-Fortschritt gibt XP (+20 je Welt, einmalig) ✅ W7
34. 🎓 Bauteil-Fakten als Lernkarte übernehmen
35. 🎓 „Merken"-Stern je Bauteil ✅ W3
36. 🎓 Bauteil des Tages je Szene ✅ W6
37. 🎓 Tools-Übersicht: Entdeckt-Fortschritt je Welt im Werkstätten-/Tech-Labs-Hub ✅ W11
38. 🎓 „Alles gelernt"-Abzeichen je Welt (🏅 in der Leiste) ✅ W7
39. 🎓 Fakten-Kopieren-Knopf ✅ W3
40. 🎓 Gesamt-Fortschritt über alle Tools-Welten (📊-Chip in jeder Szene) ✅ W13

## D. Neue/erweiterte Inhalte je Welt
41. 🎓 Garage: 3 neue Lernpunkte (Werkzeugwagen/Reifenstapel/Ölfass) ✅ W8
42. 🎓 Workshop: 3 neue Lernpunkte (Schutzbrille/Wasserwaage/Schraubstock) ✅ W8
43. 🎓 Labor: 3 neue Lernpunkte (Mikroskop/Bunsenbrenner/Petrischale) ✅ W8
44. 🎓 Builder: 3 neue Lernpunkte (Betonmischer/Bagger/Schutzhelm) ✅ W8
45. 🎓 Home: 3 neue Lernpunkte (Baum/Auto/Sonne) ✅ W9
46. 🎓 Robotics: 3 neue Lernpunkte (Ladestation/Kiste/Monitor) ✅ W9
47. 🎓 Drone: 3 neue Lernpunkte (GPS-Satellit/Fernsteuerung/Landeplatz) ✅ W9
48. 🎓 Engineer: 3 neue Lernpunkte (Blaupause/Ölkanne/Ventil) ✅ W9
49. 🎓 Electric: 3 neue Lernpunkte (Quarz/Transistor/Display) ✅ W9
50. 🎓 Panel zeigt Schicht-Kontext des Bauteils ✅ W13
51. 🖼 Bauteil des Tages im Bild markiert (goldener Ring) ✅ W13
52. 🎓 Garage: 2. Fakt je Bauteil ✅ W14
53. 🎓 Workshop: 2. Fakt je Bauteil ✅ W14
54. 🎓 Home: 2. Fakt je Bauteil ✅ W14
55. 🎓 Robotics: 2. Fakt je Bauteil ✅ W14
56. 🎓 Drone: 2. Fakt je Bauteil ✅ W14
57. 🎓 Engineer: 2. Fakt je Bauteil ✅ W14
58. 🎓 Electric: 2. Fakt je Bauteil ✅ W14
59. 🎓 Lab: 2. Fakt je Bauteil ✅ W14
60. 🎓 Builder: 2. Fakt je Bauteil ✅ W14

## E. Tools-Domäne allgemein (Sidecars/RedCode/Research/Docs/WebAgent/Audio)
61–80. Statusanzeigen, „nicht verbunden"-Hilfen, kleine UX-Fixes, Export.

## F. Politur / A11y / Performance
81. ♿ focus-visible-Fokusring an Hotspots + Szene (Tastatur) ✅ W10
82. ♿ Hotspot-Puls respektiert prefers-reduced-motion ✅ W12
83. ♿ Größere Touch-Ziele (28px) auf Coarse-Pointer/Mobil ✅ W12
84–100. Ladezustände, Fehlermeldungen, Konsistenz, Sidecar-/RedCode-UX, Doku (offen).

---
### Wellen-Chronik
(wird je Welle ergänzt)
