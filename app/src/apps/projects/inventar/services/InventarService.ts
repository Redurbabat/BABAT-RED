import type { DB, InventarItem } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 📦 RED Inventar (Blueprint SPC-009) — Haushaltsinventar mit
 * Garantie-Wächter. Rein lokal, ohne KI. State additiv unter
 * redOs.inventar (selbstheilend), damit Datenpaket-/KI-Export tabu.
 * ============================================================ */

const GARANTIE_WARNUNG_TAGE = 60;

export const INVENTAR_KATEGORIEN = [
  "Elektronik", "Werkzeug", "Möbel", "Haushalt", "Kleidung", "Fahrzeug", "Sonstiges",
] as const;

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseInventar(db: DB): InventarItem[] {
  const r = leseRedOs(db);
  return Array.isArray(r.inventar) ? r.inventar : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function inventarInPlace(db: DB): InventarItem[] {
  const r = ros(db);
  if (!Array.isArray(r.inventar)) r.inventar = [];
  return r.inventar;
}

export type GarantieStatus = "aktiv" | "laeuft-ab" | "abgelaufen" | "ohne";

export function garantieStatus(item: InventarItem, heute = new Date()): GarantieStatus {
  if (!item.garantieBis) return "ohne";
  const heuteS = iso(heute); // lokale Tagesgrenze (UTC-Falle behoben)
  if (item.garantieBis < heuteS) return "abgelaufen";
  const diffTage = Math.round(
    (Date.parse(item.garantieBis + "T00:00:00Z") - Date.parse(heuteS + "T00:00:00Z")) / 86_400_000,
  );
  return diffTage <= GARANTIE_WARNUNG_TAGE ? "laeuft-ab" : "aktiv";
}

export interface InventarUebersicht {
  anzahl: number;
  gesamtwert: number;
  proKategorie: { kategorie: string; anzahl: number; wert: number }[];
  garantieWarnungen: InventarItem[]; // läuft in ≤60 Tagen ab
}

export function baueUebersicht(db: DB, heute = new Date()): InventarUebersicht {
  const items = leseInventar(db);
  const proKat = new Map<string, { anzahl: number; wert: number }>();
  let gesamtwert = 0;
  const warnungen: InventarItem[] = [];
  for (const it of items) {
    gesamtwert += it.wert || 0;
    const k = proKat.get(it.kategorie) ?? { anzahl: 0, wert: 0 };
    k.anzahl += 1;
    k.wert += it.wert || 0;
    proKat.set(it.kategorie, k);
    if (garantieStatus(it, heute) === "laeuft-ab") warnungen.push(it);
  }
  return {
    anzahl: items.length,
    gesamtwert,
    proKategorie: [...proKat.entries()]
      .map(([kategorie, v]) => ({ kategorie, ...v }))
      .sort((a, b) => b.wert - a.wert),
    garantieWarnungen: warnungen.sort((a, b) => a.garantieBis.localeCompare(b.garantieBis)),
  };
}

export function sucheInventar(db: DB, query: string): InventarItem[] {
  const q = query.trim().toLowerCase();
  const items = leseInventar(db);
  if (!q) return items;
  return items.filter((it) =>
    [it.name, it.kategorie, it.ort, it.seriennummer, it.notiz, it.kiste || ""]
      .some((f) => f.toLowerCase().includes(q)),
  );
}

/* — Mutatoren (für update(mutator)) — */

export function fuegeItemHinzu(item: Omit<InventarItem, "id">) {
  return (db: DB) => {
    inventarInPlace(db).push({ ...item, id: "inv_" + Math.random().toString(36).slice(2, 10) });
  };
}

export function aktualisiereItem(id: string, patch: Partial<Omit<InventarItem, "id">>) {
  return (db: DB) => {
    const it = inventarInPlace(db).find((x) => x.id === id);
    if (it) Object.assign(it, patch);
  };
}

export function loescheItem(id: string) {
  return (db: DB) => {
    const arr = inventarInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("inventar", String(arr[i].name ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}

/** JSON-Import (RED-Standard): Array von Items, dedupe per Name+Seriennummer. */
export function importiereInventarJson(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const roh = JSON.parse(text);
  const arr = Array.isArray(roh) ? roh : [];
  const items = arr
    .filter((x) => x && typeof x.name === "string" && x.name.trim())
    .slice(0, 500)
    .map((x) => ({
      name: String(x.name), kategorie: String(x.kategorie ?? "Sonstiges"), ort: String(x.ort ?? ""),
      wert: Number(x.wert) || 0, gekauft: String(x.gekauft ?? ""), garantieBis: String(x.garantieBis ?? ""),
      seriennummer: String(x.seriennummer ?? ""), notiz: String(x.notiz ?? ""),
    }));
  if (!items.length) throw new Error("Keine gültigen Einträge (erwartet: Array mit name-Feld)");
  const mutator = (db: DB) => {
    const drin = new Set(leseInventar(db).map((i) => (i.name + "|" + i.seriennummer).toLowerCase()));
    for (const it of items) {
      const key = (it.name + "|" + it.seriennummer).toLowerCase();
      if (drin.has(key)) continue;
      drin.add(key);
      fuegeItemHinzu(it)(db);
    }
  };
  return { mutator, anzahl: items.length };
}
