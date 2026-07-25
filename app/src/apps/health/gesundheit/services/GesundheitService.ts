import type { DB, Medikament } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { WASSER_ZIEL_ML } from "./GesundheitKonstanten";

/* ---------- 💊 Medikamente (500er #280) ---------- */

/** Lesen mit Self-Heal: das Feld war früher unknown[] — nur gültige Einträge. */
export function leseMedikamente(db: DB): Medikament[] {
  return (db.gesundheit.medikamente ?? []).filter(
    (m): m is Medikament => !!m && typeof m === "object" && typeof (m as Medikament).name === "string",
  );
}

export function addMedikament(name: string, dosis: string, vorrat: number, proTag: number) {
  return (db: DB) => {
    db.gesundheit.medikamente = [
      ...leseMedikamente(db),
      { id: uid(), name, dosis, vorrat: Math.max(0, Math.round(vorrat)), proTag: Math.max(0, proTag) },
    ];
  };
}

/** Vorrat anpassen (−1 = Einnahme, +N = Nachschub); nie unter 0. */
export function aenderMedikamentVorrat(id: string, delta: number) {
  return (db: DB) => {
    const liste = leseMedikamente(db);
    const m = liste.find((x) => x.id === id);
    if (m) m.vorrat = Math.max(0, m.vorrat + delta);
    db.gesundheit.medikamente = liste;
  };
}

export function deleteMedikament(id: string) {
  return (db: DB) => {
    db.gesundheit.medikamente = leseMedikamente(db).filter((m) => m.id !== id);
  };
}

/** „Reicht bis"-Datum (ISO) — null, wenn kein Tagesverbrauch gesetzt ist. */
export function medikamentReichtBis(m: Medikament, heute = new Date()): string | null {
  if (!m.proTag || m.proTag <= 0) return null;
  const tage = Math.floor(m.vorrat / m.proTag);
  const d = new Date(heute);
  d.setDate(d.getDate() + tage);
  return iso(d);
}

export function addWasser(ml: number) {
  return (db: DB) => {
    db.gesundheit.wasser.push({ date: iso(new Date()), ml });
  };
}

export function resetWasser() {
  return (db: DB) => {
    const today = iso(new Date());
    db.gesundheit.wasser = db.gesundheit.wasser.filter((w) => w.date !== today);
  };
}

export function wasserStreak(db: DB): number {
  let s = 0;
  const d = new Date();
  while (s < 365) {
    const ds = iso(d);
    const ml = db.gesundheit.wasser.filter((w) => w.date === ds).reduce((sum, w) => sum + w.ml, 0);
    if (ml < WASSER_ZIEL_ML) break;
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

/** 🚶 Schritte für heute setzen (500er #297) — 1 Eintrag je Tag (Upsert). */
export function setSchritte(n: number) {
  return (db: DB) => {
    if (!Array.isArray(db.gesundheit.schritte)) db.gesundheit.schritte = [];
    const heute = iso(new Date());
    const e = db.gesundheit.schritte.find((s) => s.date === heute);
    if (e) e.n = Math.max(0, Math.round(n));
    else db.gesundheit.schritte.push({ date: heute, n: Math.max(0, Math.round(n)) });
  };
}

export function schritteHeute(db: DB): number {
  const heute = iso(new Date());
  return db.gesundheit.schritte?.find((s) => s.date === heute)?.n ?? 0;
}

export function addGewicht(kg: number, date: string) {
  return (db: DB) => {
    db.gesundheit.gewicht.push({ id: uid(), date, kg });
  };
}

export function deleteGewicht(id: string) {
  return (db: DB) => {
    db.gesundheit.gewicht = db.gesundheit.gewicht.filter((e) => e.id !== id);
  };
}

export function setGewichtZiel(ziel: number | null) {
  return (db: DB) => {
    db.gesundheit.gewichtZiel = ziel;
  };
}

export function addSchlaf(date: string, ein: string, auf: string, qual: number) {
  return (db: DB) => {
    const [einH, einM] = ein.split(":").map(Number);
    const [aufH, aufM] = auf.split(":").map(Number);
    db.gesundheit.schlaf.push({ id: uid(), date, ein, auf, einH, einM, aufH, aufM, qual });
  };
}

export function deleteSchlaf(id: string) {
  return (db: DB) => {
    db.gesundheit.schlaf = db.gesundheit.schlaf.filter((e) => e.id !== id);
  };
}

export function schlafStunden(s: { einH: number; einM: number; aufH: number; aufM: number }): number {
  const diff = s.aufH * 60 + s.aufM - (s.einH * 60 + s.einM);
  return ((diff + 1440) % 1440) / 60;
}

export function addBlutdruck(date: string, sys: number, dia: number, puls: number) {
  return (db: DB) => {
    db.gesundheit.blutdruck.push({ id: uid(), date, sys, dia, puls });
  };
}

export function deleteBlutdruck(id: string) {
  return (db: DB) => {
    db.gesundheit.blutdruck = db.gesundheit.blutdruck.filter((e) => e.id !== id);
  };
}

export function calcBMI(groesseCm: number, gewichtKg: number): { bmi: number; kategorie: string } | null {
  if (!groesseCm || !gewichtKg) return null;
  const m = groesseCm / 100;
  const bmi = gewichtKg / (m * m);
  const kategorie = bmi < 18.5 ? "Untergewicht" : bmi < 25 ? "Normalgewicht" : bmi < 30 ? "Übergewicht" : "Adipositas";
  return { bmi: +bmi.toFixed(1), kategorie };
}
