/* ============================================================
 * 🗂 Aufgaben-Ansicht — reine Sortier-/Filter-/Gruppier-Helfer für die
 * Notion-artige Hausaufgaben-Tabelle und das Prüfungen-Board. Ohne Speicher,
 * ohne DOM → voll testbar. Datums-Strings sind date-only (YYYY-MM-DD);
 * `heute` wird injiziert (Muster iso()), damit die Funktionen deterministisch
 * bleiben.
 * ============================================================ */
import type { HausaufgabeEintrag, PruefungEintrag } from "../../../../database/schema";

/** Ganztage zwischen zwei date-only-Strings (b − a). UTC-Mitternacht → exakt. */
export function tageZwischen(a: string, b: string): number {
  const ta = Date.parse(a + "T00:00:00Z");
  const tb = Date.parse(b + "T00:00:00Z");
  if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
  return Math.round((tb - ta) / 86_400_000);
}

/** Tage bis zum Datum (negativ = vorbei), relativ zu `heute`. */
export function tageBis(datum: string, heute: string): number {
  return tageZwischen(heute, datum);
}

/* ---------- Hausaufgaben ---------- */

export type HausaufgabeStatus = "erledigt" | "ueberfaellig" | "heute" | "offen";

/** Ampel-Status einer Hausaufgabe relativ zu heute. */
export function hausaufgabeStatus(h: HausaufgabeEintrag, heute: string): HausaufgabeStatus {
  if (h.done) return "erledigt";
  if (!h.faellig) return "offen";
  const t = tageBis(h.faellig, heute);
  if (t < 0) return "ueberfaellig";
  if (t === 0) return "heute";
  return "offen";
}

const STATUS_RANG: Record<HausaufgabeStatus, number> = { ueberfaellig: 0, heute: 1, offen: 2, erledigt: 3 };

export type HaFeld = "faellig" | "titel" | "fach" | "status";

/** Sortiert eine Kopie der Liste. `fachNamen` löst fachId → Name für die Fach-Sortierung. */
export function sortiereHausaufgaben(
  list: HausaufgabeEintrag[],
  feld: HaFeld,
  richtung: "auf" | "ab",
  heute: string,
  fachNamen: Record<string, string> = {},
): HausaufgabeEintrag[] {
  const faktor = richtung === "auf" ? 1 : -1;
  return [...list].sort((a, b) => {
    let v = 0;
    if (feld === "faellig") v = (a.faellig || "9999").localeCompare(b.faellig || "9999");
    else if (feld === "titel") v = a.titel.localeCompare(b.titel);
    else if (feld === "fach") v = (fachNamen[a.fachId] || "").localeCompare(fachNamen[b.fachId] || "");
    else v = STATUS_RANG[hausaufgabeStatus(a, heute)] - STATUS_RANG[hausaufgabeStatus(b, heute)];
    return v * faktor;
  });
}

export interface HaFilter {
  fachId?: string;
  status?: HausaufgabeStatus;
  suche?: string;
  nurOffen?: boolean;
}

/** Filtert nach Fach, Status, Suchtext, offen. */
export function filtereHausaufgaben(list: HausaufgabeEintrag[], f: HaFilter, heute: string): HausaufgabeEintrag[] {
  const suche = (f.suche || "").trim().toLowerCase();
  return list.filter((h) => {
    if (f.fachId && h.fachId !== f.fachId) return false;
    if (f.nurOffen && h.done) return false;
    if (f.status && hausaufgabeStatus(h, heute) !== f.status) return false;
    if (suche && !h.titel.toLowerCase().includes(suche)) return false;
    return true;
  });
}

/** Gruppiert nach fachId (Reihenfolge = erstes Vorkommen). */
export function gruppiereHausaufgabenNachFach(list: HausaufgabeEintrag[]): { fachId: string; eintraege: HausaufgabeEintrag[] }[] {
  const map = new Map<string, HausaufgabeEintrag[]>();
  for (const h of list) (map.get(h.fachId) ?? map.set(h.fachId, []).get(h.fachId)!).push(h);
  return [...map.entries()].map(([fachId, eintraege]) => ({ fachId, eintraege }));
}

/** Kennzahlen für die Kopfzeile (offen/überfällig/heute/erledigt + Erledigt-Quote %). */
export function hausaufgabenKennzahlen(list: HausaufgabeEintrag[], heute: string): {
  gesamt: number; offen: number; ueberfaellig: number; heute: number; erledigt: number; quote: number;
} {
  let offen = 0, ueberfaellig = 0, heuteC = 0, erledigt = 0;
  for (const h of list) {
    const s = hausaufgabeStatus(h, heute);
    if (s === "erledigt") erledigt++;
    else if (s === "ueberfaellig") ueberfaellig++;
    else if (s === "heute") heuteC++;
    else offen++;
  }
  const gesamt = list.length;
  return { gesamt, offen, ueberfaellig, heute: heuteC, erledigt, quote: gesamt ? Math.round((erledigt / gesamt) * 100) : 0 };
}

/* ---------- Prüfungen-Board ---------- */

export type PruefBucket = "vorbei" | "heute" | "woche" | "kommende" | "spaeter";

export const PRUEF_BUCKET_LABEL: Record<PruefBucket, string> = {
  vorbei: "Vorbei",
  heute: "Heute",
  woche: "Diese Woche",
  kommende: "Nächste 2 Wochen",
  spaeter: "Später",
};

/** Zeit-Eimer einer Prüfung für das Kanban-Board. */
export function pruefungBucket(p: PruefungEintrag, heute: string): PruefBucket {
  const t = tageBis(p.date, heute);
  if (t < 0) return "vorbei";
  if (t === 0) return "heute";
  if (t <= 7) return "woche";
  if (t <= 21) return "kommende";
  return "spaeter";
}

const BOARD_REIHENFOLGE: PruefBucket[] = ["heute", "woche", "kommende", "spaeter", "vorbei"];

/** Board-Spalten in fester Reihenfolge, Einträge je Spalte nach Datum aufsteigend. */
export function pruefungenBoard(list: PruefungEintrag[], heute: string): { bucket: PruefBucket; label: string; eintraege: PruefungEintrag[] }[] {
  const gruppen = new Map<PruefBucket, PruefungEintrag[]>();
  for (const p of list) (gruppen.get(pruefungBucket(p, heute)) ?? gruppen.set(pruefungBucket(p, heute), []).get(pruefungBucket(p, heute))!).push(p);
  return BOARD_REIHENFOLGE.map((bucket) => ({
    bucket,
    label: PRUEF_BUCKET_LABEL[bucket],
    eintraege: (gruppen.get(bucket) ?? []).sort((a, b) => a.date.localeCompare(b.date)),
  }));
}

/** Nächste noch nicht vorbeigegangene Prüfung (kleinster tageBis ≥ 0), sonst null. */
export function naechstePruefung(list: PruefungEintrag[], heute: string): PruefungEintrag | null {
  const kommend = list.filter((p) => tageBis(p.date, heute) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  return kommend[0] ?? null;
}

/** Prüfungslast der nächsten `wochen` Wochen (Woche 0 = ab heute), Anzahl je Woche. */
export function wochenlast(list: PruefungEintrag[], heute: string, wochen = 4): { woche: number; anzahl: number }[] {
  const out = Array.from({ length: wochen }, (_, w) => ({ woche: w, anzahl: 0 }));
  for (const p of list) {
    const t = tageBis(p.date, heute);
    if (t < 0) continue;
    const w = Math.floor(t / 7);
    if (w < wochen) out[w].anzahl++;
  }
  return out;
}
