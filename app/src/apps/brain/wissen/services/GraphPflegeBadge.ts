import type { DB, WissenNotiz } from "../../../../database/schema";
import { baueVorschlaege } from "./GraphPflegeService";

const FELDER = ["id", "titel", "inhalt", "ordner", "vorlage", "erstellt", "geaendert"] as const;
type NotizStand = Pick<WissenNotiz, typeof FELDER[number]>;
let cache: { wert: number; bis: number; abgelehnt: string | null; notizen: NotizStand[] } | null = null;
/** Exact field copies detect in-place writes too; unrelated DB updates avoid a graph rescan. */
export function offeneVorschlaegeGecacht(db: DB): number {
  const jetzt = Date.now();
  let abgelehnt: string | null = null;
  try { abgelehnt = localStorage.getItem("redOs.pflegeAbgelehnt"); } catch { /* optional local preference */ }
  const notizen = db.redOs?.notizen ?? [];
  if (cache && jetzt < cache.bis && cache.abgelehnt === abgelehnt
    && cache.notizen.length === notizen.length
    && notizen.every((notiz, index) => FELDER.every(feld => notiz[feld] === cache!.notizen[index][feld]))) return cache.wert;
  // Count all currently eligible suggestions, not an unexplained cap of seven.
  const wert = baueVorschlaege(db, Number.MAX_SAFE_INTEGER).length;
  cache = { wert, bis: jetzt + 30000, abgelehnt, notizen: notizen.map(({ id, titel, inhalt, ordner, vorlage, erstellt, geaendert }) => ({ id, titel, inhalt, ordner, vorlage, erstellt, geaendert })) };
  return wert;
}
export function badgeCacheLeeren(): void {
  cache = null;
  if (typeof window !== "undefined") window.dispatchEvent(new Event("red-badges"));
}
