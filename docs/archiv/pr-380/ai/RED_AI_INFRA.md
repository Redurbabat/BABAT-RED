> Historische Referenz aus PR #380, Stand `6e763e5c` (Juli 2026).
> Am 31.10.2026 erhalten, nicht als aktive Arbeitsanweisung übernommen.
> Bei Widersprüchen gelten die heutige Constitution, Roadmap und Architektur.

# RED AI-Infrastruktur — die Landkarte

> **Infrastruktur-Phase 4** (aus `docs/architecture/RED_INFRASTRUKTUR_PLATTFORM.md`).
> Macht den vorhandenen KI-Datenfluss an EINER Stelle sichtbar: vom UI über den
> Choke-Point `kiChat`, durch Retry/Ops/Leak-Wächter/Provider-Fallback, das Verifier-
> Gate bis ins Trust-Ledger — und wo MCP und die lokale RAG andocken. Beschreibend
> (Ist-Stand), kein Umbau. Grundlage: Operating Manual Handbuch 3 + Kap. 16;
> `docs/ai/RED_AI_PHASE_PLAN.md`, `docs/architecture/RED_MAX_ARCHITECTURE.md`.

## 1. Der Datenfluss (ein Choke-Point)

```
UI / Agent / Automation
        │
        ▼
  baueKontext(db, frage)          ← Kontext: freigegebene Kennzahlen + Fakten (RAG) +
        │                            Woche + jüngste Ereignisse; Privates NIE geladen
        ▼
  kiChat  (OllamaService.ts)      ← DER EINE Choke-Point
   ├─ Retry/Backoff                 (transiente Netzfehler, PR #330 — bricht ab,
   │                                 sobald ein Stream schon Tokens lieferte)
   ├─ Ops-Kostentrace               (redOs.ops — Token-Schätzung + Kostenformel)
   ├─ Privat-Leak-Wächter           (Passwort/Key/Tresor blockiert)
   └─ Provider-Fallback             (Cloud Groq/OpenRouter/… · Ollama lokal · Anthropic · Stub)
        │
        ▼
  Antwort (ggf. Stream)
        │
        ▼
  RED Trust  (verifiziere)        ← Gate VOR Wirkung: deterministische Verifier
        │                            + IMMER Privat-Leak-Wächter
        ▼
  Wirkung nur wenn ok             ← schreiben/übernehmen; destruktiv = Snapshot/Rollback
        │
        ▼
  Trust-Ledger (berechneTier)     ← watch → queue → auto; Auto-Weiter hält bei 🔴
```

## 2. Die Bausteine (Ist-Stand, alle vorhanden)

| Baustein | Rolle | Ort |
|---|---|---|
| `kiChat` | einziger KI-Aufruf-Punkt: Retry/Ops/Leak/Fallback | `apps/ai/agenten/services/OllamaService.ts` |
| Provider | Cloud / Ollama / Anthropic / Stub | ebd. (kiConfig/kiChat/kiErreichbar/kiModelle) |
| `baueKontext` | RAG-Kontext für den Prompt | `apps/ai/agenten/services/MemoryService.ts` |
| RAG (BM25, dep-frei) | Relevanz statt Substring | `utils/textRelevanz.ts` (`sucheRelevant`/`tokenisiere`) |
| RED Trust | Verifier-Gate + Leak-Wächter + Ledger | `apps/ai/trust` |
| RED CEO Rat | Mehr-Agenten-Aufsicht am Plan-Gate | `apps/ai/redmax/services/RedCeoService.ts` |
| RED MAX | Orchestrator Ziel→Plan→Build→Verify→Report | `apps/ai/redmax` |
| MCP-Server (M2) | lokal, read-only, stdio | `tools/mcp/` |

## 3. RAG — wie der Kontext gewählt wird (und warum so)

`baueKontext(db, frage)` mischt bewusst zwei Prinzipien — das ist **Design, keine Lücke**:

