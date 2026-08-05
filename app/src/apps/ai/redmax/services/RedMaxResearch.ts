/* ============================================================
 * 🌍 RED MAX — Research (optional, über vom Nutzer gehostete Sidecars)
 *
 * Sammelt vor der Umsetzung Erkenntnisse zum Ziel. RED betreibt NICHTS selbst —
 * es dockt nur an ein selbst gehostetes Research-Sidecar an (Browser-Use für
 * offene Ziel-Recherche, Crawl4AI für konkrete URLs). Ohne Sidecar wird die
 * Research-Phase ehrlich übersprungen (kein Fake).
 * ============================================================ */
import type { DB, RedMaxQuelle } from "../../../../database/schema";
import { leseSidecars } from "../../../tools/sidecars/services/SidecarService";
import { mehrpfadigeHealth } from "../../../tools/sidecars/services/SidecarInstallerService";
import { webAufgabe } from "../../../tools/sidecars/services/BrowserUseService";

export function researchDienst(db: DB): "browseruse" | "crawl4ai" | null {
  const d = leseSidecars(db).dienste;
  if (d.browseruse?.url && d.browseruse.enabled !== false) return "browseruse";
  if (d.crawl4ai?.url && d.crawl4ai.enabled !== false) return "crawl4ai";
  return null;
}

export function researchMoeglich(db: DB): boolean {
  // Offene Ziel-Recherche geht NUR mit Browser-Use — crawl4ai braucht eine konkrete URL
  // (fuehreResearch wirft dafür immer). Sonst meldete die UI „möglich", scheiterte aber stets.
  return researchDienst(db) === "browseruse";
}

/** Führt eine kurze Ziel-Recherche über das verbundene Sidecar aus. Wirft,
 * wenn keins verbunden ist (die UI zeigt dann den „übersprungen"-Hinweis). */
export async function fuehreResearch(db: DB, ziel: string): Promise<RedMaxQuelle[]> {
  const dienst = researchDienst(db);
  if (!dienst) throw new Error("Kein Research-Sidecar verbunden. Richte Browser-Use unter RED Sidecars ein — oder überspringe die Research-Phase.");
  if (dienst === "crawl4ai") {
    throw new Error("Für offene Ziel-Recherche bitte Browser-Use verbinden (Crawl4AI braucht eine konkrete URL).");
  }
  // Nur bei tatsächlich gesundem Sidecar loslegen — sonst sauber überspringen
  // (kein 502 ohne Erklärung). Nutzt die mehrpfadige Health-Prüfung.
  const gesund = await mehrpfadigeHealth(db, dienst);
  if (!gesund) throw new Error("Browser-Use ist konfiguriert, aber nicht erreichbar (Health rot). Research-Phase übersprungen — prüfe den Dienst unter RED Sidecars.");
  const r = await webAufgabe(
    db,
    `Recherchiere kurz und faktenbasiert zum Ziel: ${ziel.slice(0, 300)}. Nenne 3–5 konkrete Erkenntnisse, Best Practices oder Risiken. Antworte knapp.`,
    { allowInternet: true, maxSteps: 6 },
  );
  const text = (r.result || "").trim();
  if (!text) throw new Error("Das Research-Sidecar lieferte kein Ergebnis.");
  return [{ quelle: "Browser-Use", text: text.slice(0, 4000) }];
}
