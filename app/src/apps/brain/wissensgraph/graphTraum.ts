export const GRAPH_TRAUM_KEY = "redOs.graphTraum";
export function leseGraphTraum(): boolean {
  try { return localStorage.getItem(GRAPH_TRAUM_KEY) === "1"; } catch { return false; }
}
/** The optional mode only slows existing motion; it never enables motion. */
export function graphTraumFaktor(traum: boolean, art: "drift" | "rotation" = "drift"): number {
  return traum ? art === "rotation" ? .45 : .3 : 1;
}