- **Fakten (langzeit):** bei genug Fakten + vorhandener Frage → **Relevanz** über
  `sucheRelevant` (BM25, `utils/textRelevanz.ts`), Top-N; sonst alle. So kommt das
  thematisch Passende in den Prompt, nicht bloß das Neueste.
- **Jüngste Ereignisse (kurzzeit) + aktuelle Woche:** bleiben **nach Aktualität** —
  „was zuletzt passierte" ist per Natur recency-relevant; eine BM25-Filterung würde hier
  wichtige frische Ereignisse ohne Wort-Match fälschlich verdrängen (Regression-Risiko).
- **Notiz-Suche** (`WissenService.sucheNotizen`) nutzt ebenfalls `sucheRelevant`.

Damit ist der im AI-Phasenplan genannte Punkt „RAG statt Recency-Dump" für Fakten/Notizen
umgesetzt; die Recency-Teile sind **absichtlich** recency (nicht der zu behebende Dump).
Ehrliche Grenze: kein Server-Vektorspeicher (Local-First-Boden, `RED_MAX_ARCHITECTURE.md`
§1) — BM25 im Browser ist die dep-freie, offline Relevanz.

## 4. MCP — lokaler, read-only Zugriff

`tools/mcp/red-mcp-server.mjs` (Stufe M2, `docs/RED_MCP_PLAN.md`): stdio, kein Netz-Port,
**nur lesend**. Reader `redVaultReader.mjs` mit Privat-Blockliste
(`tresor·tagebuch·passwort·intima·secret·key·.env`) + Traversal-Schutz. **Reader-Tests
grün** (`node tools/mcp/redVaultReader.test.mjs`: 9 Checks inkl. Tabu-Block + Traversal).
Opt-in — das offizielle `@modelcontextprotocol/sdk` wird nur hier installiert, nicht ins
App-Bundle vendored. Aktivierung = Betreiber: `RED_VAULT_DIR` setzen + in `.mcp.json`
registrieren (Anleitung `tools/mcp/README.md`).

## 5. Sicherheits-Boden der AI-Infra (unverhandelbar)

- Tresor/Tagebuch/Intima/Krypto-Keys/Sync-Zugangsdaten gehen NIE in Kontext, Prompt,
  Report, Export oder MCP — der Leak-Wächter am `kiChat` ist die **letzte** Schranke,
  nicht die erste (Kontext lädt Privates gar nicht erst).
- Cloud-KI-Keys nur lokal (`redOs`, export-tabu). Echte Außenwirkung nur durch den Nutzer.
- Jede KI-Ausgabe mit Wirkung durch das Trust-Gate; destruktiv = Snapshot + Rollback.

## 6. Offen / nächste additive Schritte (mit Grund)

- **FSRS-/RAG-Personalisierung:** Review-/Nutzungs-Log additiv mitschreiben, später
  Gewichte lernen (DEPS-Report-Empfehlung) — eigene Welle, braucht Datenerhebung zuerst.
- **Echtes JSON-Schema-Tool-Calling:** invasiver Umbau am Plan-Pfad — eigene Welle
  (AI-Phasenplan), erst nach Freigabe.
- **MCP read-only Tools erweitern** (`red_kalender_woche`, `red_noten_zusammenfassung`):
  additiv möglich, wenn ein konkreter Nutzer-Bedarf da ist — nicht auf Vorrat.

## 7. Qualitätskriterium

Die AI-Infra ist gesund, wenn **jeder KI-Aufruf durch den einen Choke-Point** geht, der
Kontext **nie Privates** enthält, **jede Wirkung durch das Trust-Gate** läuft und die
Relevanz-Wahl (RAG) das thematisch Passende liefert, ohne die frische Aktualität zu
verdrängen. Diese Landkarte bleibt der Spiegel dieses Flusses — bei Änderungen mitpflegen.

