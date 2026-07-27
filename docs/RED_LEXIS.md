# 📖 RED LEXIS — Das intelligente Sprach-Ökosystem

> Motto: **Lernen. Verstehen. Denken. Leben.**
> Vision: die weltweit umfassendste Plattform für kurdische Sprache & Kultur,
> erweiterbar auf jede Sprache. Kein weiterer Vokabeltrainer — ein lebendes
> Wissensnetz, verbunden mit dem ganzen RED-OS.
> Code: `app/src/apps/learning/lexis/` (P0.8: Pfad korrigiert — `features/` existiert nicht mehr) · Zustand: `DB.redOs.lexis` (additiv,
> selbstheilend über `lex()` im LexisService).

## Stand v1 (PRs #136 + #137)

- **Sprachagnostisches Fundament**: `LexisState { aktiv, tagesziel, sprachen: Record<code, LexisSprache> }`;
  Registry `lexisSprachen.ts` mit 10 Sprachen (Kurmancî bereit, Soranî/Zazakî/DE/EN/TR/AR/FA/FR/ES ehrlich „bald").
- **Starter-Lexikon Kurmancî**: 303 kuratierte Wörter, 14 Themen, je Beispielsatz
  + Übersetzung, Wortart, Niveau A1–C2, Aussprache-Hinweis (Text), Soranî-Variante
  wo gesichert, Kultur-Notizen (Newroz, Dengbêj …). Import additiv & duplikatsicher.
- **Wortseiten** (jedes Wort eine Wissensseite): Bedeutung, Beispiel, Aussprache,
  Dialekte, Herkunft, verwandte Wörter, ⭐ Favorit, eigene Notiz, 🦁 RED-Lexis-Hilfe.
- **🔤 Hawar-Alphabet-Trainer** (31 Buchstaben, Fortschritt gespeichert).
- **🎯 SM-2-Training**: EINE SR-Engine im System (`sm2()` aus LernenService
  wiederverwendet); erst Fälliges, dann Neues bis Tagesziel; XP + Tages-Streak.
- **❓ Quiz + 🃏 Memory** aus dem eigenen Wörterbuch.
- **🦁 RED Lexis** (Sprachassistent; Agent-ID `reber` bleibt aus Stabilitätsgründen — Chat-Verläufe hängen an der ID; nur der Anzeigename ist „RED Lexis“):
  Chat über `chatMitAgent` (Groq-Cloud mit eigenem Key, sonst ehrlicher
  Vorlagen-Modus); **der LEXIS-Lernstand fließt in den System-Prompt**
  (Wörterzahl, Geübt/Sitzt, Streak, schwere Wörter via `srsEf < 2.3`).
- **RED-Ecosystem**: Wörter als `wort:`-Knoten im Universum-Graph
  (`hub:learning`, Thema-Ketten, alle 10 Welten, „Verwandt"-Panel via QUER_TYPEN);
  2 LEXIS-Missionen im Missions-System (XP in `redOs.gamification`).

## 📚 Basis-Lexikon (Phase „Großes Lexikon", PRs #142+)

**RED Lexis besitzt jetzt ein echtes großes Wörterbuch — direkt im Projekt:**

| Richtung | Einträge | Datei |
|---|---|---|
| Kurmancî → Deutsch | **11,211** (davon 10,377 mit dt. Übersetzung, 834 nur mit engl. Gloss) | `react/lexikon/kurmanci.json` |
| Deutsch → Kurmancî | **10,622** (mit Genus der/die/das wo vorhanden) | `react/lexikon/deutsch.json` |

Quellen (legal, offen): **FreeDict kur-deu / deu-kur / kur-eng** (Ferheng.org,
Erdal Ronahî, GPL-2.0-or-later) — kombiniert, Dubletten gemergt, invertiert,
normalisiert (NFC, Entity-/Tag-Bereinigung), validiert; die 303 kuratierten
Starter-Wörter veredeln 265 Kern-Einträge mit Niveau/Thema/Beispiel/
Aussprache. Attribution: `react/lexikon/LICENSE.md` + UI-Fußnote.

**Zwei-Schichten-Architektur (Kernentscheidung):** Die RED-DB lebt in
localStorage (~5 MB) — 11'000 Einträge dürfen da NIE hinein. Das Basis-Lexikon
ist deshalb ein statisches JSON-Asset (lazy fetch + Modul-Cache,
`LexikonService.ts`); die persönliche Schicht (`DB.redOs.lexis`) enthält nur
Wörter, die der Nutzer lernt/anlegt (Übernahme ≈ 0,4 KB/Wort — Test wacht
darüber). Reproduzierbar: `node tools/lexikon/lade-quellen.mjs` →
`node tools/lexikon/baue-lexikon.mjs` (Zahlen in `manifest.json`).

**Erweiterung auf weitere Sprachen/Quellen:** neue TEI/CSV-Quelle in
`lade-quellen.mjs` registrieren → Parser wiederverwenden → neues Asset
`<sprache>.json` → Registry-Eintrag „bereit“. Nutzer-eigene Listen: 📥
Datei-Import (CSV/TSV/JSON) direkt im ➕-Tab.

**🎚 Filter** (Wörterbuch): Richtung KU↔DE · Niveau A1–C2 · Thema · Wortart ·
Status (ungelernt/gelernt/fällig/heute) · ⭐ Favoriten · 🧗 schwer (srsEf) ·
✍️ eigene — kombinierbar mit Volltextsuche.
**🎛 Lernmodus** (`lernConfig`, additiv): Niveaus, Themen, Wortarten,
Richtung (KU→DE/DE→KU/gemischt), neue Wörter/Tag, max. Wiederholungen/Tag,
Auto-Nachschub aus dem Basis-Lexikon, persönliches Lernziel (fließt in
KI-Prompts). `heutePlan()` respektiert alles.

## 🇩🇪 Zweite Sprache aktiv: Deutsch (Migration aus „Sprachen“, 2026-07-06)

LEXIS ist jetzt real mehrsprachig: Sprache **de** ist „bereit“ — mit den
58 kuratierten DE-Vokabeln (Alltag/Beruf & Baustelle/Schule, A1–C1) und dem
**📐 Grammatik-Studio** (`GrammatikStudio.tsx`), das die GRAMM-Themen des
alten Sprachen-Bereichs WIEDERVERWENDET (eine Datenquelle, LEXIS-Look,
XP über lexisBonusXp). Gelernt wird mit derselben SM-2-Engine.
Kurdisch-spezifische Bausteine (Basis-Lexikon, Alphabet, Kultur, Assistent,
Scanner, Nachschub) erscheinen nur bei aktivem Kurmancî.
⚠️ Der alte Bereich „Sprachen“ bleibt sichtbar, bis der Nutzer die
Abschaltung freigibt (Audit B1, docs/RED_AUDIT_KONSTITUTION.md).

## 🚀 Vision 2.0 — die 15 Säulen (Nutzer-Masterplan 2026-07-05)

Status: ✅ = umgesetzt · 🧩 = Grundstein gelegt · 🔜 = geplante Stufe (ehrlich).

| # | Säule | Status | Stand / Weg |
|---|-------|--------|-------------|
| 1 | **Sprach-Gehirn** (jedes Wort mit allem verbunden) | 🧩 | 11'000+ Einträge im Basis-Lexikon; Felder `synonyme/antonyme/zerlegung/kultur/dialekt/herkunft` am Wort; Themen-Ketten im Graph. 🔜 Bilder/Videos/Emotionen je Wort. |
| 2 | **Semantic Graph** (Haus→Wohnen→Familie→…) | 🧩 | Wörter hängen im Universum-Graph an Learning + Themen-Ketten + Tag-Querkanten. 🔜 kuratierte semantische Relationen für alle Wörter. |
| 3 | **AI Memory** (KI kennt Stärken/Schwächen) | ✅ | Lernstand + schwere Wörter (srsEf) + Fehler-Log in jedem Prompt; **🎯 Lern-Coach** (`lexisCoach`): echter Aktivitäts-Verlauf (`lernVerlauf`, Bewertungen/Tag, 7-Tage-Balken) + adaptive Tagesziel-Empfehlung mit Begründung & 1-Klick-Übernahme (Rückstand→runter, starke Serie→rauf). 🔜 Uhrzeit-genaue Analyse. |
| 4 | **Learning Universe** (Galaxie aus Wörtern) | ✅ | Wörter sind Sterne im Universum-Graph (10 Welten inkl. Galaxy/Gehirn/DNA); 🪐 Wortuniversum je Wortseite. |
| 5 | **Real World Learning** (Markt, Arzt, Hochzeit …) | ✅ | Szenarien-Chips im Chat + **🎯 Szenario-Kampagnen** (`data/kampagnen.ts` + `KampagnenPanel.tsx`, Fortschritt in `lexis.kampagnen`): Markt/Arzt/Behörde à 3 Etappen — Schlüsselwörter → Dialog-Aufgabe im Chat → Mini-Check (+XP). |
| 6 | **Story Mode** (du bist die Hauptfigur) | ✅ | RED-Lexis-Modus 📖 Geschichtenerzähler: interaktive Geschichte, Antworten steuern den Verlauf. 🔜 gespeicherte Kapitel + Schwierigkeit nach Niveau. |
| 7 | **AI Teacher Evolution** (Assistent mit Persönlichkeit) | ✅ | Eigener Charakter, kennt Lernstand + Namen, personalisierbar; **meldet sich von selbst**: ab 3 Tagen Pause legt der Daily-Lauf eine persönliche RED-Lexis-Nachricht in den Chat (`lexisPausenInfo`/`lexisErinnerung`, max. 1×/Tag, inkl. fälliger Wiederholungen). |
| 8 | **Voice Conversation** (30 min sprechen) | 🔜 | Braucht Kurdisch-STT/TTS — existiert im Browser nicht verlässlich. Weg: Spracheingabe (de) existiert im RED-AI-Chat; kurdische Sprachmodelle beobachten. |
| 9 | **Kurdische Kultur** (eigener Bereich) | ✅ | 🎭 Kultur-Tab mit kuratierten Artikeln (Newroz, Dengbêj, Regionen, Küche, Literatur …) + Wort-Verweisen ins Lexikon. |
| 10 | **Sprachlabor** (Wörter zerlegen) | ✅ | `zerlegung`-Feld + klickbare Synonyme/Antonyme + **📖 Konjugationstabellen** (`data/konjugation.ts`: 18 Kernverben mit kuratierten Präsensstämmen — ehrlich statt riskanter Auto-Ableitung; Präsens/Präteritum per Regel-Endungen, Vokalstamm-Regel, Ergativ-Hinweis für transitive Verben, hatin-Override). 🔜 mehr Verben + weitere Zeiten. |
| 11 | **Wortuniversum** (3D um jedes Wort) | ✅ | Canvas-Orbit auf der Wortseite: Wort = Sonne, Verwandte kreisen, Klick wechselt das Wort. |
| 12 | **AI Content Generator** (Übungen/Diktate/Dialoge) | ✅ | ✨-Buttons im Training: Übung/Dialog/Diktat passend zum Lernstand (KI; ohne Key ehrlicher Hinweis). 🔜 bewertete Prüfungen. |
| 13 | **Multi AI** (7 Spezialisten) | ✅ | RED-Lexis-**Modi**: 📚 Lehrer · 📝 Grammatiker · 🗣 Aussprache · 📖 Geschichtenerzähler · 🎭 Dialog · 🎓 Prüfung · 🌍 Kultur — ehrlich EINE Engine, 7 Experten-Prompts. |
| 14 | **Wissenskarte** (Google Maps für Sprache) | ✅ | Tab „🗺 Karte" (`WissensKarte.tsx`): Ebene 1 = Themen-Inseln (Größe = Wortzahl, grüner Fortschritts-Ring), Klick zoomt (zeitbasierter Lerp) zu Ebene 2 = Wort-Sterne (Status-Farben, ⭐-Ring), Stern-Klick öffnet die Wortseite. Debug `__wissensKarte`. 🔜 Satz-Ebene (Sprache→Thema→Wort→Satz). |
| 15 | **RED Ecosystem** (LEXIS überall) | ✅ | Wörter im Universum-Graph + „Verwandt"-Panel + Missionen + Dashboard-XP; **📡 Wort-Scanner** (`WortScanner.ts`): erkennt unbekannte kurdische Wörter in den Wissens-Notizen (Hawar-Evidenz-Gate + DE-Stoppwortliste gegen Homographen; Tagebuch/Tresor tabu) → „➕ lernen"/„alle übernehmen". 🔜 Scanner für eingefügte Artikel/Wiki. |

## Datenmodell (schema.ts, alles additiv)

`LexisWort { id, wort, uebers, en?, art, niveau, thema, bsp, bspUebers,
aussprache?, dialekt?{sorani,zazaki}, herkunft?, synonyme?, antonyme?,
zerlegung?, kultur?, favorit, notiz, quelle, srsFaellig?/srsIntervall?/
srsEf?/srsWdh? }` ·
`LexisSprache { code, woerter[], streak, letzterLerntag, xp, alphabetGelernt[],
fehler?[{wortId,datum}] }` · `LexisState { aktiv, tagesziel, sprachen, buecher?,
pruefungen? }` · `LexisBuch { id, titel, format, sprache, hinzugefuegt,
woerterGesamt, position, zuletztGelesen?, abgeschlossen? }` (Roh-Text separat
als Blob in IndexedDB) · `LexisPruefungErgebnis { id, datum, sprache, niveau,
richtig, gesamt, dauerSek, bestanden }`

Regeln: Tresor/Tagebuch bleiben für den Assistenten tabu (wie alle Agenten);
API-Key nur lokal; Starter-Inhalte sind kuratiert v1 — Korrekturen willkommen
(Notiz-Feld am Wort), fließen in die nächste Lexikon-Version.

## Tests (Scratchpad, Playwright headless)

- `test-lexis.mjs` (26): Import/Duplikatschutz, Wortseite, Favorit, Alphabet,
  SM-2 (Fälligkeit/XP/Streak), eigenes Wort, Persistenz.
- `test-lexis-ki.mjs`: RED-Lexis-Chat (Fallback + Verlauf), `wort:`-Graph-Knoten,
  LEXIS-Mission einsammeln (XP), Quiz + Memory.
- `test-lexis2.mjs`: Wortuniversum (Pixel + Planet-Klick), Sprachlabor,
  Assistenten-Modi + Szenarien, Kultur-Tab, Fehler-Log.
- `test-lexikon.mjs` (19): Basis-Lexikon lädt (Manifest-Zahlen), Suche 11k,
  Übernahme + DB-Wächter, DE→KU, Listen-Import, Filter, Lernmodus, Nachschub.
- `test-lexis21.mjs` (20): Wort-Scanner (kurdische Notiz → Funde, deutsche
  Kontroll-Notiz matcht nicht, Übernahme + Wächter), Wissenskarte (Inseln,
  Zoom, Stern-Klick → Wortseite, zurück), Basis-Wort-KI (Buttons + ehrlicher
  Offline-Hinweis), Persistenz.

## Session 2026-07-09 „Beste Sprachlernplattform" (RED REDUR, 4 neue Bausteine)

Nutzer-Auftrag: RED Lexis über Duolingo/Babbel/LingQ/Anki/Language Reactor
hinaus ausbauen. Vier bislang fehlende Bereiche der 100-Ideen-Vision additiv
gebaut, alle als neue Tabs in `LexisView.tsx`:

- **📖 Reader** (Bereich „Lesen"): `epubZip.ts` — eigener minimaler ZIP-Reader
  (kein `jszip`, DEFLATE über die Browser-native `DecompressionStream`-API) —
  extrahiert EPUB-Kapiteltexte. `LexisReaderService.ts` speichert Roh-Text als
  Blob in eigener IndexedDB (`babatred-lexis-reader`, Muster Dokumente-Modul,
  localStorage-schonend); Metadaten additiv in `LexisState.buecher[]`.
  `LexisReader.tsx`: Bücherregal, .txt/.epub-Upload, paginiertes Lesen, Wort
  antippen → Sofort-Nachschlagen (eigenes Wörterbuch zuerst, sonst
  Basis-Lexikon) → optional ins Wörterbuch übernehmen. PDF bewusst NICHT
  enthalten (bräuchte `pdfjs-dist`) — Ausbaustufe, nicht vorgetäuscht.
- **📊 Statistik** (Bereich „Analysen"): `LexisStatsPanel.tsx` — reine
  Aggregation vorhandener Daten (`lexisStats`/`lexisCoach`/`lernVerlauf`),
  keine neue Datenquelle: Fortschrittsring, Serie/XP, Lerncoach-Empfehlung
  mit 1-Klick-Übernahme, 30-Tage-Aktivitätsbalken, Niveau-/Themen-Verteilung.
- **🎓 Prüfung** (Bereich „Prüfungen"): `PruefungService.ts` generiert
  deterministisch aus dem PERSÖNLICHEN Wörterbuch eine 15-Fragen-Übungsprüfung
  je CEFR-Niveau (Lückentext aus Beispielsätzen, sonst Multiple-Choice mit
  Distraktoren), 70 %-Bestehensgrenze, Zeitmessung, Verlauf additiv in
  `LexisState.pruefungen[]` (Kappe 50). Ehrlich als eigene Übungsprüfung
  gekennzeichnet — KEINE offizielle Goethe-/telc-Zertifizierung.
- **🎧 Audio** (Bereich „Hören"/„Sprechen"): `AudioService.ts` kapselt die
  Browser-native `SpeechSynthesis`-API (Stimmen laden, Vorlesen mit
  Tempo-Regler, `hatStimme`-Check). `LexisAudio.tsx`: Hörverstehen (Wort/Satz
  vorlesen, aufdecken) + Diktat (tippen was gehört wurde, XP-Bonus bei
  richtiger Antwort). Bewusst OHNE Podcasts/Musik (keine Audioquelle, kein
  Server) — im UI offen kommuniziert statt vorgetäuscht; fehlende TTS-Stimme
  (v. a. Kurmancî, betriebssystemabhängig) wird angezeigt statt verschwiegen.

⚠️ `LexisView.tsx` wuchs mit dem 4. Tab über die 500-Zeilen-Grenze — der
„Eigenes Wort"-Formular- + Listen-Import-Block wurde nach `LexisNeuesWort.tsx`
ausgelagert (444 Zeilen). Schema additiv: `LexisBuch`, `LexisPruefungErgebnis`,
`LexisState.buecher?`/`.pruefungen?`. `tsc -b` + `npx oxlint .` + `npm run build`
nach jedem Baustein grün; einzeln committet (4 Commits + dieser Doku-Commit).
Offene Ausbaustufen (ehrlich, nicht gebaut): PDF-Reader, echte Audio-/Video-
Inhalte (Podcasts/Hörbücher), Mehrfach-Lernpfade/-Ziele (aktuell nur ein
Tagesziel) — nächste Kandidaten für eine Folgesession.

## Session 2026-07-09 (Fortsetzung, Branch `red-lexis`) — Sprechtrainer, Sammlungen,
## Lernpfad, Ziele, Kollokationen, Etymologie

Weiterarbeit auf einer parallel entstandenen sehr großen Lexis-Erweiterung
(„Welle 1-37"-Serie, `docs/lexis/RED_LEXIS_100_IMPROVEMENTS.md`) — Abgleich
ergab: **fast alle 100 kuratierten Punkte bereits ✅**. Zwei echte Lücken
gefunden und geschlossen, plus additive Zusatzideen außerhalb der 100er-Liste:

- **🎙 Sprechtrainer** schließt `LX-051` (war einziger offener P2-Punkt ohne
  KI-Pflicht): eigene Aufnahme (MediaRecorder, IndexedDB) neben TTS-Referenz
  zum Selbstvergleich — bewusst OHNE automatische Ausspracheanalyse.
- **🌱 Etymologie** schließt `LX-066`: `tools/lexikon/etymologie-ku.mjs`
  (Node — auf dieser Maschine kein Python installiert, daher Neuimplementierung
  statt Python-Port) liest denselben ku.wiktionary-Dump wie `wiktionary-ku.py`
  und rendert `{{ji|…}}`/`{{deyn|…}}`/`{{mîr|…}}`-Entlehnungsketten sowie
  `{{pêk|…}}`/`{{paş|…}}`-Kompositum/Suffix-Angaben in lesbares Deutsch.
  8000 Einträge (`app/public/lexikon/etymologie.json`, 486 KB, Zwei-Schichten
  wie das Basis-Lexikon, `EtymologieService.ts`), davon 4175 überschneiden
  sich mit dem bestehenden Basis-Lexikon und wurden priorisiert. Angezeigt auf
  `WortSeite.tsx` (🌱, nur wenn kein manuelles `herkunft`-Feld gesetzt ist) und
  `BasisWortSeite` in `LexikonPanel.tsx`. ⚠️ Debugging-Hinweis für künftige
  Dump-Pipelines: `ku.wiktionary` nutzt für Unterabschnitte wie „Etîmolojî"
  überwiegend `====` (Ebene 4), NICHT `===` (Ebene 3) — ein zu enges
  Heading-Regex fand zunächst nur 14 von echten 85.803 Abschnitten.
- **🗂 Sammlungen, 🪜 Lernpfad-Leiter, 🎯 Mehrfach-Ziele, 📖 Kollokationen**:
  additive Zusatzideen außerhalb der 100er-Liste (Details in den jeweiligen
  Commits auf `red-lexis`) — eigene Wortlisten, A1–C2-Fortschrittsleiter
  (Sperre nur motivational), Wochen-/Monats-/Jahresziel zusätzlich zum
  Tagesziel, durchsuchbare echte Beispielsätze.

Alle Bausteine `tsc -b`/`oxlint`/`npm run build` grün, in isolierten
Worktrees entwickelt (geteilte Arbeitskopie wird von einer parallelen
Session aktiv genutzt — siehe `RED REDUR`-Chronik in `CLAUDE.md`).

- **📊 Frequenz-Ranking** schließt `LX-067`: `tools/lexikon/frequenz-de.mjs`
  matcht die deutschen Basis-Einträge gegen die OpenSubtitles-Häufigkeitsliste
  (hermitdave/FrequencyWords 2018, CC-BY, 50k Wörter). Ergebnis: 5980 der
  10 622 DE-Einträge tragen jetzt `rang` + geschätztes CEFR-`niveau` (vorher:
  NULL deutsche Einträge mit Niveau!) nach derselben kumulativen Regel wie die
  KU-Pipeline; das Lexikon ist nach Häufigkeit sortiert, wodurch die 🔍-Suche
  und der Browse-Zustand automatisch die wichtigsten Wörter zuerst zeigen
  (`sucheBasis` arbeitet in Insertion-Order — kein Runtime-Code nötig).
  ⚠️ Nutzer-Wunsch „1 Million deutsche Wörter" ehrlich beantwortet: Wörter
  OHNE Übersetzung sind keine lernbaren Einträge — Ranking/Niveau auf dem
  vorhandenen übersetzten Bestand bringt echten Lernwert, Masse ohne
  Übersetzungen wäre vorgetäuschter Inhalt.
- **🇹🇷 Türkisch ist die dritte „bereite" Sprache** (Nutzer-Auftrag 2026-07-09,
  LX-095-Anfang): `tools/lexikon/baue-tuerkisch.mjs` baut
  `lexikon/tuerkisch.json` (TR→DE, **16 944 Einträge**, 1,5 MB) aus den vier
  FreeDict-Quellen tur-deu/deu-tur/tur-eng/eng-tur (GPL) — direkte Einträge +
  Inversion, EN-Glossen als Zusatz, Frequenz-Rang/Niveau aus OpenSubtitles
  tr_50k (nur Einwort-Lemmata — Phrasen dürfen nicht den Rang ihres ersten
  Wortes erben). Qualitäts-Gate: EN-only-Einträge nur mit Frequenz-Rang
  (sonst wüchse die Datei auf 6,5 MB toten Gewichts). Verdrahtung:
  `LexikonRichtung` um `"tr"` erweitert, `uebernehmeBasisWort` zielt für tr
  auf den Türkisch-Workspace, `BasisTreffer`/`BasisWortSeite` erscheinen im
  Türkisch-Workspace; Kurmancî-Spezifika (Tatoeba-Sätze, Etymologie,
  KI-Hilfe/Rêber) sind für Türkisch bewusst AUS statt vorgetäuscht.
- **📈 Deutsch-Lexikon 10 622 → 15 404 Einträge**:
  `tools/lexikon/erweitere-deutsch.mjs` invertiert die KU→DE-Paare aus
  `kurmanci.json` (inkl. der ku.wiktionary-Einträge aus Welle 36, die in
  `deutsch.json` noch fehlten) zu 4782 neuen DE→KU-Einträgen — nur echte
  vorhandene Übersetzungen. Ehrlich: Nutzer-Ziel „20 000" ist mit den
  verfügbaren freien übersetzten Quellen nicht ganz erreichbar; künstliches
  Auffüllen ohne Übersetzung wäre vorgetäuschter Inhalt.
