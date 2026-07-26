export const CATEGORY_FILTER_KEY = "redOs.calendarCategoryFilter";

export interface KategorieFilterStand {
  /** null = alle Kategorien sichtbar, leeres Set = keine sichtbar (bewusst unterscheidbar). */
  filter: Set<string> | null;
  /** Kategorien, die beim letzten Speichern existierten — Basis für Auto-Sichtbarkeit neuer. */
  bekannt: Set<string>;
  /** true = Alt-Format ohne bekannt-Liste: der Aufrufer muss die aktuell existierenden
   *  Kategorien als bekannt übernehmen, sonst würde ein alter Teilfilter beim ersten
   *  Laden alle je abgewählten Kategorien wieder einschalten. */
  legacy: boolean;
}

/** Kategorie-Filter aus localStorage laden.
 *  Seit Welle 12 wird zusätzlich gemerkt, welche Kategorien beim Speichern
 *  BEKANNT waren: später angelegte (z. B. „🏋️ Training" aus einer Fitness-
 *  Brücke) werden automatisch sichtbar geschaltet, statt still im Teilfilter
 *  zu verschwinden. Altes Format (reines Id-Array) wird weiter gelesen. */
export function ladeKategorieFilter(): KategorieFilterStand {
  try {
    const raw = localStorage.getItem(CATEGORY_FILTER_KEY);
    if (raw === null) return { filter: null, bekannt: new Set(), legacy: false };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { filter: new Set<string>(parsed), bekannt: new Set<string>(parsed), legacy: true };
    if (parsed && Array.isArray(parsed.aktiv)) {
      return {
        filter: new Set<string>(parsed.aktiv),
        bekannt: new Set<string>(Array.isArray(parsed.bekannt) ? parsed.bekannt : parsed.aktiv),
        legacy: !Array.isArray(parsed.bekannt),
      };
    }
    return { filter: null, bekannt: new Set(), legacy: false };
  } catch {
    return { filter: null, bekannt: new Set(), legacy: false };
  }
}

/** Teilfilter persistieren (aktiv=null räumt den Eintrag weg = alle sichtbar). */
export function speichereKategorieFilter(aktiv: Set<string> | null, bekannt: Set<string>): void {
  try {
    if (aktiv === null) localStorage.removeItem(CATEGORY_FILTER_KEY);
    else localStorage.setItem(CATEGORY_FILTER_KEY, JSON.stringify({ aktiv: [...aktiv], bekannt: [...bekannt] }));
  } catch { /* local preference only */ }
}
