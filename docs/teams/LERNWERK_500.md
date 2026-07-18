# Team Lernwerk — 500 Verbesserungen im Learning-Space

> Revier: `app/src/apps/learning/` — Schule/Noten, Flashcards, Recall, Lexis,
> Elektriker, Schaltsim, Exam, Path, Kartenwerkstatt, Autokarten, Challenges,
> Wordgalaxy, Lexisgraph u.v.m. Additiv, getestet, Gold-Graphit-Palette.
>
> Vorgehen: Wellen à 5–10 Posten → `npx tsc -b` + `npx oxlint src` + `npm run test:unit`
> grün → committen + pushen. Kein PR auf main (Integration macht der Betreiber).
> Branch: `claude/lernwerk-learning-renovation-2532fd`.
>
> Grundsatz: erst prüfen ob etwas schon existiert (Regel 6), dann bauen. Jede neue
> Funktion bekommt Tests (Regel 14). Nichts Bestehendes entfernen (Regel 29).

## Fortschritt

**Erledigt: 331 / 500** (45 Wellen, alle committet + gepusht; 1220 Learning-Tests über 81 Dateien grün)

> Verifikations-Hinweis: `node_modules` wird per Junction aufs Hauptrepo geteilt
> (fehlendes `lucide-react` dort nachinstalliert). Voll-Suite hat EINEN
> vorbestehenden flaky AI-Timing-Test (`KiChatIntegration.test.ts`, isoliert grün) —
> nicht im Learning-Revier.

### Zusammenfassung nach Kategorie (Stand W45)

**Alle 25 Learning-Module** haben mindestens eine Runde additiver, getesteter
Verbesserungen erhalten (~40 Solo-Wellen + 5 Multi-Agent-Workflows), danach eine
Qualitäts-/A11y-/Edge-Case-Härtungsrunde. Highlights:

- **Analyse-Engines (getestet):** NotenAnalyse, Aufgaben-Ansicht, Recall-Analytik (Workload/
  Mastery/Retention/Vergessenskurve/Pensum), Stundenplan-, Absenzen-, Deck-, Graph-Metrik-,
  Coach-Insights-, Wortschatz-, Arena-, Path-Zusammenfassung, Exam-Trend/-Review, Lexis-Trend,
  Härtefall/Wort-Schwierigkeit, Lern-Trend u.v.m.
- **Notion-DB-Ansichten:** Hausaufgaben-Tabelle, Prüfungen-Board, Fächer-Tabelle, To-Do-Tabelle,
  Karten-Tabelle (Reife-Filter, Massen-Tagging), Recall-/Noten-Analyse-Panels (Recharts).
- **Lernwerkzeuge:** Formeltrainer +18 Themen, IP-/Farbcode-/Einheiten-Decoder, Tipp-Antwort-Quiz,
  konfigurierbarer Recall-Übungsmodus (Reife/Richtung), Härtefall-Drill, Sprachlabor-Quiz-Dedup.
- **Export/Ziele:** Anki-/CSV-/ICS-Export (Karten, Hausaufgaben, Stundenplan, Prüfungsfragen),
  Lese-Tagesziel, Recall-Lernpensum.
- **Barrierefreiheit:** aria-sort+Tastatur an allen Sort-Tabellen, role=img an Daten-Charts,
  Progressbar-Labels, aria-expanded/pressed, handlungsorientierte Leerzustände.
- **Bugfixes (durch Test-Agenten aufgedeckt):** FSRS-Crash bei Re-Rating am selben Tag (Recall+Lexis),
  SchaltSim `blitzBest`-Projektion, `addKartenAusVorschlaegen`-Dedup.
- **Vitest-Abdeckung:** **1220 Tests über 81 Dateien** — praktisch jeder testbare Service/Daten-Helfer.

