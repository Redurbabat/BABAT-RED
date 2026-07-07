/* ============================================================
 * ⚙️ RED Automations — Regel-Katalog (statisch, transparent).
 * Jede Regel = ein „wenn X → dann Y". Der Nutzer schaltet sie ein/aus.
 * Die Logik steckt im AutomationenService (deterministisch, lokal, ohne KI).
 * ============================================================ */

export type AusloeserId = "taeglich" | "faellige-karten" | "offene-aufgaben" | "begriffe-notiz" | "streak-schutz";
export type AktionId = "hinweis" | "karten-erzeugen" | "aufgaben-sammeln";

export interface AutoRegel {
  id: string;
  name: string;
  icon: string;
  wenn: string; // menschenlesbarer Auslöser
  dann: string; // menschenlesbare Aktion
  ausloeser: AusloeserId;
  aktion: AktionId;
  standardAn: boolean;
}

export const AUTO_REGELN: AutoRegel[] = [
  {
    id: "recall-ping",
    name: "Recall-Erinnerung",
    icon: "🧠",
    wenn: "Karten sind heute fällig",
    dann: "Hinweis ins Automatik-Protokoll legen",
    ausloeser: "faellige-karten",
    aktion: "hinweis",
    standardAn: true,
  },
  {
    id: "karten-aus-notizen",
    name: "Karten aus Notizen",
    icon: "🃏",
    wenn: "Notiz enthält „- Begriff: Erklärung“-Zeilen",
    dann: "Daraus neue Karteikarten erzeugen (duplikatsicher)",
    ausloeser: "begriffe-notiz",
    aktion: "karten-erzeugen",
    standardAn: false,
  },
  {
    id: "aufgaben-sammeln",
    name: "Aufgaben einsammeln",
    icon: "✅",
    wenn: "Notizen enthalten offene „- [ ]“-Aufgaben",
    dann: "Als To-Dos übernehmen (duplikatsicher)",
    ausloeser: "offene-aufgaben",
    aktion: "aufgaben-sammeln",
    standardAn: false,
  },
  {
    id: "streak-schutz",
    name: "Streak-Schutz",
    icon: "🔥",
    wenn: "Heute noch nichts gelernt/abgehakt",
    dann: "Sanfte Erinnerung ins Protokoll legen",
    ausloeser: "streak-schutz",
    aktion: "hinweis",
    standardAn: true,
  },
  {
    id: "tagesstart",
    name: "Tagesstart-Notiz",
    icon: "🌅",
    wenn: "Neuer Tag beginnt",
    dann: "Kurz-Hinweis mit dem heutigen Fokus loggen",
    ausloeser: "taeglich",
    aktion: "hinweis",
    standardAn: false,
  },
];

export function findeRegel(id: string): AutoRegel | undefined {
  return AUTO_REGELN.find((r) => r.id === id);
}
