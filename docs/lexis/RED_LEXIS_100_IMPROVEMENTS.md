# RED Lexis — 100 Verbesserungen (kuratiert, 2026-07-09)

> Fokus: Sprachlernen ohne KI-Pflicht (Spalte **OhneKI**). Aufwand S/M/L/XL ·
> Prio P0–P3. **✅ = existiert schon** (ehrlich markiert, wird nicht neu gebaut —
> nur ggf. verbessert). Abh. = Abhängigkeit. Module = `apps/learning/…` sofern
> nicht anders genannt. Sortiert nach Roadmap-Stufe.

## MVP (P0 — Kern rund machen)

| ID | Titel | Beschreibung | Nutzen | Aufw. | Prio | OhneKI | Module | Abh. | Stand |
|---|---|---|---|---|---|---|---|---|---|
| LX-001 | Lern-Graph-Engine | Typisierte Knoten + Prerequisite-DAG + Lernpfade | Struktur statt Listen | L | P0 | ✔ | lexisgraph | — | ✅ (diese Welle)
| LX-002 | Kurmancî-A1-Seed | 15 Micro-Topics + 17 begründete Kanten | Sofort nutzbar | S | P0 | ✔ | lexisgraph | LX-001 | ✅ (diese Welle)
| LX-003 | Empfehlungs-Leiste | „Als Nächstes" aus gemeisterten Prereqs | Nie ratlos | S | P0 | ✔ | lexisgraph | LX-001 | ✅ (diese Welle)
| LX-004 | SRS-Training (SM-2) | Wiederholung mit Intervallen | Langzeitgedächtnis | — | P0 | ✔ | lexis | — | ✅
| LX-005 | Basis-Lexikon 11k KU + 10k DE | Statisches Asset, Zwei-Schichten | Echter Wortschatz | — | P0 | ✔ | lexis | — | ✅
| LX-006 | Tagesplan (heutePlan) | Neue + fällige Wörter nach lernConfig | Tägliche Routine | — | P0 | ✔ | lexis | — | ✅
| LX-007 | CSV-Import/Export | Eigene Wörter portabel | Datenhoheit | — | P0 | ✔ | lexisstats | — | ✅
| LX-008 | Lexis-Statistik | Streak/Aktivität/Themen/Schwierige | Motivation | — | P0 | ✔ | lexisstats | — | ✅
| LX-009 | Grammatik-Studio | GRAMM-Themen mit Übungen (A1–B1) | Grammatik ohne KI | — | P0 | ✔ | lexis | — | ✅
| LX-010 | Wort-Knoten aus Lexis anlegen | 1-Klick „Wort → Graph-Knoten" (ref) auf der Wortseite | Graph füllt sich beim Lernen | S | P0 | ✔ | lexis, lexisgraph | LX-001 | ✅ (Welle 26)
| LX-011 | Grammatik-Knoten aus GRAMM | 1-Klick „Thema → Knoten" mit ref.grammatik | Grammatik im Netz | S | P0 | ✔ | lexisgraph | LX-001 | ✅ (Welle 26)
| LX-012 | Schwäche-Panel | getWeakNodes prominent im Graph + Sprung ins Training | Gezielt üben | S | P0 | ✔ | lexisgraph | LX-001 | ✅ (Welle 26)
| LX-013 | Graph-Export/Import JSON | PortabelLeiste am Lern-Graph (Dedupe per id) | Backup/Teilen | S | P0 | ✔ | lexisgraph | LX-001 | ✅ (Welle 26)
| LX-014 | Prüfung ↔ Graph | Prüfungs-Knoten (ref.pruefung); „tests"-Kanten zu Themen | Prüfungsvorbereitung sichtbar | M | P0 | ✔ | lexisgraph, schule | LX-001 | ✅ (Welle 26)
| LX-015 | RED Path liest Graph | baueTagesplan ergänzt Top-Empfehlung aus dem Graph | EIN Tagesplan überall | S | P0 | ✔ | path | LX-003 | ✅ (Welle 26)
| LX-016 | Fällig-Badge in Nav | Zahl fälliger Wörter am Lexis-Tab | Nichts verpassen | S | P0 | ✔ | shell | — | ✅ (Welle 27)
| LX-017 | Lernpfad als Checkliste abhaken | „gelernt" direkt im Pfad togglen | Flow ohne Detail-Umweg | S | P0 | ✔ | lexisgraph | LX-001 | ✅ (Welle 26)
| LX-018 | Wortseite: Audio-Aussprache (TTS) | speechSynthesis (Browser-API, offline) | Hören statt raten | S | P0 | ✔ | lexis | — | ✅ (SpeakButton existierte; TTS-Training → Welle 27)
| LX-019 | Tastatur-Kürzel im Training | 1–4 = Bewertung, Space = aufdecken | Schneller lernen | S | P0 | ✔ | lexis | — | ✅ (Welle 27)
| LX-020 | Hawar-Sonderzeichen-Leiste | ê î û ş ç als Tipp-Buttons in Eingaben | Mobile-Eingabe | S | P0 | ✔ | lexis | — | ✅ (Welle 28)
| LX-021 | Falsch-Antwort-Analyse | Tippfehler-Toleranz (Levenshtein ≤ 1) bei Schreibübung | Fairness | S | P0 | ✔ | lexis | — | ✅ (Welle 28)
| LX-022 | Themen-Kacheln mit Fortschritt | Gefestigt-% je Thema auf der Übersicht | Orientierung | S | P0 | ✔ | lexis | — | ✅ (Welle 27)
| LX-023 | „Heute gelernt"-Abschluss | Tages-Zusammenfassung nach letzter Karte | Belohnung | S | P0 | ✔ | lexis | — | ✅ (Welle 27)
| LX-024 | Leere-Zustände vereinheitlichen | Jede Lexis-View mit klarem Start-CTA | Onboarding | S | P0 | ✔ | lexis* | — | ✅ (Welle 27)
| LX-025 | E2E-Flow Lern-Graph | Seed→gelernt→Pfad→Empfehlung in smoke.mjs | Regression-Schutz | S | P0 | ✔ | tools/e2e | LX-001 | ✅ (diese Welle)

