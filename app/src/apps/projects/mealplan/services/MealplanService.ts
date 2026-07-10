import type { DB, Rezept } from "../../../../database/schema";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";

/* ============================================================
 * 🍽 RED Mealplan (Blueprint SPC-011) — Mahlzeitenplan aus den
 * eigenen Rezepten; Zutaten wandern per Klick auf die Einkaufsliste.
 * Rein lokal, ohne KI. State: redOs.mealplan (ISO-Datum → Rezept-ID).
 * (Nicht verwechseln mit projects/wochenplan = Lern-Wochenplan.)
 * ============================================================ */

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Die 7 Tage der aktuellen Woche (Mo–So). */
export function wochenTage(heute = new Date()): { datum: string; label: string; istHeute: boolean }[] {
  const d = new Date(heute);
  const wt = (d.getDay() + 6) % 7; // 0 = Mo
  d.setDate(d.getDate() - wt);
  const heuteS = iso(heute);
  return WOCHENTAGE.map((label, i) => {
    const tag = new Date(d);
    tag.setDate(d.getDate() + i);
    const datum = iso(tag);
    return { datum, label: `${label} ${datum.slice(8)}.${datum.slice(5, 7)}.`, istHeute: datum === heuteS };
  });
}

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function lesePlan(db: DB): Record<string, string> {
  const r = leseRedOs(db);
  return r.mealplan && typeof r.mealplan === "object" ? r.mealplan : {};
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function planInPlace(db: DB): Record<string, string> {
  const r = ros(db);
  if (!r.mealplan || typeof r.mealplan !== "object") r.mealplan = {};
  return r.mealplan;
}

/** Zutaten-Zeilen eines Rezepts (Freitext: Zeilen oder Kommas). */
export function zutatenZeilen(r: Rezept): string[] {
  return r.zutaten.split(/\r?\n|,/).map((z) => z.trim()).filter((z) => z.length > 1);
}

/* — Mutatoren — */

export function setzeMahlzeit(datum: string, rezeptId: string | null) {
  return (db: DB) => {
    const plan = planInPlace(db);
    if (rezeptId) plan[datum] = rezeptId;
    else delete plan[datum];
  };
}

/** Zutaten eines Rezepts auf die Einkaufsliste (Duplikate übersprungen). */
export function zutatenAufListe(rezeptId: string) {
  return (db: DB) => {
    const r = db.rezepte.find((x) => x.id === rezeptId);
    if (!r) return;
    const drin = new Set(db.einkaufsliste.map((e) => e.name.trim().toLowerCase()));
    for (const z of zutatenZeilen(r)) {
      if (drin.has(z.toLowerCase())) continue;
      db.einkaufsliste.push({ id: uid(), name: z, menge: "", kat: "Lebensmittel", done: false });
      drin.add(z.toLowerCase());
    }
  };
}

/* ===== Ernährungs-Notiz je Tag (500er #293): grobe kcal / Freitext ===== */

export function leseTagesNotizen(db: DB): Record<string, string> {
  const r = leseRedOs(db);
  return r.mealplanNotizen && typeof r.mealplanNotizen === "object" ? r.mealplanNotizen : {};
}

export function setzeTagesNotiz(datum: string, text: string) {
  return (db: DB) => {
    const r = ros(db);
    if (!r.mealplanNotizen || typeof r.mealplanNotizen !== "object") r.mealplanNotizen = {};
    const t = text.trim();
    if (t) r.mealplanNotizen[datum] = t.slice(0, 120);
    else delete r.mealplanNotizen[datum];
  };
}

/** Nächster freier Mealplan-Tag (500er #332): erster Tag ab heute (14 Tage
 * Horizont) ohne geplantes Gericht — für den 1-Klick aus den Rezepten. */
export function naechsterFreierTag(db: DB, horizont = 14, heute = new Date()): string | null {
  const plan = lesePlan(db);
  for (let i = 0; i < horizont; i++) {
    const d = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + i);
    const isoTag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (!plan[isoTag]) return isoTag;
  }
  return null;
}
