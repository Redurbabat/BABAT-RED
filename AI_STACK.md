# AI_STACK.md — Tech-Entscheidungen für BABAT RED

> **Prinzip (CEO-Regel): Wir installieren nichts auf Vorrat.**
> Jede Abhängigkeit ist eine Verbindlichkeit — Wartung, Sicherheitsrisiko, Bundle-Größe.
> Eine Technologie wird erst integriert, wenn ihr **Auslöser** eintritt (Spalte „Wird installiert, wenn …").
> Bis dahin ist sie nur vorgemerkt. Ergänzt `VISION.md` (Wohin?) und `ROADMAP.md` (Wann?).

---

## 1. Aktiver Stack (installiert & im Einsatz — Stand 2026-07-04)

| Technologie | Wofür | Sicherheit |
|---|---|---|
| React 19 + Vite + TypeScript | RED-OS-App (`app/`), alle Bereiche | 🟢 |
| Tailwind CSS 4 | Design-System | 🟢 |
| **Motion** (`motion@12`) | Animationen — **bereits installiert**, ruhig & sparsam einsetzen | 🟢 |
| MapLibre GL | RED Atlas (Karte) | 🟢 |
| Supabase (per `fetch`, ohne SDK) | E2E-verschlüsseltes Cloud-Backup — nur Chiffrat in die Cloud | 🟢 |
| localStorage + IndexedDB | lokal-first Datenhaltung (`meinOrganizer_v4`, Dokumente) | 🟢 |
| Groq / OpenRouter / DeepSeek / Ollama | KI-Anbieter im RED-AI-Panel, Key nur lokal | 🟢 |
| Obsidian (Vault-Format) | Second-Brain-Export/Sync des Wissens-Moduls | 🟢 |
| Graphify | Code-Wissensgraph (`graphify-out/`) für die Entwicklung | 🟡 |
| Vercel + GitHub | Hosting (`babat-red.vercel.app`) + Versionierung | 🟢 |
| **Dependabot** | automatische Dependency-Updates (`.github/dependabot.yml`) | 🟢 |

**Das reicht für alles, was die App heute kann. Es fehlt nichts.**

---

## 2. Vorgemerkt — wird NUR bei konkretem Auslöser integriert

| Technologie | Link | Wird integriert, wenn … | Sicherheit |
|---|---|---|---|
| **MCP** (Model Context Protocol) | https://github.com/modelcontextprotocol | RED-Agenten von außen (Claude Code/Desktop) auf RED-Daten zugreifen sollen — **Stufenplan: `docs/RED_MCP_PLAN.md`** | 🟢 offiziell |
| Geprüfte MCP-Server (Auswahl aus https://github.com/punkpeye/awesome-mcp-servers) | s. Link | MCP-Basis steht UND ein konkreter Bedarf besteht (z. B. GitHub-, Filesystem-Server); **jeder Server einzeln geprüft** | 🟡 pro Server prüfen |
| Anthropic-Beispiele | https://github.com/anthropics | laufende Referenz beim Agenten-Ausbau — nur lesen, nichts installieren | 🟢 |
| LangGraph (nur Konzepte) | https://github.com/langchain-ai/langgraph | der RED Council echte Multi-Agent-Ketten braucht; Muster übernehmen, Library nur falls Bridge/Server existiert | 🟢 |
| ClaudeSidian | https://github.com/heyitsnoah/claudesidian | der Obsidian-Vault-Sync im Alltag läuft und Claude direkt im Vault arbeiten soll | 🔴 vorher Einzelreview |
| Taste Skill (Beispiele) | https://github.com/Leonxlnx/taste-skill | wir eigene Skills schreiben — nur als Lektüre, Code nie ungeprüft übernehmen | 🔴 vorher Einzelreview |
| ScrapeGraphAI | https://github.com/ScrapeGraphAI/Scrapegraph-ai | eine lokale Bridge/Server existiert und der Research-Agent echtes Web-Scraping braucht | 🟡 |
| Alpaca (Paper Trading) | https://github.com/alpacahq | der Finance Space Kurs-/Portfolio-Daten bekommen soll; **niemals echtes Geld** | 🟢 |
| Continue / OpenHands | https://github.com/continuedev/continue · https://github.com/All-Hands-AI/OpenHands | nur Ideenquelle für Agent-Architektur — keine Installation geplant | 🟢/🟡 |
| NotebookLM | https://notebooklm.google.com | externes Research-Werkzeug; keine privaten BABAT-Daten hochladen | 🟢 |
| Docker / PostgreSQL / Redis / Nginx | offizielle Repos | BABAT RED einen eigenen Server bekommt (Self-Hosting). Vorher: bewusst NICHT | 🟢 |
| GitNexus (Code-Wissensgraph) | https://github.com/abhigyanpatwari/GitNexus | Graphify nicht mehr reicht oder nicht mehr gepflegt wird — macht denselben Job (Code-Graph für KI-Agenten, 43k+ Sterne, 17 MCP-Tools); zwei Graph-Tools parallel wären doppelte Pflege ohne neue Fähigkeit. Achtung: PolyForm-Noncommercial-Lizenz (privat ok) | 🟡 (geprüft 2026-07-04) |

## 3. Verworfen

| Was | Warum |
|---|---|
| „Awesome Claude" / „1000 Prompts" / „Free Claude Hacks"-Sammlungen | Qualität/Sicherheit nicht prüfbar, teils manipulierte Repos — keine Grundlage |
| supabase-js SDK | bewusst weggelassen; `fetch` reicht, eine Abhängigkeit weniger |

---

## 4. Regeln für jede künftige Integration

1. **Auslöser eingetreten?** Wenn nein → nicht installieren, egal wie interessant.
2. **Sicherheits-Check vor Nutzung:** offizielles/aktives Repo? Keine verdächtigen
   `postinstall`-Skripte? Lizenz ok (MIT/Apache)? Bei MCP-Servern: welche Berechtigungen?
   Bei 🔴: Einzelreview (z. B. `/security-review`), jede Datei lesen, bevor etwas übernommen wird.
3. **API-Keys nur lokal**, Tresor-Krypto nie anfassen, nur Chiffrat in die Cloud.
4. **Nach Integration:** Eintrag von Tabelle 2 nach Tabelle 1 verschieben, Datum notieren.
5. Große Richtungsentscheidungen (Server, neue Plattform): ≥2 Alternativen + Empfehlung,
   erst nach Nutzer-Freigabe (Regel aus `CLAUDE.md`).
