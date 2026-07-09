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

## Nächste Wellen (priorisiert, nicht committed — Vorschlag)

1. **RAG-Kontext-Auswahl statt Recency-Dump**: `MemoryService.baueKontext` nutzt `sucheRelevant`
   auf `langzeit`-Fakten + `kurzzeit`-Events gegen die aktuelle Nutzerfrage, statt blind die
   letzten 10 Events + alle Fakten einzufügen — kleinerer, relevanterer Kontext, weniger Tokens.
2. **Echtes JSON-Schema-Tool-Calling**: `ollamaChat`/`openaiChat`/`anthropicChat` um einen
   optionalen `tools`-Parameter erweitern (OpenAI `tools`/Anthropic `tools`-Block), `ToolRegistry`
   als Schema-Quelle statt nur UI-Katalog. Größere, invasive Änderung — eigene Welle,
   erst Design-Review (betrifft alle 3 Provider-Adapter).
3. **MemorySucheService** (`sucheAlles`) auf `sucheRelevant` umstellen (aktuell AND-Substring
   über alle Wörter — funktioniert, aber keine Rangfolge bei vielen Treffern).
4. **Vitest für die Service-Schicht**: erster Unit-Test-Runner, beginnend mit den neu
   gehärteten Choke-Points (`mitRetry`, `ziehPlan`, `sucheRelevant`) — bewusste
   Abweichung vom „nichts auf Vorrat"-Prinzip, weil Null-Testabdeckung an den
   KI-Choke-Points ein Risiko ist, keine Bequemlichkeit. Braucht kurze Nutzer-Rückfrage
   (neue Dependency) vor der Umsetzung, auch unter RED REDUR (Architekturentscheid).
5. **RedCeoService robuster**: aktuell 1-Runden-Beratung ohne Iteration; ein zweiter
   Beratungs-Durchgang bei 🔴-Verdikt (die anderen Rollen sehen das Blocker-Urteil und
   dürfen widersprechen) wäre echte Selbstkorrektur statt nur Ampel-Anzeige.
6. **Fehler-Taxonomie am `kiChat`**: aktuell werden alle Fehler als generische `Error`
   geworfen; ein `KiFehler`-Typ (network/auth/model/empty) würde Callern (RED MAX, Agenten-
   Chat) gezielteres Verhalten erlauben (z. B. nur bei `network` retryen, nicht bei `auth`).