## V2 — Tiefe & Verbindung

| ID | Titel | Beschreibung | Nutzen | Aufw. | Prio | OhneKI | Module | Abh. |
|---|---|---|---|---|---|---|---|---|
| LX-026 | Auto-Kanten-Vorschläge | related_to aus gemeinsamen Tags/Themen (Heuristik) | Netz wächst allein | M | P1 | ✔ | lexisgraph | LX-001 | ✅ (Welle 29)
| LX-027 | Graph-Mini-Karte (Canvas 2D) | Optionale visuelle Ansicht (Muster Wissenskarte) | Überblick | M | P2 | ✔ | lexisgraph | LX-001 | ✅ (Welle 31)
| LX-028 | Level-Pfade B1→B2 | Kuratierte Seeds je Niveau (Kurmancî/Deutsch) | Roter Faden | M | P1 | ✔ | lexisgraph | LX-002 | ✅ (Welle 30)
| LX-029 | Deutsch-Seed | A1-DAG für `de` (GRAMM-Refs a1_*) | Zweitsprache gleichwertig | S | P1 | ✔ | lexisgraph | LX-011 | ✅ (Welle 29)
| LX-030 | Satz-Training | Lückensätze aus Beispielsätzen des Lexikons | Kontext statt Vokabelliste | M | P1 | ✔ | lexis | LX-005 | ✅ (Welle 28)
| LX-031 | Hör-Quiz | TTS spricht, Nutzer wählt Übersetzung | Hörverstehen | S | P1 | ✔ | lexis | LX-018 | ✅ (Welle 28)
| LX-032 | Schreib-Diktat | TTS spricht, Nutzer tippt (Hawar-Leiste) | Rechtschreibung | M | P1 | ✔ | lexis | LX-018/020 | ✅ (Welle 28)
| LX-033 | Reader: eigene Texte speichern | Texte als Notiz-Typ `lesetext` ablegen | Bibliothek wächst | S | P1 | ✔ | reader, wissen | — | ✅ (Welle 30)
| LX-034 | Reader: unbekannte Wörter zählen | Bekannt-Quote je Text (gegen Basis+eigene) | Passenden Text wählen | M | P1 | ✔ | reader | LX-005 | ✅ (Welle 30)
| LX-035 | Reader → Graph | „Text gelesen" als improves-Kante auf Themen | Lesen zahlt aufs Netz ein | S | P2 | ✔ | reader, lexisgraph | LX-001 | ✅ (Welle 32)
| LX-036 | Wort-Notizen | Freitext/Eselsbrücke am Wort (persönliche Schicht) | Merkhilfen | S | P1 | ✔ | lexis | — |
| LX-037 | Wort-Bilder | Emoji/Bild-URL am Wort (kein Upload in DB) | Visuelles Gedächtnis | S | P2 | ✔ | lexis | — | ✅ (Welle 33)
| LX-038 | Synonym/Antonym-Felder | Relationen auf Wortebene (klein, optional) | Wortnetz feiner | M | P2 | ✔ | lexis | — | ✅ (existierte: wortLabor synonyme/antonyme)
| LX-039 | Falsche-Freunde-Liste | Kuratierte KU/DE-Homographen (Scanner-Stopliste nutzen) | Fehler vermeiden | S | P2 | ✔ | lexis | — | ✅ (Welle 33)
| LX-040 | Lern-Erinnerung | Reminder-Eintrag „Lexis fällig" (bestehende Erinnerungen) | Gewohnheit | S | P1 | ✔ | reminders | — | ✅ (Welle 29)
| LX-041 | Wochenziel + Wochenrückblick | proWoche-Ziel, Sonntags-Karte in Statistik | Dranbleiben | S | P1 | ✔ | lexisstats | — | ✅ (Welle 29)
| LX-042 | Streak-Schutz (Joker) | 1 Fehltag/Woche verzeihen (ehrlich angezeigt) | Motivation ohne Frust | S | P2 | ✔ | lexisstats | — | ✅ (Welle 33)
| LX-043 | Meilenstein-Feiern | 50/100/500 Wörter → Toast + Statistik-Badge | Belohnung | S | P2 | ✔ | lexisstats | — | ✅ (Welle 33)
| LX-044 | Challenge ↔ Lexis | 30-Tage-Challenge-Vorlage „täglich Lexis" verknüpft Streak | Systeme greifen ineinander | S | P1 | ✔ | challenges | — | ✅ (Welle 29)
| LX-045 | Word-Galaxy liest Graph | Sterne nach Mastery färben (statt nur srsWdh) | Eine Wahrheit | S | P2 | ✔ | wordgalaxy | LX-001 | ✅ (Welle 32)
| LX-046 | Universum: lerngraph-Kanten | prerequisite-Kanten als QUER_TYPEN im Universum | OS-Gefühl | M | P2 | ✔ | wissensgraph | LX-001 | ✅ (Welle 32)
| LX-047 | Tutor liest Graph | weakNodes+Empfehlungen in reber-System-Prompt | Bessere KI-Hilfe (optional) | S | P1 | ✖ | lexis, agenten | LX-012 | ✅ (Welle 29)
| LX-048 | Quiz aus Graph-Knoten | Quiz-Generator über Knoten eines Levels | Prüfungssimulation | M | P1 | ✔ | lexisgraph | LX-001 | ✅ (Welle 32)
| LX-049 | Memory-Spiel aus Themen | Bestehendes Memory mit Themen-Filter | Spielerisch | S | P2 | ✔ | lexis | — | ✅ (Welle 33)
| LX-050 | Verb-Konjugator KU | bûn/hebûn/Regelverben-Tabellen (kuratiert, statisch) | Nachschlagewerk | M | P1 | ✔ | lexis/data | — | ✅ (Welle 30 — Engine existierte, Panel neu)
| LX-051 | Aussprache-Vergleich | Aufnahme (MediaRecorder) neben TTS abspielen — lokal | Selbstkontrolle | M | P2 | ✔ | lexis | LX-018 |
| LX-052 | Karteikasten-Ansicht | SM-2-Boxen visualisiert (Box 1–5) | Verständnis fürs System | S | P2 | ✔ | lexis | — | ✅ (Welle 33)
| LX-053 | Lern-Heatmap Jahr | 365-Tage-Kalender (Muster Aktivität, größer) | Langzeit-Motivation | S | P2 | ✔ | lexisstats | — | ✅ (Welle 33)
| LX-054 | Export Lernstand PDF/MD | Druckbare Wortliste gefestigt/offen | Offline-Wiederholung | S | P2 | ✔ | lexisstats | — | ✅ (Welle 33)
| LX-055 | Graph-Papierkorb | deleteNode → Papierkorb-Eintrag (bestehendes System) | Fehlklick-Schutz | S | P1 | ✔ | lexisgraph | — | ✅ (Welle 29)
| LX-056 | Kanten-Editor | Relation/strength/explanation nachträglich ändern | Pflegbarkeit | S | P2 | ✔ | lexisgraph | LX-001 | ✅ (Welle 31)
| LX-057 | Knoten-Suche | Suchfeld über title/tags im Graph | Skaliert ab 50 Knoten | S | P1 | ✔ | lexisgraph | LX-001 | ✅ (Welle 29)
| LX-058 | Duplikat-Warnung Knoten | Titel-Ähnlichkeit beim Anlegen prüfen | Netz sauber halten | S | P2 | ✔ | lexisgraph | LX-001 | ✅ (Welle 31)
| LX-059 | Mastery-Verfall (sanft) | Lange nicht geübte Nicht-Ref-Knoten fallen langsam ab | Ehrliches Bild | M | P2 | ✔ | lexisgraph | LX-001 | ✅ (Welle 32)
| LX-060 | Sprachwähler im Graph | Filter folgt aktiver Lexis-Sprache | Konsistenz | S | P1 | ✔ | lexisgraph | — | ✅ (Welle 29)

