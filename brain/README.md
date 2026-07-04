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
| `agents/` | Die 20 RED-Agenten-Betriebshandbücher + [CHARTA](agents/CHARTA.md) + [INDEX](agents/INDEX.md) |

Die Vision und Roadmap liegen bewusst im Repo-Root (`VISION.md`, `ROADMAP.md`) —
hier wird nur darauf verwiesen, damit es EINE Wahrheit gibt.

Die React-App lädt ihre (kürzeren) Agenten-Definitionen aus
`app/src/features/agenten/data/agents.ts` (aktuell 10 Personas). Die
**Quelle der Wahrheit** sind die Betriebshandbücher in `brain/agents/`
(CHARTA + 20 Handbücher, seit 2026-07-04) — Registry-Prompts sind deren
Kurzfassung. Änderst du Grundsätzliches, ändere zuerst das Handbuch.
