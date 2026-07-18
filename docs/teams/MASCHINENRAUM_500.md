# Team Maschinenraum — 500 echte Verbesserungen (RED AI + Tools)

> Revier: **nur** `app/src/apps/ai/` und `app/src/apps/tools/`. Branch `team/maschinenraum-ai`
> (von `origin/main`). Andere Domänen nur **lesend** importieren. `react/` + `app/public/sw.js`
> nie anfassen. `schema.ts` nur additiv. Registry/Router nur für **einen** eigenen neuen Tab.
> Der KI-Choke-Point bleibt `kiChat` (OllamaService) — kein zweiter KI-Pfad.
> Nach jeder Welle: `npx tsc -b` + `npx oxlint src` + `npm run test:unit` = 0/grün.
> Sicherheit (unverhandelbar): Tresor/Tagebuch/Intima/Keys nie ans Modell; destruktive Tools
> nur mit Snapshot+Bestätigung; nur der freigegebene Ordner (RED Code) beschreibbar; Krypto nie schwächen.
> **`RED REDUR` ist aufgehoben** — Sicherheits- und Review-Regeln gelten immer.

## Kernauftrag: Echtes JSON-Schema-Function-Calling

Größte strukturelle Lücke (bestätigt in `docs/ai/RED_AI_PHASE_PLAN.md`): „Tool-Use" war bisher
nur Prompt-JSON, **nicht** an die Provider-`tools`-API angebunden. Wir bauen echtes
Function-Calling **additiv & hinter einem Schalter**, jede Aktion mit Nutzer-Bestätigung,
Ops-Trace + RED-Trust-Verify-Gate für jede Tool-Aktion.

Reihenfolge: (1) Tool-Calling-Kern + sichere Tools · (2) RED MAX/CEO/Loop anbinden ·
(3) Renovierung (Fehlertaxonomie, Retries, Ops/Trust-Feinschliff, Sidecars).

---

## Fortschritt (Wellen)

### Welle 1 — Tool-Calling-Kern + 5 sichere Tools ✅
Neuer Ordner `app/src/apps/ai/toolcall/` (ai-Domäne). Additiv, rückwärtskompatibel:
ohne Tool-Definitionen verhält sich `kiChat` exakt wie bisher. `OllamaService.ts` bekam
nur 4 additive `export` (fuerOllama/fuerAnthropic/ollamaHeaders/anthropicHeaders) — kein
Verhaltensänderung, damit die neue Schicht die Konvertierung/Header wiederverwendet (REGEL 6).

- [x] 1. `ToolSchema.ts` — Typen (JsonSchema/RedToolDef/RedToolCall) + Werkzeug-Katalog.
- [x] 2. `ToolProviderFormat.ts` — Werkzeuge → Provider-`tools`-Format (OpenAI/Anthropic/Ollama) + Antwort-Parser (pure, dependency-frei).
- [x] 3. `ToolChat.ts` — Netzwerk-Orchestrierung `kiChatMitWerkzeugen` (nutzt die 3 bestehenden Adapter-Helfer, Ops-Trace, Retry).
- [x] 4. `ToolExecutor.ts` — Tool-Call → geplante Aktion → **RED-Trust-Verify-Gate** (`mitVerifizierung`), nichts wird ohne Bestätigung angewendet. + `ToolCallRunner.ts` (Chat→Planung, System-Prompt).
- [x] 5. `ToolCallSettings.ts` — der **Schalter** `redOs.toolcall.aktiv` (Standard AUS, selbstheilend) + Ausführungs-Verlauf. Schema additiv `ToolCallState`.
- [x] 6. 5 sichere Tools: `notiz_anlegen`, `todo_anlegen`, `erinnerung_anlegen`, `termin_anlegen`, `buchung_erfassen` (+ Lese-Tool `notiz_suchen`).
- [x] 7. UI-Tab `toolcall` (🎛 RED Werkzeuge, ai-Domäne, sichtbar): Schalter, Katalog, Test-Konsole (Anfrage → KI schlägt Tool-Calls vor → je Aktion bestätigen → durchs Gate angewendet), Verlauf. 4 Registry-Punkte minimal.
- [x] 8. Vitest (gemockter fetch, 21 Tests): Format+Parser 3 Provider, `kiChatMitWerkzeugen` liefert Tool-Calls je Provider + Ops-Trace, Executor-Gate (Leak blockiert, Notiz angewendet, Verlauf), Argument-Normalisierung.

