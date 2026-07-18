# RED AI — Phasenplan (Lead-Engineer-Auftrag, RED REDUR)

> Nutzer-Auftrag (2026-07-09, `RED REDUR`): RED AI zu einer der leistungsfähigsten
> persönlichen KI-Plattformen ausbauen — Architektur, Agenten, Gedächtnis, RAG,
> Tool-Calling, Reasoning, Sicherheit, Tests. Arbeit läuft in Wellen (Muster: die
> ~36 „Wellen"-Sessions in `CLAUDE.md` §6), jede Welle additiv, verifiziert
> (`tsc`+`oxlint`), einzeln committed+gemerged, hier dokumentiert.

## Boden (gilt immer, auch mit RED REDUR)

- **Kein Server-Vektorspeicher für private Daten** (`docs/architecture/RED_MAX_ARCHITECTURE.md`
  §1: `engines/rag + memory` bewusst **reject als Backplane**). Lokale RAG-/Relevanz-Bausteine
  sind erlaubt und lokal (BM25, spätere In-Browser-Embeddings via IndexedDB), niemals ein
  Cloud-Vektorspeicher für Notizinhalte.
- Sicherheitsregel 6 (Tresor/Tagebuch/Intima/Keys) unangetastet.
- Nichts doppeln — RED AI ist bereits umfangreich (RED MAX, RED CEO, RED Ops/Trust/Conductor,
  MemoryService, 30+ Intelligence-Module). Jede neue Zeile stützt sich auf bestehende Primitive.

## Grundlagen-Audit (2026-07-09, Explore-Agent)

Ehrlicher Ist-Stand vor dieser Welle — was real ist vs. was aspirational aussah:

| Bereich | Befund |
|---|---|
| Provider-Layer (`kiChat`) | Echt: Ollama/OpenAI-kompatibel/Anthropic, Streaming end-to-end, Ops-Trace. **Kein Retry** (behoben Welle 37). |
| Planner (RED MAX) | Echter Phasen-State-Machine, aber Plan = 1 LLM-Aufruf, brüchige Bracket-JSON-Extraktion, **kein Repair-Loop** (behoben Welle 37). |
| Tool-/Function-Calling | `ToolRegistry.ts` = statischer Katalog für UI/Rechte — **nicht** an die Provider-`tools`-API angebunden. Alles „Tool-Use" ist Prompt-JSON, kein echtes Function-Calling. |
| RAG/Memory-Suche | `sucheNotizen`/`MemorySucheService` = reines Substring-Match, **keine Relevanz-Rangfolge** (behoben Welle 37 für `sucheNotizen`). `baueKontext` ist ein fixer Recency-Dump, keine Retrieval-nach-Relevanz. |
| Reasoning/Reflection | `ReasoningService` = Markdown-Vorlagen, keine echte Chain-of-Thought/Selbstkritik. RED CEO = 1-Runden-Beratung, keine iterative Selbstkorrektur. |
| Tests | **Null** `*.test.ts` im gesamten Repo. Kein Unit-Test-Runner installiert (bewusst, „nichts auf Vorrat" — Playwright-Smoke stattdessen). |

## Welle 37 (diese Session) — erledigt

1. ✅ **Retry/Backoff am `kiChat`-Choke-Point** (`OllamaService.ts`) — transiente Netzfehler
   (Verbindung brach ab, bevor Daten kamen) werden bis 2× mit Backoff wiederholt; bricht sofort
   ab sobald ein Stream schon Tokens geliefert hat (kein Duplikat). PR #330.
2. ✅ **Plan-JSON-Reparatur-Loop** (`RedMaxService.ziehPlan`/`versteheZiel`) — Codezaun-Strip +
   ein Reparatur-Aufruf, der dem Modell sein eigenes kaputtes JSON zurückspiegelt, bevor der
   Plan als leer aufgegeben wird. PR #331.
3. ✅ **Lokale BM25-Relevanzsuche** (`utils/textRelevanz.ts`) — ersetzt reines Substring-Match
   in `sucheNotizen`, dependency-frei, kein Server/Vektorspeicher. Grundlage für spätere
   Memory-Fakten-Suche und RAG-Kontext-Auswahl. PR #333.

## Welle 38 (Branch `redai/welle38`, NICHT auf main — Nutzer-Vorgabe) — erledigt

Alle Punkte 1–6 der „Nächste Wellen"-Liste von Welle 37 sind umgesetzt (Tool-Calling
ausgenommen, siehe unten), plus ein 56-Punkte-Audit (Explore-Agent) in Batches A–H:

- **Welle-37-Folgepunkte**: ✅ RAG-Kontext-Auswahl in `baueKontext(db, frage?)` (Top-8-Fakten
  per BM25 statt alle) · ✅ `sucheAlles` BM25-Rangfolge · ✅ Vitest eingeführt (Nutzer-Freigabe;
  jsdom, `npm run test`, **51 Tests**) · ✅ RED CEO 2. Beratungsrunde bei 🔴 (`revidiert`-Flag +
  UI-Badge) · ✅ `KiFehler`-Taxonomie (netzwerk/auth/modell/leer/unbekannt) an allen 3 Adaptern,
  Retry prüft `art==="netzwerk"` statt Regex auf deutschen Text.
- **Batch A (Caps/Validierung)**: AgentConfig-Overrides gekappt + nur Registry-IDs;
  Persönlichkeits-Freitexte gekappt; `langzeit`-Fakten Cap 300 (war unbegrenzt!);
  Wochen-Zusammenfassung „keine Gewohnheiten" ≠ „0 %"; Decision-Sim Options-Filter/-Cap.
- **Batch B (verschluckte Fehler)**: `versteheZiel` wirft `KiFehler`; `plannerKontext` loggt
  DNA-Fehler; `generiereDatei` schreibt keine Prosa mehr in Quelldateien
  (`siehtAusWieCode`-Heuristik); `rollbackRun` meldet fehlgeschlagene Pfade (UI warnt);
  Conductor-Tick behält die Fehlermeldung; `RatStimme.fehler`-Flag; `STANDARD_RAT` validiert.
- **Batch C (Konstanten/Robustheit)**: Worker-Poll-Konstanten + AbortSignal-Abbruch;
  Ops `tage30Kosten` (rollierendes Fenster); Trust-Tier-Schwellen benannt; Browser-Use-
  Sidecar-Antworten validiert (kein `[object Object]`); Autopilot-Gewichte dokumentiert;
  Scan-Kappen benannt; `VORLAGEN_MAX`+`vorlagenVoll` (UI warnt bei Verdrängung).
- **Batch D/E (Voice + RedCode)**: `beiStimmenBereit` (getVoices-leer-Quirk, EINE Quelle);
  `sprich({unterbrechen:false})`; TTS-Save-Fehler geloggt; **Backup-Retention 20 Versionen/
  Datei** (redCodeBackup wuchs unbegrenzt!); `extrahiereCode` nimmt den GRÖSSTEN Block
  (Inline-Beispiel ersetzte sonst still die echte Datei); 240k-Zeichen-Guard vor der Developer-KI.
- **Batch G (Vermischtes)**: `MemoryFakt.art` (typisiert statt text.startsWith("RED MAX"));
  RedGit Blobs parallel + Retry-After-Behandlung (Secondary-Rate-Limit); Scan liest Dateien in
  16er-Blöcken parallel; Automation-Fach-Kollisionsschutz (`auto-notizen`-Fallback).
- **Batch H (Tests)**: kiChat-Integrationstests (gemockter fetch: Happy-Path inkl. echter
  Token-Usage im Ops-Log, netzwerk→3 Versuche, leer→kein Retry, Fehler landet als ok:false
  im Trace — „kein Agent ohne Trace" ist jetzt getestet, nicht nur behauptet) +
  TeamAnalyse-Tests. **Test-Fund:** Agent `reber` hatte keinen Council-Befund (leer im
  Council) — behoben.

## Team Maschinenraum (Branch `team/maschinenraum-ai`) — Tool-Calling gebaut

- ✅ **Echtes JSON-Schema-Tool-Calling** (der zuvor größte offene Baustein): neuer Ordner
  `app/src/apps/ai/toolcall/`. `kiChatMitWerkzeugen` schickt Werkzeuge als NATIVEN
  `tools`-Parameter an alle 3 Adapter (OpenAI/Anthropic/Ollama), rückwärtskompatibel
  (`kiChat` unverändert), hinter einem Schalter (`redOs.toolcall.aktiv`, Standard AUS),
  jede schreibende Aktion durch das RED-Trust-Verify-Gate + Nutzer-Bestätigung, Ops-Trace.
  Agentische Such-dann-Handeln-Schleife (Lese-Tools werden zurückgespeist). Tab 🎛 RED Werkzeuge.
- ✅ **`kernel/`-Scaffolding — Option A umgesetzt**: ToolRegistry/CapabilityManifest/ToolPolicy
  sind jetzt ANGEBUNDEN (`toolcall/ToolAgentBridge.ts` → `werkzeugeFuerAgent`/`toolFreigabe`):
  Werkzeuge werden je Agent aus dem Manifest begrenzt, schreibende Tools über das Trust-Ledger
  bewertet. Nicht mehr importeurlos.

## Bewusst NICHT gemacht (mit Grund)

- **Generischer `selfHeal`-Helper** (~6 fast identische `xState`-Implementierungen): die
  Implementierungen heilen unterschiedliche Felder individuell — ein generischer Helper
  deckte nur die erste Zeile ab; Nutzen zu klein fürs Regressionsrisiko.
- **RedGit-422-Text kürzen** (Audit #19): bewusst gelassen — die Antwort diagnostiziert
  Fehler im EIGENEN Repo des Nutzers mit SEINEM Token; Kürzung nähme Diagnose-Wert.
- **Autopilot-Einzeldurchlauf-Refactor** (Audit #51): Perf-Optimierung ohne gemessenes
  Problem — erst messen, dann refaktorieren.

## Welle 39–41 (Website-View-Session, auf main) — erledigt

Drei additive Wellen im Rahmen des „Website-Ansicht + 500 Verbesserungen"-Auftrags,
Fokus: RED AI intelligenter, automatischer, mehr Inhalt. Ansicht/Architektur/Gold-Graphit
unverändert; je Welle `tsc`+`oxlint`=0, Vitest grün, E2E-Smoke 48 Tabs grün, gemergt.

- **RED Rat: Synthese-Stufe** (`apps/ai/rat`) — verdichtet die Rollen-Stimmen auf Knopfdruck
  zu EINER abgewogenen Empfehlung (Tendenz-Ampeln 🟢/🟡/🔴, Mehrheits-/Konflikt-Erkennung,
  rote Sorgen), ein `kiChat`-Schritt mit CEO-Persona + deterministischer Fallback. PR #425.
- **Conductor + Autopilot: sichere Vorschläge auf einen Klick** — „RED denkt mit"-Zähler im
  Conductor + „N sichere übernehmen"-Knopf (nur idempotente Tag-Ergänzungen, nichts
  Destruktives). PR #425/#426.
- **RED denkt mit: 2 neue proaktive Vorschlags-Typen** (`VorschlagService`) — offene
  `- [ ]`-Aufgabe → To-Do in RED Fokus; verwandte Notizen (≥2 gemeinsame Tags, nicht
  verlinkt) → `[[Verknüpfung]]`. Graph-/tag-basiert, additiv, idempotent. PR #426.
- **RAG-geerdeter Chat** (`chatMitAgent` + `RedAiView`) — relevante Wissens-Notizen
  (BM25 + Graph-Nachbarn über `hybridKontext`) fließen als optionaler Zusatz-Kontext in
  jede Chat-Antwort, per Umschalter „🔗 Mein Wissen einbeziehen" (Standard AN) steuerbar,
  Transparenz-Hinweis „N Notizen als Kontext genutzt". Nur `redOs.notizen` (Tresor/
  Tagebuch/Intima sind eigene Speicher → nie enthalten). `chatMitAgent` bekam einen
  additiven optionalen Parameter `zusatzKontext` (rückwärtskompatibel); +2 Vitest-Tests.
- **Mehr Inhalt**: Lernkarten-Bibliothek um mehrere Fach-Pakete erweitert (Finanz-ABC,
  Lernen lernen, Elektro-NIN, ABU, Deutsch, Mathe, Erste Hilfe, Geo/Geschichte, Physik,
  Informatik, Englisch A1); RED Prompt-Bibliothek um 9 Vorlagen (Elektro/NIN, Finanzen,
  Reflexion, Wochenplanung).
