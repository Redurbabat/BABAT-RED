# BABAT RED — 500 Verbesserungen & Ideen (kuratiert, 2026-07-09)

> Auftrag: „500 Verbesserungen oder Ideen". Kompakt, je 1 Zeile, 20 Bereiche × 25.
> Tags: ⚡ Quick-Win (S, ohne KI) · 🏗 Ausbau (M/L) · 🔮 Future/Entscheid · ✅ existiert
> schon (ehrlich markiert — nur verbessern, nicht doppeln). Reihenfolge ≠ Priorität.
> Regeln bleiben: local-first, additiv, keine Fremd-Dependencies ohne Entscheid,
> Privates (Tresor/Tagebuch/Intima) nie an KI.

## A · Dashboard & Heute (1–25)
1. ⚡ Widget „Nächste 3 Aktionen" aus RED Path direkt aufs Dashboard ✅ W1
2. ⚡ Begrüßung mit Tagesphase („Guten Morgen, Redur") + Datum in Kurmancî umschaltbar ✅ TC-W1
3. ⚡ Widget-Reihenfolge per Drag&Drop (heute ↑↓-Buttons) ✅ TC-W1
4. ⚡ „Fokus des Tages" manuell pinnen (1 Aufgabe groß) ✅ W23 · TC-W1
5. ⚡ Dashboard-Dichte-Modus: kompakt/komfortabel ✅ TC-W1
6. ⚡ Widget „Zuletzt besucht" (letzte 5 Tabs) ✅ W1
7. ⚡ Uhr/Countdown-Widget zur nächsten Prüfung/Termin ✅ W1
8. 🏗 Morgen-Vorschau: „So sieht morgen aus" (Termine+fällig) abends ab 18 Uhr ✅ TC-W6
9. ⚡ Konfetti nur bei echten Meilensteinen (LifeScore-Stufe, 100-Wörter) 🚫 entfällt (W-P6): es gibt gar kein Konfetti — ruhige Designsprache (RED Visual Standard), nichts einzuschränken
10. ⚡ Widget-Fehlerrahmen: kaputtes Widget zeigt Fehlerkarte statt Leere (ErrorBoundary je Widget) ✅ W23 · TC-W1
11. 🏗 „Wochen-Radar": 7-Tage-Balken je Lebensbereich (Lernen/Finanzen/Health)
12. ⚡ Zitat-Widget aus Vanilla-ZITATE[] auch in React (Tag-des-Jahres) ✅ W1 (alle 72 Zitate)
13. ⚡ Schnellerfassung: auch Termin (Datum-Parser „morgen 14:00") ✅ TC-W6
14. 🏗 Sprach-Schnellerfassung (bestehendes starteHoeren) als Dashboard-Mikro
15. ⚡ Widget „Offene Entscheidungen" (Decision Journal zählt) ✅ W1
16. ⚡ Klick auf Status-Kachel springt in den Bereich (überall konsistent) ✅ existiert
17. 🏗 Dashboard-Profile: „Morgen"/„Arbeit"/„Abend" umschaltbare Widget-Sets
18. ⚡ Netzstatus-Chip (offline/online, SW-Version) im Footer ✅ W23 · TC-W1
19. ⚡ „Heute gelernt"-Zusammenfassung abends (Wörter/Karten/Minuten) ✅ TC-W6
20. 🏗 Wetter: 3-Tage-Verlauf + Regenwarnung für Baustelle
21. ⚡ Backup-Widget: letzte Auto-Backup-Zeit (IDB) zusätzlich anzeigen ✅ existiert (Snapshot-Zeile)
22. ⚡ Leere Dashboards (neuer Nutzer): geführte 3-Schritte-Karte wie Lexis-Onboarding ✅ existiert (ErsteSchritte-Onboarding im Dashboard)
23. 🏗 Widget-Galerie mit Vorschau-Thumbnails im Editor
24. ⚡ Tastatur: g+d = Dashboard, g+l = Lexis … (Go-Shortcuts) ✅ W23 · TC-W2
25. 🔮 Ambient-Modus: Dashboard als Bildschirmschoner (Uhr+Zitat+Universum)

## B · Navigation & Shell (26–50)
26. ⚡ Anatomy-Doppel im Menü bereinigt (Health behält, Universe-Duplikat raus) ✅ diese Runde
27. ⚡ Zuletzt-Tabs im ⌘K zuerst (Frecency) ✅ W16
28. ⚡ ⌘K: Aktionen („Neue Notiz", „Backup jetzt") zusätzlich zu Tabs ✅ W16
29. ⚡ Breadcrumb Domäne › Modul im Kopf ✅ W2
30. ⚡ Sidebar-Sektionen einklappbar, Zustand gemerkt ✅ TC-W2
31. ⚡ Mobile: Wisch-Geste zwischen Domänen-Home und Modul zurück ✅ W-P5 (Edge-Wisch <24 px Start, >70 px nach rechts → Domänen-Home; Canvas-sicher)
32. 🏗 Nav-Badges generisch: auch Recall-fällig, Erinnerungen-heute (badge?-Feld existiert) ✅ Muster
33. ⚡ „Neu hier?"-Punkt an Modulen, die der Nutzer noch nie öffnete ✅ TC-W2
34. ⚡ Suchfeld merkt letzte 5 Suchen (Chips) ✅ W16
35. ⚡ Doppelklick aufs Domänen-Icon = Domänen-Home ✅ existiert (1 Klick aufs Icon öffnet schon das Domänen-Home)
36. 🏗 Tab-Verlauf: Alt+←/→ durch besuchte Tabs ✅ TC-W2
37. ⚡ Favoriten-Reihe: Drag-Sortierung (heute Stern-Reihenfolge fix) ✅ TC-W2
38. ⚡ Icon-only-Sidebar-Modus (schmal) für kleine Laptops ✅ existiert (is-collapsed blendet Labels aus)
39. ⚡ aria-current an aktiver Nav (Screenreader) ✅ W2
40. 🏗 Modul-Manager: Nutzung-Statistik je Tab (öffnungen/Woche) als Ausblende-Hilfe ✅ TC-W7
41. ⚡ 404-Tab-Fallback: freundliche „Gibt's nicht mehr"-Karte + Home-Link ✅ W2
42. ⚡ Fenstertitel je Tab („RED · Lexis") ✅ W2
43. ⚡ Escape schließt oberstes Panel/Detail konsistent überall ✅ W-P5 (Audit: 12 Dialoge hatten Esc, 3 nachgezogen — Atlas-Länderkarte, Wochen-Review, ICE-Vollbild)
44. 🏗 Kontext-Sidebar rechts: „Verwandt hier" (Universum-Quellen) je aktivem Tab
45. ⚡ Externe Links: einheitliches ↗-Icon + rel=noopener-Audit ✅ Audit TC-W7 (alle target=_blank haben rel=noopener)
46. ⚡ Lange Listen: „Nach oben"-Knopf ab 2 Bildschirmen ✅ W2
47. 🏗 Globale Undo-Snackbar für die 7 Papierkorb-Typen („Rückgängig" 5 s)
48. ⚡ Domänen-Home: Kacheln zeigen Live-Zahl (7 Notizen heute …) ✅ existiert (Phase 6: spaceLiveStatus + Overview-Stats)
49. 🔮 Befehls-Makros: eigene ⌘K-Ketten („Morgenroutine öffnet 3 Tabs")
50. ⚡ Shell-Fokusring-Audit (alle interaktiven Elemente erreichbar) ✅ existiert (A11y-Runden R1–R15: focus-visible-Ring inkl. [role=button], Fokus-Fallen in Modals)

## C · Lexis Wortschatz (51–75)
51. ⚡ Lexikon-Duplikate bereinigt (Groß/Klein + Leerzeichen) + Pipeline-Dedupe ✅ diese Runde
52. ⚡ Niveau-Filter im BASIS-Lexikon (A1–C2-Chips auf die 10'372 klassifizierten) ✅ W3
53. ⚡ „Wort des Tages" auch als Push-freier Reader-Banner ✅ TL-W9
54. ⚡ Basis-Wortseite: „ähnliche Wörter" (Levenshtein ≤ 2 im Basis) ✅ TL-W8 · W21
55. 🏗 Eigene Themen umbenennen/zusammenführen (Wörter behalten) ✅ TL-W8
56. ⚡ Bulk-Aktion: alle gefilterten Wörter → Favorit/Thema setzen ✅ TL-W8 · W30
57. ⚡ Zufalls-Wort-Knopf („Überrasch mich") im Wörterbuch ✅ W3
58. 🏗 Bild-Assoziation: Emoji-Vorschlag automatisch aus Übersetzung (Wortliste→Emoji-Map) ✅ TL-W9
59. ⚡ Aussprache-Feld auch für eigene Wörter im ➕-Formular ✅ TL-W8 · W21
60. ⚡ Wortseite: „im Reader zeigen" (Beispielsatz in Lese-Ansicht) ✅ TL-W9
61. 🏗 Plural/Female-Formen als eigenes Feld (mê/nêr-Marker aus Wiktionary ziehen)
62. ⚡ Kopieren-Knopf am Wort (Wort+Übersetzung in Zwischenablage) ✅ W3 (Wortseite + Basis)
63. 🏗 Wiktionary-Beispielsätze ({{mk|ku}}) in die Pipeline (nächster Dump-Lauf)
64. ⚡ „Verwandte im Netz"-Chip auf Wortseite (Graph-Nachbarn) ✅ TL-W8 · W30
65. ⚡ Import-Vorschau vor CSV/Anki-Import (erste 5 Zeilen zeigen) ✅ TL-W8 · W30
66. 🏗 Türkisch: Themen-Zuordnung der Top-1000 kuratieren
67. ⚡ Sprachwähler: Fortschritt je Sprache (x Wörter · y gefestigt) im Dropdown ✅ TL-W8 · W21
68. 🏗 Familien-Wortlisten: Paket „Baustelle-Deutsch" für Arbeit kuratieren
69. ⚡ Wörterbuch-Sortierung wählbar (alphabetisch/neueste/fälligste) ✅ W3
70. ⚡ Anki-Export (umgekehrt): eigene Wörter als Anki-TXT raus ✅ W3
71. 🔮 Wiktionary-Audio (LL-Dateien) als optionale Aussprache-Links (Commons-URLs)
72. ⚡ Leere Übersetzungs-Altbestände (834 EN-only) im UI als „nur EN" kennzeichnen ✅ TL-W8 · W30
73. 🏗 Sammel-Duplikatsprüfer: eigene Wörter vs Basis (Merge-Vorschlag) ✅ TL-W9
74. ⚡ Thema-Emoji frei wählbar (heute LEXIKON-Icon-Fallback) ✅ TL-W9
75. 🔮 Zazakî als 4. Sprache (FreeDict prüfen — Datenlage-Entscheid)

## D · Lexis Training & Spiele (76–100)
76. ⚡ Trainings-Streak-Ring um den Start-Button (heutiges Soll) ✅ TL-W10
77. ⚡ Session-Länge wählbar (5/10/20 Wörter) statt fix Tagesplan ✅ W4
78. ⚡ Nur-Fällige-Modus-Knopf (ohne neue) ✅ W4
79. ⚡ Falsche Wörter der Session am Ende nochmal (Fehler-Schleife) ✅ W4
80. 🏗 Audio-first-Modus: Karte spricht automatisch beim Aufdecken (Toggle) ✅ TL-W10
81. ⚡ Diktat: Groß/Klein-Fehler nur als Hinweis, nicht als Fehler werten ✅ TL-W10 · W25
82. ⚡ Satz-Puzzle: Timer-Modus optional (Gamification) ✅ TL-W11
83. 🏗 Schwierigkeits-Mix: 70 % fällig, 20 % schwach, 10 % Zufall (konfigurierbar) ✅ W2-500
84. ⚡ Hör-Quiz: Wiedergabe-Tempo-Chip (0.75×/1×) je Frage ✅ TL-W10 · W25
85. ⚡ Memory: Zeit+Züge-Bestenliste lokal je Thema ✅ TL-W11
86. 🏗 Duell: Namen eingeben + Sieger-Historie (redOs.duellHistorie, klein) ✅ W1-500
87. ⚡ Quiz: Erklär-Zeile nach Antwort (Beispielsatz des Worts) ✅ existiert (Beispiel beim Aufdecken)
88. ⚡ Trainings-Ende: „Nächster Baustein im Netz"-Empfehlung verlinken ✅ W-P4 (onZumNetz-Prop, getNextRecommendedNodes → Sprung zu lexisgraph)
89. 🏗 Kombi-Session: 5 Karten + 3 Diktate + 1 Puzzle als „Tages-Workout" 🔮 bleibt (Kombi-Tages-Workout = groessere Orchestrierung)
90. ⚡ Lernrichtungs-Chip direkt im Training (ku→de/de→ku Wechsel) ✅ W4
91. ⚡ Karte melden: „Fehler in diesem Eintrag" → Notiz mit #lexis-fix ✅ TL-W10 · W21
92. 🏗 Eingabe-Trainer für Zahlen (hört Zahl, tippt Ziffern) ✅ W3-500
93. ⚡ Pausen-Hinweis nach 20 min („Kurz strecken 🧘") ✅ W4
94. ⚡ FSRS-fällig-Zähler neben SM-2 in der Statistik (Vergleich sichtbar) ✅ TL-W10 · W25
95. 🏗 Adaptive Neue-Wörter-Rate: senkt tagesziel automatisch bei <60 % Quote (Opt-in) ✅ W3-500
96. ⚡ Trainings-Verlauf: letzte 10 Sessions als Mini-Liste (Quote je Session) ✅ TL-W11
97. ⚡ Puzzle/Diktat in Duell-Modus (Spielart wählbar) ✅ W-P4 (Diktat-Duell: tippen + editDistance≤1; Puzzle-Variante bewusst offen — bräuchte Satz-Datenquelle)
98. 🔮 Live-Transkription beim Sprechtrainer vergleichen (Whisper-Sidecar)
99. ⚡ „Härtefall-Stapel": manuell Wörter für Extra-Drill markieren ✅ TL-W11
100. 🏗 Wochen-Rückblick-Karte So-Abend: beste/schwerste Wörter der Woche ✅ W1-500

## E · Lern-Graph (101–125)
101. ⚡ Knoten-Detail: Sprung zur Wortseite/GrammatikStudio bei ref (heute nur Anzeige) ✅ TL-W1
102. ⚡ Kanten-Legende einblendbar (8 Relationen erklärt) ✅ TL-W1 · W24
103. ⚡ Mini-Karte: Zoom/Pan bei >60 Knoten ✅ TL-W2
104. 🏗 Auto-Layout-Verbesserung: Kanten-Kreuzungen minimieren (Barycenter-Pass) ✅ TL-W2
105. ⚡ Mehrfach-Auswahl: 2 Knoten anklicken → Kante ziehen ✅ TL-W2
106. ⚡ Knoten-Farbe nach Sprache (KU/DE/TR) statt nur Mastery (Toggle) ✅ TL-W1
107. 🏗 Pfad-Export als Markdown-Checkliste (Lernplan zum Ausdrucken) ✅ TL-W2
108. ⚡ „Warum empfohlen?"-Tooltip an Empfehlungs-Chips (erfüllte Prereqs zeigen) ✅ TL-W1
109. ⚡ Graph-Statistik-Karte: Knoten/Kanten/gemeistert-% je Sprache ✅ TL-W1 · W24
110. 🏗 Türkisch-A1-Seed (Muster seedDeutsch, Top-Frequenz-Wörter als Refs) ✅ TL-W3
111. ⚡ Prüfungs-Knoten: Countdown-Badge (Tage bis date) ✅ TL-W1
112. ⚡ Kanten-Filter: nur prerequisite anzeigen (Fokus-Modus) ✅ TL-W1
113. 🏗 Lern-Sprint: „Diese Woche: Knoten X" → erzeugt Challenge verknüpft ✅ TL-W3
114. ⚡ Seed-Pakete-Übersicht: was ist geladen, was verfügbar (Karte) ✅ TL-W3
115. ⚡ deleteEdge auch im Freischalt-Panel (heute nur bei Voraussetzungen) ✅ TL-W2
116. 🏗 Import: Konflikt-Ansicht (gleiche id, anderer Inhalt → wählen) ✅ TL-W3
117. ⚡ Knoten-Suche: auch Beschreibung durchsuchen ✅ TL-W1 · W24
118. ⚡ Graph-Quiz: falsche Antworten verlinken den richtigen Knoten ✅ TL-W2
119. 🏗 Mastery-Verlauf je Knoten (Mini-Sparkline, letzte 5 Änderungen) ✅ TL-W3
120. ⚡ „Hängende Knoten"-Filter (ohne jede Kante) zum Aufräumen ✅ TL-W1 · W24
121. 🏗 GRAMM-Netz: Übungs-Ergebnis (Studio-Quote) hebt Knoten-Mastery automatisch ✅ TL-W3
122. ⚡ Als-gelernt mit Datum protokollieren (updatedAt reicht — anzeigen) ✅ TL-W1
123. 🔮 Community-Seed-Pakete teilen (Export mit Namensfeld) — Marketplace-Vorstufe — Vorstufe (Export mit Name+Datum) ✅ TL-W3
124. ⚡ Zyklus-Abweisung sichtbar machen (Toast statt stilles Ignorieren) ✅ TL-W1 · W24
125. 🏗 Auto-Knoten aus Prüfungs-Themen (Schule-Fach → thema-Knoten je Prüfung) ✅ TL-W3

## F · Reader & Inhalte (126–150)
126. ⚡ Lesezeichen: Scroll-Position je gespeichertem Text merken ✅ existiert (setzeLesePosition)
127. ⚡ Schriftgröße/Zeilenhöhe-Regler im Reader ✅ W7
128. ⚡ Serifen-Font-Option für lange Texte ✅ W7
129. ⚡ Klick-Wort: „ins Training"-Direktknopf neben „＋ Lexis" ✅ TL-W12
130. 🏗 Unbekannte Wörter der Sitzung als Liste sammeln → Bulk-Übernahme ✅ TL-W12
131. ⚡ Gelesen-Fortschritt % je Bibliothekstext (persistiert) ✅ existiert (%-Anzeige)
132. 🏗 B2-Texte schreiben (4 Stück: Arbeit, Politik light, Geschichte, Technik) ✅ TL-W13
133. ⚡ Vorlese-Modus: Text absatzweise vorlesen (bestehendes TTS) ✅ W14
134. ⚡ Wortdichte-Anzeige: neue Wörter im Text farblich hinterlegen (Toggle) ✅ W14
135. 🏗 Paralleltext-Ansicht: KU-Text + eigene Übersetzungszeile erfassbar 🔮 bleibt (Paralleltext-Erfassung = groesseres UI)
136. ⚡ EPUB: Kapitel-Auswahl statt Ganztext bei >5 Kapiteln ✅ W-P7 (epubKapitel() auf dem eigenen ZIP-Leser: Titel aus <title>/<h1–3>; Reader zeigt Kapitel-Chips)
137. ⚡ Reader-Statistik: gelesene Wörter/Woche in Lexis-Statistik einblenden ✅ TL-W13
138. 🏗 Lesetext → Lückentext-Generator (jedes 7. bekannte Wort) ✅ TL-W12
139. ⚡ Text teilen als .md-Download ✅ W14
140. ⚡ Zuletzt-gelesen-Chip oben (1-Klick zurück in den Text) ✅ W7
141. 🏗 Karaoke-Lesen: TTS liest, Wort-Highlight läuft mit 🔮 bleibt (Karaoke-Lesen = TTS-Wort-Sync, komplex)
142. ⚡ Bibliothek: Niveau-Filter-Chips (A1/A2/B1) ✅ W14
143. ⚡ „Text zu schwer?"-Hinweis mit Link auf leichteren (Quote <40 %) ✅ W14
144. 🔮 RSS-Import kurdischer Nachrichten via Crawl4AI-Sidecar 🔮 bleibt (RSS-Import = Crawl4AI-Sidecar)
145. ⚡ Reader-Notiz am Text (verknüpft die #lesetext-Notiz) ✅ TL-W12
146. 🏗 Vokabel-Vorschau vor dem Lesen: 10 seltenste Wörter des Texts vorab lernen ✅ TL-W12
147. ⚡ Dyslexie-freundliche Option (Buchstabenabstand+) ✅ W7
148. ⚡ Reader im Vollbild (F-Taste) ✅ W7 (⛶-Knopf)
149. 🏗 Eigene Texte kategorisieren (Ordner-Chips: Lieder/Artikel/Briefe) 🔮 bleibt (Text-Kategorien = Ordner-Konzept, spaeter)
150. 🔮 PDF-Text-Import via Stirling-Sidecar (OCR-Route existiert) 🔮 bleibt (PDF-Import = Stirling-Sidecar)

## G · Schule & Prüfungen (151–175)
151. ⚡ Prüfungs-Countdown auch als Dashboard-Widget ✅ existiert (Countdown-Widget aus W1, Bereich A #7) · existiert (⏳ Countdown-Widget zeigt die nächste Prüfung)
152. ⚡ Noten-Ziel je Fach (Soll vs Ist-Schnitt farbig) ✅ TL-W4 · W19
153. 🏗 Lernplan-Generator: Tage bis Prüfung × Kartenzahl → Tagespensum ✅ existiert (Prüfungs-Coach rechnet Karten/Tag)
154. ⚡ Hausaufgaben: wiederkehrende (jede Woche Mathe) als Vorlage ✅ TL-W4
155. ⚡ Stundenplan: aktueller Tag hervorgehoben + „Jetzt"-Linie ✅ TL-W4 · W27
156. 🏗 Fach-Farben konsistent in Kalender/Karten/Prüfungen durchziehen ✅ TL-W4 (Schule-seitig: HA+Prüfungen; Kalender = andere Domäne)
157. ⚡ Prüfung → direkt zugehörige Karten-Session starten (fachId-Filter) ✅ TL-W4 · W19
158. ⚡ Notenrechner: „Was brauche ich für die 5?" (Zielnote-Rechner) ✅ TL-W4 · existiert (Wunschnoten-Rechner im Fach-Detail)
159. 🏗 Abwesenheits-Tracker (verpasste Lektionen je Fach) ✅ TL-W5
160. ⚡ Semester-Archiv: alte Semester einklappen statt mischen ✅ TL-W4 · W27
161. ⚡ Prüfungs-Ergebnis nachtragen erinnert automatisch (Erinnerung +1 Tag) ✅ TL-W4 · W27
162. 🏗 Lernstoff-Kapitel als Graph-Knoten (tests-Kanten, Muster LX-014) ✅ TL-W5
163. ⚡ Karten je Fach zählen in Fach-Kachel ✅ TL-W4 · W19
164. ⚡ ICS-Export der Prüfungen (ladeIcsHerunter existiert) ✅ TL-W4 · W27
165. 🏗 Eltern/Lehrer-Report: Monats-PDF light (md-Export) ✅ TL-W4
166. ⚡ Pruefungscoach: letzte Quote je Fach anzeigen ✅ TL-W5
167. ⚡ Fächer archivieren statt löschen ✅ TL-W5
168. 🏗 Formel-Sammlung je Fach (Markdown-Notizen verknüpft, Filter #formel) ✅ TL-W5
169. ⚡ Klausur-Simulation: n Zufallskarten unter Zeit (exam existiert → verlinken) ✅ TL-W4
170. ⚡ Fach-Icon-Auswahl ✅ TL-W5 · W27
171. 🔮 Berufsschul-NIN-Modul: offizielle Lernziele als Seed-Paket kuratieren
172. ⚡ Hausaufgaben-Fällig-Badge in Nav (badge?-Muster) ✅ TL-W5 · W19
173. 🏗 Wochen-Review Schule: was lief, was steht an (So-Karte) ✅ TL-W4
174. ⚡ Prüfungen: Gewichtung sichtbar im Schnitt-Tooltip ✅ TL-W4
175. ⚡ Noten-Import CSV (Zeugnis abtippen erspart) ✅ TL-W4

## H · Recall & Karten (176–200)
176. ⚡ Karten-Editor: Vorder/Rückseite tauschen-Knopf ✅ W10
177. ⚡ Bild-Emoji auch an Flashcards (Muster LX-037) ✅ TL-W7 · W28
178. ⚡ Deck-Ansicht: Fach-Farbleiste an jeder Karte ✅ TL-W7 · W26
179. 🏗 Cloze-Karten (Lücken in der Front) — Renderer klein halten ✅ TL-W6
180. ⚡ Karten-Duplikatsprüfung beim Anlegen (front-Gleichheit) ✅ W10
181. ⚡ „Heute geschafft"-Ring im Recall-Kopf ✅ W10
182. 🏗 Lern-Heatmap auch für Recall (Muster LX-053) ✅ TL-W6
183. ⚡ Karten aus Notiz-Auswahl: markierten Text → Karte (Kontextmenü) ✅ W-P6 (Auswahl-Chip „🃏 Karte aus Auswahl" in der Notiz-Textarea; „Begriff: Erklärung" wird gesplittet)
184. ⚡ Session-Limit-Chip (20/50/alle) ✅ W10
185. 🏗 Ton-Feedback optional (richtig/falsch, redSound existiert) ✅ TL-W6 (globaler redSound-Stil, Standard AUS)
186. ⚡ FSRS-Parameter-Anzeige „ehrlich" (S/D je Karte im Detail) ✅ TL-W6 · W26
187. ⚡ Schwerste-Karten-Liste (niedrigste Stabilität) ✅ W10
188. 🏗 Karten-Bibliothek v2: 200 neue NIN/ABU-Karten kuratieren ✅ TL-W7 (kartenBibliothekV2.ts, ~213 neue NIN/ABU/Sicherheit/Berufskunde-Karten)
189. ⚡ Import Anki-TXT auch für Flashcards (Weiche existiert für Lexis) ✅ TL-W7 · W28
190. ⚡ Karten drucken (md/Print-CSS zweispaltig) ✅ TL-W7 (md-Tabelle zweispaltig)
191. 🏗 Lernpartner-Modus: Karte vorlesen lassen, mündlich antworten, selbst bewerten ✅ TL-W6
192. ⚡ Archiv für gemeisterte Karten (ausblenden ab Stabilität X) ✅ TL-W7 · W28
193. ⚡ Tags an Karten (quer zu Fächern) ✅ TL-W7 · W28
194. 🏗 Karten-Statistik je Fach (Retention-% ehrlich) ✅ TL-W6
195. ⚡ Zufalls-Reihenfolge-Toggle (heute fix) ✅ TL-W6 · W26
196. ⚡ Rückseite: Markdown light (fett/Listen) rendern ✅ TL-W6 · W28
197. 🏗 Karten-Sets exportier-/importierbar (JSON, Dedupe) ✅ TL-W7
198. ⚡ „Karte später"-Knopf (ans Session-Ende schieben) ✅ W10
199. 🔮 Sprach-Antwort-Modus (STT-Vergleich, Sidecar)
200. ⚡ Recall-Widget: nächstes Fach mit meisten fälligen zeigen ✅ TL-W6 (im Recall-Kopf; Dashboard-Widget-Datei gehoert dem Home-Team) · W26

## I · Brain & Notizen (201–225)
201. ⚡ Notiz-Vorlagen-Galerie sichtbarer (heute versteckt) ✅ TQ-W1 · W29
202. ⚡ Zuletzt bearbeitete Notizen im Knowledge-Home ✅ W13
203. 🏗 Notiz-Verknüpfungs-Vorschläge beim Tippen ([[…-Autocomplete rank nach MemoryRank) ✅ TQ-W7 (Backlink-Rang als Proxy)
204. ⚡ Wortanzahl+Lesezeit in der Notiz-Fußzeile ✅ W8
205. ⚡ Checkbox-Fortschritt (3/7) am Notiz-Listeneintrag ✅ W13
206. 🏗 Notiz-Zusammenführen (2 Notizen → eine, Versionen sichern) ✅ TQ-W7 (Quelle→Archiv, Version gesichert)
207. ⚡ #tag-Klick in Notiz filtert Liste sofort ✅ W8
208. ⚡ Pin/Anheften wichtiger Notizen oben ✅ W13
209. 🏗 Tabellen-Editor light (| Pipes | einfügen-Helfer) ✅ TQ-W1 (Renderer + Einfügen-Knopf)
210. ⚡ Bild per URL einbetten (kein Upload — nur Link, Datenschutz-Hinweis) ✅ TQ-W1 · W29
211. ⚡ Code-Block-Copy-Button ✅ W8
212. 🏗 Daily-Note-Streak + Kalender-Mini (welche Tage haben Notizen) ✅ TQ-W7 (35-Tage-Grid + Serie)
213. ⚡ Backlinks-Zähler am Titel ✅ W8
214. ⚡ Notiz → Aufgabe extrahieren (– [ ] Zeilen als Todos übernehmen) ✅ W13
215. 🏗 Vorlagen mit Variablen ({{datum}}, {{woche}}) ✅ TQ-W1 (+{{zeit}}/{{datumLang}})
216. ⚡ Lange Notizen: Inhaltsverzeichnis aus ## automatisch ✅ W13
217. ⚡ Suchen&Ersetzen in einer Notiz ✅ TQ-W1 · W29
218. 🏗 Graph-Ansicht nur für Notizen (Backlink-Netz separat vom Universum) ✅ existiert (WissenView 🕸️ Graph = GraphView, nur Notizen)
219. ⚡ Export einzelne Notiz als .md mit Frontmatter ✅ TQ-W1 (Funktion existierte, jetzt am Editor verdrahtet) · W29 (war unverkabelt — jetzt mit Frontmatter + ⬇️-Knopf am Editor)
220. ⚡ Zuletzt gelöschte Notizen (Papierkorb-Anbindung auch für Notizen) ✅ TQ-W1 · W29
221. 🏗 Lesemodus (Editor aus, sauber gesetzt) ✅ TQ-W1
222. ⚡ Notiz-Duplikat-Warnung bei gleichem Titel ✅ W8
223. 🔮 Handschrift-Import (Foto → OCR-Sidecar → Notiz)
224. ⚡ MOC-Vorlage-Knopf im Ordner (Auto-MOC existiert → sichtbarer) ✅ TQ-W7 (Badge mit Kandidaten-Anzahl am Werkzeuge-Knopf) · W29
225. 🏗 Wochen-Review-Assistent führt durch 5 Fragen → Weekly-Note ✅ TQ-W7

## J · Universum & Welten (226–250)
226. ⚡ Legende ein/aus im Universum (Farbtypen) ✅ TQ-W2 · existiert (Filter-Chips unterm Graph = Legende mit Ein/Aus)
227. ⚡ Fokus-Historie: zurück-Knopf nach Fokus-Flug ✅ TQ-W2 · W20
228. 🏗 Zeitreise-Slider prominenter + Play-Knopf (existiert → UI-Politur) ✅ existiert
229. ⚡ lernknoten-Klick öffnet Graph-Detail direkt (Tab-Sprung mit Knoten-Fokus) ✅ (sessionStorage-Handoff → RedLexisGraph fokussiert Knoten)
230. 🏗 Welt „Neuronales Netz" (Knoten pulsierend nach Aktivität heute)
231. ⚡ Screenshot-Knopf (Canvas → PNG-Download) ✅ TQ-W2 (+ ladeBlobHerunter in utils/portabel) · W20
232. ⚡ Knoten-Anzahl-Kappe einstellbar (Performance-Regler) ✅ TQ-W6 (Dichte wenig/normal/dicht, gemerkt)
233. 🏗 Cluster-Beschriftung (Hub-Namen im Raum schweben) ✅ existiert (Hub-Labels + KNOTEN/AKTIVITÄT werden gezeichnet)
234. ⚡ Realm: Minimap-Ecke ✅ W1-500
235. ⚡ Realm: Tag/Nacht manuell übersteuern ✅ TQ-W6 (🕐/☀️/🌙-Chips, gemerkt)
236. 🏗 Realm: NPC-Sprechblasen aus echten Daten (nächste Prüfung als „Aushang") ✅ W3-500
237. ⚡ Metro: Linien nach Domänen-Farben ✅ TQ-W2 (Akzent aus spaceRegistry, EINE Farbquelle)
238. 🏗 Earth/Ocean/City: Datenpunkte verlinken (Orte aus Atlas echt anfliegen)
239. ⚡ Galerie: Bilder = Notiz-Cover? (nur URL-basiert) ✅ W-P6 (DbGalerie: Bild-URL-Felder werden Karten-Cover, lazy, onError versteckt)
240. 🔮 Anatomy: Körpersysteme mit Health-Daten verknüpfen (Puls → Herz pulsiert)
241. ⚡ Singularity: Warnhinweis was es ist (Erklär-Karte) ✅ TQ-W2
242. 🏗 Welten-Hub-Karte: alle Welten mit Vorschau-Kachel + „Was zeigt mir das?" ✅ W2-500
243. ⚡ Reduced-Motion respektieren in ALLEN Welten (Audit) ✅ TQ-W2 (Metro war die Lücke — jetzt statisch bei reduced-motion)
244. ⚡ FPS-Schutz: Auto-Downgrade bei <30 fps (redPerformance anbinden) ✅ W1-500
245. 🏗 Universum: Kantenstärke = Beziehungsstärke (MemoryRank-Gewicht) ✅ W2-500
246. ⚡ Doppelklick = Fokus + Öffnen in einem ✅ TQ-W2 · W20
247. ⚡ Suche im Universum: Treffer-Liste seitlich statt nur Flug ✅ TQ-W2
248. 🏗 „Meine Woche"-Kamera-Tour (auto-Flug über 7-Tage-Knoten) ✅ W3-500
249. 🔮 VR-Ansicht (WebXR) — Future, erst bei echtem Bedarf
250. ⚡ Welten merken letzten Stil/Palette pro Welt (heute global) ✅ TQ-W6 (Palette je Welt in redOs.graphPaletteJeStil)

## K · Finanzen (251–275)
251. ⚡ Monats-Pfeil ←→ in der Analyse (heute nur aktueller Monat?) ✅ TA-W1 · W31
252. ⚡ Kategorie-Icons im Formular-Dropdown ✅ TA-W1 · W31
253. 🏗 Budget-Vorlagen („50/30/20") 1-Klick ✅ TA-W2
254. ⚡ Wiederkehrend: „übersprungen diesen Monat"-Option ✅ TA-W2
255. ⚡ Beträge: CHF-Formatierung überall konsistent (de-CH) ✅ TA-W1
256. 🏗 Sparziel: Foto/Emoji + Zieldatum-Prognose („bei 200/Mt: Mai 27") ✅ TA-W2
257. ⚡ Konto-Umbuchung als eigener Typ (heute 2 Buchungen?) ✅ TA-W3
258. ⚡ Suche in Buchungen (Text/Betrag) ✅ TA-W1 · W22
259. 🏗 Monats-Abschluss-Ritual: Karte „Monat abschließen" mit Zusammenfassung → Notiz ✅ TA-W4
260. ⚡ Beleg-Notiz-Feld je Buchung (kein Upload, nur Text) ✅ TA-W1 · existiert (Notiz-Feld im Buchungsformular)
261. ⚡ Heatmap: Klick auf Tag zeigt Buchungen des Tages ✅ TA-W2 · W31
262. 🏗 Abo-Radar: Kündigungsfristen-Feld + Erinnerung 30 Tage vorher ✅ TA-W4
263. ⚡ Netto-Verlauf: 12 Monate statt 6 (Toggle) ✅ TA-W2 · W22
264. ⚡ Kredit: Sondertilgung eintragen (Plan neu rechnen) ✅ TA-W4
265. 🏗 Steuer-Export: Jahres-CSV nach Kategorien gruppiert ✅ TA-W3
266. ⚡ Budget-Ampel im Nav-Badge (rot bei >100 %) ✅ TA-W2 · W31 (Badge = Anzahl überzogener Budgets)
267. ⚡ Einnahmen vs Ausgaben-Balken pro Monat (Jahresansicht) ✅ TA-W3
268. 🏗 Bargeld-Zählhilfe (Münzen/Noten-Rechner → Konto-Abgleich) ✅ TA-W3
269. ⚡ Duplikat-Warnung manueller Buchungen (gleicher Tag+Betrag+Text) ✅ TA-W1 · W22
270. 🏗 Familien-Split: Buchung markieren „geteilt /2" (nur Rechnung, kein Multi-User) ✅ TA-W3
271. ⚡ MINT-Analyse: Kontext-Chip zeigt, welche Daten mitgegeben wurden (Transparenz) ✅ TA-W4
272. ⚡ Investitionen: Einstandswert vs aktuell manuell nachführen (kein Live-Kurs nötig) ✅ TA-W4
273. 🔮 CSV-Regeln teilen (Export der Kategorie-Regeln)
274. ⚡ Große-Ausgabe-Wächter: >X CHF → Bestätigungs-Hinweis ✅ TA-W1 · W22
275. 🏗 „Was-wäre-wenn"-Slider: Sparrate ±50 → Zieldaten live ✅ TA-W4

## L · Health (276–300)
276. ⚡ Wasser-Schnellknöpfe (+250/+500 ml) im Widget ✅ W11
277. ⚡ Schlaf: Bett/Aufsteh-Zeit statt nur Stunden (Dauer gerechnet) ✅ existiert (Schlaf mit Ein-/Aufstehzeit)
278. 🏗 Blutdruck-Verlauf (Felder existieren? sonst additiv) + Ampel nach WHO ✅ TA-W5
279. ⚡ Gewichts-Ziellinie im Chart ✅ W11
280. ⚡ Medikamente: Vorrat-Zähler + „reicht bis"-Datum ✅ TA-W5 · W32
281. 🏗 Symptom-Tagebuch (Chips: Kopfweh/Müde …) → Wochen-Muster ✅ TA-W5
282. ⚡ Health-Home: heute-Ringe (Wasser/Schlaf/Bewegung) ✅ existiert (health-ring-row im Health-Home)
283. ⚡ Trainings-Log light (Übung+Sätze×Wdh, kein Fremd-Tracker) ✅ existiert (RED Gym)
284. 🏗 Dehnpausen-Timer für Baustelle (alle 2 h Erinnerung opt-in) ✅ TA-W7
285. ⚡ Wohl-Check-in: 3-Fragen-Karte morgens (Stimmung existiert → Ritual) ✅ TA-W6 · existiert (RED Wohl: Stimmung + Energie + Notiz täglich)
286. ⚡ Zyklus aus Health raushalten-Hinweis? (n/a) → stattdessen: Impf-/Arzttermine-Liste ✅ TA-W5
287. 🏗 Notfall-Karte: ICE-Infos als Vollbild-QR (lokal generiert, kein Dienst) ✅ TA-W7 (Vollbild-Karte statt QR, begründet)
288. ⚡ Survival: Checklisten abhakbar (heute statisch?) ✅ TA-W7
289. ⚡ Wochenbericht Health in den Wochenfilm einspeisen ✅ TA-W6
290. 🏗 Energie-Korrelation: Schlaf vs LifeScore-Tageswert (Scatter light) ✅ TA-W6
291. ⚡ Intima: Zugriffs-Log nur lokal anzeigen (wann geöffnet) ✅ W-P1 (localStorage Cap 20, 🕘-Knopf im Kopf)
292. ⚡ Gesundheitsziele mit Zielen-Modul verknüpfen (ein Klick erstellt Ziel) ✅ TA-W6 · W32
293. 🏗 Ernährungs-Notiz an Mealplan-Tag (kcal grob, manuell) ✅ TA-W7
294. ⚡ Arzt-Fragen-Merkzettel (Notiz-Vorlage #arzt) ✅ W11
295. ⚡ Hydration-Erinnerung opt-in (bestehende Erinnerungen) ✅ TA-W5 · W32
296. 🏗 Anatomy ↔ Gesundheit: Klick auf Organ zeigt eigene Messwerte daneben ✅ TA-W7
297. ⚡ Schrittzähler-Feld manuell (Handy ablesen, Trend reicht) ✅ W11
298. 🔮 Bluetooth-Waage/HR — abgelehnt bleibt abgelehnt (Web-BT instabil), dokumentieren
299. ⚡ Health-Daten im Datenpaket nur mit Haken (existiert ✅ — prüfen sichtbar) ✅ geprüft TA-W7 (mitGesundheit-Haken existiert)
300. 🏗 Kur/Reha-Modus: reduzierte Ziele temporär (Zeitraum-Schalter) ✅ TA-W6

## M · Kalender & Zeit (301–325)
301. ⚡ Heute-Linie in der Wochenansicht ✅ existiert (isToday-Zelle)
302. ⚡ Termin-Duplikat („nächste Woche gleicher Termin"-Knopf) ✅ existiert (Duplizieren im Formular)
303. 🏗 Monats-Mini-Heatmap: Termine-Dichte ✅ TA-W9 (Dichte-Schattierung in der Monatsansicht)
304. ⚡ Konflikt-Warnung bei Überlappung ✅ existiert (findConflicts)
305. ⚡ Geburtstage: Alter anzeigen („wird 30") ✅ W6
306. 🏗 Zeitblöcke: Fokus-Slots planen (Fokus-Modul verknüpft) ✅ TA-W10
307. ⚡ Drag zum Verschieben (Grid existiert → DnD nachrüsten) ✅ TA-W10 (Monatsansicht, Desktop)
308. ⚡ Kategorie-Filter-Chips überm Kalender ✅ existiert (CategoryFilterBar in der Toolbar)
309. 🏗 Wochen-Rückblick: geplante vs wahrgenommene Termine ✅ TA-W10
310. ⚡ „+1h"-Schnellverschieben am Termin ✅ W6 (im Formular)
311. ⚡ ICS-IMPORT (Gegenstück zum Export, Datei-Parser klein) ✅ existiert (parseIcs + Import-Weg in der Export-Station)
312. 🏗 Reise-Verknüpfung: Reisetage blocken den Kalender sichtbar ✅ TA-W9
313. ⚡ Feiertage CH/Basel als lokales Datenpaket (statisch, kein API) ✅ existiert (holidaysInRange)
314. ⚡ Erinnerung X min vorher je Termin wählbar ✅ TA-W9 · W33
315. 🏗 Tagesansicht mit Stundenraster (mobile-first) ✅ existiert (DayView mit 24-Stunden-Raster)
316. ⚡ Termine-Suche ✅ existiert (Agenda-Suche)
317. ⚡ Farbe pro Kategorie konsistent mit Domänen-Akzenten ✅ TA-W9
318. 🏗 Serientermine (wöchentlich n-mal) additiv im Schema ✅ existiert (recur/recurUntil + expandEvents)
319. ⚡ „Jetzt frei?"-Anzeige (nächste Lücke heute) ✅ existiert (longestFreeSlot in der Tagesansicht)
320. ⚡ Vergangene Termine automatisch abgeblendet ✅ existiert (Agenda opacity)
321. 🏗 Zeitzonen-sicher: alles konsequent lokal (Audit der ISO-Slices) ✅ TA-W10 (parseIso lokal, Kalender-Modul umgestellt)
322. ⚡ Wochenstart Mo/So einstellbar ✅ TA-W9 · W33
323. ⚡ Termin → Notiz verknüpfen (Vorbereitung/Protokoll) ✅ TA-W9 · W33
324. 🔮 CalDAV-Sidecar (bereits als V3 dokumentiert)
325. ⚡ Countdown-Chips für 3 nächste Highlights ✅ existiert (CountdownWidget)

## N · Projekte & Alltag (326–350)
326. ⚡ Inventar: Foto-URL-Feld (nur Link) + Filter „mit Garantie" ✅ TA-W11 · W34
327. ⚡ Inventar: Gesamtwert-Summe oben ✅ existiert (Gesamtwert im Inventar-Kopf)
328. 🏗 Umzugs-Modus: Kisten-Nummern je Item ✅ TA-W11
329. ⚡ Einkaufsliste: Mengen-Stepper (+/−) ✅ W17
330. ⚡ Einkaufsliste: „Gekauft"-Verlauf → häufigste als Schnell-Chips ✅teilweise ✅ TA-W11 (Schnell-Chips ergänzt)
331. 🏗 Rezept-Portionen-Rechner (Zutaten ×n) ✅ TA-W11
332. ⚡ Rezept → Mealplan-Tag ziehen (heute Auswahl) — 1-Klick „nächster freier Tag" ✅ TA-W11
333. ⚡ Auto: Tankstellen-Preis-Feld fürs Fahrtenbuch (manuell) ✅ TA-W12 (Preis/l live abgeleitet)
334. 🏗 Auto: Service-Historie als Zeitachse ✅ TA-W12
335. ⚡ Reisen: Packliste-Vorlagen (Sommer/Winter/Baustelle) ✅ W17
336. ⚡ Reisen: Countdown + Wetter-Ziel (open-meteo wenn 📡 an) ✅ TA-W14 (Countdown existierte; Ziel-Wetter via open-meteo wenn 📡 an)
337. 🏗 Projekte-Board: einfaches Kanban für private Projekte (Muster Notiz-Kanban) ✅ TA-W14 (neues Modul projects/board)
338. ⚡ Kontakte: „zuletzt gemeldet"-Feld + Erinnerung „mal wieder anrufen" ✅ TA-W12 · W34
339. ⚡ Kontakte: Geburtstags-Sync in Kalender ✅ (prüfen) + WhatsApp-Link (wa.me) ✅ W17 (WhatsApp-Link; Geburtstags-Sync existierte)
340. 🏗 Dokumente: Ablaufdaten (ID/Pass) mit 90-Tage-Warnung ✅ TA-W12
341. ⚡ Werkstatt/Baustelle: Stunden-Schnellerfassung Widget ✅ TA-W13 (Dashboard-Widget mit Stempel-Uhr)
342. ⚡ Baustelle: Foto-Notiz per URL + Bautagebuch-Vorlage ✅ TA-W13
343. 🏗 Material-Liste je Baustelle (Menge/Einheit/erledigt) ✅ TA-W13
344. ⚡ Wochenplan: Vorlage „Standard-Woche" kopieren ✅ TA-W14 (Mealplan-Standard-Woche — Lern-Wochenplan ist rein abgeleitet)
345. ⚡ Mealplan: Restessen-Tag-Marker ✅ W17
346. 🏗 Business/CRM: Follow-up-Fälligkeiten als Badge ✅ TA-W13
347. ⚡ Content-Plan: Plattform-Chips (YT/IG/TikTok) filterbar ✅ TA-W13 · W34
348. ⚡ Fokus: Pomodoro-Zähler heute im Widget ✅ TA-W13 (Pomodoro-Timer im Fokus + Widget) · W34
349. 🔮 Barcode-Scan für Inventar (BarcodeDetector API, Chromium-only — Entscheid)
350. ⚡ Alltag-Home: „Was steht an"-Sammelkarte über alle Alltagsmodule ✅ TA-W14

## O · Gewohnheiten, Ziele & Gamification (351–375)
351. ⚡ Gewohnheit: beste Serie (Rekord) anzeigen ✅ existiert (🏆 Best-Zeile)
352. ⚡ Wochentage-spezifische Gewohnheiten (nur Mo–Fr) ✅ W12
353. 🏗 Gewohnheits-Stapeln: „nach X folgt Y"-Verknüpfung (Hinweis-Kette) ✅ TA-W8
354. ⚡ Skip-Grund festhalten (krank/Reise) — Streak-fair ✅ TA-W8 · W35
355. ⚡ Ziele: Fortschritts-Update-Erinnerung monatlich opt-in ✅ TA-W15 (30-Tage-Einmal-Erinnerung — Erinnerungen kennen kein monatlich)
356. 🏗 Ziel-Meilensteine mit Konfetti + Wochenfilm-Eintrag ✅ TA-W15 (Meilenstein-Stempel + Wochenfilm-Slide + 🎉-Feedback)
357. ⚡ Ziele: „Warum"-Feld (Motivation sichtbar bei Durchhängern) ✅ W5
358. ⚡ XP-Übersicht: woher kamen die Punkte (Aufschlüsselung) ✅ TA-W16 (Anzahl je Quelle — Einzel-XP nicht historisiert)
359. 🏗 Season-System: Quartals-„Season" mit Abschlussbericht ✅ TA-W16 (Quartals-Season + Bericht als Notiz)
360. ⚡ Erfolge: fast-erreicht-Sektion („noch 2 bis …") ✅ W12
361. ⚡ Missionen: tägliche Auswahl 3 aus 6 (Wahlfreiheit) ✅ TA-W16 (⭐ Tagesfokus 3 aus 6 — Einsammeln bleibt frei)
362. 🏗 Arena: neue Minispiele (Zahlen-Blitz, Wort-Sprint) — 2 kleine ✅ W2-500
363. ⚡ LifeScore: Erklär-Karte „so setzt er sich zusammen" ✅ W12
364. ⚡ Challenge: Team-Modus lokal (2 Namen, gemeinsamer Kalender) ✅ W-P4 (team{nameA,nameB,checksB} additiv, 2 Tages-Haken, 14-Tage-Doppelzeilen-Kalender)
365. 🏗 Belohnungs-Regal: selbst definierte Belohnungen für XP einlösen ✅ TA-W16 (XP-Guthaben, Level bleibt)
366. ⚡ Streak-Gefahr-Hinweis abends (20 Uhr, opt-in): „Noch nichts gelernt" ✅ TA-W15 · W35
367. ⚡ Wochenfilm: Gewohnheiten-Kapitel (beste/gerissene Serien) ✅ TA-W8
368. 🏗 Jahres-Poster: 365-Punkte-Grafik aller Aktivitäten als Download ✅ TA-W16 (Canvas-PNG, 365 Punkte)
369. ⚡ Ziel → Path-Verknüpfung sichtbar („zahlt ein auf Ziel X") ✅ TA-W15 (Life-GPS-Top-Etappe am Ziel sichtbar)
370. ⚡ Gewohnheiten-Reihenfolge sortierbar ✅ W12
371. 🏗 Habit-Insights: beste Uhrzeit/Tag-Erfolgsquote je Gewohnheit ✅ TA-W8
372. ⚡ Doppel-Abhak-Schutz (heute schon? Toast) ✅ W5 (Rückgängig-Hinweis)
373. ⚡ Motivations-Zitat nach Abhaken (aus ZITATE, dezent) ✅ W5
374. 🔮 Wearable-Import — bleibt abgelehnt, stattdessen manuelle Schnellfelder
375. ⚡ Ziele archivieren mit Abschluss-Notiz (Learnings) ✅ TA-W8 · W35

## P · KI & Agenten (376–400)
376. ⚡ Kontext-Vorschau vor JEDEM KI-Call („das geht raus") einheitlich ✅ W1-500
377. ⚡ Agenten-Antworten: Kopieren+In-Notiz-Knopf überall ✅ W15
378. 🏗 RAG: BM25 (existiert) + Universum-Nachbarn kombinieren (Hybrid-Retrieval)
379. ⚡ Prompt-Bibliothek: Nutzungszähler + Favoriten ✅ W36 (Favoriten existierten; Zähler + Sortierung neu) · TC-W4
380. ⚡ KI-Ausfall-Fallback einheitlich (Vorlagen-Modus-Hinweis überall gleich) ✅ W1-500
381. 🏗 Agenten-Gedächtnis-Editor: Fakten einsehen/löschen (Transparenz) ✅teilweise → UI
382. ⚡ Token/Kosten-Badge live neben Senden-Knopf (Ops-Schätzung) ✅ TC-W8
383. ⚡ Chat-Export als Markdown ✅ W15
384. 🏗 Auto-Titel für Chats (erste Frage kürzen) ✅ TC-W4
385. ⚡ Reber: „Erkläre langsamer"-Schnellchips im Chat ✅ W36 · TC-W4
386. 🏗 Wissens-Q&A: Antwort MIT Quellen-Notiz-Links (RAG zeigt Fundstellen) ✅ W3-500
387. ⚡ Modell-Wechsler im Chat-Kopf (kiConfig existiert → sichtbar) ✅ W15
388. ⚡ System-Prompt-Vorschau je Agent (was weiß er über mich?) ✅ W15
389. 🏗 Council: 2-Runden-Debatte (These→Kritik→Synthese) als Vorlage ✅ W3-500
390. ⚡ KI-Antworten als „Entwurf" markiert bis Nutzer übernimmt (Notiz-Flows) ✅ W1-500
391. 🏗 Batch-Karten-Generator: Notiz → 10 Karten-VORSCHLÄGE mit Einzel-Übernahme ✅ W2-500
392. ⚡ Stopp-Knopf beim Streaming prominent ✅ W1-500
393. ⚡ Fehler-Antworten (API down) mit Retry-Knopf ✅ TC-W4
394. 🏗 Lexis-KI: Satz-Korrektur-Modus mit Diff-Anzeige (rot/grün)
395. ⚡ Trust-Ledger: letzte 10 Läufe als Mini-Log im Panel ✅prüfen
396. 🔮 Lokales Embedding-Modell (transformers.js) — Dependency-Entscheid
397. ⚡ „Privates gesendet?"-Selbsttest-Knopf (Datenpaket-Simulation) ✅ TC-W9
398. 🏗 Wochen-KI-Report opt-in: 1 Absatz aus Wochenfilm-Daten ✅ W2-500
399. ⚡ Agenten-Avatare (Emoji-Wahl) im Chat konsistent ✅ W36 · TC-W8
400. ⚡ KI-Einstellungen: Verbindungstest mit Latenz-Anzeige ✅prüfen

## Q · RED MAX, Code & Sidecars (401–425)
401. ⚡ RED-MAX-Runs: Dauer je Schritt anzeigen (Transparenz) ✅ TC-W9
402. ⚡ Run-Vorlagen: letzte Ziele als Wieder-ausführen-Chips ✅ TC-W8
403. 🏗 Plan-Diff bei Wiederholung: was ändert sich vs letzter Lauf
404. ⚡ RED Code: Datei-Baum Suchfilter merken ✅ TC-W5
405. ⚡ RED Code: „Zuletzt geöffnet"-Leiste ✅ TC-W5
406. 🏗 Diff-Ansicht: Wort-Diff innerhalb Zeilen (heute Zeilen-Diff)
407. ⚡ Backup-Browser: Größe je Snapshot anzeigen ✅ TC-W5
408. ⚡ Scan-Ergebnisse: Datei-Sprunglinks ✅ existiert (alle Scan-Zeilen sind onOeffne-Sprunglinks)
409. 🏗 Mehr-Dateien-Refactor-Plan (Liste der Edits vor Anwenden, je File Haken)
410. ⚡ Sidecar-Status-Widget (grün/rot je konfiguriertem Dienst) ✅ W-P2 (StatusLeiste im Sidecars-Kopf, pingt konfigurierte Dienste parallel)
411. ⚡ Sidecar-Logs: Filter nach Dienst ✅ TC-W8
412. 🏗 Crawl→Reader-Brücke: gecrawlten Artikel direkt als Lesetext speichern ✅ W2-500
413. ⚡ Whisper: Sprachwahl-Feld (ku/de/tr) im Audio-Panel ✅ TC-W8
414. 🏗 OpenHands-Worker: Test-Ergebnis-Parser (rot/grün je Test hübsch)
415. ⚡ RED Git: Branch-Namens-Vorschlag aus Ziel-Text ✅ TC-W9
416. ⚡ RED Git: letzter PR-Link merken + Status-Check-Knopf ✅ W-P2 (git.letzterPr additiv + 🔎 Status via GitHub-API)
417. 🏗 Ops: Kosten-Budget-Warnbanner bei 80 %
418. ⚡ Conductor: nächster geplanter Tick sichtbar ✅ TC-W5
419. ⚡ Kernel-Events: Live-Ticker-Panel (Debug light) ✅ W-P2 (Developer-Panel, on("*")-Abo + Ring-Puffer)
420. 🏗 RED-MAX-Skill „Lexikon-Pipeline aktualisieren" (führt Wiktionary-Lauf via Worker aus)
421. ⚡ Sidecar-Setup: Copy-Paste-Docker-Befehle je Dienst ✅prüfen
422. 🔮 Browser-Use: Screenshot-Vorschau des Ergebnisses (Sidecar liefert Bild?)
423. ⚡ RedCode: .gitignore respektieren-Toggle beim Baum ✅ W-P2 (konservative Muster-Teilmenge, ohne !-Negation; Toggle geräte-lokal)
424. 🏗 Autopilot: Wochenplan der Automationen (welche liefen wann) als Kalenderchen
425. ⚡ Alle Sidecar-Panels: „Nicht verbunden"-Zustand mit 1-Klick zur Einrichtung ✅ existiert (Crawl/WebAgent/AudioNotiz/PdfTools haben den CTA bereits)

## R · Daten, Backup, Sync & Sicherheit (426–450)
426. ⚡ Backup-Erinnerung: 7-Tage-Banner auch als Nav-Badge auf Settings ✅ TC-W3
427. ⚡ Restore-Probe: „Backup testen" liest Datei und zeigt Inhalt-Zusammenfassung ✅ TC-W3
428. 🏗 Selektiver Restore (nur Bereich X aus Backup)
429. ⚡ Export-Verlauf: wann wurde zuletzt exportiert (Liste 5) ✅ W9
430. ⚡ localStorage-Füllstand-Ampel im Leistungs-Monitor prominenter ✅ TC-W3
431. 🏗 IDB-Migration Stufe 2: größte Bereiche (Notizen-Inhalte) optional in IDB (Opt-in, reversibel)
432. ⚡ Schema-Version im Über-Dialog anzeigen ✅ W9 (Versions-Fuß)
433. ⚡ Datenpaket: Bereichs-Checkliste mit Größen (KB je Datei) ✅ TC-W7
434. 🏗 Verschlüsselter Voll-Export (Passwort → AES-GCM, wie Tresor-Muster) als EINE .redbackup-Datei
435. ⚡ Import .redbackup mit Vorschau + Merge/Ersetzen-Wahl ✅ existiert (DatenKontrolle hatte Vorschau+Modus-Wahl bereits) + W-P6: Auto-Snapshot VOR dem Ersetzen ergänzt
436. ⚡ Tresor: Auto-Lock-Timer einstellbar ✅prüfen
437. 🏗 Tresor: Passwort-Generator (Länge/Zeichen) lokal ✅ existiert (PasswordGenerator mit Länge im Tresor)
438. ⚡ Tresor: Suchfeld ✅ TC-W3
439. ⚡ Zwischenablage-Autoclear-Hinweis nach Passwort-Kopie (10 s) ✅ TC-W3
440. 🏗 Duplikat-Wächter global: gleicher Titel in Bereich X → Hinweis (generischer Helfer)
441. ⚡ Panik-Taste: Intima+Tagebuch sofort sperren (ein Klick) ✅ W-P1 (settings/panik.ts + ⌘K-Befehl „🚨 Panik"; Tresor-Key fällt, Intima-Gate greift; Tagebuch hat kein eigenes Gate — Navigation weg deckt es)
442. ⚡ Cloud-Sync-Status: letzter Push/Pull-Zeitstempel sichtbar ✅prüfen
443. 🏗 Konflikt-Strategie-Anzeige beim Cloud-Sync (wer gewann)
444. ⚡ Gerät-Name für Sync-Logs (frei benennbar) ✅ TC-W7
445. ⚡ Datenschutz-Seite: „Was verlässt das Gerät wann" tabellarisch ✅ausbauen
446. 🏗 Session-Export für Umzug: QR-Serie? → nein (Größe); stattdessen Datei+Anleitung
447. ⚡ Fehler-Log: Export-Knopf (für Bug-Reports an sich selbst) ✅ W9
448. ⚡ SW-Update-Banner: „Neue Version — neu laden" (statt stilles Warten) ✅ (settings/swUpdate.ts, dezentes Banner nur bei echtem Update)
449. 🔮 E2E-Sync für Graph/Lexis-Lernstand separat (kleines Delta statt Voll-DB)
450. ⚡ Backup-Dateiname mit Gerätename+Version ✅ W9

## S · Performance, Technik, A11y & Mobile (451–475)
451. ⚡ Lexikon-Fetch: AbortController bei Sprachwechsel (Doppel-Ladungen sparen) ✅ TQ-W8 existiert (In-Flight-Dedup `laufend` + Modul-Cache verhindern Doppel-Fetch)
452. 🏗 Listen-Virtualisierung ab 200 Einträgen (eigener Mini-Windower, keine Dependency)
453. ⚡ Bilder/Assets: loading=lazy-Audit ✅ TQ-W8 (2 Content-Bilder + Markdown-Bilder lazy)
454. ⚡ Debounce der Wörterbuch-Suche (150 ms) — Tipp-Ruckeln weg ✅ TQ-W3 (useDebounce-Hook, EINE Quelle)
455. 🏗 Web-Worker für editDistance-Massenläufe (Reader-Quote bei Riesentexten)
456. ⚡ Canvas devicePixelRatio-Audit (alle Welten scharf auf Retina) ✅teilweise
457. ⚡ Chunk-Analyse-Skript in tools/ (größte Module listen) ✅ TQ-W3 (tools/perf/chunk-analyse.mjs)
458. 🏗 Route-Preload: Hover über Nav lädt lazy-Chunk vor ✅ TQ-W10 (preloadTab für die schwersten Chunks Lexis/Flashcards/Kalender/Atlas, onMouseEnter/onFocus)
459. ⚡ prefers-reduced-motion: Audit-Liste abarbeiten (alle Animationen) ✅ W-P5 (Voll-Audit: ~30 Stellen bereits gegated; 3 Lücken gefixt — Loader-Spinner animation:none, Realm-Kamera snappt, Szene3D-Leerlauf-Loop übersprungen)
460. ⚡ Kontrast-Audit der Chips (WCAG AA) — 3 schwächste fixen ✅ TQ-W8 (--wow-muted angehoben + prefers-contrast-Boost)
461. 🏗 Vollständige Tastatur-Bedienung im Lern-Graph (Pfeile zwischen Knoten) ✅ TQ-W9 (Pfeiltasten-Roving im Knoten-Raster)
462. ⚡ Touch-Ziele ≥44px-Audit mobile (schlimmste 5 fixen) ✅ TQ-W8 (Chips/Buttons min-height 44px auf coarse-pointer)
463. ⚡ iOS-Safari-Test-Checkliste dokumentieren (Nutzer testet, RED kann nicht) ✅ TQ-W3 (docs/testing/RED_IOS_CHECKLISTE.md)
464. 🏗 Offline-Banner + Warteschlange für KI-Aufrufe (später senden? nein — nur Hinweis) ✅ TQ-W9 (nur Hinweis, wie vorgesehen)
465. ⚡ Fehler-Boundary um jeden Tab-Render (eine kaputte View killt nie die Shell) ✅ existiert (ViewErrorBoundary)
466. ⚡ console.error-Sammler in Fehler-Log auch für Warnungen (Schalter) ✅ TQ-W3 (Opt-in, error+warn)
467. 🏗 Startzeit-Budget: Boot-Marker messen (performance.mark) + Anzeige im Leistungs-Panel ✅ TQ-W3 (Historie 7, Ampel-Farbe)
468. ⚡ JSON.parse-try/catch-Audit (alle localStorage-Reads) — Rest fixen ✅ TQ-W8 (Audit: alle 15 Reads guarded — sauber)
469. ⚡ Doppel-Render-Audit: React.StrictMode lokal aktivieren + Effekte prüfen (dev-only) ✅ existiert (main.tsx rendert schon in <StrictMode>)
470. 🏗 Bild-Sprites für Emoji-lastige Canvas-Welten (weniger Text-Rendering)
471. ⚡ Safe-Area-Audit unten (Home-Indicator überlappt nichts) ✅ TQ-W3 (Toast auf safe-area-inset-bottom; Nav-Leiste hatte es schon)
472. ⚡ Formular-Enter-Verhalten konsistent (submit vs Zeile) ✅ W-P5 (Audit: 0 Reload-Gefahren; 5 Enter-Lücken gefixt — Baustelle/Creator/Reisen/Lern-Graph/Noten)
473. 🏗 E2E: Mobile-Viewport-Durchlauf (390px) für Top-10-Tabs ✅ TQ-W3 (in tools/e2e/team-quality.mjs, prüft Überlauf)
474. ⚡ Lighthouse-Lauf dokumentieren + 3 schnellste Gewinne umsetzen ✅ W-P7 (docs/reports/LIGHTHOUSE-2026-07-18.md: A11y 95 · BP 96; größter JS-Gewinn — Badge-Lazy ~100 KB — bereits umgesetzt; CSS-Split + Chunk-Split ehrlich als Vorschläge)
475. ⚡ Version+Build-Datum im Fußbereich der Einstellungen ✅prüfen/ausbauen

## T · Design, Wow & Personalisierung (476–500)
476. ⚡ Themen-Vorschau live beim Hover über Presets ✅ TQ-W4 (Palette: Hover/Fokus = Vorschau, Klick speichert)
477. ⚡ Eigene Akzentfarbe per Farbwähler (eine Variable) ✅ W18
478. 🏗 Saisonale Presets (Newroz-Theme im März, dezent) ✅ W3-500
479. ⚡ Karten-Ecken/Radius global einstellbar ✅ (ecken existiert — Feinstufen)
480. ⚡ Schriftgrößen-Stufe global (90/100/110 %) ✅ W18
481. 🏗 Hintergrund-Playlist: mehrere eigene BGs rotierend (spaceMedia erweitert)
482. ⚡ Reduzierter Glas-Effekt-Schalter (Performance+Lesbarkeit) ✅ W18
483. ⚡ Icon-Stil-Wahl: Emoji vs. monochrom (CSS-Filter)
484. 🏗 Sound-Themes (2 Sets, weiter Standard AUS)
485. ⚡ Login/Boot: Name personalisiert + Tagesziel-Teaser ✅ TQ-W4 (Gruß nach Tageszeit + Termine/Aufgaben)
486. ⚡ Leere-Zustände: einheitliche Illustration (CSS-Art, kein Asset) ✅ TQ-W4 (EmptyState: Icon im Akzent-Orbit-Ring)
487. 🏗 Druck-Stylesheet global (jede View druckbar sauber) ✅ TQ-W9 (@media print: Chrome/Deko weg, schwarz auf weiß)
488. ⚡ Fokus-Modus: UI-Chrome ausblenden (nur Inhalt) je View ✅ TQ-W8 (Shell data-fokus, Esc/Knopf)
489. ⚡ Toast-Position wählbar (oben/unten) ✅ TQ-W4 (Einstellungen → Darstellung, safe-area-bewusst)
490. 🏗 Onboarding-Tour: 5-Schritte-Overlay beim Erststart (überspringbar)
491. ⚡ Sprachmix-Anzeige: KU-Labels konsequent wenn Immersion an (Audit) ✅ W-P6 (5 Shell-Stellen auf Immersion-Helfer: Topbar/Breadcrumb/App-Grid/Mobile-Nav/Section-Kopf; +30 KU-Einträge für die sichtbaren Gruppen-Tabs + domain.calendar; Befehlspalette bewusst offen)
492. ⚡ Zahlen-Animationen (CountUp) bei Statistiken — dezent, reduced-motion-safe ✅ TQ-W8 (components/CountUp, StatCard + Universum-Hero)
493. 🏗 Wochenfilm: Titelbild-Generator (Canvas-Poster der Woche) ✅ W1-500
494. ⚡ Karten-Hover: Tiefe nur auf Desktop (Touch ohne Tilt) ✅ TQ-W4 (TiltCard: hover+fine-pointer-Guard — Touch bekam klebende Kipp-Zustände)
495. ⚡ Konsistenz-Pass: EIN Datumsformat überall (dd.mm.yyyy) ✅ TQ-W10 (de-DE-Ausreißer in Erinnerungen auf de-CH; Rest nutzt bereits fmtDate/de-CH)
496. 🏗 Bereichs-Cover: jedes Modul optional mit Farbverlauf-Header
497. ⚡ Dark/Light-Sync mit System optional (heute manuell?) 🚫 entfällt (W-P3): es gibt bewusst KEIN Light-Theme — Graphit ist der RED Visual Standard; nichts zu syncen
498. ⚡ App-Icon-Varianten (PWA: 3 Icons zur Wahl, manifest-Alternativen) 🔮 bleibt (W-P3): Manifest-Icons sind install-statisch, Varianten hießen mehrere Manifeste; dafür Root-Manifest-Icons von externem dicebear (Alt-Magenta!) auf lokales favicon.svg umgestellt
499. 🔮 Community-Themes als JSON teilen (Look-Export existiert → Galerie-Doku)
500. ⚡ „Was ist neu?"-Karte nach Update (CHANGELOG-Auszug im Dashboard, 1×) ✅ W18

---
**Arbeitsweise:** ⚡-Posten eignen sich für Wellen (5–10 je PR), 🏗 einzeln,
🔮 nur nach Entscheid. Nichts hiervon bricht Bestehendes — alles additiv gedacht.
