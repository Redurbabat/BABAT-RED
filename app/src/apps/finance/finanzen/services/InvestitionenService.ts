import type { DB, Investitionen } from "../../../../database/schema";

/* ============================================================
 * 📈 Investitionen nachführen (500er #272) — Einstand vs. aktueller Wert,
 * rein manuell (bewusst KEINE Live-Kurse: extern, hier nicht testbar).
 * Die Positionen stammen aus dem Vanilla-Datenmodell (finanzenExtra.
 * investitionen); die Bewertung nutzt VermoegenService.investitionenWert.
 * ============================================================ */

export type InvestArt = "aktien" | "krypto" | "gold";

export interface InvestZeile {
  art: InvestArt;
  index: number;
  label: string;
  menge: number;
  einstand: number; // menge × kaufpreis
  aktuell: number;  // menge × (aktuellerPreis ?? kaufpreis)
  kaufpreis: number;
  aktuellerPreis: number | null;
}

function mengeVon(art: InvestArt, p: Record<string, unknown>): number {
  if (art === "aktien") return Number(p.stueck) || 0;
  if (art === "krypto") return Number(p.menge) || 0;
  return Number(p.gramm) || 0;
}

/** Alle Positionen flach als Zeilen — für die Nachführ-Tabelle. */
export function investZeilen(db: DB): InvestZeile[] {
  const inv = db.finanzenExtra.investitionen;
  if (!inv) return [];
  const out: InvestZeile[] = [];
  (["aktien", "krypto", "gold"] as InvestArt[]).forEach((art) => {
    ((inv[art] as Record<string, unknown>[] | undefined) || []).forEach((p, index) => {
      const menge = mengeVon(art, p);
      const kaufpreis = Number(p.kaufpreis) || 0;
      const aktuellerPreis = p.aktuellerPreis != null ? Number(p.aktuellerPreis) : null;
      out.push({
        art,
        index,
        label: String(p.name ?? p.symbol ?? p.titel ?? `${art} #${index + 1}`),
        menge,
        einstand: menge * kaufpreis,
        aktuell: menge * (aktuellerPreis ?? kaufpreis),
        kaufpreis,
        aktuellerPreis,
      });
    });
  });
  return out;
}

/** Aktuellen Stück-/Einheitspreis manuell nachführen (0/leer = zurück auf Einstand). */
export function setzeAktuellenPreis(art: InvestArt, index: number, preis: number | null) {
  return (db: DB) => {
    const inv = db.finanzenExtra.investitionen as Investitionen | undefined;
    const p = inv?.[art]?.[index] as Record<string, unknown> | undefined;
    if (!p) return;
    if (preis && preis > 0) p.aktuellerPreis = preis;
    else delete p.aktuellerPreis;
  };
}
