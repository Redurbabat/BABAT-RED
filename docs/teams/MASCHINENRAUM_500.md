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

Verifikation je Welle: tsc 0 · oxlint 0 Fehler · vitest grün.
</content>
</invoke>
