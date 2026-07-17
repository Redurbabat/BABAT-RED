import type { RedToolDef } from "./ToolSchema";

/* ============================================================
 * 🎛 RED Tool-Calling — schema-getriebene Argument-Validierung.
 *
 * Prüft die vom Modell gelieferten Argumente gegen das JSON-Schema des Werkzeugs,
 * BEVOR eine Aktion geplant/angewendet wird — als Verteidigung in der Tiefe zusätzlich
 * zur semantischen Normalisierung im Executor. Fängt vor allem enum-Verstöße ab (z. B.
 * ein Buchungs-`typ`, der weder „ein" noch „aus" ist — der sonst still als Ausgabe
 * verbucht würde). Rein, dependency-frei, unit-testbar.
 * ============================================================ */

/** Liefert eine Liste menschenlesbarer Probleme (leer = alles gültig). */
export function validiereArgs(def: RedToolDef, args: Record<string, unknown>): string[] {
  const probleme: string[] = [];
  const props = def.parameters.properties || {};
  const required = def.parameters.required || [];

  for (const key of required) {
    const v = args[key];
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
      probleme.push(`Pflichtfeld „${key}" fehlt`);
    }
  }

  for (const [key, spec] of Object.entries(props)) {
    const v = args[key];
    if (v === undefined || v === null || v === "") continue; // optionale/leere Felder überspringen
    if (spec.enum && spec.enum.length && !spec.enum.includes(String(v))) {
      probleme.push(`„${key}" muss eines von ${spec.enum.join("/")} sein (war: ${String(v).slice(0, 20)})`);
    }
    if ((spec.type === "number" || spec.type === "integer")) {
      const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
      if (!Number.isFinite(n)) probleme.push(`„${key}" muss eine Zahl sein`);
    }
  }
  return probleme;
}
