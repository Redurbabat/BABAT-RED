import type { DB } from "../../../../database/schema";
import { ALLE_SCHALTUNGEN, leseSchaltSim } from "./SchaltSimService";
import type { SchaltungDef } from "../data/typen";

/* ============================================================
 * ⚡ Schalt-Sim — Katalog-Auswertung (reine Ableitung).
 * Fortschritt je Gruppe/Schwierigkeit, Freitextsuche und ein
 * kombinierter Filter über ALLE_SCHALTUNGEN. KEIN neuer Speicher,
 * KEINE Duplikation der Engine (SchaltSimEngine) oder des State
 * (SchaltSimService.fortschritt zählt Gesamt-Zahlen — hier je
 * Gruppe/Stufe, das ist eine andere Aufgabe, kein Duplikat).
 * ============================================================ */

/** Stabile Anzeige-Reihenfolge der Katalog-Gruppen. */
export const GRUPPEN_REIHENFOLGE: SchaltungDef["gruppe"][] = ["basis", "haus", "gewerbe"];

/** Vorhandene Schwierigkeitsstufen (1 = einfach … 3 = anspruchsvoll). */
export const STUFEN: (1 | 2 | 3)[] = [1, 2, 3];

/** Umlaut-/Diakritik-tolerante Normalisierung für die Suche. */
export function normalisiere(text: string): string {
  return (text || "")
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

/** Durchsuchbarer Text einer Schaltung (Titel/Kurz/ID/Merksatz/Was). */
function heuhaufen(s: SchaltungDef): string {
  return normalisiere([s.titel, s.kurz, s.id, s.lektion.merksatz, s.lektion.was].join(" "));
}

export interface GruppenFortschritt {
  gruppe: SchaltungDef["gruppe"];
  erkundet: number;
  gesamt: number;
  prozent: number; // 0..100, gerundet
}

/** Fortschritt je Gruppe — zählt nur Katalog-IDs, Reihenfolge stabil. */
export function gruppenFortschritt(erkundet: Record<string, unknown> = {}): GruppenFortschritt[] {
  return GRUPPEN_REIHENFOLGE.map((gruppe) => {
    const inGruppe = ALLE_SCHALTUNGEN.filter((s) => s.gruppe === gruppe);
    const erledigt = inGruppe.filter((s) => !!erkundet[s.id]).length;
    return {
      gruppe,
      erkundet: erledigt,
      gesamt: inGruppe.length,
      prozent: inGruppe.length ? Math.round((erledigt / inGruppe.length) * 100) : 0,
    };
  });
}

export interface SchwierigkeitStat {
  stufe: 1 | 2 | 3;
  gesamt: number;
  erkundet: number;
}

/** Verteilung + Fortschritt je Schwierigkeitsstufe (stabile Reihenfolge). */
export function schwierigkeitsStatistik(erkundet: Record<string, unknown> = {}): SchwierigkeitStat[] {
  return STUFEN.map((stufe) => {
    const inStufe = ALLE_SCHALTUNGEN.filter((s) => s.schwierigkeit === stufe);
    return {
      stufe,
      gesamt: inStufe.length,
      erkundet: inStufe.filter((s) => !!erkundet[s.id]).length,
    };
  });
}

/** Freitextsuche über den Katalog (leere Suche = ganzer Katalog). */
export function sucheSchaltungen(query: string): SchaltungDef[] {
  const q = normalisiere(query);
  if (!q) return [...ALLE_SCHALTUNGEN];
  return ALLE_SCHALTUNGEN.filter((s) => heuhaufen(s).includes(q));
}

export interface KatalogFilter {
  query?: string;
  gruppe?: SchaltungDef["gruppe"] | "alle";
  schwierigkeit?: 0 | 1 | 2 | 3; // 0 = alle Stufen
  nurOffen?: boolean;            // nur noch nicht erkundete
}

/** Kombinierter Filter: Suche ∧ Gruppe ∧ Stufe ∧ „nur offene". */
export function filterSchaltungen(
  filter: KatalogFilter = {},
  erkundet: Record<string, unknown> = {},
): SchaltungDef[] {
  const q = normalisiere(filter.query || "");
  return ALLE_SCHALTUNGEN.filter((s) => {
    if (q && !heuhaufen(s).includes(q)) return false;
    if (filter.gruppe && filter.gruppe !== "alle" && s.gruppe !== filter.gruppe) return false;
    if (filter.schwierigkeit && s.schwierigkeit !== filter.schwierigkeit) return false;
    if (filter.nurOffen && erkundet[s.id]) return false;
    return true;
  });
}

/** DB-Bequemlichkeit: Gruppen-Fortschritt direkt aus dem Store lesen. */
export function gruppenFortschrittDb(db: DB): GruppenFortschritt[] {
  return gruppenFortschritt(leseSchaltSim(db).erkundet);
}
