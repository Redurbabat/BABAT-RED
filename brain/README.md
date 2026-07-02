# 🧠 /brain — Das Gehirn von BABAT RED

Dieses Verzeichnis ist die **Klartext-Wissensbasis** des RED AI Operating System.
Alles hier ist Markdown: versionierbar, durchsuchbar, von Mensch UND KI lesbar.

| Datei | Zweck |
|---|---|
| `CONTEXT.md` | Wer ist der Nutzer, was ist das System, was ist der Stand |
| `MANIFEST.md` | Was RED OS ist und was es nie sein darf |
| `MISSION.md` | Der Auftrag |
| `GOALS.md` | Konkrete, messbare Ziele |
| `RULES.md` | Unverhandelbare Regeln für alle Agenten |
| `MEMORY.md` | Architektur des Gedächtnisses (Kurz-/Mittel-/Langzeit) |
| `agents/` | Die 10 RED-Agenten (Rolle, Ziele, Regeln, Prompt) |

Die Vision und Roadmap liegen bewusst im Repo-Root (`VISION.md`, `ROADMAP.md`) —
hier wird nur darauf verwiesen, damit es EINE Wahrheit gibt.

Die React-App lädt die Agenten-Definitionen aus
`app/src/features/agenten/data/agents.ts` — diese Datei ist das
maschinenlesbare Spiegelbild von `brain/agents/`. Änderst du einen Agenten,
ändere BEIDE Orte (oder bitte einen RED-Agenten darum).
