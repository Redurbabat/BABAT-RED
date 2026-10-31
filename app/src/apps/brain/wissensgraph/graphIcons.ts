export const GRAPH_ICONS_KEY = "redOs.graphIcons";
export function leseGraphIcons(): boolean {
  try { return localStorage.getItem(GRAPH_ICONS_KEY) === "1"; } catch { return false; }
}
