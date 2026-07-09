/* 🎯 RED Lexis — Mehrfach-Ziele (Woche/Monat/Jahr).
 * Additiv zu `tagesziel`/`setzeTagesziel` (nicht angetastet): jedes Ziel
 * ist eine Momentaufnahme (`startGelernt`) + Zieldatum, Fortschritt wird
 * IMMER aus den echten `lexisStats` berechnet (keine gespeicherten Zahlen,
 * die veralten könnten). */

import type { DB, LexisZiel } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { lex, leseLexis, lexisStats } from "./LexisService";

const TAGE_JE_TYP: Record<LexisZiel["typ"], number> = { woche: 7, monat: 30, jahr: 365 };

const isoHeute = () => new Date().toISOString().slice(0, 10);

function zielDatumFuer(typ: LexisZiel["typ"]): string {
  return new Date(Date.now() + TAGE_JE_TYP[typ] * 86400000).toISOString().slice(0, 10);
}

/** Neues Ziel anlegen — snapshotet den aktuellen Lernstand als Startpunkt. */
export function erstelleZiel(typ: LexisZiel["typ"], zielWoerter: number, sprache?: string) {
  return (db: DB) => {
    const l = lex(db);
    const code = sprache ?? l.aktiv;
    const startGelernt = lexisStats(db, code).gelernt;
    const ziel: LexisZiel = {
      id: uid(),
      typ,
      zielWoerter: Math.max(1, Math.round(zielWoerter)),
      startGelernt,
      startDatum: isoHeute(),
      zielDatum: zielDatumFuer(typ),
      sprache: code,
    };
    if (!l.ziele) l.ziele = [];
    l.ziele.push(ziel);
  };
}

export function loescheZiel(id: string) {
  return (db: DB) => {
    const l = lex(db);
    if (!l.ziele) return;
    l.ziele = l.ziele.filter((z) => z.id !== id);
  };
}

/** Alle Ziele lesen — optional nach Sprache gefiltert. */
export function leseZiele(db: DB, sprache?: string): LexisZiel[] {
  const ziele = leseLexis(db).ziele ?? [];
  return sprache ? ziele.filter((z) => z.sprache === sprache) : ziele;
}

export type ZielFortschritt = {
  gelernt: number;      // seit Zielstart neu gelernte Wörter (nie negativ)
  prozent: number;      // 0–100
  tageVerbleibend: number; // kann negativ werden (überfällig)
  erreicht: boolean;
};

/** Reiner Lesefortschritt — nichts wird hier geschrieben/gemerkt. */
export function zielFortschritt(db: DB, ziel: LexisZiel): ZielFortschritt {
  const aktuellGelernt = lexisStats(db, ziel.sprache).gelernt;
  const gelernt = Math.max(0, aktuellGelernt - ziel.startGelernt);
  const prozent = Math.max(0, Math.min(100, Math.round((gelernt / ziel.zielWoerter) * 100)));
  const tageVerbleibend = Math.ceil((new Date(ziel.zielDatum + "T23:59:59").getTime() - Date.now()) / 86400000);
  return { gelernt, prozent, tageVerbleibend, erreicht: gelernt >= ziel.zielWoerter };
}

/** Markiert erreichte Ziele als `erreicht` (idempotent, additiv). */
export function pruefeZieleAb() {
  return (db: DB) => {
    const l = lex(db);
    for (const z of l.ziele ?? []) {
      if (z.erreicht) continue;
      if (zielFortschritt(db, z).erreicht) z.erreicht = true;
    }
  };
}

/** Vorschlag für ein neues Ziel: Tagesziel × Tage im Zeitraum, leicht abgerundet. */
export function vorschlagZielWoerter(typ: LexisZiel["typ"], tagesziel: number): number {
  const roh = tagesziel * TAGE_JE_TYP[typ];
  const stufe = typ === "jahr" ? 50 : typ === "monat" ? 10 : 5;
  return Math.max(stufe, Math.round(roh / stufe) * stufe);
}
