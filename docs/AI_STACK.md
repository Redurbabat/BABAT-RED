# AI_STACK — Entwicklungs-Werkzeuge für BABAT RED

> Diese Werkzeuge helfen **Claude Code** beim Arbeiten am Repo. Sie ändern die
> laufende App (Vercel `/` und `/react/`) **nicht** — es ist reine Entwickler-
> Infrastruktur in `.claude/`. Kuratierte, schlanke Auswahl aus **ECC**
> (github.com/affaan-m/ECC, MIT-Lizenz — siehe `.claude/ECC-LICENSE`).

## Warum nur eine Auswahl?
BABAT RED ist **Vite + React 19 + TypeScript + Tailwind 4** (plus die Vanilla-
Live-App) — **kein Next.js**. Deshalb wurden aus ECCs 67 Agenten / 277 Skills /
23 Sprach-Regelsätzen nur die für diesen Stack relevanten übernommen. Ausgelassen:
alle Fremdsprachen-Reviewer (Python/Go/Rust/Java/PHP/Swift/…), Auto-Hooks und
kostenpflichtige MCP-Server.

## Installiert (in `.claude/`)

| Bereich | Inhalt | Bewertung |
|---|---|---|
| **Agenten** | 12 Sub-Agenten (React/TS/Web) — siehe `AI_AGENTS.md` | ⭐⭐⭐⭐⭐ Pflicht |
| **Rules** | Coding-Regeln: `typescript/ react/ web/ common` | ⭐⭐⭐⭐⭐ Pflicht |
| **Skills** | 8 Skills (a11y, React-Patterns/-Perf/-Testing, e2e, Design) | ⭐⭐⭐⭐ Optional |
| **Bestehend** | GStack-lite Reviews (`.claude/commands/`), Graphify, `SKILL.md` | ⭐⭐⭐⭐⭐ Pflicht |

## Nicht installiert (bewusst)
- ❌ Auto-Hooks (`hooks/`) — führen Befehle automatisch aus; Risiko + ungewollt.
- ❌ Fremdsprachen-Reviewer & -Rules (12 Ökosysteme) — irrelevant für den Stack.
- ❌ Kostenpflichtige MCP-Server (Firecrawl, Jira) — Verstoß gegen „nur kostenlos".
- ❌ `install.sh` / `npm install` von ECC — würde 80 MB + fremde Abhängigkeiten ziehen.

## Nutzung
- Agenten: über die Agent-Auswahl (z. B. „nutze react-reviewer für diese .tsx").
- Rules/Skills: Claude Code liest sie kontextabhängig; Skills per `/<skill>` aufrufbar.
- Bestehende Reviews weiter über `/architecture-review`, `/design-review` etc.
