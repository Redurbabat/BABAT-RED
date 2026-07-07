# RED Intelligence — die 30-Ideen-Vision (Stand 2026-07-07)

> Nutzer-Vision (2026-07-07, `RED REDUR`): 30 Ideen, damit BABAT RED nicht „ein
> besseres Obsidian", sondern ein **AI Operating System fürs Leben** wird. Kern-
> these: der nachhaltige Vorteil liegt im über Jahre gewachsenen **persönlichen
> Wissensgraphen** — nicht im LLM. Darum: alles **lokal-first & deterministisch**
> aus deinen eigenen Daten abgeleitet, LLM nur als optionale Veredelung.

## Leitplanke (bindend)
Alle Intelligence-Features lesen/schreiben nur `redOs.notizen` + abgeleitete Daten.
**Tagebuch, Tresor, Intima bleiben hart privat** — nichts davon fließt in Analysen,
Export oder KI. Kein Server für private Inhalte (Sicherheits-Boden, gilt auch mit
`RED REDUR`).

## Umgesetzt (PRs #238–#242)

| # | Idee | Bereich (Tab) | Kern |
|---|------|---------------|------|
| 1 | **MemoryRank** | `brain/memoryrank` | Echtes PageRank über den [[Wikilink]]-Graphen × Typ-Gewicht × Frische × Favorit; Themen-Heatmap. „Google hat PageRank, RED hat MemoryRank." |
| 3 | **Knowledge DNA** | `brain/dna` | Themen-DNA (mit Trend), Denkstile (Notiz-Typen), prägende Notizen, Bücher/Personen, „So denkst du". Grundstein Digital Twin. |
| 9 | **Connection Finder** | `brain/verbindungen` | Versteckte Verbindungen (geteilte Tags/Ziele/Begriffe, noch nicht verlinkt); 1 Klick schreibt den [[Link]] zurück. |
| 8 | **Missing Knowledge** | `brain/luecken` | Ghost-Links (verwiesen, nie geschrieben), dünne Themen, offene Fragen, wichtig-aber-verstaubt, Inseln. |
| 5 | **Decision Simulator** | `ai/entscheidung` | Optionen × offene Ziele × DNA-Themen → Empfehlung; Handoff an AI Council + Decision Journal. |
| 12 | Memory Heatmap | in MemoryRank/DNA | Themen nach kumuliertem Rang (Chip-Größe = Gewicht). |
| 4 | AI Council | `ai/rat` | Multi-Agenten-Debatte (existierte; Decision Sim reicht Fragen hinein). |
| 11 | AI schreibt Notizen | `brain/reasoning` | Rückkopplungsschleife (Morning Brief/Weekly/Meeting/Decision). |
| 30 | Digital Twin (kognitiv) | Knowledge DNA (Grundstein) | Denk-Modell aus Notizen; wächst mit MemoryRank/DNA/Connections. |

## Bereits vorhanden (frühere Sessions)
Universe Map (#22, `universe`/`wissensgraph`), Personal Wikipedia (#10, Wissen +
[[Wikilinks]]), Daily Intelligence (#19, Discover + Morning Brief), Digital Twin als
Szene (`universe/digitaltwin` — physisch, nicht kognitiv).

## Nächste sinnvolle, lokal-deterministische Bausteine
- **#23 Memory Compression** — Pyramide: alle Notizen → Kernideen (Top-MemoryRank) →
  Prinzipien (Top-Themen) → 1 Philosophie.
- **#15 Contradiction Finder** — themengleiche Notizen mit gegensätzlichen Aussagen.
- **#7 Future Memory / #21 Goal Gravity** — Ziel rückwärts in tägliche Hebel zerlegen
  (baut auf RED Path).
- **#2 Zeitmaschine / #6 Life Replay** — Zeitfenster über alle (nicht-privaten) Daten.
- **#20 Energy Graph** — Produktivität nach Tageszeit aus Zeitstempeln.

## Architektur-Merke
Neue Analyse-Services stützen sich IMMER auf vorhandene Primitive
(`MemoryRankService`, `KnowledgeDnaService`, `WissenService`: parseWikilinks/
parseTags/backlinks/isolierteNotizen) — nicht doppeln. Jeder neue Tab = 6-Punkt-
Verdrahtung (SpaceId/TabId · LEGACY_TAB_TO_SPACE · redOsRouter VALID_TABS ·
moduleRegistry · navigationRegistry). `heute: Date` injizierbar für deterministische Tests.
