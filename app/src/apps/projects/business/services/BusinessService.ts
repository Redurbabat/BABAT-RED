import type { DB, Kunde } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 💼 RED Business (Blueprint SPC-013) — CRM light: Kunden/Leads,
 * Angebote, Pipeline-KPIs. Rein lokal, ohne KI.
 * Lesen über leseRedOs (Kopie), Schreiben über ros (in-place).
 * ============================================================ */

export const KUNDE_STATUS = ["lead", "aktiv", "inaktiv"] as const;
export const STATUS_LABEL: Record<Kunde["status"], string> = {
  lead: "🟡 Lead", aktiv: "🟢 Aktiv", inaktiv: "⚪ Inaktiv",
};

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseKunden(db: DB): Kunde[] {
  const r = leseRedOs(db);
  return Array.isArray(r.kunden) ? r.kunden : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function kundenInPlace(db: DB): Kunde[] {
  const r = ros(db);
  if (!Array.isArray(r.kunden)) r.kunden = [];
  return r.kunden;
}

export interface BusinessKpi {
  leads: number;
  aktiv: number;
  angeboteOffen: number;
  pipelineWert: number;     // Summe offener Angebote
  gewonnenWert: number;     // Summe angenommener Angebote
  quote: number;            // angenommen / (angenommen+abgelehnt) in %
}

export function baueKpi(db: DB): BusinessKpi {
  const kunden = leseKunden(db);
  let leads = 0, aktiv = 0, offen = 0, pipeline = 0, gewonnen = 0, angenommen = 0, abgelehnt = 0;
  for (const k of kunden) {
    if (k.status === "lead") leads += 1;
    if (k.status === "aktiv") aktiv += 1;
    for (const a of k.angebote) {
      if (a.status === "offen") { offen += 1; pipeline += a.betrag || 0; }
      else if (a.status === "angenommen") { gewonnen += a.betrag || 0; angenommen += 1; }
      else abgelehnt += 1;
    }
  }
  const entschieden = angenommen + abgelehnt;
  return {
    leads, aktiv, angeboteOffen: offen, pipelineWert: pipeline, gewonnenWert: gewonnen,
    quote: entschieden ? Math.round((angenommen / entschieden) * 100) : 0,
  };
}

export function sucheKunden(db: DB, query: string): Kunde[] {
  const q = query.trim().toLowerCase();
  const alle = leseKunden(db);
  const liste = q
    ? alle.filter((k) => [k.name, k.firma, k.email, k.notiz].some((f) => f.toLowerCase().includes(q)))
    : alle;
  const rang: Record<Kunde["status"], number> = { lead: 0, aktiv: 1, inaktiv: 2 };
  return [...liste].sort((a, b) => rang[a.status] - rang[b.status] || a.name.localeCompare(b.name));
}

/* — Mutatoren — */

export function fuegeKundeHinzu(k: Omit<Kunde, "id" | "angebote">) {
  return (db: DB) => {
    kundenInPlace(db).push({ ...k, id: "kd_" + Math.random().toString(36).slice(2, 10), angebote: [] });
  };
}

export function aktualisiereKunde(id: string, patch: Partial<Omit<Kunde, "id" | "angebote">>) {
  return (db: DB) => {
    const k = kundenInPlace(db).find((x) => x.id === id);
    if (k) Object.assign(k, patch);
  };
}

export function loescheKunde(id: string) {
  return (db: DB) => {
    const arr = kundenInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("kunde", String(arr[i].name ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}

export function fuegeAngebotHinzu(kundeId: string, titel: string, betrag: number) {
  return (db: DB) => {
    kundenInPlace(db).find((x) => x.id === kundeId)?.angebote.push({
      id: "an_" + Math.random().toString(36).slice(2, 8),
      titel: titel.trim(), betrag: betrag || 0, status: "offen",
    });
  };
}

export function setzeAngebotStatus(kundeId: string, angebotId: string, status: Kunde["angebote"][number]["status"]) {
  return (db: DB) => {
    const a = kundenInPlace(db).find((x) => x.id === kundeId)?.angebote.find((x) => x.id === angebotId);
    if (a) a.status = status;
  };
}

/** JSON-Import (RED-Standard): Array von Kunden, dedupe per Name+Firma. */
export function importiereKundenJson(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const roh = JSON.parse(text);
  const arr = Array.isArray(roh) ? roh : [];
  const kunden = arr
    .filter((x) => x && typeof x.name === "string" && x.name.trim())
    .slice(0, 500)
    .map((x) => ({
      name: String(x.name), firma: String(x.firma ?? ""), email: String(x.email ?? ""),
      tel: String(x.tel ?? ""), status: (KUNDE_STATUS as readonly string[]).includes(x.status) ? x.status as Kunde["status"] : "lead",
      notiz: String(x.notiz ?? ""),
    }));
  if (!kunden.length) throw new Error("Keine gültigen Einträge (erwartet: Array mit name-Feld)");
  const mutator = (db: DB) => {
    const drin = new Set(leseKunden(db).map((k) => (k.name + "|" + k.firma).toLowerCase()));
    for (const k of kunden) {
      const key = (k.name + "|" + k.firma).toLowerCase();
      if (drin.has(key)) continue;
      drin.add(key);
      fuegeKundeHinzu(k)(db);
    }
  };
  return { mutator, anzahl: kunden.length };
}

/* ===== Follow-up-Fälligkeiten (500er #346) ===== */

export function setzeFollowUp(id: string, datum: string) {
  return (db: DB) => {
    const k = kundenInPlace(db).find((x) => x.id === id);
    if (k) k.followUpAm = datum || undefined;
  };
}

/** Kunden mit fälligem Follow-up (Datum ≤ heute) — speist auch den Nav-Badge. */
export function faelligeFollowUps(db: DB, heute = new Date()): Kunde[] {
  const h = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}-${String(heute.getDate()).padStart(2, "0")}`;
  return leseKunden(db).filter((k) => k.followUpAm && k.followUpAm <= h);
}
