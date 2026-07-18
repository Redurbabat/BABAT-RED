# RED Tool-Calling — echtes JSON-Schema-Function-Calling

> Modul: `app/src/apps/ai/toolcall/` · Tab: 🎛 **RED Werkzeuge** (`toolcall`, ai-Domäne)
> Team Maschinenraum, Branch `team/maschinenraum-ai`. Ergänzt `docs/ai/RED_AI_PHASE_PLAN.md`.

## Was es ist (und was die Lücke war)

Vor dieser Schicht war „Tool-Use" in BABAT RED nur **Prompt-JSON**: Agenten wurden
gebeten, JSON zu schreiben, das die App dann heuristisch parste. Es war **nicht** an die
native **`tools`-API** der Modelle angebunden. RED Tool-Calling schließt diese Lücke:
Werkzeuge werden als **echtes JSON-Schema** definiert und als **nativer `tools`-Parameter**
an das Modell geschickt; das Modell antwortet mit strukturierten `tool_calls`, die wir
typisiert zurückparsen.

Alles ist **additiv**, **rückwärtskompatibel** und läuft **hinter einem Schalter**
(`redOs.toolcall.aktiv`, Standard AUS). Ohne Werkzeuge verhält sich `kiChat` exakt wie zuvor.

## Architektur (eine Datei, eine Aufgabe)

| Datei | Aufgabe |
|---|---|
| `services/ToolSchema.ts` | Provider-neutrale Werkzeug-Definitionen (`RedToolDef`, JSON-Schema) + Katalog. |
| `services/ToolProviderFormat.ts` | `RedToolDef[]` → nativer `tools`-Parameter je Provider **und** Antwort → `RedToolCall[]` (pure, dependency-frei). |
| `services/ToolChat.ts` | `kiChatMitWerkzeugen` — schickt die Werkzeuge über die **3 bestehenden Adapter** (Ollama/OpenAI-kompatibel/Anthropic), Retry + Ops-Trace. **Kein zweiter KI-Pfad.** |
| `services/ToolExecutor.ts` | `RedToolCall` → geplante **additive** Aktion → **RED-Trust-Verify-Gate** (`mitVerifizierung`). Lese-Werkzeuge sofort ausführbar. |
| `services/ToolCallRunner.ts` | Chat→Planung + agentische **Such-dann-Handeln-Schleife** (Lese-Ergebnisse werden zurückgespeist; harter Rundenstopp). |
| `services/ToolAgentBridge.ts` | Anbindung an das kernel-Capability-Manifest/ToolPolicy: Werkzeuge **je Agent** begrenzen, Trust-Freigabe bewerten. |
| `services/ToolCallSettings.ts` | Der **Schalter** `redOs.toolcall.aktiv` + Ausführungs-Verlauf (selbstheilend). |
| `RedWerkzeuge.tsx` | UI-Tab: Schalter, Katalog, Test-Konsole, Verlauf. |
| `ChatWerkzeuge.tsx` | **Anbindung an den RED-AI-Chat**: „🎛 Als Aktion prüfen" unter der Eingabe — nur wenn Schalter an + Agent hat Werkzeuge (agent-gescopt via `werkzeugeFuerAgent`). |

### Protokoll-Unterschiede der Provider (in `ToolProviderFormat.ts` gekapselt)

- **OpenAI-kompatibel**: `tools:[{type:"function",function:{name,description,parameters}}]` →
  `message.tool_calls[].function.arguments` = **JSON-String**.
- **Anthropic**: `tools:[{name,description,input_schema}]` →
  `content[]{type:"tool_use",id,name,input:OBJEKT}`.
- **Ollama** (native tools): OpenAI-nah → `message.tool_calls[].function.arguments` = **Objekt**.

## Werkzeug-Katalog (Stand)

Lesend (sofort, kein Datenrisiko): `notiz_suchen`, `finanz_lesen` (Monats-Aggregat),
`todo_lesen`.
Schreibend (**nur additiv**, jede Aktion **bestätigt + durchs Verify-Gate**):
`notiz_anlegen`, `todo_anlegen`, `erinnerung_anlegen`, `termin_anlegen`, `buchung_erfassen`.

## Sicherheits-Boden (unverhandelbar)

1. **Keine privaten Speicher**: Tresor, Tagebuch, Intima und API-Keys sind nie ein
   Werkzeug-Scope (im Capability-Manifest hart blockiert).
2. **Privat-Leak-Wächter**: Der Verifier (`verifiziere` in RED Trust) blockiert jede
   Aktion, deren Inhalt nach Passwort/Key/Tresor aussieht — VOR dem Anwenden.
3. **Nichts automatisch**: Jede schreibende Aktion braucht den Klick des Nutzers und
   läuft dann durch `mitVerifizierung` (verifiziert, verbucht im Trust-Ledger, wendet
   nur bei Erfolg an).
4. **Nur additiv**: Der Katalog enthält keine destruktiven Werkzeuge (kein Löschen/
   Überschreiben). Ein späteres `kritisch`-Werkzeug bräuchte Snapshot + härteres Gate.
5. **Export-tabu**: `redOs.toolcall` (Schalter + Verlauf) liegt unter `redOs` und wird vom
   RED-Datenpaket **nicht** exportiert (siehe `settings/.../DatenpaketExport.ts`).
6. **Ein Choke-Point**: Alles läuft über `kiChat`/`kiConfig` — Ops-Trace greift automatisch
   („kein Agent ohne Trace"), Keys bleiben lokal.

## Erweitern (ein neues Werkzeug hinzufügen)

1. `RedToolDef` in `ToolSchema.ts` definieren (`name` = snake_case, `id` an ToolRegistry
   angelehnt) und in `WERKZEUGE` aufnehmen.
2. In `ToolExecutor.planeToolAktion` (schreibend) einen `case` ergänzen, der Argumente
   normalisiert, ein `payload` für den Verifier setzt und den **bestehenden** Mutator der
   Ziel-Domäne aufruft (Fremd-Domänen nur lesend importieren — nie deren Dateien ändern).
   Lesende Werkzeuge in `fuehreLeseWerkzeug` ergänzen.
3. Optional: das Werkzeug in `kernel/tools/ToolRegistry.ts` spiegeln (gleiche `id`), damit
   das Capability-Manifest es je Agent scopen kann.
4. Vitest ergänzen (gemockter fetch für Format/Parse, Planung + Gate für den Executor).

## Tests

`services/__tests__/`: `ToolProviderFormat` (Format+Parse 3 Provider), `ToolChat`
(kiChatMitWerkzeugen je Provider + Ops-Trace), `ToolExecutor` (Planung, Verify-Gate,
Leak-Block, Lese-Werkzeuge), `ToolCallRunner` (Such-dann-Handeln-Schleife, Rundenlimit),
`ToolAgentBridge` (Manifest-Scoping + Trust-Freigabe). Alle mit gemocktem `fetch`.
</content>
