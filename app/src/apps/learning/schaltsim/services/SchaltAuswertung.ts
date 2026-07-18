import type { DB } from "../../../../database/schema";
import { ALLE_SCHALTUNGEN, findeSchaltung, leseSchaltSim } from "./SchaltSimService";
import { GRUPPEN_REIHENFOLGE } from "./SchaltKatalog";
import { FEHLERSUCHE_AUFGABEN } from "../data/fehlersuche";
import type { SchaltungDef } from "../data/typen";

/* ============================================================
 * ⚡ Schalt-Sim — Prüfungs-/Fortschritts-Auswertung (reine Ableitung).
 * Ergänzt SchaltKatalog (Gruppen/Stufen-Fortschritt beim ERKUNDEN) um
 * drei eigene Blickwinkel, die es dort NICHT gibt:
 *   1) Fehlersuche-Fortschritt je Schaltungs-Gruppe,
 *   2) eine kombinierte Vollständigkeitsquote (Erkunden + Fehlersuche)
 *      mit Reifegrad-Stufe,
 *   3) die nächste empfohlene Schaltung (leichteste noch offene).
 * KEIN neuer Speicher — liest nur redOs.schaltsim; KEINE Engine-Physik.
 * ============================================================ */

/** Gewicht der Erkundung an der Gesamtquote (Rest = Fehlersuche). */
export const GEWICHT_ERKUNDET = 0.6;

/** Fortschritt der Fehlersuche-Aufgaben je Schaltungs-Gruppe. */
export interface FehlerGruppenStat {
  gruppe: SchaltungDef["gruppe"];
  geloest: number;
  gesamt: number;
  prozent: number; // 0..100, gerundet
}

/**
 * Zählt gelöste vs. vorhandene Fehlersuche-Aufgaben je Gruppe.
 * Jede Aufgabe wird über ihre Schaltung einer Gruppe zugeordnet;
 * Aufgaben zu unbekannten Schaltungen zählen in keiner Gruppe mit.
 */
export function fehlersucheProGruppe(fehlerGeloest: string[] = []): FehlerGruppenStat[] {
  const geloestSet = new Set(fehlerGeloest);
  return GRUPPEN_REIHENFOLGE.map((gruppe) => {
    const aufgaben = FEHLERSUCHE_AUFGABEN.filter((a) => findeSchaltung(a.schaltungId)?.gruppe === gruppe);
    const geloest = aufgaben.filter((a) => geloestSet.has(a.id)).length;
    return {
      gruppe,
      geloest,
      gesamt: aufgaben.length,
      prozent: aufgaben.length ? Math.round((geloest / aufgaben.length) * 100) : 0,
    };
  });
}

export type ReifeStufe = "anfang" | "fortgeschritten" | "meister";

export interface Vollstaendigkeit {
  erkundet: number;             // gültige (im Katalog vorhandene) erkundete Schaltungen
  schaltungenGesamt: number;    // Kataloggröße
  schaltungenProzent: number;   // 0..100
  fehlerGeloest: number;        // gültige gelöste Fehlersuche-Aufgaben
  fehlerGesamt: number;         // Anzahl Fehlersuche-Aufgaben
  fehlerProzent: number;        // 0..100
  gesamtProzent: number;        // gewichtete Gesamtquote (0..100)
  stufe: ReifeStufe;            // Reifegrad aus gesamtProzent
}

/** Reifegrad-Stufe aus der Gesamtquote (stabile Schwellen 34 / 67). */
export function reifeStufe(gesamtProzent: number): ReifeStufe {
  if (gesamtProzent >= 67) return "meister";
  if (gesamtProzent >= 34) return "fortgeschritten";
  return "anfang";
}

/**
 * Kombinierte Lern-Abdeckung: Erkunden (Gewicht 0.6) plus Fehlersuche
 * (Gewicht 0.4). Es zählen nur Einträge mit echten Katalog-/Aufgaben-IDs,
 * damit alte oder unbekannte IDs die Quote nicht aufblähen.
 */
export function vollstaendigkeit(
  erkundet: Record<string, unknown> = {},
  fehlerGeloest: string[] = [],
): Vollstaendigkeit {
  const geloestSet = new Set(fehlerGeloest);
  const schaltungenGesamt = ALLE_SCHALTUNGEN.length;
  const fehlerGesamt = FEHLERSUCHE_AUFGABEN.length;
  const erkundetAnzahl = ALLE_SCHALTUNGEN.filter((s) => erkundet[s.id]).length;
  const fehlerAnzahl = FEHLERSUCHE_AUFGABEN.filter((a) => geloestSet.has(a.id)).length;

  const sFrac = schaltungenGesamt ? erkundetAnzahl / schaltungenGesamt : 0;
  const fFrac = fehlerGesamt ? fehlerAnzahl / fehlerGesamt : 0;
  const gesamtProzent = Math.round((sFrac * GEWICHT_ERKUNDET + fFrac * (1 - GEWICHT_ERKUNDET)) * 100);

  return {
    erkundet: erkundetAnzahl,
    schaltungenGesamt,
    schaltungenProzent: Math.round(sFrac * 100),
    fehlerGeloest: fehlerAnzahl,
    fehlerGesamt,
    fehlerProzent: Math.round(fFrac * 100),
    gesamtProzent,
    stufe: reifeStufe(gesamtProzent),
  };
}

const GRUND_NACH_STUFE: Record<1 | 2 | 3, string> = {
  1: "Guter Einstieg — eine Grundschaltung (Stufe 1).",
  2: "Baut auf den Grundlagen auf (Stufe 2).",
  3: "Für Fortgeschrittene — anspruchsvoll (Stufe 3).",
};

export interface Empfehlung {
  schaltung: SchaltungDef;
  grund: string;
}

/**
 * Nächste empfohlene Schaltung: die leichteste noch nicht erkundete,
 * bei Gleichstand in stabiler Katalog-Reihenfolge. null, wenn alles
 * erkundet ist (dann greift der Leerzustand in der UI).
 */
export function naechsteEmpfehlung(erkundet: Record<string, unknown> = {}): Empfehlung | null {
  const offen = ALLE_SCHALTUNGEN.filter((s) => !erkundet[s.id]);
  if (offen.length === 0) return null;
  const minStufe = Math.min(...offen.map((s) => s.schwierigkeit)) as 1 | 2 | 3;
  const schaltung = offen.find((s) => s.schwierigkeit === minStufe)!;
  return { schaltung, grund: GRUND_NACH_STUFE[minStufe] };
}

export interface SchaltAuswertung {
  fehler: FehlerGruppenStat[];
  voll: Vollstaendigkeit;
  empfehlung: Empfehlung | null;
}

/** DB-Bequemlichkeit: die gesamte Auswertung direkt aus dem Store lesen. */
export function auswertungDb(db: DB): SchaltAuswertung {
  const s = leseSchaltSim(db);
  return {
    fehler: fehlersucheProGruppe(s.fehlerGeloest),
    voll: vollstaendigkeit(s.erkundet, s.fehlerGeloest),
    empfehlung: naechsteEmpfehlung(s.erkundet),
  };
}
