import type { DB } from "../database/schema";
import { ros } from "../apps/brain/wissen/services/WissenService";

/* ============================================================
 * RED Core — Consent-Matrix (Master-Plan R1/R2).
 * Steuert, welche Bereiche der RED CEO und die Agenten-Analysen
 * lesen dürfen. Tresor und Tagebuch tauchen in der Core-Read-API
 * grundsätzlich NICHT auf (kein Schalter nötig — es gibt keinen Weg).
 * finanzen: Monatsbilanz-Aggregat, Standard AN (bisheriges Verhalten).
 * gesundheit: Tages-Aggregate (Wasser/Schlaf/Gewicht), Standard AUS.
 * Zustand lebt in DB.redOs.ceoConsent (Teil des E2E-Backups).
 * ============================================================ */

export interface CeoConsent {
  finanzen: boolean;
  gesundheit: boolean;
}

export function leseCeoConsent(db: DB): CeoConsent {
  return { finanzen: true, gesundheit: false, ...db.redOs?.ceoConsent };
}

export function setzeCeoConsent(feld: keyof CeoConsent, wert: boolean) {
  return (db: DB) => {
    const r = ros(db);
    r.ceoConsent = { ...leseCeoConsent(db), [feld]: wert };
  };
}
