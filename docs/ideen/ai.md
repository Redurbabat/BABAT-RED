# 💡 Ideen-Universum: AI

Stand 2026-07-10 · 500 Ideen für RED AI (Agenten, Autonomie, KI-Werkzeuge) in 10 Kategorien à 50.
Alle Ideen respektieren die harten Grenzen: browser-only (kein eigener Server, nur selbst gehostete Sidecars), Tagebuch/Tresor/Intima/Keys gehen NIE ans Modell, jede autonome Aktion läuft durch Verifier/Gate.
Format: `NNN | Titel — Nutzen | Aufwand (S=Stunden, M=Tage, L=Wochen) | Label`.

## 1. Kern-Funktionen (001–050)

001 | Tool-Calling-Kern — echtes JSON-Schema-Function-Calling am kiChat-Choke-Point mit zentraler Tool-Registry statt Freitext-Parsing. | L | Kern
002 | RAG-Ranker 2.0 — Kontext-Auswahl per BM25 × Frische × Notiz-Typ × Favorit statt Recency-Dump in baueKontext. | M | Kern
003 | Token-Budgetierer — Kontextfenster in Zonen (System/Memory/RAG/Verlauf) mit harten Budgets, Überlauf wird komprimiert statt abgeschnitten. | M | Kern
004 | Prompt-Eval-Harness — Golden-Set eigener Fragen + deterministische Assertions, Score je Prompt-Version vor jedem Prompt-Umbau. | L | Kern
005 | Fehler-Taxonomie am kiChat — Fehler klassifiziert (Netz/Auth/RateLimit/Format/Inhalts-Blockade) mit je passender Selbsthilfe-Anleitung. | M | Kern
006 | Schema-Antwort-Wächter — die JSON-Reparatur-Schleife aus RED MAX generalisiert für ALLE strukturierten KI-Antworten (Karten, Pläne, Tags). | M | Kern
007 | Semantisches Chunking — Notizen fürs RAG an Überschriften/Absätzen splitten, damit Treffer präzise Abschnitte statt Ganztexte liefern. | M | Kern
008 | Lokale Embeddings — MiniLM via transformers.js im Browser, Hybrid-Suche BM25+Vektor ohne Server-Vektorspeicher. | L | Kern
009 | Zitat-Pflicht — jede RAG-Antwort endet mit klickbaren [[Quell-Notizen]], unbelegte Aussagen werden sichtbar getrennt. | M | Kern
010 | Halluzinations-Abgleich — zweiter Pass prüft Behauptungen der Antwort gegen die zitierten Quellen und markiert Unbelegtes gelb. | L | Kern
011 | Chat-Auto-Kompression — lange Verläufe ab Schwellwert automatisch zusammenfassen, Original bleibt aufklappbar erhalten. | M | Kern
012 | Kontext-Pinning — Nutzer pinnt konkrete Notizen/Karten an einen Chat, die garantiert in jedem Turn mitgehen. | S | Kern
013 | Slash-Commands im Chat — /notiz, /termin, /rechne, /karte als schnelle strukturierte Befehle mit Autocomplete. | M | Kern
014 | Chat→Aktion-Extraktion — KI erkennt „Termin Freitag 14 Uhr" und bietet einen vorausgefüllten Anlege-Dialog an (immer mit Bestätigung). | M | Kern
015 | Ton-Mischpult — Slider für Länge/Fachlichkeit/Direktheit je Antwort, fließt als Stil-Anweisung in den System-Prompt. | S | Kern
016 | Zwei-Entwürfe-Modus — auf Wunsch zwei Antwort-Varianten, Auswahl wird als Präferenz-Signal gespeichert. | M | Kern
017 | Präferenz-Lernen — 👍/👎-Feedback destilliert periodisch zu Stil-Regeln im Langzeit-Memory („mag Tabellen, hasst Floskeln"). | M | Kern
018 | Prompt-Linter — warnt vor dem Senden bei vagen Prompts („es", „das da") und schlägt Präzisierungen vor. | S | Kern
019 | Kosten-Vorschau — vor teuren Anfragen (großer Kontext, teures Modell) geschätzte Kosten anzeigen, 1-Klick auf günstigere Variante. | S | Kern
020 | Modell-Router-Kaskade — einfache Fragen automatisch ans billige Modell, Eskalation ans starke nur bei erkannter Komplexität. | M | Kern
021 | Selbstkonsistenz-Modus — für Faktenfragen 3 Antworten generieren, Mehrheitsentscheid gewinnt, Abweichung wird angezeigt. | M | Kern
022 | Kritiker-Pass — optionaler zweiter Durchlauf, in dem das Modell die eigene Antwort auf Fehler prüft, bevor sie erscheint. | S | Kern
023 | Kontext-Transparenz-Panel — aufklappbar bei jeder Antwort: exakt welche Notizen/Memory-Fakten ans Modell gingen. | M | Kern
024 | Live-Token-Zähler — Eingabefeld zeigt beim Tippen Token-Schätzung und Kontext-Restplatz. | S | Kern
025 | PDF-Anhang im Chat — PDF anhängen → Text-Extrakt via Stirling-Sidecar → als Kontext (mit „nicht verbunden"-Fallback). | M | Kern
026 | Bild-Verstehen im Chat — Foto anhängen → Vision über Anthropic/Ollama-llava, Ergebnis zitierbar wie eine Notiz. | M | Kern
027 | Teil-Übernahme beim Abbruch — Streaming stoppen und den bereits gelieferten Teil trotzdem als Notiz/Antwort übernehmen. | S | Kern
028 | Wiedervorlage-Fragen — „Frag mich in 3 Tagen nochmal" legt eine Erinnerung mit Chat-Kontext an. | S | Kern
029 | Chat-Branching — ab jeder Nachricht einen Neben-Zweig öffnen, ohne den Hauptverlauf zu verlieren. | M | Kern
030 | Chat→Notiz mit Frontmatter — Export erzeugt saubere Wissen-Notiz inkl. Tags, Quelle und Datum statt Rohtext. | S | Kern
031 | Prompt-Variablen — Vorlagen mit {{heute}}, {{fach}}, {{aktivesModul}}, die beim Einfügen automatisch gefüllt werden. | S | Kern
032 | Bereichs-Gewichte fürs RAG — pro Domäne einstellen, wie stark sie in den Kontext einfließt (Finanzen hoch, Rezepte niedrig). | M | Kern
033 | Negativ-Kontext-Liste — Notizen/Tags markieren, die NIE ins RAG dürfen (zusätzlich zu den harten Tabu-Bereichen). | S | Kern
034 | Memory-Editor — Langzeit-Memory-Fakten einsehen, korrigieren, löschen; volle Kontrolle über das KI-Gedächtnis. | M | Kern
035 | Konfidenz-Label — Modell schätzt die eigene Sicherheit, Anzeige ehrlich als „Selbsteinschätzung, keine Garantie". | S | Kern
036 | Sprach-Autoerkennung — Frage auf Kurmancî → Antwort auf Kurmancî, ohne manuelles Umschalten. | S | Kern
037 | Rechner-Tool — Mathe geht IMMER an einen deterministischen Rechner statt ans LLM, Ergebnis wird nur erklärt. | M | Kern
038 | Kalender-Tool — „Was habe ich Donnerstag?" liest deterministisch aus der DB statt zu raten. | M | Kern
039 | Read-only-DB-Tool — strukturierte Abfragen über alle erlaubten Bereiche als sicheres Tool (nur lesen, Tabu-Zonen hart ausgeschlossen). | L | Kern
040 | Antwort-Stile-Bibliothek — 1-Klick-Formate: Stichpunkte, Tabelle, ELI5, Checkliste, Pro/Contra. | S | Kern
041 | Prompt-Versionierung — Prompts-Bibliothek erhält Versionen mit zeilenDiff-Ansicht (vorhandenes diff.ts wiederverwenden). | M | Kern
042 | A/B-Prompt-Test — zwei Prompt-Fassungen gegen dasselbe Golden-Set laufen lassen, Gewinner per Score. | M | Kern
043 | Eval-Regressions-Alarm — sinkt der Golden-Set-Score nach einer Prompt-Änderung, warnt RED vor dem Speichern. | M | Kern
044 | Kontext-Chips — vorgeschlagene RAG-Quellen als abwählbare Chips überm Eingabefeld, bevor die Anfrage rausgeht. | M | Kern
045 | Follow-up-Vorschläge — unter jeder Antwort 3 sinnvolle Anschlussfragen als klickbare Chips. | S | Kern
046 | Rate-Limit-Warteschlange — bei 429 wird die Anfrage sichtbar eingereiht und automatisch nachgeholt (Ops-Anbindung). | M | Kern
047 | Modell-Steckbriefe — Karte je Modell mit Stärken, Kontextgröße, Kosten und eigener Nutzungs-Statistik. | S | Kern
048 | Zweitmeinung-Knopf — dieselbe Frage mit einem Klick an ein zweites Modell, Antworten nebeneinander. | M | Kern
049 | Chat-Volltext-Suche — BM25 über alle Chat-Verläufe, Treffer springen zur Stelle im Verlauf. | M | Kern
050 | Prompt-Privat-Wächter — Vor-Sende-Scan erkennt Passwörter, IBANs, Tresor-Begriffe im Prompt und blockt mit Erklärung. | M | Kern

## 2. Automatisierung/Autonomie (051–100)

051 | Wochen-/Monats-Conductor — zusätzlich zum Tages-Tick größere Rhythmen (Wochen-Review, Monatsabschluss) durchs selbe Trust-Gate. | M | AI
052 | Ereignis-Trigger #frage — Notiz mit #frage erzeugt automatisch einen Antwort-Entwurf als Vorschlagskarte (nie Auto-Schreiben). | M | AI
053 | Wenn-Dann-Rezept-Builder — visueller Automations-Baukasten (Auslöser→Bedingung→Aktion), deterministische und KI-Schritte mischbar. | L | AI
054 | Trust-Historie je Automation — jede Automation zeigt ihre Ledger-Kurve und warum sie ihr Tier hat. | M | AI
055 | Dry-Run überall — jede Automation hat einen „Was würde passieren?"-Modus, der nur anzeigt statt ausführt. | M | AI
056 | Auto-Tagging-Vorschläge — neue Notizen bekommen KI-Tag-Vorschläge als Chips, Übernahme per Klick (Gate). | M | AI
057 | Duplikat-Merge-Vorschlag — erkannte Doppel-Notizen mit konkretem Zusammenführungs-Entwurf inkl. Diff-Vorschau. | M | AI
058 | Inbox-Sortier-Agent — unsortierte Notizen bekommen PARA-Einordnungs-Vorschläge im Stapel-Review (j/n je Notiz). | M | AI
059 | Termin-Dossier-Agent — 1 Tag vor wichtigen Terminen ein Kontext-Dossier aus verknüpften Notizen/Kontakten/Aufgaben. | M | AI
060 | Prüfungs-Lernplan-Anpasser — rückt eine Prüfung näher, schlägt der Agent konkrete Umschichtungen im Lernplan vor. | M | AI
061 | Budget-Wächter mit Spar-Vorschlag — bei 80 % Budget nicht nur warnen, sondern die 3 größten Einsparhebel des Monats nennen. | S | AI
062 | Streak-Rettungs-Agent — abends bei gefährdeter Gewohnheits-Serie eine einzige gezielte Erinnerung mit Mini-Version der Gewohnheit. | S | AI
063 | Ziel-Archivierungs-Vorschlag — Ziele ohne Aktivität seit 90 Tagen werden zur Archivierung ODER Reaktivierung vorgelegt. | S | AI
064 | Brief/E-Mail-Entwurf-Generator — aus Stichpunkten formeller Text (Lehrbetrieb, Behörde), nur als kopierbarer Entwurf. | S | AI
065 | Start-Queue — Aufgaben „beim nächsten App-Start erledigen" einreihen; ehrlicher Ersatz für den unmöglichen Hintergrund-Daemon. | M | AI
066 | Sidecar-Boot-Check — Conductor prüft beim Tick alle aktivierten Sidecars und meldet Ausfälle gebündelt. | S | AI
067 | Automations-Retry-Bericht — fehlgeschlagene Automationen mit Backoff erneut versuchen, Ergebnis transparent im Journal. | M | AI
068 | Automations-Journal — jede Auto-Aktion protokolliert Was/Wann/Warum mit direktem Rückgängig-Knopf. | M | AI
069 | Papierkorb-Pflicht für Automationen — alles, was eine Automation ändert/löscht, landet restaurierbar im Papierkorb. | M | AI
070 | Selbstpausierung bei 3×🔴 — Automationen mit drei Verifier-Blockaden in Folge pausieren sich und melden sich zur Prüfung. | S | AI
071 | Ziel→Meilenstein-Zerleger — großes Ziel eingeben, KI schlägt Meilensteine mit Terminen vor, Übernahme einzeln (Gate). | M | AI
072 | Wochen-Interview — KI stellt sonntags 5 Reflexionsfragen, aus den Antworten entsteht die Weekly-Note automatisch. | M | AI
073 | Wikilink-Vorschläge — beim Speichern einer Notiz schlägt RED passende [[Verlinkungen]] zu bestehenden Notizen vor. | M | AI
074 | Belegfoto→Buchungs-Entwurf — Quittungs-Foto → Vision extrahiert Betrag/Händler/Datum → vorausgefüllte Finanzbuchung (Gate). | L | AI
075 | Mealplan→Einkaufs-Abgleich — Agent prüft geplante Rezepte gegen Einkaufsliste und ergänzt Fehlendes als Vorschlag. | S | AI
076 | Markierung→Karteikarten — Text in beliebiger Notiz markieren → „Als Lernkarten"-Vorschlag mit Q/A-Entwürfen (Gate). | M | AI
077 | Ghost-Link-Reparatur — Agent findet [[tote Links]] und schlägt Ziel-Notiz-Erstellung oder Umbenennung vor. | S | AI
078 | Frontmatter-Vervollständiger — fehlende status/typ-Felder werden per Stapel-Vorschlag ergänzt (nutzt setzeFrontmatterFeld). | S | AI
079 | Skip-Lernen im Conductor — regelmäßig weggeklickte Vorschläge sinken automatisch in der Priorität. | M | AI
080 | Rezept-Export/Import — Automations-Rezepte als JSON-Datei teilen und duplikatsicher importieren. | S | AI
081 | Stiller Digest-Modus — Automationen sammeln alle Ergebnisse und liefern 1 Tages-Digest statt vieler Einzelmeldungen. | M | AI
082 | 14-Tage-Probezeit — jede neue Automation startet zwingend im watch-Tier, egal was der Nutzer klickt. | S | AI
083 | Eigene Verifier-Regeln — Nutzer ergänzt eigene Regex-/Wortlisten-Checks, die der RED-Trust-Verifier zusätzlich prüft. | M | AI
084 | Monats-Kosten-Hard-Stop — Automationen stoppen KI-Aufrufe hart beim Ops-Monatslimit, deterministische Teile laufen weiter. | M | AI
085 | Kalender-Konflikt-Löser — überlappende Termine erkannt → 2–3 konkrete Umlege-Vorschläge zur Auswahl. | M | AI
086 | Lernslot-Finder — Agent findet freie 25-Minuten-Fenster im Kalender und schlägt sie für fällige Recall-Karten vor. | M | AI
087 | Veraltet-Wächter — Notizen mit Datums-/Preis-/Versions-Angaben älter als X werden zur Aktualisierung vorgelegt. | M | AI
088 | Lexis-Übersetzungs-Vorschläge — eigene KU-Wörter ohne DE-Übersetzung bekommen KI-Vorschläge im Stapel-Review (Gate). | M | AI
089 | Abo-Erkennung — wiederkehrende Buchungsserien werden erkannt und als Abo/Wiederkehrend-Eintrag vorgeschlagen. | M | AI
090 | Foto-Posteingang — Ordner-Freigabe via File System Access, neue Fotos werden beschriftet als Notiz-Entwürfe vorgelegt. | L | AI
091 | Backup-Integritäts-Agent — prüft periodisch, ob das IndexedDB-Auto-Backup lesbar und vollständig ist, meldet Ausfälle sofort. | M | AI
092 | Morning-Brief-Feedback-Loop — „war hilfreich/nicht hilfreich" je Abschnitt formt den Brief über Wochen um. | M | AI
093 | Ketten-Automationen — mehrere Automationen mit Zwischen-Gates verketten (Crawl→Zusammenfassung→Karten-Vorschlag). | L | AI
094 | Urlaubs-Digest — nach Abwesenheit EIN aufgeholter Digest statt 14 nachgeholter Tages-Ticks. | S | AI
095 | Automations-Simulator — neue Rezepte gegen eine Wegwerf-Kopie der DB testen, bevor sie echt laufen. | M | AI
096 | Prompt-Injection-Wächter — Web-Inhalte aus Crawl4AI/Browser-Use werden vor der KI-Verarbeitung auf Injection-Muster gescannt und entschärft. | M | AI
097 | Themen-Recherche-Abo — Thema abonnieren, 1×/Woche Browser-Use-Recherche mit Zusammenfassung als Vorschlagskarte. | M | AI
098 | Fehler-Cluster→Fix-Vorschlag — häufen sich gleiche Einträge im Fehler-Log, formuliert die KI eine Diagnose + Handlungsempfehlung. | M | AI
099 | Inventar-Foto-Kategorisierung — neue Inventar-Fotos bekommen Vision-Vorschläge für Name/Kategorie/Zustand (Gate). | M | AI
100 | Empfehlungs-Feed-Modus — globaler Schalter: RED führt NICHTS aus, alles erscheint als Karten-Feed zum Abnicken. | M | AI

## 3. Datenvisualisierung (101–150)

101 | Kosten-Dashboard — Token/CHF-Trend je Provider und Modell über Zeit, aus RED-Ops-Daten. | M | Viz
102 | Agenten-Nutzungs-Heatmap — welcher Agent wann wie oft gefragt wird, als Wochen×Stunden-Raster. | S | Viz
103 | Zitations-Ranking — welche Notizen die KI am häufigsten als Quelle nutzt; zeigt dein wertvollstes Wissen. | M | Viz
104 | Trust-Zeitleiste — Ampel-Verlauf des Trust-Ledgers je Automation als horizontale Farbspur. | S | Viz
105 | Kontext-Sankey — pro Antwort ein Flussdiagramm: welche Quellen mit wie viel Token-Anteil einflossen. | M | Viz
106 | Memory-Landkarte — Langzeit-Fakten als thematische Cluster-Karte mit Alter als Farbton. | M | Viz
107 | Latenz-Chart — Antwortzeiten je Modell/Provider als Verlauf, macht lahme Setups sichtbar. | S | Viz
108 | Eval-Score-Verlauf — Golden-Set-Ergebnisse pro Prompt-Version als Linie mit Änderungs-Markern. | M | Viz
109 | Automations-Erfolgsquote — Balken je Automation: ok/blockiert/fehlgeschlagen, direkt aus dem Ledger. | S | Viz
110 | Fehler-Taxonomie-Torte — Verteilung der kiChat-Fehlerklassen, klickbar zur jeweiligen Selbsthilfe. | S | Viz
111 | Themen-Fluss — worüber du mit der KI sprichst, als Themen-Strom über die Monate. | M | Viz
112 | Modell-Radar — Kosten/Tempo/Qualität(Feedback)/Zuverlässigkeit je Modell als Radar-Chart. | M | Viz
113 | Verlaufs-Histogramm — Chat-Längen-Verteilung; zeigt, ob du in Mammut-Threads versinkst. | S | Viz
114 | Handoff-Graph — welcher Agent an welchen übergibt, als gerichteter Graph mit Kantenstärke. | M | Viz
115 | RED-MAX-Gantt — Run-Phasen (Plan/Research/Build/Verify/Report) als Zeitbalken mit Gate-Markern. | M | Viz
116 | Verifier-Blockade-Statistik — was der Verifier wie oft warum blockt; macht den Schutz sichtbar und tunebar. | S | Viz
117 | Kosten-Prognose — Hochrechnung der Monatskosten aus dem bisherigen Verlauf, mit Budget-Linie. | S | Viz
118 | Prompt-Nutzungs-Ranking — meistgenutzte Bibliotheks-Prompts mit Erfolgs-Feedback-Quote. | S | Viz
119 | Kontext-Auslastungs-Gauge — Live-Tacho im Chat: wie voll ist das Kontextfenster gerade. | S | Viz
120 | Wissens-Abdeckungs-Karte — welche Lebensbereiche nie im RAG landen; zeigt blinde Flecken der KI. | M | Viz
121 | Sidecar-Uptime-Sparklines — Mini-Verfügbarkeits-Kurven je Sidecar aus dem Audit-Log. | S | Viz
122 | Frage-Treemap — eigene Fragen nach Kategorie als Treemap; „wofür brauche ich KI wirklich?". | M | Viz
123 | CEO-Ampel-Verlauf — 🟢/🟡/🔴-Verteilung der Rats-Urteile über Zeit, je Rolle aufgeschlüsselt. | S | Viz
124 | Token-Boxplot je Agent — welche Persona schwafelt, welche ist präzise; Grundlage fürs Prompt-Tuning. | S | Viz
125 | Halluzinations-Tracker — vom Nutzer gemeldete Falschantworten je Modell/Thema als Verlauf. | M | Viz
126 | KI-Aktivitäts-Ring — Tagesring wie bei Fitness-Uhren: Fragen/Automationen/Übernahmen heute. | S | Viz
127 | Notiz-Projektions-Karte — lokale Embeddings als 2D-Punktwolke, RAG-Treffer der letzten Anfrage leuchten. | L | Viz
128 | Feedback-Verlauf — 👍/👎-Rate über Zeit; zeigt, ob die Personalisierung wirklich besser wird. | S | Viz
129 | Chat-Kalender-Heatmap — an welchen Tagen du die KI nutzt, im Jahres-Heatmap-Stil (vorhandenes Muster). | S | Viz
130 | Kosten-pro-Ergebnis — CHF je tatsächlich übernommener MAX-Änderung/Karte/Notiz; ehrliche Effizienz-Metrik. | M | Viz
131 | Übereinstimmungs-Matrix — wie oft verschiedene Modelle beim Golden-Set dieselbe Antwort geben. | M | Viz
132 | Memory-Wachstumskurve — Fakten kurz/mittel/lang über Zeit; zeigt, ob das Gedächtnis gesund altert. | S | Viz
133 | Privat-Blocker-Zähler — wie oft der Privat-Wächter eingriff, als stilles Vertrauens-Widget. | S | Viz
134 | Queue-Live-Board — RED-MAX-Queue als animiertes Kanban mit Alter der Einträge als Farbe. | M | Viz
135 | Fragen-Wortwolke — häufigste Begriffe der eigenen Prompts; Spiegel der aktuellen Sorgen/Themen. | S | Viz
136 | Provider-Ausfall-Chronik — Zeitleiste der Fehler je Provider; Basis für die Fallback-Ketten-Wahl. | S | Viz
137 | Tool-Erfolgsmatrix — Tool-Calls × Erfolg/Fehlschlag als Matrix, deckt kaputte Tool-Definitionen auf. | M | Viz
138 | RAG-Recall-Selbsttest — Golden-Fragen mit bekannter Quell-Notiz: findet der Ranker sie? Score als Verlauf. | M | Viz
139 | Konfidenz-vs-Korrektheit — Streudiagramm aus Selbsteinschätzung und Nutzer-Feedback; entlarvt Überheblichkeit des Modells. | M | Viz
140 | Stimmungs-Verlauf der Chats — lokale Wortlisten-Analyse der eigenen Nachrichten über Wochen (nie ans Modell). | M | Viz
141 | KI-Anteil-Diff — in KI-mitgeschriebenen Notizen farblich: was stammt vom Modell, was von dir. | M | Viz
142 | Prompt-Länge-vs-Qualität — zeigt ab welcher Länge deine Prompts bessere Feedback-Werte bekommen. | S | Viz
143 | Automations-Abhängigkeits-Graph — welche Automation welche Daten liest/schreibt; findet Kollisionen. | M | Viz
144 | Modell-Galerie — Steckbrief-Karten mit Live-Statistiken (Nutzung/Kosten/Feedback) als Grid. | S | Viz
145 | Quellen-Kreis — pro Antwort: Anteil eigene Notizen vs. Web vs. reines Modellwissen. | M | Viz
146 | Wochen-Digest-Infografik — der KI-Wochenrückblick als generiertes Canvas-Bild zum Abspeichern. | M | Viz
147 | Skill-Erfolgsstatistik — welche RED-MAX-Vorlagen wie oft zu übernommenen Ergebnissen führen. | S | Viz
148 | Ops-Budget-Balken im Header — dezenter Monats-Fortschrittsbalken, immer sichtbar, klickbar zu RED Ops. | S | Viz
149 | Lokal-vs-Cloud-Doppelchart — Kosten und Latenz von Ollama/WebLLM gegen Cloud-Modelle im Vergleich. | S | Viz
150 | Graph-Overlay „KI-Spuren" — im Universum-Graph glühen Knoten, die die KI kürzlich zitiert hat. | M | Viz

## 4. 3D & Animation (151–200)

151 | Agenten-Orbit — die 10 Agenten als Planeten um einen RED-Kern, Größe = Nutzungshäufigkeit, Klick öffnet Chat. | M | 3D
152 | Denk-Partikelstrom — während des Streamings fließen Partikel vom Kontext-Panel in die entstehende Antwort. | M | 3D
153 | Kontext-Einzug — gewählte Notizen fliegen als Mini-Karten sichtbar in die Anfrage hinein (macht RAG greifbar). | M | 3D
154 | Trust-Aufstiegs-Zeremonie — kurze Animation, wenn eine Automation watch→queue→auto aufsteigt. | S | 3D
155 | Memory-Galaxie — Langzeit-Fakten als Sternenfeld im Universum-Stil (vorhandene Canvas-Engine wiederverwenden). | M | 3D
156 | Token-Fluss-Ader [Transfer] — das Atlas-Licht-Fluss-Muster als animierte Leitung vom Chat zum Ops-Zähler. | S | 3D
157 | Agenten-Blick — Agent-Avatar „liest" die entstehende Antwort mit, Augen folgen dem Streaming-Cursor. | S | 3D
158 | MAX-Fließband — RED-MAX-Run als 3D-Fließband: Schritte wandern durch Plan→Build→Verify-Stationen. | L | 3D
159 | CEO-Rundtisch — ATLAS/VAULT/ORION als drei Avatare am Tisch, Ampel-Aura je Urteil, Sprechreihenfolge animiert. | M | 3D
160 | Antwort-Kondensation — fertige Antworten materialisieren als Glas-Karte aus Nebel (wow-Baukasten). | S | 3D
161 | Riss-Effekt bei 🔴 — Verifier-Blockade zeigt einen kurzen Glas-Riss über der abgelehnten Aktion. | S | 3D
162 | Chat-Parallax-Tiefe — ältere Nachrichten treten optisch in die Tiefe zurück (--tiefe-Variablen wiederverwenden). | S | 3D
163 | Voice-Orb — pulsierender 3D-Orb visualisiert Mikrofonpegel bei Sprach-Eingabe. | M | 3D
164 | Kontext-Sphäre — angepinnte Quellen umkreisen das Eingabefeld als kleine Monde. | M | 3D
165 | Provider-Warp — Modellwechsel mit kurzem Warp-Übergang, Farbe = Provider-Identität. | S | 3D
166 | Agenten-Boot-Sequenz — beim ersten App-Start des Tages „erwachen" die Agenten nacheinander (1×, abschaltbar). | S | 3D
167 | Tilt-Modellkarten — Modell-Steckbriefe als TiltCards mit Glow je Provider-Farbe (vorhandene Komponente). | S | 3D
168 | Conductor-Uhrwerk — beim Tick drehen sich sichtbar Zahnräder, jedes Rad = eine geprüfte Automation. | M | 3D
169 | Gedanken-Bläschen — Zwischenschritte (Plan wird gezogen, JSON repariert) steigen als kleine Blasen auf. | S | 3D
170 | Partikel-Sanduhr — Wartezeit bei langen Anfragen als rieselnde Partikel statt totem Spinner. | S | 3D
171 | Verify-Konfetti — dezenter Partikel-Puls, wenn ein MAX-Schritt die Verifikation besteht. | S | 3D
172 | Themen-Aurora — der Chat-Hintergrund (AuroraBackground) färbt sich subtil nach erkanntem Gesprächsthema. | M | 3D
173 | Agenten-Atmen — Idle-Animationen: Avatare atmen ruhig, aktiver Agent leuchtet minimal. | S | 3D
174 | 3D-Werkzeugkasten — verfügbare Tools (Rechner/Kalender/DB) als greifbare Objekte, Nutzung hebt sie kurz an. | M | 3D
175 | Streaming-Glow — der zuletzt geschriebene Satz trägt einen wandernden Glanz, der mit dem Cursor läuft. | S | 3D
176 | Ops-Münzfall — pro API-Aufruf fällt eine Münze in den Ops-Tresor, Stapelhöhe = Monatskosten. | M | 3D
177 | Verifier-Scan-Schild — vor der Freigabe läuft eine Scan-Linie über den Inhalt, Schild schließt sich bei OK. | S | 3D
178 | Memory-Verschmelzung — bei der Gedächtnis-Verdichtung verschmelzen Fakten-Sterne sichtbar zu helleren. | M | 3D
179 | Plan-Stempel — Plan-Genehmigung mit sattem Stempel-Effekt inkl. haptischem Feedback auf Mobile. | S | 3D
180 | Agenten-Staffellauf — bei Handoffs übergibt der alte Agent einen Licht-Stab an den neuen. | S | 3D
181 | Quellen-Portal — Klick auf ein Zitat öffnet die Notiz durch einen kurzen Portal-Übergang. | S | 3D
182 | Chat-Raum-Tageszeit — der Chat-Hintergrund folgt der echten Uhrzeit (Morgenlicht/Abendglut, data-tageszeit nutzen). | S | 3D
183 | Fehler-Kristalle — Fehlerklassen als unterschiedlich geformte Splitter im Fehler-Panel, Zusammensetzen = gelöst. | M | 3D
184 | Twin-DNA-Lader — Anfragen an den Twin laden mit rotierender Doppelhelix statt Spinner. | S | 3D
185 | Reduced-Motion-Zwilling — jede AI-Animation bekommt eine definierte statische Ersatzdarstellung (systematisch, nicht ad hoc). | M | 3D
186 | Ton-Aura — Agenten-Avatar färbt sich nach Antwort-Tonalität (sachlich blau, warnend amber). | S | 3D
187 | Queue-Regal — RED-MAX-Queue als 3D-Regal, Aufgaben als Kisten, Ziehen = Priorisieren. | M | 3D
188 | Zitat-Kamerafahrt — „Im Universum zeigen" fliegt die Graph-Kamera zum zitierten Knoten (fliegeZu wiederverwenden). | S | 3D
189 | Sidecar-Hologramme — verbundene Sidecars als flackernde Hologramm-Konsolen, Ausfall = Flackern stärker. | M | 3D
190 | Antwort-Origami — sehr lange Antworten falten sich abschnittsweise auf statt als Textwand zu erscheinen. | M | 3D
191 | Lösch-Sog — gelöschte Chats werden sichtbar in den Papierkorb gesogen (bestätigt die Wiederherstellbarkeit). | S | 3D
192 | Trust-Baum — der Trust-Ledger als wachsender Baum: Äste = Automationen, Blätter = erfolgreiche Läufe. | M | 3D
193 | Duell-Splitscreen — Zweitmeinungs-Modus als Splitscreen mit Energie-Balken je Modell während des Streamings. | M | 3D
194 | Schallwellen-Raum — bei Diktat breiten sich Wellenringe vom Mikro-Symbol über die Szene aus. | S | 3D
195 | Conductor-Sonnenaufgang — der Morgen-Tick beginnt mit einem 2-Sekunden-Sonnenaufgang überm Dashboard. | S | 3D
196 | Token-Zoom — Zoom-Geste im Chat: Nachricht → Sätze → Wörter mit Token-Grenzen (macht Tokens begreifbar). | L | 3D
197 | Agenten-Signaturen [Transfer] — jede Persona bekommt eine eigene SIGNATUR_ART-Partikelsignatur im Chat-Kopf. | S | 3D
198 | Erkenntnisblitz — findet Discover/Twin eine starke Verbindung, pulsiert das Gargantua-Element einmal. | S | 3D
199 | VAULT-Schutzschirm — Visualisierung des Privat-Ausschlusses: VAULT spannt einen Schirm über Tabu-Bereiche im Datenfluss-Bild. | M | 3D
200 | Run-Abspann — nach einem RED-MAX-Run eine kurze Kamerafahrt über alle geänderten Dateien wie ein Filmabspann. | M | 3D

## 5. Gamification (201–250)

201 | KI-Führerschein — Tutorial-Quests (erster Chat, erstes Gate, erster Verifier) mit Abzeichen und Abschlussprüfung. | M | Game
202 | Prompt-Meister-XP — XP für Prompts, die im Eval-Harness gut abschneiden; Level schalten Profi-Optionen frei. | M | Game
203 | Spar-Challenge — eine Woche unter Token-Budget bleiben, Fortschrittsbalken aus RED-Ops-Daten. | S | Game
204 | Agenten-Freundschafts-Level — jeder Agent levelt mit sinnvoller Nutzung, hohe Level = persönlichere Begrüßungen. | M | Game
205 | Verifikations-Streak — Tage ohne 🔴-Blockade als Serie; belohnt saubere Automations-Pflege. | S | Game
206 | Halluzinations-Jäger — gemeldete Falschantworten geben Punkte und füttern gleichzeitig den Halluzinations-Tracker. | S | Game
207 | Automations-Gärtner — jede Automation ist eine Pflanze, die mit erfolgreichen Läufen wächst und bei Fehlern welkt. | M | Game
208 | Tages-Frage der KI — eine clevere Frage pro Tag aus den eigenen Daten („Wie hieß der Kunde von Dienstag?"). | S | Game
209 | Mensch-vs-Modell-Quiz — dasselbe Quiz für dich und das Modell; schlage die KI in deinem Fachgebiet. | M | Game
210 | Trust-Ränge — Bronze/Silber/Gold-Rang je Automation statt nur Tier-Wörtern, mit Rang-Emblemen. | S | Game
211 | Prompt-Golf — dieselbe Aufgabe mit möglichst kurzem Prompt lösen, Eval entscheidet ob's noch reicht. | M | Game
212 | Wissens-Schnitzeljagd — die KI stellt eine Frage, deren Antwort in deinen eigenen Notizen versteckt ist. | M | Game
213 | Modell-Sammelkarten — jedes genutzte Modell schaltet eine Sammelkarte mit Stats frei (Steckbriefe als Deck). | S | Game
214 | Wochen-Boss — eine große Aufgabe pro Woche gemeinsam mit der KI lösen; Abschluss gibt ein Boss-Emblem. | M | Game
215 | Feedback-Punkte — jedes 👍/👎 gibt einen Punkt; macht das Training der Personalisierung zur Gewohnheit. | S | Game
216 | Combo-Ketten — Chat→Notiz→Karte→gelernt in einer Sitzung = Combo mit Multiplikator-Anzeige. | M | Game
217 | Effizienz-Sterne — Aufgabe unter Token-Schätzung gelöst = 3 Sterne; belohnt präzise Prompts. | S | Game
218 | Agenten-Haustier — kleiner Pixel-Begleiter, der mit sinnvoller (nicht bloß häufiger) KI-Nutzung wächst. | M | Game
219 | Wochen-Logikrätsel — ORION stellt jeden Montag ein Logikrätsel; Lösung gibt XP, Tipps kosten Punkte. | S | Game
220 | Erst-Nutzungs-Achievements — Abzeichen für erste Tool-Nutzung, erstes Vision-Foto, ersten Offline-Chat usw. | S | Game
221 | KI-Bingo — Monatskarte mit 25 Nutzungsarten (Dossier, Dry-Run, Zweitmeinung …); Reihen geben Boni. | S | Game
222 | Kosten-Schätzspiel — vor dem Senden Token-Kosten tippen; nahe Schätzung = Punkte, schult Kostengefühl. | S | Game
223 | Turing-Minispiel — zwei Antworten, eine vom billigen, eine vom teuren Modell: erkennst du den Unterschied? | M | Game
224 | Lern-Wette — die KI wettet (aus FSRS-Daten), welche Karte du vergisst; Gegenbeweis gibt Bonus-XP. | M | Game
225 | Rezept-Puzzles — vorgegebene Automations-Ziele im Wenn-Dann-Builder nachbauen; Lernpfad für Automatisierung. | M | Game
226 | Streak-Schutz-Quest — Joker nur gegen eine kleine KI-gestellte Aufgabe statt gratis; hält Joker wertvoll. | S | Game
227 | Titel-System — verdiente Titel wie „Kontext-Flüsterer" oder „Verifier-Wächter" im Profil. | S | Game
228 | Saison-Herausforderungen — Quartals-Themen (Herbst = Ordnung: 30 Inbox-Notizen sortieren) mit Saisonabzeichen. | M | Game
229 | Skill-Weltkarte — KI-Fähigkeiten (RAG, Tools, Automationen, Voice) als Reisekarte mit freigeschalteten Regionen. | M | Game
230 | Fehler-Friedhof — jeder behobene 🔴-Fall bekommt einen Grabstein mit Epitaph; macht Fehlerkultur leicht. | S | Game
231 | Speedrun-Modus — definierte Aufgabe („Termin + Notiz + Karte aus diesem Text") auf Zeit mit KI-Hilfe. | S | Game
232 | Prompt-Battle gegen dich selbst — neue Prompt-Version tritt gegen die alte an, Eval-Score kürt den Sieger. | M | Game
233 | Rätsel-Verlies — mehrstufiges Text-Adventure, das ein Agent aus deinen Lernthemen generiert. | L | Game
234 | Mentor-Punkte — beantwortete sokratische Fragen des Mentor-Moduls geben Reflexions-XP. | S | Game
235 | KI-Abstinenz-Abzeichen — bewusst eine Aufgabe OHNE KI lösen und dokumentieren; belohnt Selbstdenken. | S | Game
236 | Überraschungs-Eier — seltene, harmlose Eastereggs in Antworten (1 % Chance), Sammelliste im Profil. | S | Game
237 | Twin-Wochenziel — gemeinsames Ziel mit dem Digital Twin; er liefert Analyse, du die Taten, beide leveln. | M | Game
238 | Kosten-Tycoon — Ops als Wirtschafts-Minispiel: virtuelles Budget klug auf Modelle verteilen, Score = Ergebnis/CHF. | M | Game
239 | Wächter-Spiel — du bewertest KI-Antworten vor dem Verifier; Übereinstimmung mit ihm gibt Punkte, schult den Blick. | M | Game
240 | Bereichs-Level — „Lexis-KI Stufe 5", „Finanz-KI Stufe 3": je Bereich eigener Fortschritt aus Nutzung+Feedback. | M | Game
241 | Tages-Combo-Multiplikator — mehrere KI-Werkzeuge sinnvoll an einem Tag kombiniert = steigender Multiplikator. | S | Game
242 | Agenten-Quests — Story-Aufträge („ORION braucht 3 Quellen zu X"), die echte Recherche-Arbeit rahmen. | M | Game
243 | Wort-Jagd [Transfer] — die KI versteckt das Kurmancî-Wort des Tages natürlich in einer Antwort; Finden zählt für Lexis. | S | Game
244 | Geräte-Bestenliste — lokale Highscores über die eigenen Profile/Geräte (Import-Merge), kein Server. | M | Game
245 | Glücks-Prompt — Zufallsaufgabe aus deinen offenen Baustellen mit Bonus-XP; bricht Routine auf. | S | Game
246 | Endgegner-Prüfung — je Fach ein „Boss-Examen" vom Prüfer-Agenten mit Lebensbalken und Phasen. | M | Game
247 | Baumeister-Abzeichen — Embleme für RED-MAX-Meilensteine (erster Run, erster PR, 10 saubere Verifies). | S | Game
248 | Wissens-Tamagotchi [Transfer] — die RAG-Abdeckungs-Karte als Kreatur: gepflegte Bereiche = gesundes Tier. | M | Game
249 | Reflexions-Roulette — die KI zieht eine zufällige alte Notiz und stellt genau eine gute Frage dazu. | S | Game
250 | Jahres-Spielfilm — die KI-Jahresstatistik als spielbare Show mit Etappen, Erfolgen und einem Finale. | M | Game

## 6. Elektriker-/Azubi-Bezug (251–300)

251 | NIN-Tagesfrage — jeden Morgen eine Prüfungsfrage aus der eigenen NIN-Wissensbasis mit erklärter Lösung. | M | Elektro
252 | Baustellenfoto→Hinweisliste — Foto der Installation → Vision listet auffällige Punkte (klar gelabelt: ersetzt KEINE Kontrolle). | L | Elektro
253 | Schaltplan-Erklärer — Foto eines Schemas → KI erklärt Aufbau, Bauteile und Signalweg Schritt für Schritt. | M | Elektro
254 | Querschnitts-Rechner — deterministisches Tool für Leitungsquerschnitt, die KI erklärt nur den Rechenweg. | M | Elektro
255 | Spannungsfall-Tool — Länge/Last/Querschnitt eingeben, exakte Rechnung + KI-Erklärung mit NIN-Bezug. | M | Elektro
256 | Noten-Coach — schwaches Fach aus den Schulnoten erkannt → konkreter 2-Wochen-Aufholplan mit Recall-Anbindung. | M | Elektro
257 | LAP-Simulator — Prüfer-Persona führt realistische Fachgespräche mit Nachfragen, Bewertung nach Kriterienraster. | L | Elektro
258 | Fachjargon-Übersetzer — „Was meint der Monteur mit X?" — Baustellenslang ↔ Fachsprache ↔ einfache Erklärung. | S | Elektro
259 | Materialliste aus Auftrag — Auftragstext einfügen → strukturierte Materialliste als Entwurf für die Einkaufsliste. | M | Elektro
260 | Bauteil-Erkennung — Foto von FI/LS/Schütz → Typ, Funktion und typische Anschlussfehler erklärt. | L | Elektro
261 | Sprach-Lehrjournal — nach Feierabend 60 Sekunden diktieren → Whisper → formatierter Lehrjournal-Eintrag (Gate). | M | Elektro
262 | Sicherheits-Briefing — vor neuem Baustellentyp ein kurzes, generiertes Gefahren-Briefing aus der Wissensbasis. | M | Elektro
263 | NIN-Kapitel-Lotse — Frage eingeben → KI nennt das passende NIN-Kapitel als Wegweiser (kein Volltext-Abdruck). | M | Elektro
264 | Störungs-Simulator — die KI spielt eine defekte Anlage; du stellst Messfragen, sie antwortet mit Werten, bis du den Fehler findest. | L | Elektro
265 | Drehstrom-Coach — Stern/Dreieck, Phasenverschiebung und Leistung mit generierten Canvas-Zeigerbildern erklärt. | M | Elektro
266 | Leiterfarben-Quiz — schnelles Farbcode-Quiz (auch Altinstallationen) für die Wartezeit im Bus. | S | Elektro
267 | Mess-Diktat — Messwerte einsprechen („L1 231 Volt…") → strukturierte Protokolltabelle zum Prüfen. | M | Elektro
268 | Berichts-Formulierer — Stichworte vom Tag → normgerecht formulierter Arbeitsbericht als Entwurf. | S | Elektro
269 | üK-Dossier — vor jedem überbetrieblichen Kurs ein Vorbereitungs-Dossier aus Lernkarten + eigenen Notizen. | M | Elektro
270 | Werkzeugkoffer-Check — Foto vom offenen Koffer → Vision vergleicht mit Inventar-Soll-Liste, meldet Fehlendes. | L | Elektro
271 | Selektivitäts-Erklärer — Vorsicherung/Nachsicherung eingeben → Erklärung mit durchgerechnetem Beispiel. | M | Elektro
272 | Schutzarten-Coach — IP-Codes als Spaced-Repetition-Serie mit Alltagsbeispielen („Warum IP44 im Bad-Bereich 2?"). | S | Elektro
273 | Erdungs-Bildkarten — Potenzialausgleich/Erdung als generierte Schema-Skizzen mit Schritt-Erklärung. | M | Elektro
274 | Formel-Schrittrechner — Formel wählen, Werte eingeben → jeder Umformungsschritt einzeln erklärt (deterministisch gerechnet). | M | Elektro
275 | Zeit-Schätzhilfe — Installationsaufgabe beschreiben → Zeitschätzung aus den EIGENEN bisherigen Journal-Daten. | M | Elektro
276 | Kabeltyp-Berater — Einsatzort/Umgebung beschreiben → Kabeltyp-Empfehlung mit Begründung und NIN-Hinweis. | M | Elektro
277 | Vorher/Nachher-Bericht — zwei Fotos → KI schreibt den Doku-Absatz für die Baustellendokumentation. | M | Elektro
278 | Fragen-Schutzraum — „dumme Fragen"-Chat ohne Bewertung; gute Fragen werden automatisch zu Lernkarten (Gate). | S | Elektro
279 | Prüfungsangst-Coach — Kombination aus Atemübung, Erwartungsmanagement und dosierten Simulationsfragen vor der LAP. | M | Elektro
280 | Tabellenbuch-Navigator — „Wo finde ich Umrechnung X?" → Kapitel-/Seitenlogik des Tabellenbuchs als Wegweiser. | M | Elektro
281 | Normen-Merker — selbst gepflegte Liste von Norm-Änderungen, die KI fragt sie in Abständen aktiv ab. | S | Elektro
282 | Baustellen-Vokabeltrainer — CH-Fachbegriffe → Kurmancî-Brücke über Lexis; verbindet Beruf und Muttersprache. | M | Elektro
283 | Zeichnungs-Feedback — Foto der eigenen Übungs-Schemazeichnung → konkrete Verbesserungshinweise. | L | Elektro
284 | Motor-Anschluss-Coach — Stern-Dreieck-Anlauf interaktiv: Klemmbrett-Grafik, KI fragt jeden Schritt ab. | M | Elektro
285 | Fehlerstrom-Aufgaben — Generator für Rechenbeispiele zu FI-Auslösung mit gestaffeltem Schwierigkeitsgrad. | M | Elektro
286 | Lehrjahr-Radar — Soll-Kompetenzen je Lehrjahr als Checkliste, die KI fragt Lücken gezielt ab. | M | Elektro
287 | Heft-Foto→Merkblatt — Berufsschulheft fotografieren → Vision extrahiert Kernpunkte → Merkblatt + Karten-Vorschläge. | L | Elektro
288 | Sicherheitszeichen-Quiz — Foto-basiertes Quiz zu Warn-/Gebotszeichen aus dem eigenen Foto-Bestand. | S | Elektro
289 | Kundengespräch-Simulator — KI als ungeduldiger Kunde; trainiert Erklären ohne Fachchinesisch. | M | Elektro
290 | Offerte-Entwurf — Material + geschätzte Zeit → Kostenschätzungs-Entwurf mit CH-üblichen Positionen (nur Entwurf). | M | Elektro
291 | Schaltungs-Verhalten — Wechsel-/Kreuzschaltung beschreiben → KI erklärt Lampenzustand je Schalterstellung, fragt zurück. | M | Elektro
292 | Arbeitssicherheits-Frage — tägliche SUVA/BauAV-Frage aus der eigenen Wissensbasis, Streak-fähig. | M | Elektro
293 | Material-Zähler — Foto der Abzweigdose → Vision zählt Klemmen/Adern für den Materialrapport (Schätzhilfe). | L | Elektro
294 | Beleuchtungs-Rechner — Raummaße + Nutzung → Lumen-Bedarf deterministisch, Leuchten-Vorschlag von der KI. | M | Elektro
295 | Lehrbetriebs-Glossar — firmenspezifische Begriffe/Abläufe als eigene RAG-Quelle, damit Antworten zur Firma passen. | S | Elektro
296 | Journal→Lernthemen-Verknüpfer — Lehrjournal-Einträge werden automatisch mit passenden Lern-Graph-Knoten verlinkt (Gate). | M | Elektro
297 | Multimeter-Ablese-Hilfe — Foto der Anzeige → Wert + Einheit erkannt und ins Messprotokoll übernommen (Gate). | L | Elektro
298 | LAP-Countdown-Coach — kombiniert Prüfungstermin, fällige Recall-Karten und Schwächen-Analyse zu einem Tages-Pensum. | M | Elektro
299 | Semester-Selbstreflexion — Entwurf des Ausbildungsberichts aus dem eigenen Journal (nur Entwurf, du redigierst). | M | Elektro
300 | Elektro-Lernpfad-Generator — Ziel wie „Selektivität verstehen" → Graph-Knoten + Karten + Quiz in einem Vorschlagspaket (Gate). | L | Elektro

## 7. Offline/PWA (301–350)

301 | WebLLM-Fallback — kleines Modell (Phi/Gemma) via WebGPU im Browser als echte Offline-KI ohne jede Cloud. | L | PWA
302 | Ehrliche Offline-Degradation — ohne Netz zeigt der Chat klar, was noch geht (Regeln/Lokal) und was nicht (Cloud). | S | PWA
303 | Anfrage-Outbox — offline gestellte Fragen werden gepuffert und bei Netz automatisch gesendet, Antworten landen im Chat. | M | PWA
304 | Embedding-Cache — lokale Embeddings einmal rechnen, in IndexedDB persistieren, inkrementell aktualisieren. | M | PWA
305 | Whisper-WASM — kurze Diktate komplett offline im Browser transkribieren (tiny-Modell, ehrlich zur Qualität). | L | PWA
306 | Offline-Vorlesen — Antworten via SpeechSynthesis vorlesen; funktioniert ohne Netz und ohne Sidecar. | S | PWA
307 | Modell-Download-Manager — WebLLM/Whisper-Gewichte mit Fortschritt, Pause und Speicher-Budget verwalten. | M | PWA
308 | Tools offline-first — Rechner-, Kalender- und DB-Tools funktionieren garantiert ohne Netz (deterministisch). | S | PWA
309 | Ollama-Profil-Liste — mehrere Ollama-Endpunkte (Heim/Werkstatt) mit Health-Ping und Auto-Auswahl des erreichbaren. | M | PWA
310 | Offline-Eval — das Golden-Set läuft komplett lokal gegen WebLLM/Regeln; Qualitätssicherung ohne Kosten. | M | PWA
311 | Antwort-Cache — identische Frage mit identischem Kontext → gecachte Antwort mit „aus Cache"-Label und Refresh-Knopf. | M | PWA
312 | Nur-meine-Notizen-Modus — Offline-Chat, der ausschließlich aus lokalem RAG + WebLLM antwortet („nichts erfinden"). | M | PWA
313 | Netz-Qualitäts-Anpassung — bei langsamer Verbindung automatisch kleinere Modelle und kürzere Kontexte. | M | PWA
314 | Progressive Antworten — sofort ein lokaler Entwurf, die Cloud-Verfeinerung ersetzt ihn, sobald Netz da ist. | L | PWA
315 | Sidecar-Auftrags-Puffer — Aufträge an nicht erreichbare Sidecars werden gemerkt und bei Verbindung angeboten. | M | PWA
316 | Batterie-Schutz — der vorhandene Ultra-Spar-Modus deaktiviert lokale Inferenz automatisch (WebGPU frisst Akku). | S | PWA
317 | Quota-Wächter — vor Modell-Downloads storage.estimate prüfen und ehrlich warnen, was verdrängt würde. | S | PWA
318 | Regel-Karten-Generator — Karteikarten aus `Begriff: Erklärung`-Zeilen rein regelbasiert, null LLM nötig. | S | PWA
319 | Wortlisten-Tagging — Offline-Fallback fürs Auto-Tagging über kuratierte Wortlisten je Bereich. | S | PWA
320 | Baustellen-Modus — EIN Schalter: alles Lokale an, alles Cloud aus; gemacht für Funklöcher im Rohbau. | M | PWA
321 | Gewichts-Cache im SW — Modellgewichte versioniert über die Cache-API, Update nur auf Wunsch und im WLAN. | M | PWA
322 | Extraktive Zusammenfassung — TextRank-artige Offline-Zusammenfassung als LLM-freier Fallback. | M | PWA
323 | Outbox-Einsortierung — nachgeholte Antworten landen im richtigen Chat an der richtigen Stelle, klar markiert. | M | PWA
324 | Share-Target-Posteingang — via PWA-Share geteilte Texte/Fotos landen in einem KI-Posteingang zur Verarbeitung. | M | PWA
325 | Background-Sync-Outbox — wo verfügbar sendet die Outbox auch bei geschlossenem Tab (Progressive Enhancement). | M | PWA
326 | Lokale Prompt-Rechtschreibhilfe — Tippfehler-Korrektur aus eigenem Wortschatz, kein Cloud-Roundtrip. | M | PWA
327 | Offline-Selbstdiagnose — die Fehler-Taxonomie-Hilfe funktioniert ohne Netz (gebündelte Anleitungen). | S | PWA
328 | Wissenspakete — NIN-/Lernthemen als herunterladbare Assets, die das lokale RAG offline speisen. | M | PWA
329 | WLAN-only-Downloads — große Modell-Downloads nur im WLAN (Network Information API + manueller Override). | S | PWA
330 | Geräte-Fähigkeits-Check — WebGPU/RAM-Test mit ehrlicher Modell-Empfehlung („dein Handy schafft tiny, nicht base"). | S | PWA
331 | Offline-Wörterbuch im Chat — Wort-Lookups gegen das gebündelte Basis-Lexikon statt LLM (Kurmancî/Deutsch). | S | PWA
332 | Zwei-Stufen-Antwort — sofortige Regel-Antwort (Daten aus DB) + „Vertiefen mit KI"-Knopf, wenn Netz da ist. | M | PWA
333 | Offline-Sprachkommandos — feste Kommandos („neue Notiz", „Training starten") via Whisper-WASM erkannt. | L | PWA
334 | Prompt-Entwurfsmodus — offline Prompts schreiben, Kontext-Vorschau und Token-Schätzung lokal berechnet. | S | PWA
335 | App-Badge für Antworten — Badging-API zeigt fertige Outbox-Antworten am App-Icon. | S | PWA
336 | Lokale Kosten-Schätzung — Token/CHF-Schätzung (chars/4) überall vorab, ganz ohne Provider-Aufruf. | S | PWA
337 | KI-Rucksack — 1-Klick-Vorbereitung für eine Offline-Woche: Modelle, Wissenspakete, Wörterbücher komplett laden. | M | PWA
338 | Persistenter BM25-Index — Index in IndexedDB halten und inkrementell pflegen statt Neuaufbau bei jedem Boot. | M | PWA
339 | Offline-Quiz-Mischer [Transfer] — Quiz aus vorhandenen Karten deterministisch neu mischen statt online generieren. | S | PWA
340 | Wieder-online-Toast — „3 Anfragen in der Outbox — jetzt senden?" mit Kosten-Summe und Einzelauswahl. | S | PWA
341 | Vision-Vorprüfung lokal — Schärfe/Helligkeit/Größe eines Fotos lokal prüfen, bevor Tokens für Vision anfallen. | M | PWA
342 | Mobilfunk-Sparkontext — bei Mobilfunk automatisch reduzierter RAG-Kontext (einstellbar); spart Daten und Kosten. | S | PWA
343 | Gebündeltes KI-Handbuch — alle KI-Funktions-Anleitungen offline in der App (kein Doku-Fetch nötig). | S | PWA
344 | Cache-Gesundheitscheck — verwaiste KI-Caches (Embeddings alter Notizen, tote Modelle) finden und aufräumen. | M | PWA
345 | Offline-Privat-Wächter — der Privat-Leak-Scan läuft rein lokal und damit auch ohne Netz vollständig. | S | PWA
346 | Wake-Lock bei Inferenz — Bildschirm bleibt bei langer lokaler Inferenz an (Opt-in, mit Akku-Hinweis). | S | PWA
347 | Modell-Warmstart — WebLLM im Idle nach App-Boot vorladen (Opt-in), damit die erste Offline-Antwort schnell kommt. | M | PWA
348 | Lokal-Statistik in Ops — lokale Inferenz separat tracken: 0 CHF, aber Zeit und Akku sichtbar gemacht. | S | PWA
349 | Konfigurierbare Fallback-Kette — je Funktion festlegen: Cloud→Ollama→WebLLM→Regeln, mit Live-Anzeige der aktiven Stufe. | M | PWA
350 | Flugmodus-Testknopf — simuliert offline und zeigt in einer Checkliste, was noch funktioniert (QA für den Nutzer). | S | PWA

## 8. Sozial/Teilen (351–400)

351 | Prompt-Paket mit QR — Prompt-Sammlungen als JSON exportieren, QR-Code fürs schnelle Weitergeben in der Berufsschule. | S | Sozial
352 | Persona-Datei teilen — konfigurierte Agent-Personas (Name/Rolle/Stil, OHNE Verläufe) als Datei ex-/importieren. | S | Sozial
353 | Zitat-Bildkarte — markierte Chat-Passage als schön gestaltete Canvas-Bildkarte für Messenger. | M | Sozial
354 | Quiz-Pakete — KI-generierte Quizze als Datei exportieren, Mitlernende importieren duplikatsicher. | M | Sozial
355 | Familien-Personas — zweites Persona-Set mit eigenem Ton für Partnerin/Familie am selben Gerät (getrennte Verläufe). | M | Sozial
356 | Duell-Ergebnis-Vergleich — Lern-Duell-Resultate als Datei tauschen, Import zeigt Gegenüberstellung. | M | Sozial
357 | Web-Share für KI-Ergebnisse — Teilen-Knopf an Antworten/Merkblättern nutzt den System-Share-Dialog. | S | Sozial
358 | Automations-Empfehlungskarte — „Diese Automation nutze ich"-Bild mit eingebettetem Rezept-JSON zum Nachbauen. | M | Sozial
359 | Lerngruppen-Paket — Karten + Quiz + Prompts zu einem Thema als EINE Datei für die Berufsschul-Gruppe. | M | Sozial
360 | Anonymisierungs-Assistent — vor jedem Export ersetzt die KI Namen/Orte/Firmen durch Platzhalter (mit Vorschau). | M | Sozial
361 | Peer-Review-Runde — Notiz + KI-Feedback exportieren, Kollege ergänzt, Re-Import zeigt alle Anmerkungen als Diff. | M | Sozial
362 | Elektriker-Starter-Paket — kuratierte Azubi-Prompts (Journal, NIN, Berichte) als weitergebbare Standard-Datei. | S | Sozial
363 | Geräte-Übergabe per Datei — Chat-Kontext-Snapshot exportieren und auf dem zweiten eigenen Gerät nahtlos weitermachen. | M | Sozial
364 | Signierte Pakete — Prüfsummen an allen Import-Dateien; manipulierte oder kaputte Pakete werden abgewiesen. | M | Sozial
365 | Import-Vorschau mit Diff — vor jedem Import: was kommt rein, was kollidiert, was wird übersprungen. | M | Sozial
366 | Geschenk-Quiz — personalisiertes Quiz über gemeinsame Erinnerungen generieren und als Datei/Link-Karte verschenken. | M | Sozial
367 | Duell-Codes — 6-stelliger Seed erzeugt auf zwei Geräten deterministisch dasselbe Quiz; Duell ganz ohne Netz. | M | Sozial
368 | Setup-Steckbrief — „Mein KI-Setup" (Provider/Modelle/Automationen, garantiert ohne Keys) als teilbare Übersicht. | S | Sozial
369 | Lehrmeister-Export — KI-Zusammenfassung des Lernfortschritts als sauberes Dokument für das Ausbildungsgespräch. | M | Sozial
370 | Familien-Sprachpaket — Lexis-Wörter + KI-Erklärkarten für kurdischsprachige Familienmitglieder exportieren. | M | Sozial
371 | Fragen-Postfach — Fragen-Datei von Kollegen importieren, mit KI-Unterstützung beantworten, Antwort-Datei zurückgeben. | M | Sozial
372 | Vokabel-Merge — gemeinsames Vokabelpaket mit Versionsständen, Import führt additiv und duplikatsicher zusammen. | M | Sozial
373 | Chat-Replay-Datei — Verlauf als abspielbare Demo exportieren (für „schau, so ging das"-Momente). | M | Sozial
374 | Sidecar-Mitbenutzung — Config-Export + Anleitung, damit ein Freund denselben selbst gehosteten Sidecar anbindet. | S | Sozial
375 | Erklär-Karte — „Erklär's meiner Mutter": KI-Erklärung als große, schön gesetzte Bild-Karte zum Verschicken. | S | Sozial
376 | Team-Journal-Merge — Baustellen-Journal-Exportformat, das Kollegen-Importe per ID dedupliziert zusammenführt. | M | Sozial
377 | Wander-Sticker — Reaktions-Sticker auf importierten Inhalten wandern beim Re-Export mit (asynchrones Feedback). | M | Sozial
378 | Mentor-Modus — Fragen eines jüngeren Azubis importieren; KI schlägt Antworten vor, der Mensch entscheidet und signiert. | M | Sozial
379 | Eval-Scores im Paket — Prompt-Pakete tragen ihre Golden-Set-Scores mit; Empfänger sieht Qualität vor dem Import. | S | Sozial
380 | Familien-Quiz-Moderator [Transfer] — das FamilienQuiz bekommt einen KI-Moderator, der Fragen aus gemeinsamen Interessen zieht. | M | Sozial
381 | Gesprächs-Spickzettel — vor einem Treffen fasst die KI gemeinsame Themen mit dem Kontakt zusammen (bleibt lokal, nur für dich). | M | Sozial
382 | Geteilte Leseliste — Reader-Texte + KI-Verständnisfragen als Paket für Mitlernende. | M | Sozial
383 | Sprachnachricht→Textkarte — Whisper-Transkript einer Sprachnotiz als formatierte Karte zum Weiterleiten. | S | Sozial
384 | Baustellen-Übergabeprotokoll — KI generiert aus dem Journal ein Übergabe-Dokument für den nächsten Monteur (druckbar). | M | Sozial
385 | Eigengeräte-Sync-Paket — KI-Einstellungen (ohne Keys!) als Datei zwischen den eigenen Geräten abgleichen. | M | Sozial
386 | Klassen-Rangliste per Merge — Opt-in-Bestenliste über Datei-Austausch mit Pseudonymen, kein Server nötig. | M | Sozial
387 | Wunschzettel-Karte — Geschenkideen-Beratung mündet in eine teilbare Wunschzettel-Bildkarte. | S | Sozial
388 | Feedback-Sammler — Frage-Formular als MD exportieren, Antworten importieren, KI aggregiert die Rückmeldungen. | M | Sozial
389 | Bewerbungs-Paket — KI-gestützte Lebenslauf-/Motivationsschreiben-Entwürfe als Export für die Stellensuche nach der Lehre. | M | Sozial
390 | Diskussions-Dossier — Pro/Contra-Aufbereitung eines Familienthemas als neutrales Handout zum Ausdrucken. | S | Sozial
391 | Kontext-Meme-Generator — Canvas-Memes mit eigenem Insider-Kontext, KI schlägt die Bildunterschrift vor. | M | Sozial
392 | Kollegen-Onboarding-Tour — „RED in 10 Minuten" als Datei mit KI-Begleittexten für neugierige Kollegen. | M | Sozial
393 | Gruppen-Challenge-Start — 30-Tage-Challenge als Datei verteilen; alle starten synchron, Vergleich per Re-Import. | M | Sozial
394 | Jahres-Poster — die KI-Jahresstatistik als hochauflösendes Canvas-Poster für Social Media oder die Wand. | M | Sozial
395 | Fragen-Kalender — exportierbarer Wochen-Fragenplan für die Lerngruppe (jeden Tag eine LAP-Frage). | S | Sozial
396 | Übersetzungs-Brücke — Nachricht auf Deutsch diktieren, geprüfte Kurmancî-Fassung teilen (Familie im Ausland). | M | Sozial
397 | Werkstatt-Wand-QR — Checklisten-Karte drucken; QR-Code öffnet die zugehörige Notiz als Deep-Link in RED. | S | Sozial
398 | Ausbilder-Ampelkarte — freigegebener Lernstand als kompakte Ampel-Übersicht für den Berufsbildner (nur explizit Freigegebenes). | M | Sozial
399 | Graph-Ausschnitt teilen — Teilgraph des Wissensgraphen als Datei; Import merged additiv mit Präfix-IDs. | M | Sozial
400 | Dankeskarten-Generator — KI formuliert, Canvas gestaltet; persönliche Dankeskarte in 30 Sekunden. | S | Sozial

## 9. Barrierefreiheit/Komfort (401–450)

401 | Vorlese-Modus mit Highlight — Antworten satzweise vorlesen, der aktuelle Satz wird mitmarkiert. | M | Komfort
402 | Diktat-Knopf überall — Mikrofon-Symbol an JEDEM KI-Eingabefeld, nicht nur im Haupt-Chat. | M | Komfort
403 | Einfache-Sprache-Schalter — jede Antwort auf Wunsch in kurzen Sätzen ohne Fachwörter neu formuliert. | S | Komfort
404 | Chat-Schriftregler — Schriftgröße nur für den Chat separat einstellbar und persistiert. | S | Komfort
405 | Tastatur-Vollsteuerung — Chat komplett ohne Maus: Navigation, Kopieren, Regenerieren, Aktionen per Kürzel. | M | Komfort
406 | Höfliches aria-live — Streaming für Screenreader absatzweise ankündigen statt Token-Geflacker. | M | Komfort
407 | Kontrast-Wächter — Agenten-/Provider-Farben werden automatisch auf WCAG-Kontrast geprüft und korrigiert. | S | Komfort
408 | Ein-Hand-Modus — Chat-Eingabe und Hauptaktionen in Daumen-Reichweite am unteren Rand (Baustellen-Alltag). | M | Komfort
409 | Kurzantwort-Standard — globale Einstellung „max. 3 Sätze, außer ich frage nach mehr". | S | Komfort
410 | Antwort-Lesezeichen — Position in langen Antworten merken und später genau dort weiterlesen. | S | Komfort
411 | Antwort-Gliederung — lange Antworten bekommen automatisch eine klickbare Sprungmarken-Navigation. | M | Komfort
412 | Lesefreundliche Schrift — Option auf legasthenie-freundliche Schrift und erhöhten Zeilenabstand im Chat. | S | Komfort
413 | Ampeln mit Symbolen — 🔴🟡🟢 überall zusätzlich mit Form-Symbolen (■▲●) für Farbenblinde. | S | Komfort
414 | Saubere Fokus-Fallen — alle KI-Dialoge (Gates, Bestätigungen) mit korrektem Fokus-Management und Escape. | M | Komfort
415 | Push-to-talk — Mikrofontaste gedrückt halten statt Toggle; verhindert versehentliche Dauer-Aufnahme. | S | Komfort
416 | Fertig-Haptik — dezente Vibration auf Mobile, wenn eine lange Antwort fertig ist (Opt-in). | S | Komfort
417 | Nicht-Stören-Fenster — KI-Proaktivität respektiert definierte Ruhezeiten (Schule, Nacht, Feierabend). | S | Komfort
418 | Jargon-Tooltips — Begriffe wie Token, RAG, Kontextfenster überall mit 1-Satz-Erklärung per Tap. | S | Komfort
419 | Undo-Toast — nach JEDER übernommenen KI-Aktion 10 Sekunden „Rückgängig" direkt im Toast. | M | Komfort
420 | Lokale Prompt-Vervollständigung — Wortvorschläge beim Tippen aus den eigenen bisherigen Prompts. | M | Komfort
421 | Abend-Modus — nach 21 Uhr größere Schrift, wärmere Farben, kürzere Antworten (an data-tageszeit gekoppelt). | S | Komfort
422 | Merkzettel-Markierung — Textstellen in Antworten markieren → automatische Sammelnotiz „Aus KI-Antworten". | M | Komfort
423 | Stimm-Profile — Vorlesestimme/-tempo je Kontext (Lexis kurdisch, Antworten deutsch) über den VoiceService. | S | Komfort
424 | Absatz-Anker — nummerierte Absätze in Antworten („siehe 3.") für einfaches Referenzieren im Gespräch. | S | Komfort
425 | Kontext-Hilfe-Knopf — „?" in jedem Modul stellt die Frage automatisch MIT Modul-Kontext an die KI. | M | Komfort
426 | Formular-Ausfüllhilfe — KI schlägt Feldwerte aus dem Gesprächskontext vor, Tab übernimmt einzeln. | M | Komfort
427 | Zuletzt-Prompts-Chips — die letzten 5 verwendeten Prompts als Chips über dem Eingabefeld. | S | Komfort
428 | Kürzel-Expander — persönliche Abkürzungen („bs"→„Baustelle") werden beim Tippen expandiert. | S | Komfort
429 | TL;DR zuerst — bei Antworten über Schwellenlänge erscheint automatisch eine 2-Zeilen-Zusammenfassung obenauf. | S | Komfort
430 | Geführter Einsteiger-Modus — Schritt-für-Schritt-Assistent für die ersten 10 KI-Interaktionen mit Erklärungen. | M | Komfort
431 | Diktat→Struktur — gesprochener Fließtext wird automatisch in Absätze, Listen und Überschriften gegliedert. | M | Komfort
432 | Pausen-Erinnerung — nach 45 Minuten durchgehender KI-Session ein freundlicher Pausen-Hinweis. | S | Komfort
433 | Chat-Aufräum-Assistent — Vorschlag, inaktive Verläufe zu archivieren; Archiv bleibt durchsuchbar. | S | Komfort
434 | KI-UI auf Kurmancî — alle KI-Bedienelemente ins bestehende i18n-Wörterbuch aufnehmen (Immersion konsistent). | M | Komfort
435 | Regenerieren mit Diff — neue Antwort-Version zeigt farbig, was sich gegenüber der alten geändert hat. | M | Komfort
436 | Handschuh-Modus — extragroße Knöpfe und Klickziele für die Bedienung mit Arbeitshandschuhen. | S | Komfort
437 | Klartext-Fehler — jede Fehlermeldung in verständlichem Deutsch mit konkretem nächsten Schritt statt Fehlercode. | S | Komfort
438 | Scroll-Anker beim Streaming — wer hochscrollt, wird nicht vom nachwachsenden Text wieder heruntergerissen. | S | Komfort
439 | Doppel-Tipp-Bestätigung — destruktive KI-Aktionen auf Mobile brauchen zwei bewusste Tipps (gegen Wurstfinger). | S | Komfort
440 | Sitzungs-Wiederaufnahme — „Weiter, wo du warst": letzter Chat mit 2-Zeilen-Kontexterinnerung beim App-Start. | M | Komfort
441 | Frage-Merkliste — unterwegs Fragen sammeln, später gebündelt stellen; spart Kosten und schont den Fokus. | S | Komfort
442 | Chats in der Globalsuche — die systemweite Suche findet auch KI-Antworten und springt zur Stelle. | M | Komfort
443 | Auto-Alt-Texte — Vision beschreibt eigene Fotos als Alt-Text; macht die eigene Galerie screenreader-tauglich. | M | Komfort
444 | Ruhige-Hände-Modus — längere Toast-Zeiten, keine Hover-Pflicht, größere Abstände (Tremor-freundlich). | S | Komfort
445 | Druck-Layout — KI-Merkblätter und Antworten mit sauberem Print-CSS ausdrucken (fürs Werkstatt-Klemmbrett). | S | Komfort
446 | Lokale Zeitangaben — alle KI-Zeitangaben konsequent in lokaler Zeit mit Wochentag („Do, 14:00"). | S | Komfort
447 | Konzentrations-Chat — Vollbild-Chat ohne Sidebar und Widgets für fokussierte Sessions. | S | Komfort
448 | Fuzzy-Slash-Commands — /notzi findet /notiz; Tippfehler-Toleranz bei allen Befehlen. | S | Komfort
449 | Sprach-Chip pro Nachricht — DE/KU/EN-Chip am Eingabefeld erzwingt die Antwortsprache für genau diese Nachricht. | S | Komfort
450 | A11y-Selbsttest-Panel — Dev-Panel prüft KI-Oberflächen automatisch auf Kontrast, Alt-Texte und Fokus-Reihenfolge. | M | Komfort

## 10. „Verrückt aber geil" (451–500)

451 | Zeitreise-Chat — sprich mit deinem Ich von vor 6 Monaten; Kontext sind AUSSCHLIESSLICH Notizen von damals. | M | Wild
452 | Agenten-Talkshow — drei Agenten diskutieren dein Thema live, du wirfst als Publikum Zwischenrufe ein. | M | Wild
453 | KI-Gericht — Anwalt, Staatsanwalt und Richter verhandeln deine große Entscheidung in einem Verfahren mit Urteil. | M | Wild
454 | Paralleluniversum-Simulator — „Was wäre, wenn ich damals anders entschieden hätte?" als plausibles Szenario aus echten Daten. | M | Wild
455 | Traum-Protokoll — beim ersten Boot des Tages „träumt" RED drei absurde, aber echte Notiz-Verbindungen zusammen. | M | Wild
456 | Realm-NPCs — die Agenten laufen als Bewohner durch RED Realm und sprechen dich mit ihren echten Anliegen an. | L | Wild
457 | KI-Biograf — schreibt fortlaufend deine Autobiografie aus Journal und Notizen, ein Kapitel pro Quartal. | M | Wild
458 | Rap-Modus — jede Antwort auf Wunsch als Gedicht, Rap oder Balladenstrophe (Inhalt bleibt korrekt). | S | Wild
459 | Werkstatt-Radio — eine generierte Tages-„Radiosendung" aus deinen Daten, moderiert per TTS mit Jingles. | M | Wild
460 | Orakel-Modus — absichtlich kryptische Antworten in Rätselform, die dich zum Selberdenken zwingen. | S | Wild
461 | Doppelgänger-Test — der Twin beantwortet Fragen an deiner Stelle; du rätst, ob du genauso geantwortet hättest. | M | Wild
462 | Anti-Agent — eine Persona, die dir grundsätzlich widerspricht; institutionalisierter Advocatus Diaboli. | S | Wild
463 | Brief aus der Zukunft — dein 30-jähriges Ich schreibt dir, extrapoliert aus deinen Zielen und Trends. | M | Wild
464 | Sprechende Objekte — chatte mit deinem Multimeter oder Auto: Inventar-Items als Personas mit ihrer Historie. | M | Wild
465 | KI-Escape-Room — die Agenten bauen einen Rätselraum, dessen Schlüssel in deinen echten Notizen stecken. | L | Wild
466 | Geister-Notizen — Papierkorb-Inhalte „spuken" als blasse Hinweise, wenn sie zur aktuellen Frage passen würden. | M | Wild
467 | Emoji-Only-Modus — die KI antwortet nur in Emojis, du musst dekodieren; absurd guter Merk-Effekt. | S | Wild
468 | Daten-Horoskop — „Deine Woche laut deinen Gewohnheiten": Horoskop-Ton, aber jede Aussage echt belegt. | S | Wild
469 | Agenten-Schach — du und ATLAS gegen ORION und VAULT; die Agenten kommentieren jeden Zug in ihrer Rolle. | L | Wild
470 | Zeitkapsel-Chat — Nachricht an dich in einem Jahr; die KI legt ihre Prognose bei und wertet später aus, wer recht hatte. | M | Wild
471 | KI-Stammtisch — freitags lästern die Agenten liebevoll über deine Woche (Roast-Level einstellbar). | M | Wild
472 | Reverse-Turing — Spiel: DU musst die KI überzeugen, dass du ein Mensch bist; sie prüft mit fiesen Fragen. | S | Wild
473 | Wutbrief-Briefkasten — kathartische Beschwerdebriefe verfassen lassen, die technisch garantiert NIE versendet werden können. | S | Wild
474 | Lebens-Soundtrack — generative Web-Audio-Klanglandschaft, deren Stimmung deinen Tagesdaten folgt. | L | Wild
475 | Baustellen-Poesie — jede Woche destilliert die KI ein Haiku aus deinen Lehrjournal-Einträgen. | S | Wild
476 | Realm-Bürgermeister — hält im Realm-Rathaus Ansprachen zur Lage deiner Daten-Stadt („Der Finanzdistrikt blüht!"). | M | Wild
477 | Verschwörungs-Modus — die KI konstruiert absichtlich absurde Verbindungen und du musst die Denkfehler finden (Kritik-Training). | M | Wild
478 | Duett-Geschichte — abwechselnd Satz für Satz eine Geschichte schreiben; die KI baut deine echten Orte ein. | S | Wild
479 | Markt-Rollenspiel — Kurmancî-Immersion: die KI spielt eine Marktszene, geantwortet wird nur auf Kurdisch. | M | Wild
480 | KI-Archäologe — gräbt „Fundstücke" aus (älteste Notiz, vergessenes Ziel) und kuratiert sie als Ausstellung mit Schildchen. | M | Wild
481 | Personas-Fusion — zwei Agenten temporär fusionieren (ATLAS+ORION) und mit gemischter Perspektive antworten lassen. | S | Wild
482 | Albtraum-Prüfer — Opt-in-LAP-Modus mit maximal fiesem, aber fairem Prüfer; danach fühlt sich die echte Prüfung leicht an. | M | Wild
483 | Speicher-Roast — die KI roastet deinen localStorage („4 MB, davon 1 MB ungelesene Rezepte — mutig."). | S | Wild
484 | Theatralische Wetterfee — Wetter + Kalender + Baustelle als dramatische Tagesansage per TTS („Regen! Und du hast Aussenarbeiten!"). | S | Wild
485 | Inkognito-Chat — Session ohne JEDE Speicherung: kein Verlauf, kein Memory, kein Ops-Detail; wirklich flüchtig. | M | Wild
486 | Münzwurf-Deluxe — kleine Entscheidungen als inszenierter 3D-Münzwurf mit KI-Kommentar zur „Schicksalslage". | S | Wild
487 | Zen-Sensei — antwortet 10 Minuten lang ausschließlich mit Gegenfragen; erzwungene Selbstreflexion mit Timer. | S | Wild
488 | Alternative Enden — dein Tag nacherzählt als Film noir, Sitcom oder Naturdoku (aus dem echten Tagesverlauf). | S | Wild
489 | Hörspiel-Theater — mehrere TTS-Stimmen lesen einen Chat-Verlauf mit verteilten Rollen als Hörspiel vor. | M | Wild
490 | KI-Garten — jede gute Frage pflanzt eine prozedurale Canvas-Pflanze; dein Neugier-Garten wächst übers Jahr. | M | Wild
491 | Zufalls-These — Knopf kombiniert zwei zufällige Notizen zu einer steilen These, die du bestätigen oder zerlegen musst. | S | Wild
492 | Wett-Büro — die KI setzt virtuelle Chips auf deine Wochenziele (aus Verlaufsdaten), du hältst dagegen; Abrechnung sonntags. | M | Wild
493 | Philosophen-Rat — Sokrates, Marc Aurel und Seneca als Zusatz-Personas für Lebensfragen, jeder in seiner Schule. | S | Wild
494 | Daten-Séance — ein abgeschlossenes Projekt „befragen": es antwortet aus seinen eigenen Notizen, was es dich gelehrt hat. | M | Wild
495 | Mealplan-Kritiker — ein KI-Restaurantkritiker rezensiert deine Essenswoche mit Sternen und gnadenlosem Feuilleton-Ton. | S | Wild
496 | Boss-Musik bei Verify — dramatische generative Musik-Steigerung, während RED MAX verifiziert; Erlösungsakkord bei 🟢. | M | Wild
497 | Doppelleben-Detektor — brutal ehrlicher Abgleich: deine erklärten Ziele vs. deine tatsächliche Zeitverwendung (Opt-in). | M | Wild
498 | Museum der Fehlversuche — gescheiterte MAX-Runs als kuratierte Galerie mit TTS-Audioguide („Saal 3: die Nacht der kaputten JSONs"). | M | Wild
499 | RED News um 8 — die Tageszusammenfassung als Nachrichtensendung mit Sprecher, Schlagzeilen und Wetterbericht. | M | Wild
500 | Der letzte Prompt — Jahres-Finale: die KI stellt DIR die eine große Frage, die sich aus 365 Tagen Daten ergibt. | M | Wild

## ⭐ TOP 20

1. **001 Tool-Calling-Kern** — verwandelt die KI vom Texter zum Handelnden und macht Dutzende weitere Ideen erst möglich.
2. **002 RAG-Ranker 2.0** — die eine Änderung, die JEDE Antwort besser macht, weil endlich der richtige Kontext ankommt.
3. **050 Prompt-Privat-Wächter** — schließt die letzte Lücke: Privates wird schon VOR dem Senden abgefangen, nicht erst danach.
4. **005 Fehler-Taxonomie** — aus kryptischen KI-Fehlern werden verständliche Diagnosen mit Lösungsweg; spart Frust jeden Tag.
5. **004 Prompt-Eval-Harness** — beendet das Blindflug-Tuning: jede Prompt-Änderung wird messbar besser oder fliegt raus.
6. **019 Kosten-Vorschau** — ein kleiner Hinweis vor dem Senden erzieht dauerhaft zu günstiger KI-Nutzung.
7. **020 Modell-Router-Kaskade** — spart still den Großteil der Kosten, ohne dass die Qualität spürbar leidet.
8. **009 Zitat-Pflicht** — Vertrauen durch Belege: jede Aussage ist einen Klick von ihrer Quelle entfernt.
9. **100 Empfehlungs-Feed-Modus** — der eine Schalter, der Autonomie-Skeptikern volle Kontrolle gibt, ohne Funktionen zu opfern.
10. **056 Auto-Tagging-Vorschläge** — winziger Aufwand pro Notiz, riesiger Effekt auf Ordnung und RAG-Qualität.
11. **073 Wikilink-Vorschläge** — das Wissensnetz knüpft sich halb von selbst; füttert Graph, MemoryRank und Twin. 
12. **251 NIN-Tagesfrage** — 2 Minuten pro Tag, direkt auf die LAP einzahlend; perfekte Gewohnheits-Größe.
13. **261 Sprach-Lehrjournal** — macht die lästigste Azubi-Pflicht zur 60-Sekunden-Sache; Whisper-Sidecar existiert schon.
14. **254 Querschnitts-Rechner** — deterministisch richtig statt LLM-geraten; genau die richtige Arbeitsteilung Mensch/Tool/Modell.
15. **302 Ehrliche Offline-Degradation** — passt zur RED-DNA: nie so tun als ob, sondern klar zeigen, was gerade geht.
16. **303 Anfrage-Outbox** — Funkloch im Rohbau ist Alltag; Fragen sammeln und automatisch nachholen ist purer Alltagsnutzen.
17. **320 Baustellen-Modus** — ein Schalter für die Lebensrealität des Nutzers; bündelt Offline-Ideen zu einem greifbaren Feature.
18. **419 Undo-Toast** — die billigste Versicherung gegen KI-Fehlgriffe und der größte Vertrauens-Booster im Alltag.
19. **441 Frage-Merkliste** — senkt Kosten, schont den Fokus und macht KI-Nutzung planvoll statt impulsiv.
20. **148 Ops-Budget-Balken** — Kostenbewusstsein ohne einen einzigen Klick, immer im Blickfeld.

## 🚀 5 Killer-Features

**001 · Tool-Calling-Kern** — Der größte Hebel im ganzen AI-Bereich: eine zentrale Tool-Registry mit JSON-Schema-Function-Calling am bestehenden kiChat-Choke-Point. Rechner, Kalender-Abfrage und Read-only-DB-Zugriff als erste Tools bedeuten: die KI rät nicht mehr, sie schlägt nach und rechnet richtig. Jede spätere Idee — vom Termin-Anlegen bis zum NIN-Rechner — steckt ihr Werkzeug einfach in dieselbe Registry, und der vorhandene Verifier prüft weiterhin jede Ausgabe. Ein Umbau, der Dutzende Features von „Prompt-Basteln" auf „sauber verdrahtet" hebt.

**252 · Baustellenfoto→Hinweisliste (+ 261 Sprach-Lehrjournal)** — Das Elektriker-Paket, das RED von jedem generischen Chatbot unterscheidet: Foto der Installation machen, Vision listet auffällige Punkte (ehrlich gelabelt als Hinweis, nie als Kontrolle), und abends wird das Lehrjournal in 60 Sekunden diktiert statt getippt. Beides nutzt vorhandene Bausteine (Vision-Provider, Whisper-Sidecar, Journal-Schema) und zahlt direkt auf Lehre und LAP ein — KI dort, wo der Nutzer wirklich lebt: auf der Baustelle.

**301 · WebLLM-Fallback (+ 320 Baustellen-Modus)** — Echte KI ohne Netz und ohne Rappen Kosten: ein kleines Modell läuft per WebGPU direkt im Browser, gespeist vom lokalen BM25-RAG über die eigenen Notizen. Zusammen mit dem Baustellen-Modus-Schalter (alles Lokale an, alles Cloud aus) wird RED zur einzigen KI, die im Rohbau-Funkloch genauso funktioniert wie zu Hause — konsequenteste Fortsetzung der Local-First-DNA des Projekts.

**004 · Prompt-Eval-Harness** — Das Qualitäts-Fundament, das aus „fühlt sich besser an" ein „ist messbar besser" macht: ein Golden-Set eigener Fragen mit deterministischen Assertions, Score je Prompt-Version, Regressions-Alarm bei Verschlechterung. Davon profitieren alle 10 Agenten-Personas, RED MAX und jede künftige Prompt-Änderung — und es läuft dank lokaler Modelle sogar kostenlos offline. Die Idee, die alle anderen Ideen ehrlich hält.

**050 · Prompt-Privat-Wächter** — Der Sicherheits-Schlussstein: bisher schützt RED Trust die Ausgaben, künftig scannt ein rein lokaler Wächter auch jede Eingabe VOR dem Senden auf Passwörter, IBANs und Tresor-Begriffe — und blockt mit verständlicher Erklärung statt kryptischem Nein. Kostet fast nichts, funktioniert offline, und macht das wichtigste Versprechen des Projekts („Privates geht NIE ans Modell") an der letzten offenen Stelle wasserdicht.
