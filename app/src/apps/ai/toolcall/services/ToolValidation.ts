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

/** Robuster Zahlen-Parser für Modell-Ausgaben: verkraftet Währungssymbole/Text,
 * Schweizer Tausender-Apostrophe (1'234.50), Leerzeichen-Tausender und Komma- ODER
 * Punkt-Dezimaltrennung (bei beidem gilt das SPÄTERE Zeichen als Dezimaltrennung).
 * EINE Quelle für ToolExecutor.num und die Schema-Validierung (kein Drift). */
export function normalisiereZahl(v: unknown): number {
  if (typeof v === "number") return v;
  let s = String(v ?? "").trim();
  if (!s) return NaN;
  s = s.replace(/[^\d.,-]/g, ""); // Währung/Buchstaben/Apostroph/Leerzeichen weg
  if (!s) return NaN;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    // beide da → das spätere Zeichen ist die Dezimaltrennung, das frühere Tausender
    if (lastComma > lastDot) s = s.replace(/\./g, "").replace(",", ".");
    else s = s.replace(/,/g, "");
  } else if (lastComma > -1) {
    s = s.replace(",", "."); // nur Komma → Dezimaltrennung
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
}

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
    const istPflicht = required.includes(key);
    // enum nur für PFLICHT-Felder hart blockieren — ein ungültiger optionaler enum-Wert
    // (z. B. prio) wird vom Executor sicher auf einen Default gesetzt, soll also nicht die
    // ganze Aktion verwerfen.
    if (istPflicht && spec.enum && spec.enum.length && !spec.enum.includes(String(v))) {
      probleme.push(`„${key}" muss eines von ${spec.enum.join("/")} sein (war: ${String(v).slice(0, 20)})`);
    }
    if ((spec.type === "number" || spec.type === "integer") && !Number.isFinite(normalisiereZahl(v))) {
      probleme.push(`„${key}" muss eine Zahl sein`);
    }
  }
  return probleme;
}