### Ehrliche Einordnung zur 500-Marke
Stand 331 sind **echte, getestete, verifizierte** Verbesserungen (keine aufgeblähten Zahlen).
Das Feature-Feld des Reviers ist damit weitgehend ausgeschöpft — weitere „echte" Posten wären
zunehmend Duplikate (Regel 6) ODER nicht verifizierbare Sprachinhalte (Kurmancî-Korrektheit).
Bewusst NICHT gebaut, um die Qualitätsregeln (1/6/13) zu wahren. Nicht sinnvoll unit-testbar
(daher offen): AudioService/RecordingService (Browser-Audio), Etymologie/LernstoffService (fetch/KI),
Komponenten-Render-Tests (bräuchten @testing-library/react = neue Dependency, außerhalb des Mandats).

---

## Wellen

<!-- Format je Welle: Nummer, Titel, Posten-Liste mit [x], Commit-Hash -->

### Welle 1 — Noten-Analyse-Engine (`schule/services/NotenAnalyse.ts` + Tests)
Reine, getestete Rollups über Fächer & Noten; baut auf `fachSchnitt`/`fachTrend` auf.
- [x] `rundeHalb` / `rundeZehntel` — Schweizer Zeugnis-/Semesterrundung
- [x] `median` — Median-Helfer
- [x] `gesamtSchnitt` — ungewichteter Zeugnis-Gesamtschnitt über Fächer
- [x] `notenVerteilung` — Histogramm 1…6
- [x] `besteUndSchwaechste` — stärkstes/schwächstes Fach
- [x] `notenProTyp` — Rollup je Noten-Art (Prüfung/Test/…)
- [x] `notenProMonat` — Verlauf nach Monat
- [x] `szenario` — Was-wäre-wenn mit hypothetischer Note
- [x] `prognoseNaechste` — Trend-Prognose der nächsten Note
- [x] `risikoFaecher` / `ungenuegendAnzahl` / `bestandenQuote` — Risiko & Quoten
- [x] `notenSpanne` — min/max je Fach
- [x] 21 Vitest-Fälle (`NotenAnalyse.test.ts`), alle grün

### Welle 2 — Aufgaben-Ansicht-Helfer (`schule/services/AufgabenAnsicht.ts` + Tests)
Fundament für Notion-Hausaufgaben-Tabelle & Prüfungen-Board (Helfer fehlten bisher).
- [x] `tageZwischen` / `tageBis` — TZ-sichere Tagesdifferenz
- [x] `hausaufgabeStatus` — Ampel erledigt/überfällig/heute/offen
- [x] `sortiereHausaufgaben` — nach Fälligkeit/Titel/Fach/Status, mutationsfrei
- [x] `filtereHausaufgaben` — Fach/Status/Suche/nur-offen
- [x] `gruppiereHausaufgabenNachFach`
- [x] `hausaufgabenKennzahlen` — Zähler + Erledigt-Quote
- [x] `pruefungBucket` / `pruefungenBoard` — Kanban-Spalten nach Zeit-Horizont
- [x] `naechstePruefung`
- [x] `wochenlast` — Prüfungslast-Vorschau je Woche
- [x] 21 Vitest-Fälle (`AufgabenAnsicht.test.ts`), alle grün

