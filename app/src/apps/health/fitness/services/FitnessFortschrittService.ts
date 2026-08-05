import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import type { BodyMeasurement, FitnessState } from "../models/fitness";
import { fitnessState, aktivesZiel } from "./FitnessState";
import { gewichtVerlauf, zielgewicht } from "./FitnessGesundheitAdapter";

/* ============================================================
 * 📈 FitnessFortschrittService — Fortschritts-Ableitungen (Phase 7).
 *
 * REINE Ableitung aus den bestehenden Quellen der Wahrheit:
 * Gewicht = db.gesundheit.gewicht (über den Adapter), Kalorien =
 * redOs.fitness.mealEntries (Verzehr-Log), Training = db.redOs.gym.logs.
 * KEINE Doppel-Speicherung. Rollierende Fenster über iso() (lokale
 * Tagesgrenze, driftfrei — Muster tagesTrends.ts). Einzig NEUER Speicher:
 * Körpermaße (bodyMeasurements in redOs.fitness, Modell aus Phase 1).
 * ============================================================ */

/** Lokales Datum `n` Tage vor `ref` (n=0 → ref selbst). */
export function tageZurueck(n: number, ref?: string): string {
  const basis = ref ? ref.split("-").map(Number) : null;
  const d = basis ? new Date(basis[0], basis[1] - 1, basis[2]) : new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
}

// ---- Gewicht (Quelle: db.gesundheit über den Adapter) --------------------

export interface GewichtPunkt { datum: string; kg: number; }

/** Gewichtseinträge der letzten `tage` Tage, aufsteigend. Ohne refHeute wird
 * am HEUTIGEN Tag gekappt — zukunftsdatierte (Tippfehler-)Einträge bleiben
 * draußen (Muster tagesTrends: Fenster immer beidseitig begrenzen). */
export function gewichtFenster(db: DB, tage: number, refHeute?: string): GewichtPunkt[] {
  const bis = refHeute ?? tageZurueck(0);
  const ab = tageZurueck(tage - 1, bis);
  return gewichtVerlauf(db)
    .filter((e) => e.date >= ab && e.date <= bis)
    .map((e) => ({ datum: e.date, kg: e.kg }));
}

/** Pro Tag nur der LETZTE Eintrag (Mehrfach-Wiegungen verzerren sonst Schnitte/Trend). */
function tagesLetzte(punkte: GewichtPunkt[]): GewichtPunkt[] {
  const proTag = new Map<string, GewichtPunkt>();
  for (const p of punkte) proTag.set(p.datum, p); // aufsteigend → letzter gewinnt
  return [...proTag.values()];
}

export interface GewichtKennzahlen {
  aktuell: number | null;
  schnitt7: number | null;
  schnitt30: number | null;
  /** Veränderung im 30-Tage-Fenster (letzter − erster Eintrag), null bei <2 Einträgen. */
  delta30: number | null;
  ziel: number | null;
}

const runde1 = (n: number) => Math.round(n * 10) / 10;

function fensterSchnitt(punkte: GewichtPunkt[]): number | null {
  return punkte.length ? runde1(punkte.reduce((s, p) => s + p.kg, 0) / punkte.length) : null;
}

export function gewichtKennzahlen(db: DB, refHeute?: string): GewichtKennzahlen {
  const bis = refHeute ?? tageZurueck(0);
  // Schnitte/Trend über TAGES-Endwerte (nicht rohe Einträge) — Mehrfach-
  // Wiegungen an einem Tag zählen nur einmal, delta30 vergleicht echte Tage.
  const t30 = tagesLetzte(gewichtFenster(db, 30, bis));
  const t7 = t30.filter((p) => p.datum >= tageZurueck(6, bis));
  const bisHeute = gewichtVerlauf(db).filter((e) => e.date <= bis);
  return {
    aktuell: bisHeute.length ? bisHeute[bisHeute.length - 1].kg : null,
    schnitt7: fensterSchnitt(t7),
    schnitt30: fensterSchnitt(t30),
    delta30: t30.length >= 2 ? runde1(t30[t30.length - 1].kg - t30[0].kg) : null,
    ziel: zielgewicht(db),
  };
}

