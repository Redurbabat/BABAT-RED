import type { DB, ContentIdee } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🎥 RED Creator (Blueprint SPC-014) — Content-Kalender light:
 * Ideen sammeln, planen, Status-Pipeline (Idee → geplant →
 * produziert → veröffentlicht). Rein lokal, ohne KI.
 * ============================================================ */

export const CONTENT_STATUS = ["idee", "geplant", "produziert", "veroeffentlicht"] as const;
export const STATUS_LABEL: Record<ContentIdee["status"], string> = {
  idee: "💡 Idee", geplant: "📅 Geplant", produziert: "🎬 Produziert", veroeffentlicht: "🚀 Veröffentlicht",
};
export const PLATTFORMEN = ["YouTube", "TikTok", "Instagram", "Blog", "Podcast", "Andere"];

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseIdeen(db: DB): ContentIdee[] {
  const r = leseRedOs(db);
  return Array.isArray(r.contentIdeen) ? r.contentIdeen : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function ideenInPlace(db: DB): ContentIdee[] {
  const r = ros(db);
  if (!Array.isArray(r.contentIdeen)) r.contentIdeen = [];
  return r.contentIdeen;
}

export function proStatus(db: DB): Record<ContentIdee["status"], ContentIdee[]> {
  const out: Record<ContentIdee["status"], ContentIdee[]> = { idee: [], geplant: [], produziert: [], veroeffentlicht: [] };
  for (const i of leseIdeen(db)) out[i.status].push(i);
  for (const k of CONTENT_STATUS) out[k].sort((a, b) => (a.datum || "9999").localeCompare(b.datum || "9999"));
  return out;
}

/* — Mutatoren — */

export function fuegeIdeeHinzu(titel: string, plattform: string) {
  return (db: DB) => {
    ideenInPlace(db).push({
      id: "ci_" + Math.random().toString(36).slice(2, 10),
      titel: titel.trim(), plattform, status: "idee", datum: "", notiz: "",
    });
  };
}

export function schiebeIdee(id: string, richtung: 1 | -1) {
  return (db: DB) => {
    const i = ideenInPlace(db).find((x) => x.id === id);
    if (!i) return;
    const idx = CONTENT_STATUS.indexOf(i.status);
    const neu = CONTENT_STATUS[idx + richtung];
    if (neu) i.status = neu;
  };
}

export function setzeIdeeDatum(id: string, datum: string) {
  return (db: DB) => {
    const i = ideenInPlace(db).find((x) => x.id === id);
    if (i) i.datum = datum;
  };
}

export function loescheIdee(id: string) {
  return (db: DB) => {
    const arr = ideenInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("content", String(arr[i].titel ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}