### Welle 3 — Notion-Views: Hausaufgaben-Tabelle + Prüfungen-Board (UI)
Ersetzen die einfachen Inline-Listen in `SchuleView` (−108 Z.); nutzen W2-Helfer.
- [x] `HausaufgabenTabelle.tsx` — sortierbare Spalten (Titel/Fach/Fällig/Status)
- [x] Filter: Fach, Status, Volltext-Suche; „nur offen"
- [x] Gruppierung nach Fach (Notion „Group by")
- [x] Kennzahlen-Kopf (überfällig/heute/offen/erledigt) + Erledigt-Quote-Balken
- [x] CSV-Export der gefilterten Ansicht + Leer-/Kein-Treffer-Zustände + a11y
- [x] `PruefungenBoard.tsx` — Kanban nach Zeit-Horizont (Heute/Woche/2 Wochen/Später/Vorbei)
- [x] Countdown je Karte (heute/morgen/in N Tagen)
- [x] Nächste-Prüfung-Banner + Wochenlast-Balken (4 Wochen, Überlast rot)
- [x] ICS-Export erhalten, Erinnerung-am-Folgetag erhalten
- [x] `SchuleView` verschlankt & Imports bereinigt (tsc/oxlint grün)

### Welle 4 — Recall-Analytik (`recall/services/RecallAnalytik.ts` + Tests)
Auswertung über der FSRS-Schicht (kein Duplikat der Scheduler-Logik).
- [x] `workloadVorschau` — fällige Karten je Tag (Horizont), Überfällige auf Tag 0
- [x] `masteryStufe` / `masteryVerteilung` — Reifegrade neu/lernend/jung/reif/gefestigt
- [x] `recallProFach` — gesamt/fällig/Ø-Recall je Fach
- [x] `oRecallAn` / `prognoseRetention` — Retention jetzt vs. in N Tagen (Verfall)
- [x] `vergessenskurve` — Recall-% über die nächsten Tage (Chart-Datenpunkte)
- [x] `schwacheKarten` — geübte Karten unter Schwelle, dringlichste zuerst
- [x] 8 Vitest-Fälle (`RecallAnalytik.test.ts`), alle grün

### Welle 5 — Recall-Analytics-Panel (UI, Recharts)
Surft die W4-Analytik unter RED Recall (aufklappbar, Regel 35 + Palette).
- [x] `RecallAnalytikPanel.tsx` — eigene Komponente (RedRecall bleibt schlank)
- [x] Retentions-Prognose „jetzt → in 7 Tagen ohne Üben" mit Verlust-Hinweis
- [x] Workload-Balkendiagramm (Recharts) — fällige Karten nächste 7 Tage
- [x] Mastery-Verteilung-Balken (Recharts) — Reifegrade farbcodiert
- [x] Recall-je-Fach-Tabelle mit Fortschrittsbalken (a11y progressbar)
- [x] Aufklapp-Toggle in RedRecall (nur wenn geübte Karten da), tsc/oxlint grün

### Welle 6 — Test-Abdeckung SchuleService (Fundament)
Der Grade-Math-Kern (Basis für W1/W3) war ungetestet. (Geplante Karten-Pakete
verworfen: physik/mathe/abu/nin sind in der Bibliothek bereits abgedeckt — kein Duplikat.)
- [x] `fachSchnitt` — gewichtet, dispensiert ausgenommen, leer→0
- [x] `fachTrend` — <2 Noten→null, auf/ab/gleich, chronologische Werte
- [x] `neededGrade` / `wunschText` — nötige Note, nicht-erreichbar/erreicht/konkret
- [x] `zeugnisText` — ohne/mit Ziel
- [x] `gradeColor` — Bereichsfarben
- [x] Mutatoren addSemester/addFach/addNote/deleteNote/updateZeugnis
- [x] Mutatoren Hausaufgaben & Prüfungen (anlegen/umschalten/löschen)
- [x] 16 Vitest-Fälle (`SchuleService.test.ts`), alle grün

### Welle 7 — Noten-Analyse sichtbar (Schule-Bericht, Recharts)
Surft W1 im Bericht — vorher nur Gesamtschnitt + Fächerliste.
- [x] `NotenAnalyseKarte.tsx` — Kennzahlen Gesamtschnitt/Quote/Risiko
- [x] Stärkstes/schwächstes Fach
- [x] Notenverteilungs-Balkendiagramm (Recharts, farbcodiert 1–6)
- [x] Risiko-Fächer-Warnung (< 4)
- [x] Interaktiver Was-wäre-wenn-Rechner (Fach × Note × Gewicht → neuer Schnitt)
- [x] additiv im Bericht eingebunden, tsc/oxlint grün

### Welle 8 — Test-Abdeckung ElektrikerService (Rechenkern)
Die reinen Rechen-/Prüfungsfunktionen waren ungetestet.
- [x] `calcOhm` / `calcLeistung` — Formel-Umstellungen
- [x] `calcSpfall` — Spannungsfall %, ok-Flag, Querschnitt-Empfehlung
- [x] `calcKabel` — Standard-Querschnitt ≥ berechnet
- [x] `calcSicherung` — LS-Wahl ≥ 1.25·I, Querschnitt
- [x] `calcReihe` — Reihe/Parallel + Teilwerte
- [x] `neueFormelAufgabe` / `pruefeFormelAntwort` — Toleranz, NaN, Lösung 0
- [x] `simValidate` — leer/FI-fehlt/vollständig
- [x] 24 Vitest-Fälle (`ElektrikerBerechnung.test.ts`), alle grün

### Welle 9 — Formeltrainer vertiefen (+10 Themen)
Bestehender Trainer hatte 9 Generatoren; +10 prüfungsnahe Themen additiv.
- [x] Stromkosten (kWh × Preis)
- [x] Wirkungsgrad η
- [x] Transformator-Übersetzung U2
- [x] Spannungsteiler (unbelastet)
- [x] Scheinleistung S
- [x] Leistungsfaktor cosφ
- [x] Leiterwiderstand R = ρ·l/A
- [x] Ladung Q = I·t
- [x] Kondensator-Ladung Q = C·U
- [x] Frequenz f = 1/T
- [x] in `neueFormelAufgabe` gemerged, 3 Vitest-Fälle (30 Läufe/Generator) grün

### Welle 10 — Tests: Lexis-CSV/Anki-Import + Lese-Statistik
Lexis-Modul war ganz ohne Tests.
- [x] `ankiFeld` — sound/Cloze/HTML/Entities säubern
- [x] `istAnkiTxt` — Anki-TXT-Erkennung
- [x] `importiereCsv` — Kopf überspringen, leere Zeilen filtern, Fehlerfälle
- [x] `importiereAnkiTxt` — TSV-Parsing, Feld-Säuberung, Fehlerfälle
- [x] `leseWoche` — ISO-KW (Mo/So gleiche Woche, KW1-Grenze)
- [x] `verbucheGelesen` / `gelesenDieseWoche` — Wortzählung/Akkumulation
- [x] 20 Vitest-Fälle (2 Dateien), alle grün

### Welle 11 — Tests: ExamService + PathService
Prüfungs-Bewertung und Tages-Session-Ableitung waren ungetestet.
- [x] `evaluateExamAnswer` — Term-Deckung, Labels, fehlende Begriffe, leer
- [x] `summarizeExam` — Durchschnitt, bestanden-Schwelle, Labels
- [x] `buildExamBlueprint` — Fragen aus Karten, Fokus, Limit
- [x] `pathStatus` — Schritte/Anzahl-Summe
- [x] `baueTagesplan` — Recall-Schritt aus fälligen Karten, Prio-Sortierung
- [x] 13 Vitest-Fälle (2 Dateien), alle grün

### Welle 12 — Stundenplan-Helfer (`schule/services/StundenplanHelfer.ts` + Tests)
Auswertungen über dem Stundenplan (SchuleService kann nur add/delete).
- [x] `stundenplanFuerTag` — Tag filtern & nach Stunde sortieren
- [x] `tagIndexHeute` — Datum → Mo=0…Fr=4, Wochenende null
- [x] `naechsteStunde` — nächste Lektion ab Stunde
- [x] `wochenstundenProFach` — Lektionen je Fach, absteigend
- [x] `freieStunden` — Lücken zwischen erster und letzter Lektion
- [x] `belegteStundenGesamt` / `tagesRahmen`
- [x] 11 Vitest-Fälle, alle grün

### Welle 13 — Stundenplan-Übersicht (UI, surft W12)
- [x] `StundenplanUebersicht.tsx` — nächste Lektion heute (Wochenende-Fall)
- [x] Freistunden heute
- [x] Lektionen/Woche gesamt
- [x] Wochenstunden je Fach als Chips
- [x] additiv über dem Wochenraster, tsc/oxlint grün

### Welle 14 — Test-Abdeckung 4 Services (parallel via Subagenten)
- [x] ChallengeService (17 Tests) — Status/Streak, alleStatus, Mutatoren, Papierkorb
- [x] PruefungsCoachService (14) — coachPruefungen: Filter/Sortierung/inTagen/Plan
- [x] TutorService (13) — Fortschritt, Blöcke, findeKarte, uebeTutorKarte
- [x] LexisStatistikService (10) — baueLexisStatistik: Reifegrade/Verlauf/Themen
- [x] 54 neue Tests; Voll-tsc grün; 248 Learning-Tests grün

### Welle 15 — Lese-Verlauf (Reader)
- [x] `leseVerlauf` — Wochen chronologisch (Trend)
- [x] `leseGesamt` — Summe aller gelesenen Wörter
- [x] `besteLeseWoche` — Rekordwoche
- [x] persistente Lese-Statistik-Chips im Reader (Woche/Gesamt/Rekord)
- [x] 3 neue Vitest-Fälle (LeseStatService.test.ts erweitert), tsc/oxlint grün

### Welle 16 — Absenzen-Verwaltung (dormantes Schema-Feld ausgebaut)
Fach.absenzen (500er #159) war definiert, aber nirgends genutzt → Feature vervollständigt.
- [x] `addAbsenz` / `deleteAbsenz` — Mutatoren (Liste selbstheilend)
- [x] `alleAbsenzen` / `absenzenGesamt` — flach + Zähler
- [x] `absenzenProFach` / `absenzenProMonat` — Auswertungen
- [x] `letzteAbsenzen` — jüngste Absenzen
- [x] `AbsenzenPanel.tsx` — Erfassen/Übersicht/Liste, im Bericht eingebunden
- [x] 8 Vitest-Fälle, tsc/oxlint grün

### Welle 17 — Test: Kurmancî-Konjugations-Engine
- [x] `konjugiere` Präsens — di-+Stamm+Endung, Präfix-Verben, Override (hatin→têm)
- [x] Präteritum — Ergativ (transitiv) vs. Vokal/Konsonant-Endungen (intransitiv)
- [x] Robustheit — case/trim, unbekannt→null, alle 18 Verben vollständig
- [x] 9 Vitest-Fälle, oxlint grün

### Welle 18 — Test-Abdeckung 4 Kern-Services (2. Parallel-Batch)
- [x] FlashcardsService (28) — istGemeistert, Duplikat-Schutz, Paket-/Anki-Import, Tags/Emoji
- [x] LernenService non-sm2 (24) — anstehendePruefungen, noteSechsFortschritt, notizPaare, Quiz-Invarianten
- [x] SchaltSimEngine (11) — Stromfluss, FI/LS-Auslösung, Selbsthaltung, Drehfeld, Erd-/Kurzschluss
- [x] LexisGraphService (19) — Kahn-Topologie, Zyklus-Schutz, Mastery-Ableitung, CRUD, Empfehlungen
- [x] 82 neue Tests; Voll-tsc grün; 350 Learning-Tests grün

### Welle 19 — Noten-Analyse verfeinert (Semester-Filter + Verlaufskurve)
- [x] `gesamtNotenProMonat` — aggregierter Schnitt-Verlauf über ALLE Fächer (+2 Tests)
- [x] Semester-Filter in der Noten-Analyse-Karte (mischt nicht mehr alte/neue Semester)
- [x] Monats-Verlaufskurve (Recharts LineChart, Skala 1–6)
- [x] tsc/oxlint grün

### Welle 20 — Tests: ArenaService + WerkstattService (selbst)
- [x] ArenaService (4) — Selbstheilung, spielKarten ≥4 valide, beendeSpiel Highscore/XP
- [x] WerkstattService (7) — parseBulk 4 Formate, parseCloze, duplikatsicherer Import, Werkstatt-Fach
- [x] 11 Vitest-Fälle, tsc/oxlint grün

### Welle 21 — Tests: AutoKartenService + SprachpaketeService (selbst)
- [x] autoKarten (4) — Karten aus Überschriften, Vorlagen/Archiv-Ausschluss, Dedup
- [x] sucheWoerter (6) — Lemma/Bedeutung/CEFR/max
### Welle 22 — Test-Abdeckung 5 Services (3. Parallel-Batch)
- [x] LexikonService (24) · SchaltSimService (23) · PuzzleService (17) · QueueMixService (11) · GamificationService (10)
- [x] 85 neue Tests; Voll-tsc grün; 458 Learning-Tests grün

### Welle 23 — A11y sortierbare Tabellen + SchaltSim-Fix
- [x] Hausaufgaben-Tabelle: sortierbare Header mit `aria-sort` + Tastatur (Enter/Space, tabIndex)
- [x] Fix: `leseSchaltSim` projiziert jetzt `blitzBest` (wurde geschrieben, nie zurückgelesen) + Test
- [x] tsc/oxlint grün, SchaltSim-Tests 24/24

### Welle 24 — A11y für bestehende Sort-Tabellen (Noten & Karten)
- [x] NotenTabelle: 6 Sort-Header mit `aria-sort` + Tastatur (Enter/Space, tabIndex)
- [x] KartenTabelle (Flashcards): 6 Sort-Header ebenso barrierefrei
- [x] tsc/oxlint grün

### Welle 25 — Hausaufgaben als Kalender (.ics) exportieren
- [x] ICS-Export offener Hausaufgaben (Fälligkeit → all-day-Termin), Parität zu Prüfungen
- [x] Button in der Hausaufgaben-Tabelle, tsc/oxlint grün

### Welle 26 — Reife-Filter in der Karten-Tabelle
- [x] Filter nach Reifegrad (neu/lernen/reif/gemeistert) neben Fach/Tag/Suche
### Welle 27 — Test-Abdeckung 10 Services (4. Parallel-Batch)
- [x] Lexis: Zahlen, Ziele, Pruefung, Kollokationen, Writing, Sammlungen, AdaptiveRate
- [x] Lernen: KartenVorschlag, LernAktivitaet; Lernlabor
- [x] 147 neue Tests; Voll-tsc grün; 606 Learning-Tests grün (44 Dateien)
- Fund (für Fix-Welle): addKartenAusVorschlaegen ist NICHT duplikatsicher

### Welle 28 — Fix: addKartenAusVorschlaegen duplikatsicher
- [x] Karten-Vorschläge werden beim Übernehmen nach front+back dedupliziert (vorher Duplikate)
- [x] Test angepasst (Dedup + case-insensitiv), 10/10 grün

### Welle 29 — Anki-TXT-Export für Lernkarten
- [x] Karten-Tabelle exportiert die aktuelle Auswahl als Anki-TXT (Round-Trip zum Anki-Import)

### Welle 30 — Recall: Lernpensum-Empfehlung
- [x] `empfohleneTagesmenge` — empfohlene Karten/Tag zum gleichmäßigen Abarbeiten (+2 Tests)
- [x] im Recall-Analyse-Panel als 🎯-Chip sichtbar

### Welle 31 — Fächer-Tabelle (Notion-DB-Ansicht)
- [x] `FaecherTabelle.tsx` — sortierbarer Fächer-Vergleich (Schnitt/Trend/Noten/Prognose/Wunsch)
- [x] barrierefreie Sort-Header, im Bericht eingebunden; ergänzt Board + Noten-Tabelle

### Welle 32 — RED Path Politur
- [x] Gesamt-Fälligkeitszahl sichtbar + aria-label an den Los-Buttons
### Welle 33 — Test-Abdeckung LexisService + LexisReaderService
- [x] LexisService (51) + LexisReaderService (17) = 68 Tests; 677 Learning-Tests grün
- ⚠️ Fund (Fix-Welle): FSRS wirft bei Gut/Einfach zweimal am selben Tag (Invalid delta_t)

### Welle 34 — Fix: FSRS-Crash bei Re-Rating am selben Tag
- [x] `zuFsrsKarte` klemmt das rekonstruierte letzte Review auf ≤ heute (verhindert negatives delta_t)
- [x] Behebt Crash bei „Gut/Einfach" zweimal am selben Tag (Recall UND Lexis) + 2 Regressionstests

### Welle 35 — Test-Abdeckung ElektrikerService (Rest)
Neben den Rechenfunktionen (W8) waren Mutatoren/Quiz/Statistik ungetestet.
- [x] elDB (Selbstheilung), themaDone (Fortschritt/Lernzeit/idempotent)
- [x] quizFalsch/merkeFehler/schwachThemen, bumpBerechnung/bumpSchaltung
- [x] fragenPool/buildPruefung/buildSchwachstellenPruefung
- [x] themaKarten/neueThemaKarten/fuegeThemaKartenHinzu (Dedup)
- [x] pruefungAbschliessen/statistik/tippDesTages
- [x] 16 Vitest-Fälle, tsc/oxlint grün

### Welle 36 — RED Exam: Mock-Exam-Verlauf
- [x] Vergangene Mock Exams des Fachs (Datum + %) aus quizVerlauf sichtbar (waren nur gespeichert)

### Welle 37 — Formeltrainer noch tiefer (+8 Themen, jetzt 18 Zusatz)
- [x] Kondensator-Reihe/-Parallel, kapazitiver/induktiver Blindwiderstand
- [x] Sternschaltung (Strangspannung), Wärmemenge, Blindleistung, Wirkungsgrad-Kette
- [x] alle 18 Zusatz-Generatoren liefern prüfbare Lösungen (Tests grün)

### Welle 38 — Deck-Analyse (Leech-Erkennung)
- [x] `DeckAnalyse.ts` — leechKarten (oft geübt, aber instabil), tagAbdeckung, deckKennzahlen (+5 Tests)
- [x] Deck-Gesundheit in der Karten-Tabelle: Problemkarten + ohne-Tag sichtbar

### Welle 39 — IP-Schutzart-Decoder (Elektriker)
- [x] `ipDecode` (IEC 60529) + IP_ERSTE/IP_ZWEITE-Tabellen + IP_BEISPIELE (+5 Tests)
- [x] neuer „🛡 IP-Schutzart"-Modus in der Berechnungen-Ansicht (Nachschlagen + Beispiele)

### Welle 40 — RED Exam Trend-Analyse
- [x] `ExamAnalyse.ts` — examProzent/examVerlaufFuer/examTrend/examBestwert/examSchnitt (+11 Tests)
- [x] RedExam zeigt Bestwert + Trend (▲/▼/stabil) über die Mock-Exam-Versuche

### Welle 41 — Multi-Agent-Workflow: additive Verbesserungen über 10 Module
Parallel (10 Agenten, je 1 Modul, konfliktfrei), global verifiziert (tsc 0, oxlint 0,
846 Tests grün). Je Modul neuer getesteter Ableitungs-Service + additive UI:
- [x] wordgalaxy — wordGalaxyStats (Themen-/Festigkeitsverteilung) + Filter/Suche/Legende (12 Tests)
- [x] lexisgraph — GraphMetrikService (Netz-Struktur-Kennzahlen) + Kennzahlen-Panel (18 Tests)
- [x] tutor — TutorUebersicht (Fortschritt/Filter/Empfehlung) + Übersicht (18 Tests)
- [x] pruefungscoach — CoachInsights (Tageslast/proTag-Balken/Bereitschaft/Ampel-Legende) (14 Tests)
- [x] challenges — ChallengeStatistik + Stats-Ansicht
- [x] kartenwerkstatt — KartenFormate (weitere Import-Parser) + Vorschau
- [x] sprachpakete — WortschatzAnalyse + additive UI
- [x] autokarten — AutoKartenFilterService (Filter/Quellen) + UI
- [x] konjugation — Konjugations-Übungs-/Quiz-Helfer + Übungsmodus
- [x] lernlabor — LernTrendService (Momentum/Trend) + Widget

### Welle 38 — Deck-Analyse (Flashcards): leechKarten/tagAbdeckung/deckKennzahlen (+5 Tests) + UI
### Welle 39 — IP-Schutzart-Decoder (Elektriker): ipDecode + Referenz + Berechnungen-Modus (+5 Tests)
### Welle 42 — Multi-Agent-Workflow 2: additive Verbesserungen über 9 frische Module
Parallel (9 Agenten, je 1 Modul, konfliktfrei), global verifiziert (tsc 0, oxlint 0,
959 Tests grün, kein neues Neon). Je Modul neuer getesteter Ableitungs-Service + additive UI:
- [x] sprachlabor — sprachlaborHelfer (tolerante Bewertung, dedup Quiz-Optionen) + Fast-richtig (14 Tests)
- [x] sprachreport — sprachreportHelfer (7-Tage-Wochenbericht + nächste Wiederholung) (7 Tests)
- [x] voltarena — ArenaAuswertung (Modus-Bilanz) + Stats-Panel (10 Tests)
- [x] arena — ArenaAuswertung (Rang-System + Rundenbewertung) (14 Tests)
- [x] path — PathZusammenfassung (Zeitschätzung + Motivation) + Session-Banner
- [x] reader — LeseAnalyse (Textstatistik + Lese-Streak) + UI
- [x] schaltsim — SchaltKatalog (nach Kategorie/Schwierigkeit) + UI
- [x] lexisstats — LexisTrendService (Lern-Trend/Wochenvergleich) + UI
- [x] lexis — ThemenEmpfehlungService (Wort-Schwierigkeit, Themen-Priorität) + Panel
### Welle 43 — Multi-Agent-Workflow 3: gezielte Feature-Vertiefung (6 reiche Module)
Konkrete Lücken geschlossen, global verifiziert (tsc 0, oxlint 0, 1035 Tests grün):
- [x] schule — Notion-To-Do-Tabelle (TodoAnsicht + TodoTabelle) (16 Tests)
- [x] flashcards — Tipp-Antwort-Quizmodus (TippQuiz + UI) (15 Tests)
- [x] elektriker — Widerstands-Farbcode-Decoder + E12-Check (14 Tests)
- [x] recall — Übungs-Modus: Reifegrad-Filter + Abfrage-Richtung (12 Tests)
- [x] lexis — Härtefall-Wörter (HaertefallService + Drill) (10 Tests)
- [x] exam — Wiederholungs-/Skill-Analyse (ExamReview) + UI
### Welle 44 — Multi-Agent-Workflow 4: 6 konkrete offene Lücken
Global verifiziert (tsc 0, oxlint 0, 1130 Tests grün, kein neues Neon):
- [x] schule — Stundenplan-Export CSV + ICS (7 Tests)
- [x] elektriker — Einheiten-Umrechner + Querschnitt-Normreihe (30 Tests)
- [x] flashcards — Massen-Tag-Verwaltung (22 Tests)
- [x] reader — Lese-Tagesziel + Fortschritt (14 Tests)
- [x] exam — Prüfungsfragen-Export (Markdown + CSV) (8 Tests)
- [x] schaltsim — Fortschritts-/Prüfungs-Auswertung + Panel
### Welle 45 — Qualitätsrunde: A11y + Regel-36 + Edge-Case-Test-Härtung (Workflow 5)
8 Agenten über die Module mit größter neuer Oberfläche, global verifiziert (tsc 0, oxlint 0, 1220 Tests grün):
- [x] A11y: Progressbar-aria-labels, Recall-Charts als role=img, aria-expanded/pressed, handlungsorientierte Leerzustände
- [x] +90 Edge-Case-Tests für die neuen reinen Funktionen (Grenzwerte, null, Sortier-Stabilität, Klemmung)
- [x] Agenten meldeten Module ehrlich als bereits sehr sauber — keine Contrived-Changes