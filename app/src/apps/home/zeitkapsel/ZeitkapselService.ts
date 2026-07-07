import type { DB, Zeitkapsel } from "../../../database/schema";
import { uid } from "../../../database/store";
import { iso } from "../../../utils/date";
import { ros } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🕰 Zeitkapsel — Botschaften ans zukünftige Ich.
 * Der Nutzer schreibt einen Text mit Öffnungs-Datum. Bis dahin bleibt
 * er versiegelt (nicht angezeigt); ab dem Datum kann er geöffnet werden.
 * Alles lokal & deterministisch.
 * ============================================================ */

export function leseKapseln(db: DB): Zeitkapsel[] {
  return db.redOs?.zeitkapseln ?? [];
}

function kapselDB(db: DB): Zeitkapsel[] {
  const r = ros(db);
  if (!r.zeitkapseln) r.zeitkapseln = [];
  return r.zeitkapseln;
}

export function addKapsel(titel: string, text: string, oeffnetAm: string) {
  return (db: DB) => {
    if (!text.trim() || !oeffnetAm) return;
    const k: Zeitkapsel = {
      id: uid(), erstellt: iso(new Date()), oeffnetAm,
      titel: titel.trim() || "Ohne Titel", text: text.trim(), geoeffnet: false,
    };
    kapselDB(db).unshift(k);
  };
}

export function entferneKapsel(id: string) {
  return (db: DB) => {
    const r = ros(db);
    r.zeitkapseln = (r.zeitkapseln ?? []).filter((k) => k.id !== id);
  };
}

export function oeffneKapsel(id: string) {
  return (db: DB) => {
    const k = kapselDB(db).find((x) => x.id === id);
    if (k && istReif(k)) k.geoeffnet = true;
  };
}

/** Reif = Öffnungs-Datum erreicht oder überschritten. */
export function istReif(k: Zeitkapsel, jetzt = new Date()): boolean {
  return k.oeffnetAm <= iso(jetzt);
}

/** Tage bis zur Öffnung (0 = heute reif, negativ = überfällig/reif). */
export function tageBis(k: Zeitkapsel, jetzt = new Date()): number {
  const ziel = new Date(k.oeffnetAm + "T00:00:00").getTime();
  const heute = new Date(iso(jetzt) + "T00:00:00").getTime();
  return Math.round((ziel - heute) / 86400000);
}

/** Anzahl reifer, noch nicht geöffneter Kapseln (für Hinweise). */
export function reifeUngeoeffnet(db: DB, jetzt = new Date()): number {
  return leseKapseln(db).filter((k) => istReif(k, jetzt) && !k.geoeffnet).length;
}
