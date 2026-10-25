import type { DB } from "../../../database/schema";

type EverydayData = Pick<DB, "einkaufsliste" | "erinnerungen" | "kontakte">;

/**
 * Read-only projection of the existing local database for the Alltag overview.
 * Never copies data into another store or marks anything completed.
 */
export function alltagUebersicht(db: EverydayData) {
  const offeneArtikel = db.einkaufsliste.filter((item) => !item.done);
  const offeneErinnerungen = db.erinnerungen.filter((item) => !item.erledigt);
  const naechsteErinnerungen = [...offeneErinnerungen]
    .sort((a, b) => (Number.isFinite(a.zeit) ? a.zeit : Number.MAX_SAFE_INTEGER)
      - (Number.isFinite(b.zeit) ? b.zeit : Number.MAX_SAFE_INTEGER))
    .slice(0, 4);

  return {
    offeneArtikel,
    offeneEinkaeufe: offeneArtikel.length,
    offeneErinnerungen,
    anstehend: offeneErinnerungen.length,
    naechsteErinnerungen,
    kontaktAnzahl: db.kontakte.length,
  };
}
