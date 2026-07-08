import type { DB } from "../../../../database/schema";
import { ollamaEinzelAnfrage } from "../../agenten/services/OllamaService";

/* ============================================================
 * 🗜 Context-Compactor (Odysseus-Idee #3, clean-room TS).
 * Verdichtet einen langen Verlauf strukturiert, wenn das Fenster
 * eng wird — OHNE Ziel/Zustand/offene Schritte/Entscheidungen zu
 * verlieren. Für RED MAX: nach jeder Phase eine Zusammenfassung,
 * damit ein langer Run nicht „vergisst".
 *
 * Deterministisches Gerüst; die KI FORMULIERT nur (nutzt den
 * bestehenden Choke-Point ollamaEinzelAnfrage). Ohne KI: strukturierte
 * Kurzfassung aus den vorhandenen Feldern (kein Fehlschlag).
 * ============================================================ */

export type CompactPhase = "research" | "plan" | "build" | "verify" | "chat";

export interface CompactEingabe {
  ziel: string;
  phase: CompactPhase;
  erledigt?: string[];
  zustand?: string;
  offeneSchritte?: string[];
  entscheidungen?: string[];
  /** Roh-Text (z. B. Chatverlauf/Logs), aus dem verdichtet werden soll. */
  roh?: string;
}

const PHASE_TITEL: Record<CompactPhase, string> = {
  research: "Research-Zusammenfassung",
  plan: "Entscheidungs-Zusammenfassung",
  build: "Umsetzungs-Zusammenfassung",
  verify: "Verifikations-Zusammenfassung",
  chat: "Gesprächs-Zusammenfassung",
};

/** Deterministische Kurzfassung ohne KI (immer verfügbar). */
export function verdichteLokal(e: CompactEingabe): string {
  const zeilen: string[] = [`## ${PHASE_TITEL[e.phase]}`, `**Ziel:** ${e.ziel}`];
  if (e.erledigt?.length) zeilen.push(`**Erledigt:** ${e.erledigt.join("; ")}`);
  if (e.zustand) zeilen.push(`**Zustand:** ${e.zustand}`);
  if (e.entscheidungen?.length) zeilen.push(`**Entscheidungen:** ${e.entscheidungen.join("; ")}`);
  if (e.offeneSchritte?.length) zeilen.push(`**Als Nächstes:** ${e.offeneSchritte.join("; ")}`);
  return zeilen.join("\n");
}

/** KI-Verdichtung (formuliert nur); bei Fehler Fallback auf die lokale Kurzfassung. */
export async function verdichteMitKi(db: DB, e: CompactEingabe): Promise<string> {
  const geruest = verdichteLokal(e);
  if (!e.roh || !e.roh.trim()) return geruest;
  try {
    const system =
      "Du verdichtest einen Arbeits-Verlauf zu einer kompakten deutschen Zusammenfassung. " +
      "Bewahre STRIKT: Ziel, erledigte Arbeit, aktuellen Zustand, offene Schritte, wichtige Entscheidungen. " +
      "Keine Floskeln, keine Erfindungen, max. 8 Sätze. Nutze das vorgegebene Gerüst als Struktur.";
    const antwort = await ollamaEinzelAnfrage(db, system, `Gerüst:\n${geruest}\n\nVerlauf:\n${e.roh.slice(0, 6000)}`);
    return antwort.trim() || geruest;
  } catch {
    return geruest;
  }
}
