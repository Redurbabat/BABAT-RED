import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

/** EINE Quelle fürs Wasser-Tagesziel (ml) — GesundheitView, HealthOs und
 * LifeScore rechneten vorher mit unterschiedlichen Werten (2000 vs. 3000). */
export const WASSER_ZIEL_ML = 2000;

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

export interface BlutdruckKategorie {
  label: string;
  ampel: "🟢" | "🟡" | "🔴";
  farbe: string;
}

/** Blutdruck-Einordnung nach WHO/ESC-Stufen (500er #278) — Richtwerte für
 * Erwachsene in Ruhe, KEINE Diagnose (bei hohen Werten: Arzt/Ärztin). */
export function blutdruckKategorie(sys: number, dia: number): BlutdruckKategorie {
  if (sys >= 180 || dia >= 110) return { label: "Hypertonie Grad 3", ampel: "🔴", farbe: "#e5534b" };
  if (sys >= 160 || dia >= 100) return { label: "Hypertonie Grad 2", ampel: "🔴", farbe: "#e5534b" };
  if (sys >= 140 || dia >= 90) return { label: "Hypertonie Grad 1", ampel: "🔴", farbe: "#f97316" };
  if (sys >= 130 || dia >= 85) return { label: "Hochnormal", ampel: "🟡", farbe: "#e8b339" };
  if (sys >= 120 || dia >= 80) return { label: "Normal", ampel: "🟢", farbe: "#3fb950" };
  return { label: "Optimal", ampel: "🟢", farbe: "#3fb950" };
}

/* ===== Kur/Reha-Modus (500er #300): Zeitraum mit reduzierten Zielen ===== */

export function setzeRehaModus(von: string, bis: string) {
  return (db: DB) => {
    db.gesundheit.reha = von && bis ? { von, bis } : null;
  };
}

export function beendeRehaModus() {
  return (db: DB) => {
    db.gesundheit.reha = null;
  };
}

export function istRehaAktiv(db: DB, heute = iso(new Date())): boolean {
  const r = db.gesundheit.reha;
  return !!r && r.von <= heute && heute <= r.bis;
}

/** Faktor für reduzierte Ziele im Kur/Reha-Modus (75 % vom Normalziel). */
export function zielFaktor(db: DB, heute = iso(new Date())): number {
  return istRehaAktiv(db, heute) ? 0.75 : 1;
}
