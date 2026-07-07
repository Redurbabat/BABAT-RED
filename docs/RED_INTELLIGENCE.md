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

## Autonomous-AI-OS-Layer (RED-Max-Report, local-first — `ai`-Domäne)
Aus `docs/architecture/RED_MAX_ARCHITECTURE.md`. „Kein Agent ohne Trace, kein Commit
ohne Verifier, keine Autonomie ohne Ledger" — lokal:
- ⚙️ **RED Ops** (`ai/ops`) — Trace + Kostenschätzung je `kiChat`-Aufruf, Budget-Tiers.
- 🛡 **RED Trust** (`ai/trust`) — Verifier + Trust-Ledger (watch→queue→auto), Leak-Wächter.
- 🔁 **RED Conductor** (`ai/conductor`) — autonomer Tick fährt die deterministischen
  Workflows durchs Verify-Gate; App-Boot 1×/Tag + „Jetzt ticken".
Kette: **Conductor → Verify-Gate → Ledger** (+ Ops-Trace). Alles unter `redOs`
(Datenpaket-tabu). Server/Next.js/Python-Rewrite bewusst abgelehnt.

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
| 30 | **Digital Twin (kognitiv)** | `brain/twin` (RED Twin) | Flaggschiff-Cockpit, fusioniert alle Services; Brain-Landing. |
| 21 | **Goal Gravity** | im RED Twin | Welche Gewohnheiten/Notizen je Ziel wirklich „ziehen". |
| 2/6 | **Zeitmaschine / Life Replay** | `home/zeitmaschine` | Monats-Zeitleiste aus allen nicht-privaten Daten. |

## „10 Dinge"-Ausbau (Batch 1–3, PRs #258–#260) — 10 Vision-Ideen als eigene Bereiche
Rein lokal & deterministisch, additiv, nur nicht-private Bereiche, keine KI-Pflicht.
Jeder als eigener Tab mit 6-Punkt-Verdrahtung.

| # | Idee | Bereich (Tab) | Kern |
|---|------|---------------|------|
| 15 | **Contradiction Finder** | `brain/widerspruch` | Zwei Notizen zum selben Tag mit gegensätzlicher Haltung (Polarität aus Signalwörtern). |
| 16 | **Opportunity Engine** | `brain/chancen` | Offene Ziele × passende Notizen/Personen (Begriffs-Overlap) + Projekt-Combos. |
| 27 | **Knowledge Compound Interest** | `brain/zins` | Notizen nach „später zurückverweisenden" Notizen ranken (haben Denken ausgelöst). |
| 10 | **Personal Wikipedia** | `brain/wiki` | #Tags/verlinkte Titel → Artikel: Definition, verwandte Notizen, Backlinks, Suche. |
| 26 | **Personal Operating Manual** | `brain/handbuch` | Aggregiert DNA+Energie+Ziele+Gewohnheiten zu „So denke/arbeite/entscheide ich". |
| 7 | **Future Memory** | `home/zukunft` | Zeit-Marker `@YYYY-MM-DD` in Notizen → am Datum wieder hervorgeholt (fällig/kommend). |
| 18 | **AI Mentor** | `brain/mentor` | Sokratische Fragen aus Themen/Lücken/Ghost-Links/Zielen/offenen Fragen. |
| 25 | **AI Shadow** | `brain/muster` | Unbewusste Muster: Signatur-Wörter, wiederkehrende Themen, Rhythmus, Längen-Tendenz. |
| 24 | **Automatic Book Integration** | `brain/lesestoff` | Bücher (db.buecher + typ:book) über Begriffs-Overlap mit Notizen/Themen verknüpft. |
| 13 | **Thinking Graph** | `brain/gedankenkette` | Idee-Herkunft aus [[Wikilinks]]+Zeit: „A führte zu B führte zu C" (längster Pfad). |

Neue Services stützen sich auf bestehende Primitive: `baueKnowledgeDna`,
`baueEnergie`, `findeWissensluecken`, `alleTags`, `notizTyp`, `parseWikilinks`,
`parseTags`, `leseRedOs`.

## Bereits vorhanden (frühere Sessions)
Universe Map (#22, `universe`/`wissensgraph`), Daily Intelligence (#19, Discover +
Morning Brief), Digital Twin als Szene (`universe/digitaltwin` — physisch, nicht
kognitiv). (Personal Wikipedia #10 ist jetzt als eigener Bereich `brain/wiki` gebaut.)

## Nächste sinnvolle, lokal-deterministische Bausteine
- **#14 Idea Evolution** — Versionsverlauf einer Idee (baut auf Gedankenketten auf).
- **#28 Autonomous Researcher** — braucht Live-KI + Netz (in der Sandbox nicht testbar).
- **#3 Future Memory 2.0** — Ziel rückwärts in fehlende Fähigkeiten/Bücher/Projekte zerlegen.

## Architektur-Merke
Neue Analyse-Services stützen sich IMMER auf vorhandene Primitive
(`MemoryRankService`, `KnowledgeDnaService`, `WissenService`: parseWikilinks/
parseTags/backlinks/isolierteNotizen) — nicht doppeln. Jeder neue Tab = 6-Punkt-
Verdrahtung (SpaceId/TabId · LEGACY_TAB_TO_SPACE · redOsRouter VALID_TABS ·
moduleRegistry · navigationRegistry). `heute: Date` injizierbar für deterministische Tests.
