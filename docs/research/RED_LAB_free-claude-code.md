# RED Research Lab — Analyse: `Alishahryar1/free-claude-code`

> CRO-Analyse (nicht Entwickler-, sondern Chief-Research-Officer-Blick). Ziel: entscheiden,
> was BABAT RED objektiv verbessert — und nur das übernehmen. Quelle vom Nutzer vorgegeben.

## Steckbrief

| Feld | Wert |
|------|------|
| Repo | https://github.com/Alishahryar1/free-claude-code |
| Sprache | Python 3.14 (FastAPI + Uvicorn) |
| Zweck | **Lokaler Proxy-Server**, der API-Traffic von Claude Code / Codex auf 24 LLM-Provider umleitet (protokoll-kompatibel) |
| **Lizenz** | **MIT** — Übernahme erlaubt bei Attribution |

## Architektur (Kurz)

- `api/` FastAPI-Routen + Service-Layer + Modell-Routing
- `core/` Protokoll-Helfer, SSE, Responses↔Anthropic-Konvertierung
- `providers/` 24 Provider-Backends (NVIDIA NIM, OpenRouter, Gemini, DeepSeek, Mistral, Groq,
  Ollama, llama.cpp, LM Studio …)
- `messaging/` Discord/Telegram-Bots + Voice-Transkription (Whisper/NIM)
- `cli/` `fcc-server` / `fcc-claude` / `fcc-codex`
- Admin-UI unter `/admin`

## Stärken

- **Provider-agnostischer Layer** mit **nativer Anthropic-`/v1/messages`-Kompatibilität** +
  OpenAI-`/v1/responses`-Konvertierung.
- **Per-Modell-Routing** (Opus/Sonnet/Haiku → verschiedene Backends).
- Sauberer SSE-/Streaming-/Tool-Use-/Reasoning-Handling.

## Schwächen / Nicht passend für BABAT RED

- **Es ist ein Server** (Python/FastAPI). BABAT RED ist bewusst **Browser-only, local-first,
  kein Server** (Security-/Architektur-Boden, gilt auch mit `RED REDUR`).
- Discord/Telegram-Bots, Voice-Server, Admin-Server → server-seitig, kein Browser-Äquivalent.
- Python ≠ TS — nichts wörtlich übernehmbar; nur die **Idee/Architektur**.

## Entscheidung (adopt / reject)

| Komponente | Entscheidung | Begründung |
|------------|--------------|------------|
| Provider-Layer mit **Anthropic-Messages-Support** | ✅ **Übernehmen (in TS neu gebaut)** | Genau der dokumentierte Erweiterungspunkt `kiChat`; hebt RED von 2 auf 3 Provider-Klassen. |
| Per-Modell-Routing-Idee | 🟡 Teil-Idee | Aktuell 1 aktiver Provider; Claude-Modell frei wählbar. Voll-Routing = spätere Kür. |
| Python-Proxy-Server | ❌ Ablehnen | Verletzt Local-First/kein-Server-Boden. |
| Discord/Telegram/Voice/Admin | ❌ Ablehnen | Server-seitig, außerhalb Browser-PWA. |
| Computer-Use / bash / text-editor Tools | ❌ Ablehnen | Server-/OS-Sandbox nötig, nicht browser-fähig. |

## Umgesetzt (dieser PR)

**Neuer Anthropic-(Claude-)Adapter**, rein im Browser, am bestehenden Choke-Point `kiChat`
(`apps/ai/agenten/services/OllamaService.ts`):

- `anthropicChat` / `anthropicChatStream` → `POST /v1/messages`, Header `x-api-key` +
  `anthropic-version: 2023-06-01` + `anthropic-dangerous-direct-browser-access: true`.
- System-Prompt korrekt in Top-Level-`system` getrennt; `messages` nur `user`/`assistant`;
  Bilder → base64-Blöcke; SSE `content_block_delta` → Token-Stream.
- Provider `"anthropic"` in `kiConfig`/`kiChat`/`kiErreichbar`/`kiModelle`.
- Schema-Felder `anthropicUrl/anthropicKey/anthropicModel` unter `redOs` → **Datenpaket-tabu**
  (Key bleibt nur lokal). UI-Umschalter „🧠 Claude (Anthropic)" im RED-AI-Panel.
- Ops-Trace greift automatisch (kiChat-Wrapper) — „kein Agent ohne Trace".

## Attribution (MIT)

Die Provider-Layer-/Anthropic-Kompatibilitäts-**Idee** stammt aus `Alishahryar1/free-claude-code`
(MIT License). BABAT RED übernimmt **keinen Code** (dort Python-Server), sondern hat den
Browser-tauglichen Anthropic-Adapter **eigenständig in TypeScript neu implementiert**. MIT-
Lizenztext des Originals: https://github.com/Alishahryar1/free-claude-code (LICENSE).
