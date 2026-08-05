import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { FitnessState, PantryItem, PantryTransaction } from "../models/fitness";
import { fitnessState } from "./FitnessState";
import { umrechne, kompatibel } from "../calculations/FitnessMengenService";

/* ============================================================
 * 📦 FitnessVorratService — Vorratshaltung (Phase 5).
 *
 * pantryItems tragen den aktuellen Bestand (`mengeVorhanden`) als Cache;
 * jede Änderung schreibt zusätzlich eine pantryTransaction (Audit/Historie:
 * einkauf +, verbrauch −, korrektur). Bestand nie negativ. Bestand einer
 * Zutat wird namens- und einheiten-bewusst summiert (Umrechnung wo möglich).
 * Alles über fitnessState(db)/ros (Writes), leseFitness nur zum Lesen.
 * ============================================================ */

export interface VorratEingabe {
  name: string;
  menge: number;
  einheit: string;
  mindestMenge?: number;
  ablaufDatum?: string;
  ort?: PantryItem["ort"];
  packungsGroesse?: number;
}

function jetztIso(jetzt?: string): string {
  return jetzt ?? new Date().toISOString();
}

function transaktion(f: FitnessState, pantryItemId: string, delta: number, grund: PantryTransaction["grund"], ts: string, refId?: string): void {
  f.pantryTransactions.push({ id: `ptx_${uid()}`, pantryItemId, date: ts, delta, grund, refId });
}

/** Aktive (nicht archivierte) Vorrats-Einträge. */
export function vorratListe(f: FitnessState): PantryItem[] {
  return f.pantryItems.filter((p) => !p.archivedAt);
}

/** Passenden Vorrats-Eintrag finden (Name case-insensitiv, exakte Einheit). */
export function findeVorrat(f: FitnessState, name: string, einheit: string): PantryItem | undefined {
  const key = name.trim().toLowerCase();
  return vorratListe(f).find((p) => p.name.trim().toLowerCase() === key && p.einheit === einheit);
}

/** Vorhandener Bestand einer Zutat, in die Zieleinheit umgerechnet (nur kompatible Einheiten zählen). */
export function vorratInEinheit(f: FitnessState, name: string, einheit: string): number {
  const key = name.trim().toLowerCase();
  let summe = 0;
  for (const p of vorratListe(f)) {
    if (p.name.trim().toLowerCase() !== key) continue;
    if (p.einheit === einheit) summe += p.mengeVorhanden;
    else if (kompatibel(p.einheit, einheit)) {
      const u = umrechne(p.mengeVorhanden, p.einheit, einheit);
      if (u != null) summe += u;
    }
  }
  return summe;
}

/** Vorrat zubuchen (neuer Posten oder Aufstockung eines gleich-benannten/-einheitigen). Mutator. */
export function addVorrat(eingabe: VorratEingabe, jetzt?: string, grund: PantryTransaction["grund"] = "einkauf") {
  return (db: DB) => {
    const f = fitnessState(db);
    const ts = jetztIso(jetzt);
    const menge = Math.max(0, eingabe.menge);
    let item = findeVorrat(f, eingabe.name, eingabe.einheit);
    if (item) {
      item.mengeVorhanden += menge;
      item.updatedAt = ts;
      if (eingabe.mindestMenge != null) item.mindestMenge = eingabe.mindestMenge;
      if (eingabe.ablaufDatum) item.ablaufDatum = eingabe.ablaufDatum;
      if (eingabe.ort) item.ort = eingabe.ort;
      if (eingabe.packungsGroesse != null && eingabe.packungsGroesse > 0) item.packungsGroesse = eingabe.packungsGroesse;
    } else {
      item = {
        id: `pantry_${uid()}`,
        createdAt: ts,
        updatedAt: ts,
        sourceType: "manual",
        name: eingabe.name.trim(),
        mengeVorhanden: menge,
        einheit: eingabe.einheit,
        mindestMenge: eingabe.mindestMenge,
        ablaufDatum: eingabe.ablaufDatum,
        ort: eingabe.ort,
        packungsGroesse: eingabe.packungsGroesse && eingabe.packungsGroesse > 0 ? eingabe.packungsGroesse : undefined,
      };
      f.pantryItems.push(item);
    }
    transaktion(f, item.id, menge, grund, ts);
  };
}

