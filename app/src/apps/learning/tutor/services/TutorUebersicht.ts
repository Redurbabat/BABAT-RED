import type { DB } from "../../../../database/schema";
import type { Lektion } from "../data/lektionen";
import { LEKTIONEN } from "../data/lektionen";
import { lektionFortschritt } from "./TutorService";

/* ============================================================
 * 🎓 RED Tutor — Übersicht, Filter & Empfehlung (reine Ableitung).
 * Baut ausschließlich auf lektionFortschritt() auf — kein neuer
 * Speicher, kein Schema. Liefert Status, Themen-Filter, Kennzahlen
 * und die nächste sinnvoll zu lernende Lektion.
 * ============================================================ */

export type LektionStatus = "offen" | "angefangen" | "fertig";

/** Status einer Lektion aus dem Fortschritt abgeleitet. */
export function lektionStatus(db: DB, lektion: Lektion): LektionStatus {
  const fp = lektionFortschritt(db, lektion);
  if (fp.fertig) return "fertig";
  if (fp.erledigt > 0) return "angefangen";
  return "offen";
}

/** Alle vorkommenden Themen, dedupliziert und deutsch sortiert. */
export function alleThemen(): string[] {
  return [...new Set(LEKTIONEN.map((l) => l.thema))].sort((a, b) => a.localeCompare(b, "de"));
}

/** Lektionen eines Themas ("alle" oder leer → gesamter Katalog). */
export function lektionenNachThema(thema: string): Lektion[] {
  if (!thema || thema === "alle") return [...LEKTIONEN];
  return LEKTIONEN.filter((l) => l.thema === thema);
}

export interface LektionFilter {
  thema?: string;
  status?: LektionStatus | "alle";
}

/** Kombinierter Filter über Thema und Status (reine Ableitung). */
export function filtereLektionen(db: DB, filter: LektionFilter = {}): Lektion[] {
  let liste = lektionenNachThema(filter.thema ?? "alle");
  const st = filter.status;
  if (st && st !== "alle") {
    liste = liste.filter((l) => lektionStatus(db, l) === st);
  }
  return liste;
}

/**
 * Nächste empfohlene Lektion: zuerst eine bereits angefangene (die mit dem
 * höchsten Fortschritt — „fertig machen, was du begonnen hast"), sonst die
 * erste offene in Katalog-Reihenfolge. null, wenn alles fertig ist.
 */
export function naechsteEmpfohlene(db: DB): Lektion | null {
  const nichtFertig = LEKTIONEN.filter((l) => lektionStatus(db, l) !== "fertig");
  if (!nichtFertig.length) return null;
  const angefangen = nichtFertig.filter((l) => lektionStatus(db, l) === "angefangen");
  if (angefangen.length) {
    return angefangen.reduce((best, l) =>
      lektionFortschritt(db, l).prozent > lektionFortschritt(db, best).prozent ? l : best,
    );
  }
  return nichtFertig[0];
}

export interface TutorKennzahlen {
  lektionen: number;
  fertige: number;
  angefangene: number;
  offene: number;
  uebungenGesamt: number;
  uebungenErledigt: number;
  prozent: number;
  themen: number;
}

/**
 * Gesamt-Kennzahlen über alle Lektionen (reicher als tutorGesamt):
 * Lektions-Status-Verteilung + Übungen-Quote + Themenanzahl.
 */
export function tutorKennzahlen(db: DB): TutorKennzahlen {
  let fertige = 0;
  let angefangene = 0;
  let offene = 0;
  let uebungenGesamt = 0;
  let uebungenErledigt = 0;
  for (const l of LEKTIONEN) {
    const st = lektionStatus(db, l);
    if (st === "fertig") fertige++;
    else if (st === "angefangen") angefangene++;
    else offene++;
    const fp = lektionFortschritt(db, l);
    uebungenGesamt += fp.gesamt;
    uebungenErledigt += fp.erledigt;
  }
  const prozent = uebungenGesamt ? Math.round((uebungenErledigt / uebungenGesamt) * 100) : 0;
  return {
    lektionen: LEKTIONEN.length,
    fertige,
    angefangene,
    offene,
    uebungenGesamt,
    uebungenErledigt,
    prozent,
    themen: alleThemen().length,
  };
}

export interface ThemaFortschritt {
  thema: string;
  lektionen: number;
  fertige: number;
  prozent: number;
}

/** Fortschritt je Thema (Übungen-Quote + fertige Lektionen). */
export function themenFortschritt(db: DB): ThemaFortschritt[] {
  return alleThemen().map((thema) => {
    const liste = lektionenNachThema(thema);
    let uebungenGesamt = 0;
    let uebungenErledigt = 0;
    let fertige = 0;
    for (const l of liste) {
      const fp = lektionFortschritt(db, l);
      uebungenGesamt += fp.gesamt;
      uebungenErledigt += fp.erledigt;
      if (fp.fertig) fertige++;
    }
    const prozent = uebungenGesamt ? Math.round((uebungenErledigt / uebungenGesamt) * 100) : 0;
    return { thema, lektionen: liste.length, fertige, prozent };
  });
}
