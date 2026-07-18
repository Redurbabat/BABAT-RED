import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🧰 Tool-Registry (Odysseus-Idee #4 & #10, clean-room TS).
 * EIN internes Format für „Werkzeuge", die ein RED-Agent nutzen darf.
 * Noch KEIN MCP-Server — aber so aufgebaut, dass es später als
 * MCP-Tool-Vertrag exportiert werden kann (name/beschreibung/scopes).
 * Werkzeuge sind Domänen zugeordnet, damit ein Agent NICHT alle
 * bekommt (kleinere, verlässlichere Tool-Sets für lokale Modelle).
 * ============================================================ */

/** Datenbereiche, die ein Tool berührt — Basis der Freigabe-Politik. */
export type DataScope =
  | "notizen" | "finanzen" | "gesundheit" | "lernen" | "kalender" | "dokumente"
  | "kontakte" | "web" | "code"
  // PRIVAT — nie an Tools/Modelle (harte Grenze):
  | "tresor" | "tagebuch" | "intima" | "keys";

export const PRIVATE_SCOPES: DataScope[] = ["tresor", "tagebuch", "intima", "keys"];

export type ToolDomain = "wissen" | "lernen" | "finanzen" | "kalender" | "dokumente" | "web" | "code" | "system";

export interface RedTool {
  id: string;
  name: string;
  beschreibung: string;
  domain: ToolDomain;
  /** Welche Datenbereiche das Tool liest/schreibt. */
  scopes: DataScope[];
  /** Schreibt das Tool Daten? (höheres Risiko) */
  schreibt: boolean;
  /** Wohin ein Tool „gehört" (für UI/Sprung). */
  tab?: TabId;
}

/* Kuratierter Start-Katalog — echte Fähigkeiten, die BABAT RED schon hat.
 * Keine Shell/Datei-Tools ohne Sandbox (Odysseus-Lehre). */
export const TOOLS: RedTool[] = [
  { id: "notiz.suchen", name: "Notizen durchsuchen", beschreibung: "Volltext über Brain-Notizen", domain: "wissen", scopes: ["notizen"], schreibt: false, tab: "wissen" },
  { id: "notiz.anlegen", name: "Notiz anlegen", beschreibung: "Neue Brain-Notiz erstellen", domain: "wissen", scopes: ["notizen"], schreibt: true, tab: "wissen" },
  // 🎛 Function-Calling-Werkzeuge (toolcall/): additiv, damit das Capability-Manifest
  // sie je Agent referenzieren kann. Alle NUR-ADDITIV, durchs Verify-Gate bestätigt.
  { id: "todo.anlegen", name: "Aufgabe anlegen", beschreibung: "Neues To-Do in RED Fokus", domain: "wissen", scopes: ["notizen"], schreibt: true, tab: "fokus" },
  { id: "todo.lesen", name: "Aufgaben lesen", beschreibung: "Offene To-Dos aus RED Fokus", domain: "wissen", scopes: ["notizen"], schreibt: false, tab: "fokus" },
  { id: "erinnerung.anlegen", name: "Erinnerung anlegen", beschreibung: "Einmalige Erinnerung mit Datum/Zeit", domain: "kalender", scopes: ["kalender"], schreibt: true, tab: "erinnerungen" },
  { id: "gewohnheit.lesen", name: "Gewohnheiten lesen", beschreibung: "Stand der täglichen Routinen", domain: "wissen", scopes: ["notizen"], schreibt: false, tab: "gewohnheiten" },
  { id: "ziel.anlegen", name: "Ziel anlegen", beschreibung: "Neues persönliches Ziel", domain: "wissen", scopes: ["notizen"], schreibt: true, tab: "ziele" },
  { id: "karte.erstellen", name: "Karteikarten erzeugen", beschreibung: "Lernkarten aus Text/Thema", domain: "lernen", scopes: ["lernen"], schreibt: true, tab: "flashcards" },
  { id: "quiz.starten", name: "Quiz starten", beschreibung: "Quiz aus Karten/Notizen", domain: "lernen", scopes: ["lernen"], schreibt: false, tab: "lernen" },
  { id: "lexikon.suchen", name: "Lexikon durchsuchen", beschreibung: "Wort im RED-Lexis-Wörterbuch", domain: "lernen", scopes: ["lernen"], schreibt: false, tab: "lexis" },
  { id: "finanz.lesen", name: "Transaktionen lesen", beschreibung: "Budget/Buchungen (Aggregat)", domain: "finanzen", scopes: ["finanzen"], schreibt: false, tab: "finanzen" },
  { id: "finanz.buchen", name: "Buchung erfassen", beschreibung: "Neue Finanz-Buchung", domain: "finanzen", scopes: ["finanzen"], schreibt: true, tab: "finanzen" },
  { id: "finanz.simulieren", name: "Simulation starten", beschreibung: "Was-wäre-wenn im Simulator", domain: "finanzen", scopes: ["finanzen"], schreibt: false, tab: "simulator" },
  { id: "kalender.eintrag", name: "Kalender-Eintrag anlegen", beschreibung: "Termin/Erinnerung", domain: "kalender", scopes: ["kalender"], schreibt: true, tab: "kalender" },
  { id: "dokument.lesen", name: "Dokument lesen", beschreibung: "Meta/Tags eines Dokuments", domain: "dokumente", scopes: ["dokumente"], schreibt: false, tab: "dokumente" },
  { id: "web.research", name: "Web recherchieren", beschreibung: "Deep Research (Sidecar nötig)", domain: "web", scopes: ["web"], schreibt: false, tab: "redai" },
  { id: "code.lesen", name: "Dateien lesen", beschreibung: "Freigegebener Projektordner (RED Code)", domain: "code", scopes: ["code"], schreibt: false, tab: "redcode" },
  { id: "code.diff", name: "Diff erzeugen", beschreibung: "Änderungsvorschlag anzeigen", domain: "code", scopes: ["code"], schreibt: false, tab: "redcode" },
  { id: "code.pr", name: "PR erstellen", beschreibung: "Branch→Commit→PR (RED Git, nach Klick)", domain: "code", scopes: ["code"], schreibt: true, tab: "redcode" },
];

export const TOOL_BY_ID: Record<string, RedTool> = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

/** Alle Tools einer Domäne. */
export function toolsFuerDomains(domains: ToolDomain[]): RedTool[] {
  return TOOLS.filter((t) => domains.includes(t.domain));
}
