# TEAM LEARNING — Zähl-Log (Ziel ≥ 400)

> 1 Zeile pro Verbesserung. Format: `NNN. TL-W<Welle> · <Idee#|kuratiert> · <was>`
> Branch: `team/learning`. Revier: `app/src/apps/learning/` + zugehörige Daten/Services.

## Zähler: 230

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
26. TL-W4 · #152 · Schule: 🎯 Noten-Ziel je Fach farbig in der Kachel (Soll vs Ist, grün/gelb/rot)
27. TL-W4 · #154 · Schule: 🔁 Hausaufgaben-Vorlagen (📌 merken, 1-Klick wieder anlegen +7 Tage, lokal Cap 8)
28. TL-W4 · #155 · Schule: Stundenplan hebt den heutigen Tag hervor („heute"-Badge + Akzent-Rahmen)
29. TL-W4 · #156 · Schule: Fach-Farben konsistent an Hausaufgaben- und Prüfungs-Zeilen (Kalender = fremde Domäne, dort offen)
30. TL-W4 · #157 · Schule: 🃏 „Karten üben" an jeder Prüfung — springt mit Fach-Filter in die Lernkarten (Handoff)
31. TL-W4 · #158 · Schule: Zielnoten-Schnellchips („Was brauche ich für die 5?" in 1 Klick)
32. TL-W4 · #160 · Schule: Semester-Archiv — alte Semester eingeklappt, neuestes offen
33. TL-W4 · #161 · Schule: Prüfung anlegen erzeugt automatisch Erinnerung „Ergebnis nachtragen" (+1 Tag, 17:00)
34. TL-W4 · #163 · Schule: 🃏 Karten-Anzahl je Fach in der Fach-Kachel
35. TL-W4 · #164 · Schule: 📅 ICS-Export der anstehenden Prüfungen (ladeIcsHerunter wiederverwendet)
36. TL-W4 · #165 · Schule: 📄 Eltern/Lehrer-Report als Markdown-Download (Gesamt + je Fach alle Noten)
37. TL-W4 · #169 · Schule: 🎓 Klausur-Simulation (RED Exam) direkt aus den Prüfungen verlinkt
38. TL-W4 · #173 · Schule: 🗓 Wochen-Review-Karte am Wochenende (neue Noten, fällige HA, Prüfungen nächste Woche)
39. TL-W4 · #174 · Schule: Schnitt-Tooltip zeigt die Gewichtungs-Rechnung (Summe ÷ Gewichte, Dispens-Hinweis)
40. TL-W4 · #175 · Schule: 📥 Noten-Import als Liste (wert;gewichtung;titel;datum — Zeugnis abtippen erspart)
41. TL-W4 · kuratiert · SchuleView (565 Z.) nach REGEL 33.3 in 3 Dateien aufgeteilt (Noten/Woche/Listen) — nichts entfernt
42. TL-W4 · kuratiert · Schule: aria-labels + aria-pressed an allen Modus-/Lösch-/Checkbox-Elementen (A11y)
43. TL-W5 · #159 · Schule: 🚪 Absenzen-Tracker je Fach (Datum + Grund, Schema-Feld additiv)
44. TL-W5 · #162 · Lernstoff: 🕸 Kapitel als Thema in den Lern-Graph (duplikatsicher)
45. TL-W5 · #166 · Prüfungs-Coach: letzte Quiz-Quote je Fach ehrlich angezeigt (aus redOs.quizVerlauf)
46. TL-W5 · #167 · Schule: 📦 Fächer archivieren statt löschen (Noten bleiben, eingeklappte Archiv-Sektion, Selects gefiltert)
47. TL-W5 · #170 · Schule: Fach-Emoji wählbar (beim Anlegen + nachträglich, Kachel zeigt es)
48. TL-W5 · #168 · Schule: 🧮 Formel-Sammlung je Fach (#formel-Notizen aus RED Brain, rein lesend)
49. TL-W5 · #172 · Nav: Hausaufgaben-Fällig-Badge an „Schule & Elektro" (badge?-Muster, additiv)
50. TL-W6 · #179 · Karten: Cloze-Lücken `{{Wort}}` — verdeckt in der Frage, farbig beim Aufdecken (KartenText.tsx, EIN Renderer)
51. TL-W6 · #196 · Karten: Rückseite rendert Markdown light (**fett**, - Listen; erst HTML-escaped, kein XSS)
52. TL-W6 · #182 · Recall: 🔥 Lern-Heatmap eingebettet (LernHeatmap wiederverwendet, EINE Aktivitäts-Quelle)
53. TL-W6 · #185 · Recall: Ton-Feedback richtig/falsch über redSound (folgt globalem Stil, Standard AUS)
54. TL-W6 · #186 · Recall: ehrliche FSRS-Parameter je Karte (S/D/Wdh im Karten-Fuß)
55. TL-W6 · #191 · Recall: 🗣 Lernpartner-Modus — RED liest Frage/Antwort vor, mündlich antworten, selbst bewerten
56. TL-W6 · #194 · Recall: 📊 Retention-Statistik je Fach (gefestigt-% · Ø Recall · geübt, ehrlich aus FSRS)
57. TL-W6 · #195 · Recall: 🔀 Zufalls-Reihenfolge-Toggle (deterministisch je Tag über hash — kein Test-Flakern)
58. TL-W6 · #200 · Recall: 🔥 „Am dringendsten"-Zeile (Fach mit meisten fälligen, 1-Klick-Filter)
59. TL-W7 · #177 · Karten: 🖼 Emoji-Anker an Flashcards (Anlage-Feld, Deck + Recall zeigen ihn)
60. TL-W7 · #178 · Karten: Fach-Farbleiste an jeder Karte im Deck (EINE Farbquelle: fach.color)
61. TL-W7 · #189 · Karten: Anki-TXT-Import (Tab-getrennt, HTML/[sound:]-Strip, Anki-Cloze → RED-Cloze, duplikatsicher)
62. TL-W7 · #190 · Karten: 🖨 Druckliste als zweispaltige Markdown-Tabelle
63. TL-W7 · #192 · Karten: 📦 „gefestigte ausblenden" (FSRS-Stabilität ≥ 21 T) — Fokus auf das Unsichere
64. TL-W7 · #193 · Karten: Tags quer zu Fächern (Anlage + Filter-Chips + Anzeige, Schema additiv)
65. TL-W7 · #197 · Karten: Set-Export/-Import als JSON (Name+Datum, duplikatsicher über Vorderseite)
66. TL-W7 · #188 · Karten: Karten-Bibliothek v2 — 213 neue kuratierte NIN/Elektro/ABU/Sicherheit/Berufskunde-Karten (kartenBibliothekV2.ts, additiv in bestehende Fächer)
67. TL-W8 · #54 · Lexis: 🔡 „ähnlich geschriebene Wörter" auf der Basis-Wortseite (Levenshtein ≤ 2, vorgefiltert, `aehnlicheBasis`)
68. TL-W8 · #55 · Lexis: Thema umbenennen/zusammenführen im Dossier (`benenneThemaUm`, Wörter bleiben)
69. TL-W8 · #56 · Lexis: ⚙️ Bulk-Aktion auf alle gefilterten Wörter (Favorit setzen/entfernen, Thema zuweisen)
70. TL-W8 · #59 · Lexis: 🗣 Aussprache-Feld auch im ➕-Formular für eigene Wörter (addEigenesWort erweitert)
71. TL-W8 · #64 · Lexis: 🕸 „Im Lern-Netz verbunden"-Chips auf der Wortseite (Graph-Nachbarn des Ref-Knotens)
72. TL-W8 · #65 · Lexis: 👁 Import-Vorschau (erste 5 erkannte Wortpaare vor dem CSV/Listen-Import)
73. TL-W8 · #67 · Lexis: Sprachwähler zeigt Fortschritt je Sprache (Wörter · gefestigt, `sprachFortschritt`)
74. TL-W8 · #72 · Lexis: EN-only-Altbestände im Basis-Lexikon als „nur EN" gekennzeichnet
75. TL-W9 · #53 · Lexis: 🗓 Wort-des-Tages-Banner im Reader-Bücherregal (Tag-des-Jahres, `wortDesTages`, mit Vorlesen)
76. TL-W9 · #58 · Lexis: 🎨 Emoji-Vorschlag aus der Übersetzung auf der Wortseite (`emojiVorschlag`, kuratierte Keyword-Map)
77. TL-W9 · #60 · Lexis: 📖 Beispielsatz „groß lesen" (Serif-Lese-Ansicht des Beispielsatzes auf der Wortseite)
78. TL-W9 · #73 · Lexis: 🔍 Sammel-Duplikatsprüfer eigene Wörter vs Basis-Lexikon (ehrlicher Hinweis, nichts gelöscht)
79. TL-W9 · #74 · Lexis: Thema-Emoji frei wählbar (im Dossier, gewinnt vor Lexikon-Fallback; Schema `themaEmojis` additiv)
80. TL-W10 · #76 · Training: Streak-Ring (heute/Tagesziel + 🔥 Serie) auf dem Session-Vorwahl-Bildschirm
81. TL-W10 · #80 · Training: 🔊 Audio-first-Toggle — Karte spricht beim Aufdecken automatisch (geräte-lokal)
82. TL-W10 · #81 · Diktat: Groß/Klein-Abweichung nur als Hinweis, zählt als richtig
83. TL-W10 · #84 · Hör-Quiz: Wiedergabe-Tempo-Chip (0.75× / 1×) je Frage
84. TL-W10 · #91 · Training: 🚩 „Fehler melden" → Notiz mit #lexis-fix (neueNotiz wiederverwendet)
85. TL-W10 · #94 · Lexis-Statistik: FSRS-fällig-Zähler + „mit FSRS geübt" neben SM-2 (Vergleich sichtbar)
86. TL-W11 · #82 · Satzbau-Puzzle: optionaler Timer-Modus (Gesamtzeit der Runde)
87. TL-W11 · #85 · Memory: Bestenliste je Thema (Züge + Zeit, lokal) + „Nochmal"-Knopf
88. TL-W11 · #96 · Training: Verlauf der letzten 10 Sessions (Datum · Quote) auf dem Vorwahl-Bildschirm
89. TL-W11 · #99 · Lexis: 🔥 Härtefall-Stapel — Wörter manuell markieren (Wortseite) + Status-Filter (Schema `drill` additiv)
90. TL-W12 · #129 · Reader: 🎯 „üben"-Knopf im Treffer-Panel — Wort übernehmen und direkt ins Lexis-Training
91. TL-W12 · #130 · Reader: 📥 unbekannte Wörter der Sitzung sammeln → Bulk-Übernahme (Basis-Treffer oder Platzhalter)
92. TL-W12 · #138 · Reader: 🧩 Lückentext-Modus (jedes 7. bekannte Wort verdeckt, Klick zeigt Lösung)
93. TL-W12 · #145 · Reader: 📝 „Notiz zum Text" mit [[Wikilink]] auf den Lesetext (Brain-Inbox)
94. TL-W12 · #146 · Reader: 👀 Vokabel-Vorschau — bis 12 unbekannte Wörter vor dem Lesen anschauen
95. TL-W13 · #132 · Reader: 4 selbst verfasste B2-Lesetexte (Arbeit & Recht, Gesellschaft, Geschichte, Technik) + B2-Niveaufilter
96. TL-W13 · #137 · Reader/Statistik: 📖 gelesene Wörter/Woche (LeseStatService, localStorage) in der Lexis-Statistik
97. TL-W14 · Block 3 · Elektro: 140 MC-Fragen (14 Themen × 10) fachlich geprüft — vollständig & korrekt (CH/NIN, 230/400 V, 50 Hz)
98. TL-W14 · Block 3 · Elektro: SM-2-Einbindung verifiziert (Theorie + ThemenQuiz übernehmen Karten duplikatsicher)
99. TL-W14 · Block 3 · Elektro: 🃏 „Alle Elektro-Karten ins SM-2" (Bulk über alle 14 Themen) + 🔁 Fällig-Anzeige im Dashboard
100. TL-W14 · Block 3 · Nav: Learning-Navigation verifiziert — 4 sichtbare Gruppen (Heute/Schule&Elektro/Sprachen/Werkstatt), Alt-Tabs versteckt (nichts gelöscht)
101. TL-W15 · kuratiert · Path: echter Fortschritt — Schritte abhaken (Ring zeigt erledigt/gesamt statt „mehr Arbeit = höher")
102. TL-W15 · kuratiert · Path: ⏱ Zeit-Schätzung je Schritt + gesamt (schrittMinuten), ≈Aufgaben-Zahl im Kopf
103. TL-W15 · kuratiert · Path: Anzahl-Badge je Schritt, aria-pressed/aria-label, role=status, Locale-Konstante
104. TL-W16 · kuratiert · Arena: Stuck-Keys-Bug behoben (blur/visibilitychange leeren die Tastenmenge)
105. TL-W16 · kuratiert · Arena: echter Fisher-Yates-Shuffle (richtige Antwort nicht mehr auf festem Platz)
106. TL-W16 · kuratiert · Arena: benannte Konstanten ARENA_POOL/ARENA_MIN statt Magic Numbers
107. TL-W16 · kuratiert · Arena: aria-pressed an Schwierigkeits-Buttons + aria-live HUD (Leben/Punkte/Welle)
108. TL-W17 · kuratiert · Auto-Karten: Ziel-Fach wählbar — behebt „verwaiste Karten" (leerer fachId) in RED Puzzle
109. TL-W17 · kuratiert · Auto-Karten: offen-State selbstheilend (kein Verweis auf verschwundene Gruppe), aria-expanded, Leerzustand-CTA, AKZENT-Konstante
110. TL-W17 · kuratiert · Lernstoff: Ziel-Fach für erzeugte Karten (kein Orphan mehr) + aria-labels an Textarea/Titel
111. TL-W18 · kuratiert · Lexis-Statistik: bei 0 Wörtern EINE klare Aktion (CTA „In RED Lexis starten") statt leerer Diagramme (REGEL 36.3)
112. TL-W18 · kuratiert · Challenges: aria-pressed an „Heute abhaken" + aria-labels an Titel-Input und Dauer-Select (A11y)
113. TL-W18 · kuratiert · Puzzle: Gesundheits-Ring als role=img mit sprechendem aria-label (Screenreader)
114. TL-W19 · BUG · Konjugation: richtige Antwort landete durch positions-deterministisches mische() immer auf festem Slot → seed-abhängiger Fisher-Yates (rotiert je Runde, test-stabil)
115. TL-W19 · BUG · Sprachlabor: gleicher Shuffle-Bug im Hörquiz behoben (seed-abhängiges mische mit Rundennummer)
116. TL-W19 · BUG · Word-Galaxy: stale useMemo([lx]) → [db] (leseLexis liefert in-place-mutiertes Objekt, Galaxie aktualisierte nicht bei neuen Wörtern)
117. TL-W19 · BUG · Kartenwerkstatt: stale useMemo([db.flashcards]) → [db] (Pool blieb nach Karten-Anlage veraltet)
118. TL-W19 · BUG · LernenView-Quiz: stale useMemo([db.flashcards, notizen]) → [db] (Fragen-Set aus in-place-mutierten Arrays)
119. TL-W20 · BUG · LexisSpiele: Render-Phase-Side-Effects (XP-Belohnung/setState/localStorage) in Quiz, Memory, Duell, Hörquiz → in useEffect verschoben (kein React-Anti-Pattern mehr)
120. TL-W20 · BUG · LexisSpiele: Key-Kollision bei gleicher Übersetzung behoben — Distraktoren jetzt eindeutig (baueLexisQuiz) + Composite-Keys `${idx}-${oi}-${opt}`
121. TL-W20 · BUG · LexisSpiele: Memory „fertig" bei leerem Deck (0===0) verhindert (Guard karten.length>=4)
122. TL-W20 · POLISH · LexisSpiele: setTimeout-Cleanup per Ref in allen 4 Spielen (kein setState nach Unmount)
123. TL-W20 · POLISH · LexisSpiele: leseBest() nur noch bei Themen-/Abschluss-Wechsel (useMemo) statt jeden Render
124. TL-W20 · MAGIC · LexisSpiele: benannte Konstanten REVEAL_DELAY_MS / MEMORY_MISMATCH_MS / XP_PER_CORRECT / XP_MEMORY_WIN (vorher 900/800/1000/1100 verstreut)
125. TL-W21 · BUG · KampagnenPanel: i%0=NaN bei Ein-Wort-Etappen + Doppel-Distraktoren → eindeutige Distraktoren, rot über optionen.length statt hartem 3
126. TL-W21 · BUG · LexisPruefung: Key-Kollision bei gleicher Option → Composite-Key `${idx}-${oi}-${o}`
127. TL-W21 · BUG · Word-Galaxy: bei prefers-reduced-motion blieb der Canvas nach Resize leer → paint() aus dem Resize-Handler (Frame neu zeichnen ohne raf-Schleife)
128. TL-W22 · EMPTY · Lernlabor: Leitner-Box ohne Karten zeigt „Karten anlegen →" statt leerer Balken (REGEL 36.3)
129. TL-W22 · EMPTY · Lernlabor: Aktivitäts-Heatmap ohne aktive Tage zeigt „▶ Jetzt üben →" + role=img/aria-label
130. TL-W22 · EMPTY · LernHeatmap: bei 0 Antworten optionale „Erste Karte wiederholen →"-Aktion (Recall wired) + role=img/aria-label
131. TL-W22 · EMPTY · LexisAudio: Leerzustand mit „📖 Zum Wörterbuch"-Aktion statt nacktem Text (LexisView reicht setTab)
132. TL-W22 · EMPTY · Sprachlabor: SatzTrainer ohne Beispielsätze zeigt „Zu RED Lexis →"-Aktion
133. TL-W23 · A11Y · Exam: Fach-Select aria-label + Countdown role=timer/aria-live/aria-label (Screenreader hört „Zeit abgelaufen")
134. TL-W23 · POLISH · Exam: Countdown-Intervall stoppt bei 0 (timeUp-Guard) statt sinnlos weiterzuticken
135. TL-W23 · A11Y · LernenView: aria-labels an Quiz-Fach-, Notiz-, Zielfach-, Wochentag-Select + „＋"-Icon-Button
136. TL-W23 · A11Y · Word-Galaxy: Canvas role=img mit sprechendem aria-label (Wortliste-Hinweis fürs Wörterbuch)
137. TL-W23 · A11Y · WissensKarte + WortUniversum: Canvas role=img + aria-label (Fallback-Hinweis auf Buttons/Wörterbuch)
138. TL-W23 · A11Y · Tutor: Lektions-Kachel mit aria-label inkl. „{prozent}% abgeschlossen" (Fortschritt nicht mehr nur visuell)
139. TL-W24 · MOBILE · Word-Galaxy: Tap zeigt Tooltip (onTouchStart/Move) + größerer Trefferradius auf Touch — vorher nur Hover (auf dem Handy tot)
140. TL-W24 · POLISH · MinimalPaare: setTimeout-Cleanup per Ref (kein setState nach Unmount)
141. TL-W24 · POLISH · LernEinstellungen: Tagesziel auf min. 1 geklemmt (0/leer war sinnlos)
142. TL-W24 · MAGIC · AlphabetTrainer: „31" durch ALPHABET_KURMANCI.length ersetzt (bleibt korrekt, wenn sich das Alphabet ändert)
143. TL-W24 · MAGIC · Exam: PASS_SCORE/MIN_MINUTES/MAX_MINUTES/MINUTES_PER_QUESTION/LENGTH_BONUS/MIN_ANSWER_LEN zentral im ExamService (3× hartes 70 vereinheitlicht)
144. TL-W25 · POLISH · LernenView: Tastatur-Kürzel in der Karten-Wiederholung (Leertaste=aufdecken, 1–4=bewerten) + Hinweis, Muster ReviewTasten
145. TL-W25 · POLISH · LexisSpiele: Übungs-Studio-Ladezustand mit aria-busy/aria-live + gedimmter Fläche statt nacktem Text
146. TL-W25 · POLISH · Tutor: „Antwort zeigen"-Button erhält wow-btn-Klasse (konsistentes Aussehen)
147. TL-W25 · MAGIC · LexisPrüfung: MIN_PRUEFUNG_WOERTER zentral im PruefungService (Schwelle 8 nicht mehr doppelt hartcodiert)
148. TL-W26 · EMPTY · Sprachreport: bei 0 Wörtern EINE klare Aktion („In RED Lexis starten") statt Nuller-Kacheln (REGEL 36.3)
149. TL-W27 · BUG · Reader: Buch galt nach ~1/6 als „abgeschlossen" (Zeichen-Offset vs. Wortzahl) → gegen woerterGesamt×ZEICHEN_PRO_WORT gemessen; Konstante geteilt mit der Fortschrittsanzeige
150. TL-W27 · BUG · Elektro-Prüfung: „Weiter"-setTimeout wurde bei Abbruch nicht abgeräumt → Ref + Cleanup (kein setState nach Unmount)
151. TL-W27 · BUG · Elektro-Prüfung: antworten(-1) lief IM setRestSek-Updater (Side-Effect, StrictMode-Doppelantwort) → Updater pur, Zeit-Aus in eigenem Effekt
152. TL-W27 · BUG · ElektrikerService: calcOhm/calcLeistung Division durch 0 (R=0/I=0/U=0 → Infinity) → klare „darf nicht 0 sein"-Meldung
153. TL-W27 · BUG · Graph-Quiz: Key-Kollision + Doppel-Grün bei gleichem Knotentitel → eindeutige Distraktoren + Composite-Key
154. TL-W28 · A11Y · Elektro-Theorie: Themen-Kacheln von klickbaren Divs zu Buttons (Tastatur + aria-label)
155. TL-W28 · A11Y · Elektro-Simulator: 48 Schaltungs-Zellen als Buttons mit aria-label + role=grid, Bauteil-Chips aria-pressed, GRID-Konstanten
156. TL-W28 · A11Y · Elektro-Berechnungen: aria-pressed an Modus-/Reihe-Parallel-Buttons, label htmlFor + aria-label an allen Feldern
157. TL-W28 · A11Y · Elektro-Vorschriften: Such-Feld aria-label; Formeltrainer-Feedback role=status/aria-live
158. TL-W28 · EMPTY · Elektro-Statistiken: neue Nutzer sehen „🚀 Erstes Thema starten" statt reiner Nuller-Liste (REGEL 36.3)
159. TL-W28 · A11Y · Lern-Graph GraphPanels-Select aria-label + LexisKiHilfe aria-live/aria-busy (KI-Antwort wird angesagt)
160. TL-W29 · MOBILE · Reader: Lese-Layout unter 640px einspaltig (Text + Lookup untereinander statt 120px-Textspalte)
161. TL-W29 · MAGIC · Reader: ANZEIGE_KAPPE/SCHMAL_PX benannt (40_000 5× dupliziert → eine Konstante)
162. TL-W29 · MAGIC · LexisView: „303" → LEXIKON_KURMANCI_ANZAHL, Listen-Kappe 120 → LISTE_KAPPE (2×)
163. TL-W29 · BUG · LexisView: Dossier-„fällig" nutzte UTC-Datum (Off-by-day nahe Mitternacht) → lokales heuteIso
164. TL-W29 · MAGIC · Elektro-Dashboard: „6 Rechner" + veralteter „154 Karten"-Kommentar entfernt (Zahlen driften nicht mehr)
165. TL-W29 · POLISH · ReberChat: Nachrichten-Key von Index auf Zeitstempel+Index (stabile Reconciliation)
166. TL-W29 · POLISH · LexisNeuesWort: Import-Delta deterministisch aus den Daten statt aus In-place-Mutation (kein falsches „0 neu")
167. TL-W30 · POLISH · Elektro-Berechnungen: alle Eingaben auf kontrollierten React-State umgestellt (vorher fragil per document.getElementById), + label htmlFor + Ergebnis role=status/aria-live
168. TL-W31 · BUG · Wissenskarte: „fällig heute" verglich UTC-Datum gegen lokal gespeichertes srsFaellig (Off-by-day nachts) → iso() (lokale Tagesgrenze)
169. TL-W31 · BUG · Lexis-Statistik-Panel: FSRS-fällig-Zähler nutzte UTC-Datum gegen lokal gespeichertes fsrsFaellig → iso()
170. TL-W31 · BUG · Lexis-Statistik: tägliche Erinnerung mit UTC-Startdatum → iso() (kein Tagesversatz nahe Mitternacht)
171. TL-W32 · POLISH · Challenges: bare confirm() → window.confirm() (Konsistenz, kein Global-Shadowing-Risiko)
172. TL-W33 · BUG · Lexis-Statistik-Service: lokales iso() war als UTC redefiniert → Verlauf/Jahr-Heatmap/heute/fällig/Streak-Joker nachts off-by-one; jetzt utils/date.iso()
173. TL-W33 · BUG · LexisService: Streak-„gestern" (calcStreak-Update) nutzte UTC gegen lokal gespeicherten letzterLerntag → iso() (kein Streak-Bruch/Doppelzählung nachts)
174. TL-W33 · BUG · LexisService: lexisBonusXp-Streak-Update gleicher UTC-Bug → iso()
175. TL-W33 · BUG · LexisService: lexisCoach 7-Tage-Buckets über UTC-Keys gegen lokalen lernVerlauf → iso() (schnitt7/aktiveTage korrekt)
176. TL-W33 · BUG · LexisService: lernVerlauf-Prune-Grenze (400 T) UTC → iso() (Konsistenz)
177. TL-W33 · BUG · LexisGraphService: Schul-Prüfungs-„heute" (fehlende/einlesen) UTC → iso()
178. TL-W34 · BUG · LexisService.wortDesTages: schrieb per lexSprache() (in-place-Getter) während des Renders in die DB → jetzt leseLexis() (rein lesend, kein Render-Seiteneffekt)
179. TL-W34 · BUG · LexisService.migriereSprachenAltbestand: wandte deutschArt() auf ALLE Sprachen an → Kurmancî-Wörter auf -en/-rn/-ln fälschlich als „verb" getaggt; jetzt nur für code==="de"
180. TL-W34 · ROBUSTHEIT · LexisGraphService.importiereGraphJson: JSON.parse ohne Guard warf rohen SyntaxError bei kaputter Datei → try/catch mit klarer deutscher Fehlermeldung
181. TL-W34 · BUG · GamificationService-Streak: new Set(quiz.map(datum)) schluckte undefined + new Date(iso)-86400000ms brach nachts an der Frühjahrs-DST-Lücke → filter(Boolean) + DST-sicherer Cursor (setDate, Mittag)
182. TL-W35 · A11Y · LexisReader: Buch-Löschknopf (🗑) ohne aria-label → aria-label mit Buchtitel
183. TL-W35 · A11Y · LernenView: Fach-Auswahl (select) ohne Beschriftung → aria-label="Fach"
184. TL-W35 · A11Y · RedLexisGraph: Knoten-Typ-Auswahl ohne Beschriftung → aria-label="Knoten-Typ"
185. TL-W35 · A11Y · RedLexisGraph: 3 Filter-Auswahlen (Sprache/Level/Typ) ohne Beschriftung → aria-label je Filter
186. TL-W35 · A11Y · RedLexisGraph: Voraussetzungs-Auswahl ohne Beschriftung → aria-label="Voraussetzung wählen"
187. TL-W35 · A11Y · RedChallenges: 🗑-Löschknopf im „Abgeschlossen"-Block ohne aria-label (Zwilling in der aktiven Liste hatte eins) → aria-label="Challenge löschen"
188. TL-W35 · A11Y · RedReader: Text-Einfüge-Textarea (Leerzustand) nur mit placeholder → aria-label="Text zum Lesen einfügen"
189. TL-W36 · BUG · ExamService.nearestExamTitle: „heute" per UTC (toISOString) → nachts 00–02 CH zeigte eine schon vergangene Prüfung als nächste; jetzt iso() (lokal)
190. TL-W36 · BUG · ExamService.defaultFachId: gleicher UTC-Vergleich → falsches „nächstes Fach" nachts; jetzt iso() (lokal)
191. TL-W36 · BUG · RedRecall: recallStatistik-Memo mit Dep [db.flashcards] (in-place mutiert) → Mastery-%/„heute fällig"/Ø-Recall wurden stale; jetzt [db]
192. TL-W36 · BUG · RedRecall: fachChips-Memo mit Dep [db.flashcards] → Fach-Filter-Zähler aktualisierten nicht bei In-Place-Änderung; jetzt [db]
193. TL-W36 · BUG · RedReader: treffer-Memo ohne lexikonBereit → Klick vor Lexikon-Ladeschluss blieb auf „Lexikon lädt noch …" hängen; jetzt lexikonBereit als Dep
194. TL-W37 · BUG · SchuleListen: Prüfungs-„Tag danach"-Erinnerung baute das Datum per UTC (toISOString) aus einem lokalen Date → Erinnerung feuerte in CH am Prüfungstag statt am Folgetag; jetzt iso()
195. TL-W37 · BUG · SchuleWoche: Hausaufgabe-aus-Vorlage-Fälligkeit (heute+7) per UTC → nachts 6 Tage statt 7 (off-by-one); jetzt iso()
196. TL-W37 · BUG · RedLexisStatistik: Lernstand-Markdown-Kopf stempelte das Datum per UTC → Export zeigte nachts das Vortagesdatum; jetzt iso()
197. TL-W37 · BUG · RedLexisGraph: Graph-JSON-Export „exportiertAm" per UTC → falscher Tag off-hours; jetzt iso()
198. TL-W38 · A11Y · FlashcardsView: Vorderseite-Input (Neue Karte) nur mit placeholder → aria-label="Vorderseite (Frage)"
199. TL-W38 · A11Y · FlashcardsView: Rückseite-Textarea nur mit placeholder → aria-label="Rückseite (Antwort)"
200. TL-W38 · A11Y · FlashcardsView: 🔀-Zufallskarte-Button ohne aria-label → aria-label="Zufällige Karte"
201. TL-W38 · A11Y · RedLexisGraph: Neuer-Knoten-Titel-Input nur mit placeholder → aria-label="Titel des Micro-Topics"
202. TL-W38 · A11Y · RedLexisGraph: ✕-Details-schließen-Button (icon-only) ohne aria-label → aria-label="Details schließen"
203. TL-W38 · A11Y · SchuleNoten: Semestername-Input nur mit placeholder → aria-label
204. TL-W38 · A11Y · SchuleNoten: Klasse-Input nur mit placeholder → aria-label
205. TL-W38 · A11Y · SchuleNoten: Fachname-Input nur mit placeholder → aria-label
206. TL-W39 · EMPTY-STATE (REGEL 36.3) · RedLexisGraph: Filter/Suche ohne Treffer bei vorhandenen Knoten rendert blank → „Keine Treffer"-Karte mit „Filter zurücksetzen"-Button
207. TL-W39 · EMPTY-STATE (REGEL 36.3) · SchuleListen/Bericht: „Noch keine Noten erfasst." ohne Aktion → „🏆 Zu den Noten"-Button (springt in den Noten-Tab, via onNoten aus SchuleView)
208. TL-W40 · BUG · ElektrikerService: verzerrte Prüfungs-Mischung via .sort(()=>Math.random()-0.5) (nicht gleichverteilt, in manchen Engines instabiler Vergleich) an 3 Stellen → eine gleichverteilte Fisher-Yates-mischen()-Hilfe
209. TL-W41 · BUG · LexisStatsPanel: 30-Tage-Aktivitätschart keyte lernVerlauf per UTC (lokale Variable `iso` überschattete sogar die importierte iso()-Funktion) → nachts 0-Balken/Label off-by-one; jetzt iso(d), Shadowing aufgelöst
210. TL-W41 · BUG · LernEinstellungen: 7-Tage-Lern-Coach-Balken keyten lernVerlauf per UTC → „heute"-Balken nachts leer/verschoben; jetzt iso() (lokal)
211. TL-W42 · UX · LexisNeuesWort: Enter in Wort- oder Übersetzungsfeld speichert jetzt (schnelle Vokabeleingabe per Tastatur) — vorher nur per Maus auf „Speichern"
212. TL-W42 · UX · FlashcardsView: Enter im Vorderseite-Feld legt die Karte an (preventDefault, Textarea bleibt für Zeilenumbruch)
213. TL-W42 · UX · SchuleNoten: Enter in Note/Gewichtung/Titel trägt die Note ein — schnellere Noteneingabe per Tastatur
214. TL-W43 · DATENSICHERHEIT · SchuleNoten: Note löschen war ein Hart-Delete ohne Papierkorb/Rückfrage → Fehlklick verlor unwiederbringlich eine Note; jetzt window.confirm mit Note+Titel (Todos/Hausaufgaben bewusst OHNE Rückfrage — transient/Schnell-Löschen)
215. TL-W43 · DATENSICHERHEIT · SchuleNoten: Absenz löschen (Hart-Delete echter Anwesenheitsdaten) jetzt mit window.confirm inkl. Datum
216. TL-W44 · UX · RedLexisGraph: Knoten-Anlegen-Logik aus dem Button extrahiert (knotenAnlegen) → Enter im Titelfeld legt den Knoten an (Duplikat-Warnung bleibt); schnelleres Graph-Befüllen
217. TL-W45 · DATENSICHERHEIT · LexisReader: Buch löschen entfernte Buch + importierten Text aus IndexedDB ohne Rückfrage (kein Papierkorb, unwiederbringlich) → window.confirm mit Buchtitel
218. TL-W46 · A11Y · WortSeite: fremdsprachiges Wort + Beispielsätze bekommen ein lang-Attribut (aktive Lernsprache über neuen langCode()-Helfer aus AudioService, gleiche Quelle wie TTS) → Screenreader sprechen Kurmancî/Türkisch korrekt statt mit deutscher Stimme; deutsche Übersetzung explizit lang="de"
219. TL-W47 · A11Y · LexikonPanel: Basis-Lexikon-Treffer + Basis-Wortseite zeichnen das fremdsprachige Wort mit lang={richtung} aus (ku/tr/de) → korrekte Screenreader-Aussprache über tausende Einträge
220. TL-W47 · A11Y · LexisView: Wörter der Wortliste mit lang={aktivLang} (langCode der aktiven Lernsprache) ausgezeichnet
221. TL-W48 · A11Y · AlphabetTrainer: Hawar-Buchstabe + Kurmancî-Beispielwort mit lang="ku" (Kurmancî-only-Bereich) → korrekte Screenreader-Aussprache
222. TL-W48 · A11Y · MinimalPaare: Kurmancî-Wort-Optionsbuttons mit lang="ku" → Hörpaare werden korrekt vorgelesen
223. TL-W49 · A11Y · RedReader: kompletter Lesetext-Container + Vorschau-Wort-Chips mit lang={richtung} (ku/de) → Screenreader/Vorlese-Funktion sprechen den Lesetext in der richtigen Sprache
224. TL-W50 · ROBUSTHEIT · SchuleNoten: Noteneingabe akzeptierte jeden Zahlenwert → Fehleingabe („55" statt „5.5") verfälschte dauerhaft den Fach-Schnitt; jetzt Bereichsprüfung 1–6 (Toast) + min/max am Feld
225. TL-W51 · ROBUSTHEIT · SchuleNoten: negative Gewichtung rutschte durch (|| 1 fängt nur 0/NaN) und verzerrte den gewichteten Schnitt → Prüfung < 0 mit Toast + min="0" am Feld
226. TL-W52 · ROBUSTHEIT · Elektro-Berechnungen: geteiltes Feld-Eingabeelement (Spannung/Strom/Widerstand/Länge/Querschnitt) bekam min="0" → keine physikalisch unsinnigen Negativwerte mehr in den Rechnern
227. TL-W53 · FEATURE · LexisView: echte Mehrfachauswahl im Wörterbuch — pro Wort ein Häkchen (Bulk-Modus), Auswahl-Zähler, „☑ Alle"/„☐ Keine", und ⭐Favorit/🏷Thema wirken jetzt auf GENAU die angehakten Wörter (leer = alle gefilterten, rückwärtskompatibel). Nutzt die vorhandenen Bulk-Services (setzeFavoritFuerWoerter/setzeThemaFuerWoerter, die schon beliebige id-Listen nahmen) — nichts gedoppelt. E2E: 303 Wörter importiert → 1 angehakt → Favorit trifft genau 1 (nicht alle), verifiziert.
228. TL-W54 · FEATURE · RedRecall: ablenkungsfreier Vollbild-Fokusmodus (🎯 Fokus) — nutzt DIESELBE Fällig-Queue + bewerte()/FSRS-Engine, kein Parallel-Scheduler. Tastatur: Leertaste deckt auf, 1–4 bewerten, Esc verlässt; Fortschrittsbalken (erledigt/übrig), „fertig"-Zustand. Kein neues Modul/Routing (additiv in RedRecall, mein Revier). E2E: starten→aufdecken→bewerten(fsrsWdh gesetzt)→Fortschritt→Esc, keine Exceptions.
229. TL-W55 · FEATURE · RedRecall-Fokus: Sitzungs-Fazit — während der Fokus-Sitzung werden Bewertungen mitgeschrieben; am Ende zeigt der „fertig"-Zustand Karten-Zahl + Dauer, Bewertungs-Verteilung (✖/😅/👍/⚡), Fächer-Aufschlüsselung und einen Ausblick (noch fällig / alles durch). Rein aus dem Sitzungsprotokoll abgeleitet, kein neuer Speicher. E2E: 3 Karten durchbewertet → Fazit korrekt (Verteilung summiert, Ausblick), keine Exceptions.
230. TL-W56 · FEATURE · LexisTraining: ablenkungsfreier Vollbild-Fokusmodus für Vokabeln (🎯 Fokus). NUTZT die vorhandene SM-2-Logik des Trainings (antworten/wortAntwort/aufdecken) — KEIN Vermischen mit dem FSRS-Recall (Engines bleiben getrennt, harte Regel). Nur eine Präsentationsschicht; Tastatur (Space/1–4/Esc) über die erweiterte TastaturKuerzel-Komponente, fremdsprachiges Wort mit lang-Attribut. E2E: Fokus→aufdecken→„3" bewertet via SM-2 (srsWdh 0→1, NICHT fsrs), Overlay bleibt, Esc verlässt, keine Exceptions.