// ---- Kalorien-Erreichung (Quelle: redOs.fitness.mealEntries) --------------

export interface KcalTag { datum: string; kcal: number; }

/** Verzehrte Kalorien je Tag über die letzten `tage` Tage (auch 0-Tage enthalten). */
export function kcalProTag(f: FitnessState, tage: number, refHeute?: string): KcalTag[] {
  const summen = new Map<string, number>();
  for (const e of f.mealEntries) summen.set(e.date, (summen.get(e.date) ?? 0) + e.kcal);
  const out: KcalTag[] = [];
  for (let i = tage - 1; i >= 0; i--) {
    const datum = tageZurueck(i, refHeute);
    out.push({ datum, kcal: Math.round(summen.get(datum) ?? 0) });
  }
  return out;
}

export interface MakroErreichung {
  tage: KcalTag[];
  zielKcal: number;
  /** Tage im Fenster mit mindestens einem Log. */
  geloggteTage: number;
  /** Ø kcal der geloggten Tage relativ zum Ziel, in % (null ohne Logs). */
  quoteProzent: number | null;
}

export function makroErreichung(f: FitnessState, tage: number, refHeute?: string): MakroErreichung {
  const serie = kcalProTag(f, tage, refHeute);
  const ziel = aktivesZiel(f);
  // „geloggt" = mindestens EIN Eintrag existiert (auch 0-kcal-Tage zählen).
  const geloggteDaten = new Set(f.mealEntries.map((e) => e.date));
  const geloggt = serie.filter((t) => geloggteDaten.has(t.datum));
  const schnitt = geloggt.length ? geloggt.reduce((s, t) => s + t.kcal, 0) / geloggt.length : null;
  return {
    tage: serie,
    zielKcal: ziel?.kcal ?? 0,
    geloggteTage: geloggt.length,
    quoteProzent: schnitt !== null && ziel?.kcal ? Math.round((schnitt / ziel.kcal) * 100) : null,
  };
}

// ---- Trainingsvolumen (Quelle: db.redOs.gym.logs) -------------------------

export interface TrainingsWoche {
  label: string;
  /** Σ gewicht × wdh × sätze (kg) der Woche. */
  volumenKg: number;
  einheiten: number;
}

/** Rollierende 7-Tage-Blöcke rückwärts ab heute (Index 0 = älteste Woche). */
export function trainingsWochen(db: DB, wochen: number, refHeute?: string): TrainingsWoche[] {
  const logs = db.redOs?.gym?.logs ?? [];
  const out: TrainingsWoche[] = [];
  for (let w = wochen - 1; w >= 0; w--) {
    const bis = tageZurueck(w * 7, refHeute);
    const ab = tageZurueck(w * 7 + 6, refHeute);
    const imBlock = logs.filter((l) => l.datum >= ab && l.datum <= bis);
    out.push({
      label: w === 0 ? "diese Wo." : `−${w} Wo.`,
      volumenKg: Math.round(imBlock.reduce((s, l) => s + l.gewicht * l.wdh * l.saetze, 0)),
      einheiten: new Set(imBlock.map((l) => l.datum)).size,
    });
  }
  return out;
}

// ---- Körpermaße (NEU: bodyMeasurements in redOs.fitness) ------------------

export const MASS_TYPEN: { typ: string; label: string; einheit: "cm" | "%" }[] = [
  { typ: "taille", label: "Taille", einheit: "cm" },
  { typ: "huefte", label: "Hüfte", einheit: "cm" },
  { typ: "brust", label: "Brust", einheit: "cm" },
  { typ: "armLinks", label: "Arm links", einheit: "cm" },
  { typ: "armRechts", label: "Arm rechts", einheit: "cm" },
  { typ: "beinLinks", label: "Bein links", einheit: "cm" },
  { typ: "beinRechts", label: "Bein rechts", einheit: "cm" },
  { typ: "kfa", label: "Körperfett", einheit: "%" },
];