/** Menge verbrauchen (Bestand nie negativ). Mutator. */
export function verbrauche(pantryItemId: string, menge: number, jetzt?: string, refId?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const item = f.pantryItems.find((p) => p.id === pantryItemId);
    if (!item) return;
    const ts = jetztIso(jetzt);
    const echt = Math.min(Math.max(0, menge), item.mengeVorhanden); // nicht unter 0
    if (echt <= 0) return;
    item.mengeVorhanden -= echt;
    item.updatedAt = ts;
    transaktion(f, item.id, -echt, "verbrauch", ts, refId);
  };
}

/** Bestand auf einen exakten Wert korrigieren (Inventur). Mutator. */
export function korrigiere(pantryItemId: string, neueMenge: number, jetzt?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const item = f.pantryItems.find((p) => p.id === pantryItemId);
    if (!item) return;
    const ts = jetztIso(jetzt);
    const ziel = Math.max(0, neueMenge);
    const delta = ziel - item.mengeVorhanden;
    if (delta === 0) return;
    item.mengeVorhanden = ziel;
    item.updatedAt = ts;
    transaktion(f, item.id, delta, "korrektur", ts);
  };
}

/** Vorrats-Eintrag entfernen (Hard-Delete inkl. Transaktionen). Mutator. */
export function entferneVorrat(pantryItemId: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    f.pantryItems = f.pantryItems.filter((p) => p.id !== pantryItemId);
    f.pantryTransactions = f.pantryTransactions.filter((t) => t.pantryItemId !== pantryItemId);
  };
}

// ---- Reservierungen (Welle 8.2): geplante Verbräuche blocken Vorrat -------

/** Aktive Reservierungen eines Items, in dessen Einheit summiert. */
export function reservierteMenge(f: FitnessState, pantryItemId: string): number {
  let summe = 0;
  for (const r of f.pantryReservations) {
    if (r.pantryItemId !== pantryItemId || r.status !== "aktiv") continue;
    const item = f.pantryItems.find((p) => p.id === pantryItemId);
    if (!item) continue;
    if (r.einheit === item.einheit) summe += r.menge;
    else if (kompatibel(r.einheit, item.einheit)) {
      const u = umrechne(r.menge, r.einheit, item.einheit);
      if (u != null) summe += u;
    }
  }
  return summe;
}

/** Wie vorratInEinheit, aber abzüglich AKTIVER Reservierungen (nie < 0). */
export function verfuegbarInEinheit(f: FitnessState, name: string, einheit: string): number {
  const key = name.trim().toLowerCase();
  let summe = 0;
  for (const p of vorratListe(f)) {
    if (p.name.trim().toLowerCase() !== key) continue;
    const frei = Math.max(0, p.mengeVorhanden - reservierteMenge(f, p.id));
    if (p.einheit === einheit) summe += frei;
    else if (kompatibel(p.einheit, einheit)) {
      const u = umrechne(frei, p.einheit, einheit);
      if (u != null) summe += u;
    }
  }
  return summe;
}

/** Menge eines Vorrats-Items reservieren (z. B. für die nächste Prep-Session). Mutator. */
export function reserviere(pantryItemId: string, menge: number, grund: "meal-prep" | "meal-plan" | "manual" = "manual", fuerDatum?: string, jetzt?: string) {
  return (db: DB) => {
    if (!Number.isFinite(menge) || menge <= 0) return;
    const f = fitnessState(db);
    const item = f.pantryItems.find((p) => p.id === pantryItemId);
    if (!item) return;
    const ts = jetztIso(jetzt);
    f.pantryReservations.push({
      id: `resv_${uid()}`, createdAt: ts, updatedAt: ts, sourceType: "manual",
      pantryItemId, menge, einheit: item.einheit, status: "aktiv", grund, fuerDatum,
    });
  };
}

/** Aktive Reservierungen eines Items freigeben. Mutator. */
export function gibFrei(pantryItemId: string, jetzt?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const ts = jetztIso(jetzt);
    for (const r of f.pantryReservations) {
      if (r.pantryItemId === pantryItemId && r.status === "aktiv") {
        r.status = "freigegeben";
        r.updatedAt = ts;
      }
    }
  };
}