**Verifikation Welle 1:** tsc 0 · oxlint 0 Fehler · vitest **486/486** grün (+21).
⚠️ Der Struktur-Validator meldet 5 vorbestehende Root-Reports anderer Teams (BAULEITER/
INTEGRATOR/MERGE/NIGHT/SYNAPSE) — nicht von uns, nicht unser Revier.

### Welle 2 — Agentische Such-dann-Handeln-Schleife + Lese-Tools ✅
Vertieft den Kern zu einem echten Werkzeug-Agenten (im eigenen Modul, RedAiView
bewusst NICHT rewired — 897 Z., geteilt, riskant).

- [x] 9. 2 neue LESE-Tools: `finanz_lesen` (Monats-Aggregat via `monatsBericht` — nur Summen, keine Einzelbuchung), `todo_lesen` (offene Aufgaben). Nicht-privat, kein Datenrisiko.
- [x] 10. `laufeWerkzeugSchleife` (Runner): Lese-Tools werden SOFORT ausgeführt + dem Modell zurückgespeist → es wählt fundiert das nächste Werkzeug. Schreibende Tools STOPPEN die Schleife (Bestätigung nötig). **Harter Rundenstopp** (`SCHLEIFE_MAX_RUNDEN=3`) gegen Endlosschleifen.
- [x] 11. UI nutzt jetzt die Schleife (Such-dann-Handeln im Test-Panel).
- [x] 12. Vitest (+7): Lese→Rückspeisung→Schreib-Vorschlag, Sofort-Stopp ohne Tool, Rundenlimit, Fehler-Robustheit; finanz_lesen/todo_lesen-Ausgabe.

**Verifikation Welle 2:** tsc 0 · oxlint 0 Fehler · vitest **493/493** grün (+7).

