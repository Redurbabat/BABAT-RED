/* ============================================================
 * 💱 Wechselkurse (Scout S-295/S-296, Daten-Paket 2026-07-10).
 * Quelle: EZB-Referenzkurse über frankfurter.dev — offene Daten, CORS `*`,
 * kein API-Key (aus der Sandbox verifiziert). Das SNB-Datenportal wäre die
 * CH-offiziellere Quelle, gibt seine API aber ohne CORS-Freigabe aus —
 * dokumentiert in docs/scout/datenquellen.md (S-295).
 * Local-First: 1 Abruf/Tag, Stand im localStorage, offline = letzter Stand
 * mit ehrlichem Datum-Label. Referenzkurse ≠ Bankkurse (Hinweis im UI).
 * ============================================================ */

export const FX_WAEHRUNGEN = ["EUR", "USD", "GBP", "TRY"] as const;
export type FxWaehrung = (typeof FX_WAEHRUNGEN)[number] | "CHF";

const KEY = "redOs.fxKurse";
const URL = `https://api.frankfurter.dev/v1/latest?base=CHF&symbols=${FX_WAEHRUNGEN.join(",")}`;

export interface FxStand {
  datum: string;  // Kurs-Datum der EZB (YYYY-MM-DD)
  geholt: string; // ISO — wann DIESES Gerät die Kurse geholt hat
  kurse: Record<string, number>; // 1 CHF = kurse[W] in Währung W
}

export function leseKurseCache(): FxStand | null {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return o && typeof o === "object" && o.kurse ? o : null;
  } catch {
    return null;
  }
}

/** Reine Umrechnung über CHF als Brücke — testbar ohne Netz.
 *  kurse: 1 CHF = kurse[W] W. Unbekannte Währung ⇒ null. */
export function rechneUm(betrag: number, von: FxWaehrung, nach: FxWaehrung, kurse: Record<string, number>): number | null {
  if (!Number.isFinite(betrag)) return null;
  const inChf = von === "CHF" ? betrag : kurse[von] ? betrag / kurse[von] : null;
  if (inChf === null) return null;
  const raus = nach === "CHF" ? inChf : kurse[nach] ? inChf * kurse[nach] : null;
  return raus === null ? null : Math.round(raus * 100) / 100;
}

/** Holt die Tageskurse (max. 1×/Tag, außer force). Offline ⇒ letzter Stand. */
export async function holeKurse(force = false): Promise<FxStand | null> {
  const cache = leseKurseCache();
  const heute = new Date().toISOString().slice(0, 10);
  if (!force && cache && cache.geholt.slice(0, 10) === heute) return cache;
  try {
    const res = await fetch(URL);
    if (!res.ok) return cache;
    const d = (await res.json()) as { date?: string; rates?: Record<string, number> };
    if (!d?.rates) return cache;
    const stand: FxStand = { datum: d.date ?? heute, geholt: new Date().toISOString(), kurse: d.rates };
    try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch { /* voll — Stand bleibt im Speicher */ }
    return stand;
  } catch {
    return cache; // offline: ehrlich der letzte Stand (Datum steht dran)
  }
}
