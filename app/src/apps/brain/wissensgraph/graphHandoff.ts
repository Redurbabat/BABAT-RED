import type { UniKnoten } from "./UniversumGraph";

/* 500er #229: Ein lernknoten führt in den Lern-Graph — dabei den konkreten
 * Knoten mitgeben, damit der Lern-Graph direkt darauf fokussiert (Handoff über
 * sessionStorage, vom Lern-Graph beim Mount gelesen und geleert). */
export const LEXISGRAPH_FOKUS_KEY = "redOs.lexisgraph.fokus";
export function merkeGraphFokus(k: UniKnoten): void {
  if (k.typ === "lernknoten" && k.id.startsWith("lernknoten:")) {
    try { sessionStorage.setItem(LEXISGRAPH_FOKUS_KEY, k.id.slice("lernknoten:".length)); } catch { /* egal */ }
  }
}