### Welle 3 — Anbindung: kernel Capability-Manifest/Policy an Tool-Calling ✅
Löst die im Phasenplan explizit offene Architektur-Entscheidung (Option A: „ans
Tool-Calling anschließen" statt entfernen). Das bisher importeurlose kernel-Gerüst
(ToolRegistry/CapabilityManifest/ToolPolicy) wird jetzt GENUTZT.

- [x] 13. ToolRegistry additiv um 3 Werkzeuge ergänzt (`todo.anlegen`/`todo.lesen`/`erinnerung.anlegen`), damit die Manifeste alle Function-Calling-Tools referenzieren.
- [x] 14. `ToolAgentBridge.ts`: `werkzeugeFuerAgent(agentId)` begrenzt die Werkzeuge je Agent aus dem Capability-Manifest (kleinere, verlässlichere Tool-Sets); `toolFreigabe`/`darfAgentToolAutonom` bewerten schreibende Tools über das bestehende Trust-Ledger.
- [x] 15. Runner (`laufeWerkzeugAnfrage`/`laufeWerkzeugSchleife`) nimmt optional ein gescoptes Werkzeug-Set (Standard = alle) — rückwärtskompatibel.
- [x] 16. Vitest (+7): mint→Finanz-Tools/keine Notiz-Tools, echo→Notiz/Aufgaben, forge→keine, Fallback-Manifest; Trust-Freigabe (lesend autonom, schreibend Freigabe nötig, außerhalb Manifest verboten).
- [x] 17. Phasenplan-Doku: beide zuvor offenen Punkte (Tool-Calling + kernel-Anbindung) als erledigt markiert.

**Verifikation Welle 3:** tsc 0 · oxlint 0 Fehler · vitest **500/500** grün (+7).

### Welle 4 — Feature-Reife: Doku, Leerzustand, Sicherheits-Tests ✅
- [x] 18. `docs/ai/RED_TOOL_CALLING.md` — Feature-Doku (REGEL 14): Architektur-Tabelle, Provider-Protokolle, Sicherheits-Boden, Erweitern-Anleitung, Test-Übersicht.
- [x] 19. UI-Leerzustand (REGEL 36.3): wenn Tool-Calling aus ist, klare Erklärung „Was Tool-Calling macht" + 4-Punkt-Sicherheits-Boden + 1-Klick-Aktion „einschalten".
- [x] 20. Export-tabu verifiziert: `redOs.toolcall` wird vom RED-Datenpaket nicht exportiert (nur eine Lexis-Graph-Projektion aus redOs) — dokumentiert.
- [x] 21. Vitest (+4): ToolCallSettings selbstheilend, Toggle, Lese-Kopie unverändert, Verlauf-Cap 40 (neuester zuerst).

**Verifikation Welle 4:** tsc 0 · oxlint 0 Fehler · vitest **504/504** grün (+4).

---

### Welle 5 — Schema-getriebene Argument-Validierung (Härtung) ✅
- [x] 22. `ToolValidation.ts` — `validiereArgs(def, args)` prüft Pflichtfelder, enum-Werte und Zahlenfelder gegen das JSON-Schema (pure, dependency-frei).
- [x] 23. In `planeToolAktion` eingehängt: fängt u. a. ein **ungültiges Buchungs-`typ`** ab (wurde vorher still zu „aus" verstümmelt → hätte eine Einnahme als Ausgabe verbucht). Spezifische Meldung hat Vorrang, sonst der Schema-Fehler.
- [x] 24. Vitest (+6): Pflichtfeld/enum/Zahl-Prüfung, Buchung mit ungültigem typ blockiert, gültige Buchung durchgelassen.

**Verifikation Welle 5:** tsc 0 · oxlint 0 Fehler · vitest **510/510** grün (+6).

### Welle 6 — Lese-Tool `kalender_lesen` (stärkere Such-dann-Handeln-Schleife) ✅
- [x] 25. `kalender_lesen` (nicht-privat): kommende Termine ab heute (Fenster `tage`, Standard 14, Kappe 8), damit die KI den Terminplan kennt, bevor sie einen neuen Termin vorschlägt.
- [x] 26. Vitest (+2): Leerhinweis + zukünftiger Termin wird angezeigt.

**Verifikation Welle 6:** tsc 0 · oxlint 0 Fehler · vitest **512/512** grün (+2). Lese-Tools jetzt: notiz_suchen · finanz_lesen · todo_lesen · kalender_lesen.

### Multi-Agent-Audit (Ultracode) — verifizierter Backlog
7 parallele Finder über `app/src/apps/ai` + `app/src/apps/tools`, jede Erkenntnis
**adversarial verifiziert** (28 Agenten): **17 CONFIRMED + safe**, 2 REFUTED. Abarbeitung
in Wellen 7+ (Sicherheit → Bugs → Robustheit).

### Welle 7 — Sicherheits-Fixes (aus Audit) ✅
- [x] 27. **RED Trust Leak-Wächter** erkennt jetzt Anthropic-Keys `sk-ant-…` (der generische `sk-[a-z0-9]{20}`-Zweig verpasste sie wegen des Bindestrichs) — die EINZIGE Leak-Wand vor jedem KI-Schreibvorgang (RedMaxBuild/Loop). **high**.
- [x] 28. **RED Trust** scannt jetzt auch `payload.ziel` auf Leaks (galt „IMMER", scannte es aber nicht). **medium**.
- [x] 29. **Sidecar Kill-Switch** gilt auch für Health-Checks: `sidecarHealth` sendet keinen Bearer-Token mehr an einen ausgeschalteten Dienst. **low-sec**.
- [x] 30. **RED Crawl**: gecrawlte Web-Inhalte (Markdown+Links) werden vor dem Schreiben in Notizen/Lesetexte `entschaerfe()` (Geheimnisse strippen + Prompt-Injection neutralisieren). **medium-sec**.
- [x] 31. Vitest (+2): sk-ant-Block + kein False-Positive auf „risk-…", Leak im Ziel-Feld blockiert.

**Verifikation Welle 7:** tsc 0 · oxlint 0 Fehler · vitest **514/514** grün (+2).

### Welle 8 — Tool-Calling Selbstreview-Fixes (aus Audit) ✅
Alle vier in MEINEM eigenen Code, adversarial verifiziert (CONFIRMED + safe):
- [x] 32. **Robuster Zahlen-Parser** `normalisiereZahl` (EINE Quelle in ToolValidation, von `num` + Schema-Validierung genutzt): verkraftet Schweizer Apostroph-Tausender (1'234.50), deutsches Format (1.234,56), Währungssymbole. Vorher: `parseFloat(replace(",","."))` verstümmelte gruppierte Beträge still.
- [x] 33. **enum nur für Pflichtfelder hart**: ein ungültiger OPTIONALER enum-Wert (z. B. `prio`) verwirft nicht mehr die ganze Aktion (der Executor defaultet ihn sicher).
- [x] 34. **Echte Datums-Validierung** (`istEchtesDatum`): 2026-06-31 / 2026-13-45 werden nicht mehr gespeichert (Fallback heute).
- [x] 35. **`plusEineStunde` ohne Mitternachts-Wrap**: 23:30 → Ende 23:59 (statt rückwärts laufender 00:30).
- [x] 36. Vitest (+9): 5× normalisiereZahl (CH/DE/Komma/Währung/NaN), optionales enum durchgelassen, ungültiges Datum verworfen, Mitternachts-Clamp, Schweizer Betrag.

**Verifikation Welle 8:** tsc 0 · oxlint 0 Fehler · vitest **523/523** grün (+9).

### Welle 9 — RED MAX Bug-Fixes (aus Audit) ✅
- [x] 37. **Rollback-Datenverlust behoben** (`rollbackRun`): ein „create"-Schritt, der eine VORBESTEHENDE Datei überschrieb, löschte sie beim Verwerfen (statt den Snapshot zu restaurieren). Jetzt entscheidet die Reihenfolge am realen FS-Effekt: `versionId` vorhanden → restaurieren; nur wirklich NEUE Dateien (`erstellt`/create ohne Snapshot) löschen. Schema additiv `RedMaxSchritt.erstellt`, in `setzeSchrittErgebnis` persistiert (`fuehreSchritt` liefert es bereits). **medium/Datenverlust**.
- [x] 38. **Trust-Tier-Inflation behoben** (`redmaxTier`): verworfene (zurückgerollte) Runs zählen nicht mehr als Erfolg — der Tier klettert nicht mehr auf „auto", obwohl der Nutzer die Ergebnisse ablehnte.
- [x] 39. **`researchMoeglich`** meldet nur noch bei Browser-Use „möglich" — crawl4ai allein scheiterte immer (`fuehreResearch` wirft dafür), die UI zeigte aber „verfügbar".
- [x] 40. Vitest (+7): redmaxTier (verworfen zählt nicht / fertig→auto / gemischt), researchMoeglich (browseruse/crawl4ai/leer/Kill-Switch).

**Verifikation Welle 9:** tsc 0 · oxlint 0 Fehler · vitest **530/530** grün (+7).

### Welle 10 — RED Loop Bug-Fixes (aus Audit) ✅
- [x] 41. **Router-Crash-Guard** (`routeFuerAufgabe`): ein partieller `redOs.ops` ohne `tier` ließ `BUDGET_TIERS[undefined].monat` mit TypeError abstürzen → Fallback auf hobby.
- [x] 42. **UTC/lokal-Mix behoben** (`legeFaelligeAufgabenAn`): Fälligkeit rechnete `Date.now()` (UTC) gegen `new Date(w.letzter)` (UTC-Mitternacht eines LOKALEN Datums) — driftete je Zeitzone um einen Tag. Jetzt beide Enden lokal am Mittag.
- [x] 43. **Kalender-Validität** (`ziehTermine`): syntaktisch gültige, kalendarisch UNGÜLTIGE @Daten (2026-06-31, 2026-13-45) werden nicht mehr als Erinnerung/Termin materialisiert.
- [x] 44. Vitest (+2): Router-Fallback (kein TypeError), ziehTermine verwirft ungültige Daten (gültiger Nachbar bleibt).

**Verifikation Welle 10:** tsc 0 · oxlint 0 Fehler · vitest **532/532** grün (+2).

### Welle 11 — Tools + Automationen + Chat (aus Audit) ✅
Integrationsnahe Fixes (FileSystem/Automation-Runner/React-Streaming) — adversarial
verifiziert, über tsc/oxlint + bestehende Tests abgesichert (brittle Unit-Tests
unverhältnismäßig).
- [x] 45. **RED Code `wiederherstelleVersion`**: Zielversion ZUERST holen + prüfen, DANN den Vorher-Snapshot — sonst konnte der Snapshot am Retention-Rand (Cap 20) genau die wiederherzustellende Version verdrängen (Datenverlust). **medium**.
- [x] 46. **Karten-Automation `karten-erzeugen`**: duplikatsicher auch INNERHALB eines Laufs (gesehen-Set über die Karten-Signatur inkl. der soeben erzeugten) — identische Notiz-Paare legten vorher Duplikate an. **medium**.
- [x] 47. **RED AI Chat**: nach Abbruch-ohne-Teilantwort bzw. Fehler wird die optimistisch angehängte User-Nachricht zurückgenommen, bevor die Frage neu ins Eingabefeld gelegt wird — sonst dupliziert Re-Senden die User-Nachricht (und schickt sie doppelt ans Modell). **medium**.

**Verifikation Welle 11:** tsc 0 · oxlint 0 Fehler · vitest **532/532** grün (keine Regression).

### Welle 12 — kleinere Robustheits-Fixes (aus Audit) ✅
- [x] 48. **Intent-Schlüssel „erk"** wortgebunden (Space-Padding nutzt das bestehende space-umrandete Matching): feuert nicht mehr als 3-Zeichen-Teilstring auf „Werk/merken/Verkehr/stärker".
- [x] 49. **Decision-Sim-Guard** an den Service angeglichen (Optionen ≥ 2 Zeichen) — 1-Zeichen-Optionen ergaben sonst eine leere Simulation trotz bestandenem UI-Check.
- [x] 50. **RED Ops Budget-Balken** nutzt jetzt das rollende 30-Tage-Fenster (`tage30Kosten`) statt des Kalendermonats (der am Monatsanfang ~0 zeigte) — ehrlich als „letzte 30 T" beschriftet (Text + aria-label).
- [x] 51. Vitest (+2): routeIntent feuert nicht auf „erk"-Teilstring, aber auf standalone „erk".

**Verifikation Welle 12:** tsc 0 · oxlint 0 Fehler · vitest **534/534** grün (+2).

### Bewusst NICHT umgesetzt (aus Audit, mit Grund)
- **2 REFUTED** Findings (adversarial widerlegt) — nicht angefasst.
- **Tote Dateien** `kernel/agents/AgentOutcome.ts` + `kernel/context/ContextCompactor.ts` (importeurlos): NICHT gelöscht — die Verfassung verbietet Löschen ohne Nutzer-Freigabe (Weg: Liste → Nutzer wählt → eigener Aufräum-PR).
### Welle 13 — Nebenläufigkeits-Fix am kiChat-Choke-Point (aus Audit) ✅
- [x] 52. **Modul-globales `letzteNutzung` entfernt**: es wurde von nebenläufigen `kiChat`-Aufrufen (RED CEO/Rat via `Promise.all`) überschrieben → falsche Token-Attribution im Ops-Trace. Jetzt meldet jeder der 5 Provider-Adapter (ollamaChat/openaiChat/openaiChatStream/anthropicChat/anthropicChatStream) seine Usage über einen optionalen `onUsage`-Callback, den `kiChat` **pro Aufruf lokal** bindet (Holder-Objekt, race-frei). Voll gekapselt (keine externen Adapter-Aufrufer). Rückwärtskompatibel (Param optional). **low, aber am Choke-Point**.
- [x] 53. Vitest (+1): zwei nebenläufige `kiChat`-Aufrufe mit unterschiedlicher Usage (100/10 vs 5/2) — beide werden korrekt und getrennt im Ops-Log attribuiert.

**Verifikation Welle 13:** tsc 0 · oxlint 0 Fehler · vitest **535/535** grün (+1).

---

## Audit-Backlog Runde 1: Stand
Alle **17 CONFIRMED + safe** Findings aus dem Multi-Agent-Audit sind umgesetzt (Wellen 7–13).
2 REFUTED bewusst nicht angefasst; 2 tote kernel-Dateien nicht gelöscht (Verfassung: keine
Löschung ohne Nutzer-Freigabe → Aufräum-PR nach Auswahl).

## Audit-Backlog Runde 2 (loop-until-dry, fokussiert auf tools/redcode + Test-Lücken)
9 CONFIRMED + safe (1 REFUTED). Abarbeitung ab Welle 14.

### Welle 14 — RED Code Korrektheit/Sicherheit (Audit R2) ✅
- [x] 54. **Stille Datei-Korruption behoben** (`entwicklerAktion`/`extrahiereCode`): enthält die QUELLDATEI selbst ```-Zäune (Markdown/Template-Strings), schließt das erste innere ``` den extrahierten Block vorzeitig → eine abgeschnittene Datei würde still übernommen. Jetzt: bei ```-Zäunen im Quelltext KEINE Auto-Übernahme (neuerCode=null + ehrlicher Hinweis, manuell übernehmen). **medium**.
- [x] 55. **Diff-OOM-Schranke** (`zeilenDiff`): die volle (n+1)×(m+1)-LCS-Matrix fror bei großen Dateien den Editor ein / OOM. Ab `MAX_LCS_ZELLEN` (≈2000×2000) greift ein leichter O(n+m)-Fallback (`grossDiff`: gemeinsamer Präfix/Suffix, Mitte weg+hinzu). **medium**.
- [x] 56. **`mehrpfadigeHealth` Kill-Switch**: sendet keinen Fetch/Token mehr an einen ausgeschalteten Dienst (analog `sidecarHealth`, Welle 7). **medium-sec**.
- [x] 57. Vitest (+6): diff-Fallback (schnell, findet Änderung, Anhang, identisch), mehrpfadigeHealth (Kill-Switch ohne Fetch, ohne URL).

**Verifikation Welle 14:** tsc 0 · oxlint 0 Fehler · vitest **541/541** grün (+6).

### Welle 15 — RED Code Performance/I-O (Audit R2) ✅
- [x] 58. **`findeUngenutzteExporte`** hielt ALLE Dateitexte gleichzeitig + fuhr O(Exporte×Dateien) Volltext-Regex → Tab-Freeze/OOM bei großen Projekten. Jetzt: jede Datei EINMAL in ein `Set<string>` (Identifier-Tokens), Export-Check = O(1)-Set-Lookup. Verhaltensgleich (wortgenaue Vorkommen). **medium**.
- [x] 59. **`baueIndex` I/O-Verdreifachung** behoben: die gelesenen Texte werden EINMAL in `Map<pfad,text>` behalten und (a) an `findeUngenutzteExporte` durchgereicht (statt Re-Read) und (b) additiv als `ProjektIndex.texte` exponiert — `ScanService.baueScan` nutzt sie im TODO-Loop statt eines 3. FS-Lesevorgangs. 3 Reads → 1 je Datei. **medium**.
- [x] 60. Vitest (+5): findeUngenutzteExporte (flaggt/flaggt-nicht/Barrel-skip/kurze-Namen/Token-Grenze).

**Verifikation Welle 15:** tsc 0 · oxlint 0 Fehler · vitest **546/546** grün (+5).

### Welle 16 — kleinere Robustheits-Fixes (Audit R2) ✅
- [x] 61. **Backup-Papierkorb-Kappe** (`schnappschuss`): `geloescht`-Einträge werden je Pfad auf `PAPIERKORB_JE_PFAD=10` gekappt — wiederholtes Löschen/Neuanlegen derselben Datei bläht `redCodeBackup` nicht mehr unbegrenzt auf.
- [x] 62. **RED Crawl Titel-Typprüfung** (3 Stellen): `erg.meta.title` ist untrusted `unknown` — `typeof … === "string"` statt `String()` (sonst würde ein Objekt-Titel zu „[object Object]").
- [x] 63. **AudioNotiz Transkript** (`extrahiereTranskript`, neu ausgelagert + testbar): ein LEERER `data.text` hebelt nicht mehr per `??` den Segment-Fallback aus; robust gegen nicht-string-Felder (untrusted Whisper-JSON).
- [x] 64. Vitest (+4): extrahiereTranskript (text/leer→Segmente/non-string/leer).
- **Übersprungen (out of revier):** RedPdfTools-Blob-Download-Fund liegt in `apps/documents/` (anderes Team).

**Verifikation Welle 16:** tsc 0 · oxlint 0 Fehler · vitest **550/550** grün (+4).

### Welle 17 — Test-Abdeckung riskanter, ungetesteter Logik (Audit R2 Test-Gaps) ✅
- [x] 65. **`analysiereDatei` + `hash`** (Code-Parser, exportiert): TS-Exporte/Importe/Funktionen/Klassen, Python def/import, Hash-Determinismus.
- [x] 66. **`legeFaelligeAufgabenAn`** (der in W10 gefixte Scheduler): fällig→offene Aufgabe, nicht-fällig→nichts, Not-Aus stoppt. Nagelt die lokale/driftfreie Fälligkeit fest.
- [x] 67. **`ConductorService.tick`** (1×/Tag-Autonomie-Scheduler): frischer Tick setzt letzterTag+1 Tick, zweiter am selben Tag = No-op, erzwinge läuft trotzdem, ausBoot+autoStart:false = No-op.
- [x] 68. Vitest (+10): analysiereDatei/hash (3), legeFaellige (3), Conductor.tick (4). diff.ts-Test-Gap war schon in W14 gedeckt.

**Verifikation Welle 17:** tsc 0 · oxlint 0 Fehler · vitest **560/560** grün (+10).

## Audit-Backlog Runde 2: Stand
Alle **9 CONFIRMED** umgesetzt (Wellen 14–16, 1 out-of-revier) + alle Test-Gap-Funde
gedeckt (Welle 17). Beide Audit-Runden vollständig abgearbeitet.

---

### Welle 18 — Anbindung: Tool-Calling im RED-AI-Chat ✅
Erfüllt Auftragsteil (2) „anbinden" auf der wichtigsten Oberfläche — mit minimalem
Fußabdruck in der großen, geteilten Chat-View (1 Import + 1 JSX-Zeile).
- [x] 69. Neue Komponente `ChatWerkzeuge.tsx` (im toolcall-Modul): erscheint im RED-AI-Chat NUR, wenn Tool-Calling eingeschaltet ist UND der aktive Agent laut Capability-Manifest Werkzeuge hat. „🎛 Als Aktion prüfen" verwandelt die aktuelle Chat-Frage in **agent-gescopte** Aktionen (`werkzeugeFuerAgent`), jede einzeln bestätigt, durchs Verify-Gate. Reine Wiederverwendung getesteter Bausteine (Runner/Executor/Bridge/Settings).
- [x] 70. RedAiView minimal berührt: 1 Import + 1 JSX-Zeile unter der Eingabeleiste (`agentId`/`frage`/`showToast` schon in Scope).

**Verifikation Welle 18:** tsc 0 · oxlint 0 Fehler · vitest **560/560** grün (keine Regression).

### Welle 19 — Werkzeug-Katalog erweitert ✅
- [x] 71. **`ziel_anlegen`** (schreibend, additiv): legt ein persönliches Ziel an (Titel/Kategorie/Frist/Warum, echte Datums-Validierung) — durchs Verify-Gate.
- [x] 72. **`gewohnheit_lesen`** (lesend, nicht-sensibel): Stand der täglichen Routinen (heute erledigt/offen) — stärkt die Such-dann-Handeln-Schleife.
- [x] 73. Beide in ToolRegistry gespiegelt (Agent-Scoping via Manifest). Katalog jetzt **10 Werkzeuge** (5 lesend, 5 schreibend).
- [x] 74. Vitest (+4): ziel_anlegen (mit/ohne Titel), gewohnheit_lesen (Leerhinweis + heute-erledigt).

**Verifikation Welle 19:** tsc 0 · oxlint 0 Fehler · vitest **564/564** grün (+4).

### Welle 20 — Fehlertaxonomie: Rate-Limit/Überlast-Retry am Choke-Point ✅
- [x] 75. Neue Fehlerart **`ratelimit`** (429/503/529): wurde bisher als „unbekannt" behandelt und NICHT wiederholt — obwohl transient. Jetzt in allen 5 Adaptern (OllamaService) + der Tool-Calling-Netzwerkschicht (ToolChat) erkannt (`istRatelimitStatus`).
- [x] 76. **`mitRetry` wiederholt jetzt auch Rate-Limits** (`istWiederholbar` = netzwerk ∨ ratelimit) — mit etwas längerem Backoff (1,5 s → 4 s), da Überlast mehr Luft braucht. 401/leer/Modell bleiben nicht-wiederholbar (deterministisch falsch).
- [x] 77. Vitest (+3): istRatelimitStatus/istWiederholbar-Klassifikation, 429→Retry→Erfolg (2 Aufrufe), 401→kein Retry.

**Verifikation Welle 20:** tsc 0 · oxlint 0 Fehler · vitest **567/567** grün (+3; ein Last-Timing-Flake im W13-Nebenläufigkeitstest, isoliert 3/3 stabil).

### Welle 21 — Rate-Limit korrekt: `Retry-After` honorieren ✅
- [x] 78. `KiFehler` trägt jetzt `retryAfterMs`; `parseRetryAfter(res)` liest den `Retry-After`-Header (Sekunden ODER HTTP-Datum). Alle 9 Rate-Limit-Throws (6 OllamaService + 3 ToolChat) geben ihn mit.
- [x] 79. `mitRetry` wartet den **vom Server empfohlenen** Retry-After (gekappt auf 15 s, damit der Browser-Tab nicht ewig hängt) statt eines festen Backoffs — so wie professionelle SDKs.
- [x] 80. Vitest (+2): parseRetryAfter (Sekunden/HTTP-Datum/fehlend), 429 mit Retry-After:0 → schneller Retry+Erfolg.

**Verifikation Welle 21:** tsc 0 · oxlint 0 Fehler · vitest **569/569** grün (+2).

### Welle 22 — Ops-Feinschliff: Fehler-Grund im Trace ✅
- [x] 81. Das Ops-Log wusste bei Fehlern nur `ok:false`, nicht **warum**. Jetzt trägt jeder Trace die `fehlerArt` (netzwerk/auth/ratelimit/modell/leer/unbekannt) — an beiden Choke-Points (kiChat + kiChatMitWerkzeugen). Schema additiv `OpsEintrag.fehlerArt`.
- [x] 82. `werteOpsAus.fehlerNachArt` gruppiert Fehler nach Art; RED Ops zeigt eine Klartext-Aufschlüsselung (🌐 Netzwerk · 🔑 Auth · ⏳ Rate-Limit …) — macht das Dashboard diagnostisch.
- [x] 83. Vitest (+7): fehlerArt im Trace (500→unbekannt, Netzfehler→netzwerk), fehlerNachArt-Gruppierung (Altdaten→„?", keine Fehler→leer), kostenProTag.

**Verifikation Welle 22:** tsc 0 · oxlint 0 Fehler · vitest **574/574** grün (+7).

### Welle 23 — Test-Robustheit: Ops-Log-Flake beseitigt ✅
- [x] 84. In W20 einen echten Flake beobachtet (timing-abhängige Ops-Log-Assertions unter paralleler Volllast). Ops-Logging ist fire-and-forget (dynamischer Import im finally) — die 5 Prüfungen nutzten einen fixen `sleep(40/50ms)`. Neu: Helfer `warteAufOps(pruef)` **pollt**, bis der Trace da ist (Timeout 3 s), deterministisch statt zeitkritisch.
- [x] 85. Verifiziert: KiChatIntegration 3× isoliert + volle Suite 2× je 574 grün, kein Flake mehr.

**Verifikation Welle 23:** tsc 0 · oxlint 0 Fehler · vitest **574/574** grün (stabil).

## Gesamt-Stand
**23 Wellen**, 85 dokumentierte Verbesserungspunkte, **574 Vitest-Tests** (Start: 465),
alles auf `team/maschinenraum-ai` gepusht, je Welle tsc 0 · oxlint 0 Fehler · vitest grün.
- **W1–6:** Echtes JSON-Schema-Function-Calling (Kern + agentische Schleife + Lese/Schreib-Tools + kernel-Anbindung + Doku + Validierung).
- **W7–13:** Alle 17 adversarial-verifizierten Funde aus Audit-Runde 1 (Sicherheit/RED MAX/Loop/Tools/Chat/Robustheit/Nebenläufigkeit).
- **W14–17:** Alle Funde aus Audit-Runde 2 (RED-Code-Korruption/OOM, Perf/I-O, Robustheit, Test-Abdeckung).

## Stand
Kernauftrag (echtes JSON-Schema-Function-Calling) **vollständig gebaut, getestet, gepusht**:
Kern (W1) · agentische Schleife + Lese-Tools (W2) · kernel-Anbindung/Agent-Scoping (W3) ·
Doku + Reife (W4). 21 Punkte, 39 neue Vitest-Tests, gesamt 504/504 grün.
Nächste Wellen: Renovierung (Ops/Trust-Feinschliff, Sidecars, Fehlertaxonomie-Ausbau) +
tiefere Anbindung an RED MAX/Loop (der Chat bleibt bewusst unangetastet: 897 Z., geteilt).

Verifikation je Welle: tsc 0 · oxlint 0 Fehler · vitest grün.
</content>
</invoke>
