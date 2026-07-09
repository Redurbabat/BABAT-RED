import type { DB, Investitionen } from "../../../../database/schema";
import { computeTotals } from "./FinanzenService";
import { liquiditaet } from "./KontenService";
import { kredite, restschuldAktuell } from "./KreditService";
import { computeSchuldenTotals } from "./SchuldenService";

/* ============================================================
 * 💎 RED Vermögen — Nettovermögen, rein abgeleitet aus den vorhandenen
 * Bausteinen (Konten-Liquidität, Investitionen, Kredit-Restschuld,
 * private Schulden). Kein eigener Speicher, keine Snapshots.
 * ============================================================ */

/** Aktueller Wert der Investitionen (Feld stammt aus der Vanilla-App und kann
 * leer sein — dann ehrlich 0). aktuellerPreis fällt auf kaufpreis zurück. */
export function investitionenWert(inv: Investitionen | undefined): number {
  if (!inv) return 0;
  const aktien = (inv.aktien || []).reduce((s, a) => s + a.stueck * (a.aktuellerPreis ?? a.kaufpreis), 0);
  const krypto = (inv.krypto || []).reduce((s, k) => s + k.menge * (k.aktuellerPreis ?? k.kaufpreis), 0);
  const gold = (inv.gold || []).reduce((s, g) => s + g.gramm * (g.aktuellerPreis ?? g.kaufpreis), 0);
  const konten = (inv.konten || []).reduce((s, k) => s + (k.betrag || 0), 0);
  return aktien + krypto + gold + konten;
}

export interface Vermoegen {
  liquiditaet: number;       // Summe aktiver Konten-Salden
  investitionen: number;     // Depot/Krypto/Gold/Invest-Konten
  sparziele: number;         // angespartes Guthaben in Sparzielen
  kreditRestschuld: number;  // negativ wirkend
  privateSchuldenNetto: number; // mirGeschuldet - ichSchulde
  netto: number;
}

export function berechneVermoegen(db: DB, heute = new Date()): Vermoegen {
  const liq = liquiditaet(db);
  const inv = investitionenWert(db.finanzenExtra.investitionen);
  const spar = (db.finanzenExtra.sparZiele || []).reduce((s, z) => s + z.aktuell, 0);
  const rest = kredite(db).filter((k) => !k.archiviert).reduce((s, k) => s + restschuldAktuell(k, heute), 0);
  const { ichSchulde, mirGeschuldet } = computeSchuldenTotals(db.finanzenExtra.schulden || []);
  const netto = liq + inv + spar - rest + (mirGeschuldet - ichSchulde);
  return { liquiditaet: liq, investitionen: inv, sparziele: spar, kreditRestschuld: rest, privateSchuldenNetto: mirGeschuldet - ichSchulde, netto };
}

export interface VermoegenPunkt {
  ym: string;
  netto: number;
}

/**
 * Nettovermögens-Verlauf, rückwärts aus den Buchungen abgeleitet: Stand am
 * Ende von Monat M = heutiges Nettovermögen minus aller Bilanz-Bewegungen
 * NACH Monat M. Kredit-Restschuld wird je Monat aus dem Tilgungsplan
 * rekonstruiert. Ehrliche Näherung: Kursschwankungen der Investitionen und
 * konto-lose Bargeld-Bewegungen außerhalb der Buchungen kennt der Verlauf
 * nicht — er zeigt die Cashflow-Entwicklung, keine Depot-Historie.
 */
export function vermoegensVerlauf(db: DB, monate = 6, heute = new Date()): VermoegenPunkt[] {
  const jetzt = berechneVermoegen(db, heute);
  const eintraege = db.finanzen.eintraege;
  const alleKredite = kredite(db).filter((k) => !k.archiviert);
  const out: VermoegenPunkt[] = [];
  for (let i = monate - 1; i >= 0; i--) {
    const d = new Date(heute.getFullYear(), heute.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    // Bilanz aller Buchungen NACH diesem Monat (die den heutigen Stand schon enthalten)
    const spaeter = eintraege.filter((e) => (e.date || "").slice(0, 7) > ym);
    const { bilanz } = computeTotals(spaeter);
    // Restschuld-Differenz: damals war die Restschuld höher als heute
    const monatsEnde = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const restDamals = alleKredite.reduce((s, k) => s + restschuldAktuell(k, monatsEnde), 0);
    const netto = jetzt.netto - bilanz - (restDamals - jetzt.kreditRestschuld);
    out.push({ ym, netto: Math.round(netto) });
  }
  return out;
}

/** Sparquote des Monats: (Einnahmen - Ausgaben) / Einnahmen, 0..100, null ohne Einnahmen. */
export function sparquote(db: DB, ym: string): number | null {
  const rel = db.finanzen.eintraege.filter((e) => e.date?.startsWith(ym));
  const { einnahmen, ausgaben } = computeTotals(rel);
  if (einnahmen <= 0) return null;
  return Math.round(((einnahmen - ausgaben) / einnahmen) * 100);
}
