/* ============================================================
 * 🧩 RED Skills — wiederverwendbare Vorlagen (RED-Max-Report „anthropics/skills",
 * local-first). Ein Skill ist eine benannte Vorlage: entweder eine strukturierte
 * NOTIZ-Vorlage (typ: "notiz") oder ein KI-PROMPT (typ: "prompt") zum Kopieren.
 * Deterministisch, offline; die KI ist optional. Eigene Skills liegen additiv in
 * redOs.skills.
 * ============================================================ */

import type { RedSkill as Skill, SkillTyp } from "../../../../database/schema";
export type { Skill, SkillTyp };

export const SKILL_KATEGORIEN = ["Wissen", "Entscheidung", "Lernen", "Produktivität", "Reflexion"];

export const BUILTIN_SKILLS: Skill[] = [
  {
    id: "meeting-cleanup", name: "Meeting-Struktur", icon: "🤝", kategorie: "Produktivität",
    beschreibung: "Rohnotizen eines Meetings in Zusammenfassung, Entscheidungen und Action Items gliedern.",
    typ: "notiz",
    vorlage: "---\ntyp: meeting\nstatus: raw\n---\n\n## Zusammenfassung\n\n## Entscheidungen\n- \n\n## Action Items\n- [ ] \n\n## Offene Fragen\n- ",
  },
  {
    id: "decision", name: "Entscheidungs-Analyse", icon: "⚖️", kategorie: "Entscheidung",
    beschreibung: "Eine Entscheidung sauber dokumentieren: Situation, Optionen, Annahmen, Risiken, Outcome.",
    typ: "notiz",
    vorlage: "---\ntyp: decision\nstatus: offen\n---\n\n## Situation\n\n## Optionen\n- \n\n## Annahmen\n- \n\n## Risiken\n- \n\n## Entscheidung\n\n## Erwartetes Ergebnis\n\n## Rückblick (später)\n",
  },
  {
    id: "research", name: "Research-Intake", icon: "🔬", kategorie: "Wissen",
    beschreibung: "Eine Quelle strukturiert erfassen: Kernaussagen, Claims, offene Fragen, Verknüpfungen.",
    typ: "notiz",
    vorlage: "---\ntyp: research\nstatus: offen\n---\n\n#research\n\n## Quelle\n\n## Kernaussagen\n- \n\n## Relevante Claims\n- \n\n## Offene Fragen\n- \n\n## Verknüpfte Notizen\n- [[…]]\n",
  },
  {
    id: "book", name: "Buch-Notiz", icon: "📖", kategorie: "Lernen",
    beschreibung: "Ein Buch festhalten: Kernideen, Zitate, Anwendungen, verbundene Personen/Projekte.",
    typ: "notiz",
    vorlage: "---\ntyp: book\n---\n\n## Kernideen\n- \n\n## Zitate\n> \n\n## Anwendungen\n- \n\n## Verbindungen\n- [[…]]\n",
  },
  {
    id: "weekly", name: "Wochenrückblick", icon: "📅", kategorie: "Reflexion",
    beschreibung: "Struktur für den Wochenrückblick: Erfolge, Learnings, Hindernisse, nächste Woche.",
    typ: "notiz",
    vorlage: "## ✅ Erfolge\n- \n\n## 💡 Learnings\n- \n\n## 🧱 Hindernisse\n- \n\n## 🎯 Nächste Woche\n- ",
  },
  {
    id: "prompt-zusammenfassen", name: "Prompt: Zusammenfassen", icon: "✍️", kategorie: "Wissen",
    beschreibung: "KI-Prompt, um einen Text in 5 Kernpunkte + 1 Handlung zu verdichten.",
    typ: "prompt",
    vorlage: "Fasse den folgenden Text auf Deutsch zusammen: 5 Kernpunkte als Bullet-Liste, danach EINE konkrete nächste Handlung. Keine Einleitung.\n\n---\n[TEXT HIER EINFÜGEN]",
  },
  {
    id: "prompt-kritik", name: "Prompt: Roter-Faden-Check", icon: "🧵", kategorie: "Reflexion",
    beschreibung: "KI-Prompt, der deine Notiz auf Logik, Lücken und Gegenargumente prüft.",
    typ: "prompt",
    vorlage: "Prüfe den folgenden Text kritisch auf Deutsch: (1) roter Faden/Logik, (2) fehlende Punkte, (3) stärkstes Gegenargument, (4) eine konkrete Verbesserung. Kurz und ehrlich.\n\n---\n[NOTIZ HIER EINFÜGEN]",
  },
  {
    id: "prompt-lernplan", name: "Prompt: Lernplan", icon: "🧭", kategorie: "Lernen",
    beschreibung: "KI-Prompt für einen 7-Tage-Lernplan zu einem Thema, mit täglichen Mikro-Zielen.",
    typ: "prompt",
    vorlage: "Erstelle auf Deutsch einen 7-Tage-Lernplan zum Thema [THEMA]. Pro Tag: ein Mikro-Ziel (max. 30 Min) + eine Übung + eine Selbstkontroll-Frage. Als Tabelle.",
  },
];
