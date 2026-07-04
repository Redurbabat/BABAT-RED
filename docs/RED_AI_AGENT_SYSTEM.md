# RED AI Agent System

Daten: `brain/red-ecosystem/redAiAgents.json`. Ergänzt die vorhandenen
Betriebshandbücher in `brain/agents/` (Charta + 20 Handbücher) und die App-Registry
(`app/src/features/agenten/data/agents.ts`).

## RED CEO
Chef-Agent, der alle Spaces verbindet: tägliches Briefing, offene Aufgaben, verbindet
Health/Finance/Learning/Atlas/Brain, macht Vorschläge, erkennt Risiken, analysiert
Fortschritt, antwortet menschlich — **führt aber keine riskanten Aktionen ohne Zustimmung
aus** (Geld, Veröffentlichungen, Löschen → Eskalation).

## Spezial-Agenten (11)
| Agent | Bereich | connectedSpaces (Auszug) |
|---|---|---|
| NOVA | Persönlicher Assistent | red-core, red-calendar, red-habits |
| ATLAS | Karten, Schweiz, Reisen | red-atlas, red-transit, red-travel, red-switzerland |
| PULSE | Gesundheit, Fitness, Ernährung | red-health, red-fitness, red-nutrition, red-sleep |
| MINT | Finanzen | red-finance, red-investing, red-crypto |
| VOLT | Elektriker, Schule, Technik | red-electric, red-learning, red-exams |
| FORGE | Programmierung | red-developer, red-labs |
| ECHO | Brain, Obsidian, Wissen | red-brain, red-research, red-knowledge-galaxy |
| ORION | Recherche | red-research, red-brain |
| LUX | Design | red-design, red-core |
| VAULT | Sicherheit | red-vault, red-security, red-cloud |
| LYRA | Sprache, Texte | red-language, red-social, red-brain |

Jeder Agent hat: `id, name, role, personality, tasks, connectedSpaces, tools, memoryType,
exampleCommands, safetyRules`.

## Sicherheitsregeln (für alle)
- Charta gilt (Wahrheit vor Gefälligkeit, keine Anlage-/Heil-/Rechtsberatung).
- Tresor/Tagebuch/Keys/Health-Daten nie an externe KI ohne Opt-in.
- Keine Geld-/Veröffentlichungs-/Lösch-Aktionen ohne ausdrückliche Zustimmung.
- Bei Unsicherheit `(?)`; Quellen nennen.

## Verhältnis zu bestehenden Agenten
Die App-Registry hat 20 Personas; `redAiAgents.json` fokussiert die 12 Kern-Rollen mit
Space-Verknüpfungen für das Ökosystem. IDs sind kompatibel (z. B. `red-ceo`, `echo`, `mint`).
