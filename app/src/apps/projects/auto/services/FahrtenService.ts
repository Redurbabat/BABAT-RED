import type { DB, Fahrt } from "../../../../database/schema";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🚗 RED Fahrtenbuch + Service-Wächter (Blueprint SPC-010).
 * Fahrten additiv unter redOs.fahrten; der Service-Wächter leitet
 * REIN aus vorhandenen AutoEintraegen (typ "service") + km-Stand ab.
 * Ohne KI. Lesen leseRedOs (Kopie), Schreiben ros (in-place).
 * ============================================================ */

const SERVICE_INTERVALL_KM = 15_000;
const SERVICE_INTERVALL_TAGE = 365;

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseFahrten(db: DB): Fahrt[] {
  const r = leseRedOs(db);
  return Array.isArray(r.fahrten) ? r.fahrten : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function fahrtenInPlace(db: DB): Fahrt[] {
  const r = ros(db);
  if (!Array.isArray(r.fahrten)) r.fahrten = [];
  return r.fahrten;
}

export interface FahrtenStatistik {
  gesamtKm: number;
  geschaeftlichKm: number;
  privatKm: number;
  kmEntschaedigung: number; // geschäftliche km × settings.kmRate
  anzahl: number;
}

export function baueFahrtenStatistik(db: DB): FahrtenStatistik {
  const fahrten = leseFahrten(db);
  let g = 0, p = 0;
  for (const f of fahrten) {
    if (f.privat) p += f.km || 0;
    else g += f.km || 0;
  }
  return {
    gesamtKm: g + p, geschaeftlichKm: g, privatKm: p,
    kmEntschaedigung: Math.round(g * (db.settings.kmRate || 0) * 100) / 100,
    anzahl: fahrten.length,
  };
}

export interface ServiceWaechter {
  letzterService: { datum: string; kmStand: number } | null;
  kmSeitService: number | null;    // aktueller km-Stand − Service-km
  tageSeitService: number | null;
  faellig: boolean;
  hinweis: string;
}

/** REINE Ableitung: letzter "service"-AutoEintrag + Fahrzeug-km. */
export function baueServiceWaechter(db: DB, heute = new Date()): ServiceWaechter {
  const services = db.autoTracking.eintraege
    .filter((e) => e.typ === "service")
    .sort((a, b) => b.datum.localeCompare(a.datum));
  const letzter = services[0];
  if (!letzter) {
    return { letzterService: null, kmSeitService: null, tageSeitService: null, faellig: false, hinweis: "Noch kein Service erfasst — trage den letzten Service als Auto-Eintrag ein." };
  }
  const kmStand = db.autoTracking.fahrzeug.km || 0;
  const kmSeit = kmStand > 0 && letzter.kmStand > 0 ? kmStand - letzter.kmStand : null;
  const tageSeit = Math.floor((heute.getTime() - Date.parse(letzter.datum)) / 86_400_000);
  const faellig = (kmSeit !== null && kmSeit >= SERVICE_INTERVALL_KM) || tageSeit >= SERVICE_INTERVALL_TAGE;
  const hinweis = faellig
    ? `🔴 Service fällig: ${kmSeit !== null ? `${kmSeit.toLocaleString("de-CH")} km` : `${tageSeit} Tage`} seit dem letzten Service.`
    : `🟢 Nächster Service in ~${kmSeit !== null ? `${(SERVICE_INTERVALL_KM - kmSeit).toLocaleString("de-CH")} km oder ` : ""}${Math.max(0, SERVICE_INTERVALL_TAGE - tageSeit)} Tagen.`;
  return { letzterService: { datum: letzter.datum, kmStand: letzter.kmStand }, kmSeitService: kmSeit, tageSeitService: tageSeit, faellig, hinweis };
}

/* — Mutatoren — */

export function fuegeFahrtHinzu(f: Omit<Fahrt, "id">) {
  return (db: DB) => {
    fahrtenInPlace(db).unshift({ ...f, id: "fa_" + Math.random().toString(36).slice(2, 10) });
  };
}

export function loescheFahrt(id: string) {
  return (db: DB) => {
    const arr = fahrtenInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) arr.splice(i, 1);
  };
}
