# Scout-Dossier: KI lokal & RED-AI-Infrastruktur (S-109…S-128)

> Ist-Stand: EIN Choke-Point `kiChat` (Ollama/Groq/OpenRouter/Anthropic…) mit
> Retry/Backoff + Ops-Trace + Trust-Verifier; BM25-Relevanz; MemoryService;
> eigener SSE-Parser im Streaming. Boden: kein Server, Privates nie ans Modell.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-109 | **@huggingface/transformers** (transformers.js) | 4.2.0 | 2026-04 | Apache-2.0 | ⭐⭐ ECHTE lokale Embeddings im Browser (z. B. multilingual-e5-small, ~30 MB ONNX, einmalig gecacht): semantische Suche über Notizen OHNE Server, OHNE API-Key — die Local-First-Antwort auf „Vektor-RAG". Als Opt-in (Modell-Download nur nach Klick) |
| S-110 | onnxruntime-web | 1.27.0 | 2026-06 | MIT | ⭐ kommt als Motor unter S-109 mit (WebGPU/WASM) — keine getrennte Entscheidung nötig, nur als Chunk-Größe einplanen |
| S-111 | @mlc-ai/web-llm | 0.2.84 | 2026-05 | Apache-2.0 | 👁 komplettes LLM im Browser via WebGPU (Llama/Phi/Qwen, 1–4 GB Modelle): faszinierend und Local-First-konform, aber Gerätelast hoch. Beobachten — Ollama-Bridge deckt den Bedarf besser |
| S-112 | **gpt-tokenizer** | 3.4.0 | 2025-11 | MIT | ⭐ präzise Token-Zählung statt der ehrlichen aber groben chars/4-Schätzung in RED Ops → Kosten-Reports werden belastbar. Klein, rein lokal |
| S-113 | eventsource-parser | 3.1.0 | 2026-05 | MIT | 👁 battle-tested SSE-Parsing (Chunk-Grenzen, Multi-Line-Events): der eigene Stream-Parser in OllamaService funktioniert — Paket nur, falls dort je wieder Parsing-Bugs auftauchen (bekannte Fehlerklasse) |
| S-114 | Vercel AI SDK (ai) | — | — | Apache-2.0 | ❌ Provider-Abstraktion ist mit `kiChat` bereits SELBST gebaut und an RED Ops/Trust verdrahtet — ein Framework darüber würde den Choke-Point entwerten |
| S-115 | LangChain.js | — | — | MIT | ❌ gleiche Begründung; Ketten/Agenten existieren als eigene, auditierbare Services (Conductor/Trust/CEO) — Framework-Magie wäre ein Rückschritt an Erklärbarkeit |

**Prozess-/Wissens-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-116 | Hybrid-RAG-Plan | Stufe 1: BM25 (existiert) · Stufe 2: + Embeddings (S-109) · Fusion per Reciprocal-Rank. Vektor-„Datenbank" = Float32Array + IDB (KEIN Paket — bei <50k Notizen reicht Brute-Force-Cosine <10 ms) |
| S-117 | Embedding-Modellwahl | multilingual-e5-small (384 dim) deckt DE gut, KU brauchbar; paraphrase-multilingual-MiniLM als Alternative. Vor Entscheid: 20 echte Notiz-Queries als Mini-Benchmark |
| S-118 | Whisper im Browser | transformers.js kann whisper-tiny/base LOKAL → Audio→Notiz OHNE Sidecar möglich (heute Sidecar-pflichtig). Opt-in wegen Modellgröße; Sidecar bleibt der Qualitätsweg (large-v3), Browser-Whisper der Bequem-Weg |
| S-119 | Kurdisch-Embeddings | Ehrlich: KU ist in allen kleinen Modellen unterrepräsentiert — semantische Suche wird DE-stark, KU-schwach. Nicht als „funktioniert für alles" verkaufen |
| S-120 | Tool-Calling-Schema | Der geplante Function-Calling-Ausbau (RED_AI_PHASE_PLAN) braucht kein Paket: JSON-Schema-Definitionen + zod-Validierung (TOP 5) der Modell-Antworten = vollständige, typsichere Kette |
| S-121 | Prompt-Injection-Boden | Gerenderte KI-Ausgaben laufen künftig durch DOMPurify (TOP 5); zusätzlich dokumentierte Regel: KI-Text NIE als HTML, immer als Markdown durch den eigenen Renderer |
| S-122 | Kontext-Budget | gpt-tokenizer (S-112) ermöglicht ECHTES Kontextfenster-Management in baueKontext (heute Recency-Dump, bekannte Lücke) — Token-genau kürzen statt Zeichen-raten |
| S-123 | LLM-Eval lokal | promptfoo & Co. sind CLI/Server-lastig; der RED-Weg: eigene Eval-Fälle als JSON + `mitVerifizierung()`-Gate ausbauen (existiert!) — dokumentiert als bewusster Eigenweg |
| S-124 | Modell-Katalog-Pflege | Kein Paket, Prozess: die Vorlagen im RED-AI-Panel (Groq/OpenRouter/Anthropic-Modellnamen) altern schnell → Quartals-Check als Scout-Wiedervorlage |
| S-125 | Streaming-Abbruch | AbortController-Durchreichung am Choke-Point prüfen (Nutzer bricht lange Antwort ab → Request wirklich beendet = Kosten gespart) — Qualitäts-Notiz für Team Core |
| S-126 | Reranking | Falls Hybrid-RAG (S-116) je zu schwach: Cross-Encoder-Reranker via transformers.js als Stufe 3 — dokumentiert, NICHT jetzt |
| S-127 | Datenschutz-Grenze | Embeddings-Index gehört unter `redOs.*`-Tabu-Logik: er IST ein Inhalts-Derivat (Tresor/Tagebuch/Intima dürfen NIE in den Index — gleiche Ausschlussliste wie sucheAlles) |
| S-128 | **Dossier-Fazit** | Reihenfolge: S-112 (Token, klein) → S-109/S-116 (Embeddings-RAG als Opt-in-Projekt) → S-118 (Browser-Whisper). Frameworks (S-114/S-115) bleiben draußen — der Choke-Point ist der Wettbewerbsvorteil |