export function massEinheit(typ: string): "cm" | "%" {
  return MASS_TYPEN.find((t) => t.typ === typ)?.einheit ?? "cm";
}

/** Maß erfassen (kfa in %, alles andere in cm; Wert > 0). Mutator. */
export function masseEintragen(typ: string, wert: number, datum?: string, jetzt?: string) {
  return (db: DB) => {
    if (!Number.isFinite(wert) || wert <= 0) return;
    const f = fitnessState(db);
    const ts = jetzt ?? new Date().toISOString();
    const m: BodyMeasurement = {
      id: uid(), createdAt: ts, updatedAt: ts, sourceType: "manual",
      date: datum ?? iso(new Date()), typ,
      ...(massEinheit(typ) === "%" ? { prozent: wert } : { wertCm: wert }),
    };
    f.bodyMeasurements.push(m);
  };
}

/** Maß-Eintrag entfernen. Mutator. */
export function masseEntfernen(id: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    f.bodyMeasurements = f.bodyMeasurements.filter((m) => m.id !== id);
  };
}

export interface MassStand {
  typ: string;
  label: string;
  einheit: "cm" | "%";
  wert: number;
  datum: string;
  /** Veränderung zum vorherigen Eintrag desselben Typs (null beim ersten). */
  delta: number | null;
  id: string;
}

function massWert(m: BodyMeasurement): number {
  return m.prozent ?? m.wertCm ?? 0;
}

/** Letzter Stand je erfasstem Maß-Typ (mit Δ zum Vor-Eintrag), nach Katalog sortiert.
 * Defensiv gegen teilkorrupte Restores: Einträge ohne Messwert oder ohne
 * Datum werden übersprungen statt zu crashen. */
export function masseStand(f: FitnessState): MassStand[] {
  const out: MassStand[] = [];
  for (const def of MASS_TYPEN) {
    const reihe = f.bodyMeasurements
      .filter((m) => m.typ === def.typ && massWert(m) > 0 && typeof m.date === "string")
      .sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt ?? "").localeCompare(b.createdAt ?? ""));
    if (!reihe.length) continue;
    const letzte = reihe[reihe.length - 1];
    const vor = reihe.length >= 2 ? reihe[reihe.length - 2] : null;
    out.push({
      typ: def.typ, label: def.label, einheit: def.einheit,
      wert: massWert(letzte), datum: letzte.date,
      delta: vor ? runde1(massWert(letzte) - massWert(vor)) : null,
      id: letzte.id,
    });
  }
  return out;
}

// ---- Daily Check-in (Welle 9.1): Stimmung & Energie 1–5, 1 Eintrag/Tag ----

/** Check-in setzen/aktualisieren (Upsert pro Tag; Werte auf 1–5 geklemmt). Mutator. */
export function setzeCheckin(stimmung: number, energie: number, datum?: string, jetzt?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const tag = datum ?? iso(new Date());
    const ts = jetzt ?? new Date().toISOString();
    const klemm = (n: number) => Math.min(5, Math.max(1, Math.round(n)));
    const alt = f.dailyCheckins.find((c) => c.date === tag);
    if (alt) {
      alt.stimmung = klemm(stimmung);
      alt.energie = klemm(energie);
      alt.updatedAt = ts;
    } else {
      f.dailyCheckins.push({
        id: uid(), createdAt: ts, updatedAt: ts, sourceType: "manual",
        date: tag, stimmung: klemm(stimmung), energie: klemm(energie),
      });
    }
  };
}

export function checkinFuer(f: FitnessState, datum: string) {
  return f.dailyCheckins.find((c) => c.date === datum);
}

/** Letzte `tage` Check-ins als Mini-Trend (nur erfasste Tage, aufsteigend). */
export function checkinTrend(f: FitnessState, tage: number, refHeute?: string) {
  const ab = tageZurueck(tage - 1, refHeute);
  const bis = refHeute ?? tageZurueck(0);
  return f.dailyCheckins
    .filter((c) => c.date >= ab && c.date <= bis && c.stimmung != null && c.energie != null)
    .sort((a, b) => a.date.localeCompare(b.date));
}
