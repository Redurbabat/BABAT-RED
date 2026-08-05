import type { DB } from "../../../../database/schema";
import { neueNotiz } from "../../../brain/wissen/services/WissenService";
import { addEvent } from "../../../projects/kalender/services/KalenderService";
import { neuesTodo } from "../../../projects/fokus/services/FokusService";
import { addEintrag } from "../../../finance/finanzen/services/FinanzenService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🛠 RED Tools — echtes Function-Calling für die KI.
 *
 * Sicherheits-Boden (unverhandelbar):
 *  · NUR additive, NICHT-destruktive Aktionen (anlegen — nie löschen/ändern).
 *  · KEIN Zugriff auf Tresor/Tagebuch/Intima/Keys.
 *  · Ausgeführt wird NICHTS automatisch — jeder ToolPlan liefert nur einen
 *    Mutator + eine menschenlesbare Zusammenfassung; die View führt ihn erst
 *    nach ausdrücklicher Nutzer-Bestätigung über update() aus.
 *  · Die KI bleibt am Choke-Point kiChat; hier werden nur die Werkzeuge
 *    definiert und ihre Argumente deterministisch validiert.
 * ============================================================ */

export interface ToolPlan {
  ok: boolean;
  zusammenfassung: string;      // menschenlesbar für die Bestätigungskarte
  mutator?: (db: DB) => void;   // wird NUR nach Bestätigung ausgeführt
  fehler?: string;
}

export interface RedToolDef {
  name: string;
  ico: string;
  beschreibung: string;
  schema: Record<string, unknown>;   // JSON-Schema der Parameter (Provider-tools-API)
  plane(args: Record<string, unknown>): ToolPlan;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" ? parseFloat(v.replace(",", ".")) : NaN);
const istDatum = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

export const RED_TOOLS: RedToolDef[] = [
  {
    name: "notiz_erstellen",
    ico: "🧠",
    beschreibung: "Legt eine neue Notiz im Wissens-Bereich (Inbox) an. Für Ideen, Gedanken, Fakten.",
    schema: {
      type: "object",
      properties: {
        titel: { type: "string", description: "Kurzer, prägnanter Titel der Notiz" },
        inhalt: { type: "string", description: "Inhalt der Notiz (Markdown erlaubt), optional" },
      },
      required: ["titel"],
    },
    plane(a) {
      const titel = str(a.titel);
      if (!titel) return { ok: false, zusammenfassung: "", fehler: "Titel fehlt" };
      const inhalt = str(a.inhalt);
      return {
        ok: true,
        zusammenfassung: `🧠 Notiz „${titel}" im Brain (Inbox) anlegen`,
        mutator: neueNotiz(titel, "inbox", `${inhalt}${inhalt ? "\n\n" : ""}#ki`).mutator,
      };
    },
  },
  {
    name: "termin_erstellen",
    ico: "📅",
    beschreibung: "Legt einen Kalendertermin an. Datum IMMER als YYYY-MM-DD; Zeit optional als HH:MM.",
    schema: {
      type: "object",
      properties: {
        titel: { type: "string", description: "Titel des Termins" },
        datum: { type: "string", description: "Datum im Format YYYY-MM-DD" },
        zeit: { type: "string", description: "Uhrzeit HH:MM (optional)" },
      },
      required: ["titel", "datum"],
    },
    plane(a) {
      const titel = str(a.titel), datum = str(a.datum), zeit = str(a.zeit);
      if (!titel) return { ok: false, zusammenfassung: "", fehler: "Titel fehlt" };
      if (!istDatum(datum)) return { ok: false, zusammenfassung: "", fehler: "Datum muss YYYY-MM-DD sein" };
      return {
        ok: true,
        zusammenfassung: `📅 Termin „${titel}" am ${datum}${zeit ? ` um ${zeit}` : ""}`,
        mutator: addEvent({ title: titel, date: datum, endDate: "", time: zeit, endTime: "", ort: "", catId: "", recur: "none", recurUntil: "", note: "🤖 von RED AI angelegt" }),
      };
    },
  },
  {
    name: "todo_erstellen",
    ico: "✅",
    beschreibung: "Legt eine Aufgabe (To-Do) in RED Fokus an.",
    schema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Was zu tun ist" },
        prio: { type: "string", enum: ["hoch", "mittel", "niedrig"], description: "Priorität (Standard mittel)" },
      },
      required: ["text"],
    },
    plane(a) {
      const text = str(a.text);
      if (!text) return { ok: false, zusammenfassung: "", fehler: "Text fehlt" };
      const prio = (["hoch", "mittel", "niedrig"].includes(str(a.prio)) ? str(a.prio) : "mittel") as "hoch" | "mittel" | "niedrig";
      return { ok: true, zusammenfassung: `✅ To-Do „${text}" (Priorität ${prio})`, mutator: neuesTodo(text, prio) };
    },
  },
  {
    name: "ausgabe_erfassen",
    ico: "💰",
    beschreibung: "Erfasst eine Ausgabe in den Finanzen (Betrag in CHF, mit Kategorie).",
    schema: {
      type: "object",
      properties: {
        betrag: { type: "number", description: "Betrag in CHF (positiv)" },
        kategorie: { type: "string", description: "Ausgaben-Kategorie, z. B. Essen, Transport" },
        notiz: { type: "string", description: "Notiz (optional)" },
      },
      required: ["betrag", "kategorie"],
    },
    plane(a) {
      const betrag = num(a.betrag), kat = str(a.kategorie);
      if (!(betrag > 0)) return { ok: false, zusammenfassung: "", fehler: "Betrag muss positiv sein" };
      if (!kat) return { ok: false, zusammenfassung: "", fehler: "Kategorie fehlt" };
      return {
        ok: true,
        zusammenfassung: `💰 Ausgabe ${betrag.toLocaleString("de-CH")} CHF (${kat})`,
        mutator: addEintrag({ betrag, typ: "aus", kat, date: iso(new Date()), note: str(a.notiz) || "🤖 von RED AI erfasst" }),
      };
    },
  },
];

export function findeTool(name: string): RedToolDef | undefined {
  return RED_TOOLS.find((t) => t.name === name);
}

/** Werkzeug-Definitionen im Format des jeweiligen Providers (tools-Parameter). */
export function toolsFuerProvider(provider: "ollama" | "openai" | "anthropic"): unknown[] {
  if (provider === "anthropic") {
    return RED_TOOLS.map((t) => ({ name: t.name, description: t.beschreibung, input_schema: t.schema }));
  }
  // ollama + openai teilen das OpenAI-Function-Format
  return RED_TOOLS.map((t) => ({ type: "function", function: { name: t.name, description: t.beschreibung, parameters: t.schema } }));
}