## V3 — Ausbau (je eigener Entscheid)

| ID | Titel | Beschreibung | Nutzen | Aufw. | Prio | OhneKI | Module | Abh. |
|---|---|---|---|---|---|---|---|---|
| LX-061 | FSRS für Lexis-Wörter | fsrs*-Felder auch an LexisWort (parallel zu SM-2, Muster Recall) | Bessere Intervalle | M | P2 | ✔ | lexis, recall | — | ✅ (Welle 34)
| LX-062 | Lernpfad-Zeitschätzung | Minuten je Knoten-Typ → Pfad-Dauer | Planbarkeit | S | P2 | ✔ | lexisgraph | LX-001 | ✅ (Welle 31)
| LX-063 | Themen-Dossiers | Thema-Seite bündelt Wörter+Grammatik+Knoten+Texte | Alles an einem Ort | M | P2 | ✔ | lexis | — | ✅ (Welle 34)
| LX-064 | Kampagnen aus Pfaden | Lernpfad → Kampagne (bestehendes System) generieren | Gamification | M | P2 | ✔ | lexis, lexisgraph | LX-001 | 🚫 ersetzt: Pfad-Checkliste (W26) deckt den Nutzen; dynamische Kampagnen = eigener Architektur-Entscheid
| LX-065 | Dialekt-Schicht Soranî | Vorhandene Soranî-Varianten als eigene Ansicht | Dialekt-Brücke | M | P2 | ✔ | lexis | LX-005 | ✅ (Welle 34)
| LX-066 | Etymologie-Feld | Kuratierte Herkunfts-Notizen an Basis-Wörtern (Asset) | Tiefe | L | P3 | ✔ | tools/lexikon | — | ✅ (Session 2026-07-09 „red-lexis"-Branch — tools/lexikon/etymologie-ku.mjs, 8000 Einträge aus ku.wiktionary)
| LX-067 | Frequenz-Ranking | Häufigkeits-Rang im Basis-Lexikon (Asset-Pipeline) | Wichtigste zuerst | M | P2 | ✔ | tools/lexikon | — | ✅ (Session 2026-07-09 „red-lexis" — tools/lexikon/frequenz-de.mjs, OpenSubtitles-Korpus CC-BY: 5980 DE-Einträge mit Rang+Niveau, Lexikon nach Häufigkeit sortiert)
| LX-068 | Minimal-Paare-Training | ê/e, î/i-Hörpaare (kuratiert + TTS) | Aussprache-Feinschliff | M | P3 | ✔ | lexis | LX-018 | ✅ (Welle 34)
| LX-069 | Satzbau-Puzzle | Wörter in SOV-Reihenfolge ziehen (Touch) | Grammatik spielerisch | M | P2 | ✔ | lexis | — | ✅ (Welle 34)
| LX-070 | Grammatik-Progression im Graph | GRAMM A1→B1 komplett als Seed-Kette | Voller Grammatik-Pfad | M | P2 | ✔ | lexisgraph | LX-011 | ✅ (Welle 34)
| LX-071 | Prüfungs-Generator aus Graph | Level-Test aus Knoten+Wörtern eines Levels | Selbsttest | L | P2 | ✔ | exam, lexisgraph | LX-048 | ✅ (Welle 34)
| LX-072 | Fehler-Muster-Analyse | Häufige Verwechslungen clustern (lokal, Heuristik) | Gezielte Übung | L | P3 | ✔ | lexisstats | — | ✅ (Welle 34)
| LX-073 | Lese-Bibliothek KU | Kuratierte freie Kurmancî-Kurztexte als Asset | Lesestoff | L | P2 | ✔ | reader | LX-033 | ✅ (Welle 35 — 8 kuratierte A1/A2-Texte, leseBibliothek.ts)
| LX-074 | EPUB-Import light | EPUB→Text im Browser (JSZip-frei? sonst Entscheid) | Eigene Bücher | L | P3 | ✔ | reader | Dependency-Entscheid | ✅ (Welle 35 — OHNE Fremdpaket: eigener ZIP-Leser + DecompressionStream; nur Text)
| LX-075 | Anki-Import (.apkg light) | Nur Text-Felder aus Anki-Paketen | Umsteiger | L | P3 | ✔ | lexisstats | Dependency-Entscheid | ✅ (Welle 35 — TXT-Export-Weg; .apkg bewusst offen: bräuchte sql.js)
| LX-076 | Marble-Import-Paket EN | Optionales ODbL-Asset + Attribution (eigene Doku) | EN-Grundschulnetz | L | P3 | ✔ | lexisgraph | OS_TAXONOMY_LEXIS.md | offen: ODbL-Import nur auf Nutzer-Wunsch (siehe OS_TAXONOMY_LEXIS.md)
| LX-077 | Graph-Versionierung | Snapshot vor Massenänderung (Muster Notiz-Versionen) | Sicherheit | M | P3 | ✔ | lexisgraph | — | ✅ (Welle 32)
| LX-078 | Offline-TTS-Stimmen-Wahl | Stimme/Tempo je Sprache wählbar | Hörqualität | S | P3 | ✔ | lexis | LX-018 | ✅ (Welle 33)
| LX-079 | Lern-Sitzungs-Timer | Pomodoro-artig, in Statistik verbucht | Fokus | S | P3 | ✔ | lexis | — | ✅ (Welle 33)
| LX-080 | Familien-Quiz-Modus | 2-Spieler-Pass-and-Play am Gerät | Sozial, lokal | M | P3 | ✔ | lexis | — | ✅ (Welle 33)
| LX-081 | Wort-des-Tages-Widget | Dashboard-Widget aus Basis-Lexikon (deterministisch) | Tägliche Begegnung | S | P2 | ✔ | dashboardWidgets | LX-005 | ✅ (Welle 34)
| LX-082 | Graph im RED-Datenpaket | lexisGraph in KI-Export (unbedenklich, keine Keys) | Claude kann beraten | S | P2 | ✖ | settings | — | ✅ (Welle 32)
| LX-083 | Sprach-Onboarding-Assistent | Geführter 3-Schritte-Start (Sprache→Ziel→Seed) | Einstieg | M | P2 | ✔ | lexis | LX-002 | ✅ (Welle 34)
| LX-084 | Ziel-Datum im Graph | Lernziel-Knoten mit Datum → Pfad-Tempo-Hinweis | Prüfungsdruck sichtbar | S | P2 | ✔ | lexisgraph | LX-062 | ✅ (Welle 31)
| LX-085 | Archiv-Modus | Gemeisterte Knoten ausblendbar | Übersicht ab 100+ | S | P3 | ✔ | lexisgraph | — | ✅ (Welle 31)

## Future — dokumentiert, bewusst nicht geplant

| ID | Titel | Beschreibung | Warum Future | OhneKI |
|---|---|---|---|---|
| LX-086 | Spracherkennung (STT) Aussprache-Score | Browser-STT für KU unzuverlässig; Whisper-Sidecar nötig | Sidecar/Qualität | ✖ |
| LX-087 | KI-Satzkorrektur | Freie Sätze korrigieren lassen | KI-Pflicht (optional via kiChat) | ✖ |
| LX-088 | KI-Dialog-Rollenspiel | Gespräch üben mit Agent reber | KI-Pflicht | ✖ |
| LX-089 | Auto-Graph aus Notizen | Knoten-Extraktion aus Wissens-Notizen per LLM | KI-Pflicht + Fehlerrisiko | ✖ |
| LX-090 | Community-Wortpakete | Teilen fremder Pakete | Marketplace (FUT-009) | ✔ |
| LX-091 | Live-Tandem/Chat | Menschen verbinden | Server/Multi-User abgelehnt | ✖ |
| LX-092 | Leaderboards | Vergleich mit anderen | Multi-User abgelehnt | ✖ |
| LX-093 | OCR-Vokabel-Scan (Foto) | Foto→Wörter | Browser-OCR schwach; Sidecar-Kandidat | ✔ |
| LX-094 | Video-Untertitel-Lernen | YouTube-Subs minen | CORS/ToS; Sidecar-Kandidat | ✔ |
| LX-095 | Sprachen 3+ (AR/EN-Kurse) | Weitere kuratierte Kurse | Erst KU/DE fertig — 🇹🇷 Türkisch seit 2026-07-09 „bereit" (16 944 TR→DE-Basis-Einträge, Nutzer-Auftrag; AR/EN weiter offen) | ✔ |
| LX-096 | Handschrift-Übung | Canvas-Schreibtraining | Nischen-Nutzen | ✔ |
| LX-097 | AR-Vokabeln | Objekte scannen | AR abgelehnt (Blueprint) | ✖ |
| LX-098 | Grammatik-Parser KU | Morphologie-Analyse eigener Sätze | Forschungsprojekt-Größe | ✔ |
| LX-099 | Audio-Podcast-Player + Transkript | Whisper-Sidecar + Player | Sidecar-Kombi, nach LX-073 | ✔ |
| LX-100 | Lexis-PWA-Standalone | Lexis als eigene installierbare App | Architektur-Entscheid (ein OS!) | ✔ |

**Lesehilfe:** P0 = diese/nächste Welle sinnvoll · P1 = hoher Wert, bald ·
P2 = wertvoll, geplant · P3 = nice-to-have. 82/100 kommen ohne KI aus.
