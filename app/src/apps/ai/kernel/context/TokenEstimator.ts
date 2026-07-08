/* ============================================================
 * 🔢 Token-Schätzung — EINE Quelle. Die chars/4-Heuristik lebt in
 * RED Ops (OpsService); der Kernel re-exportiert sie nur, damit es
 * keine zweite Wahrheit gibt (Odysseus-Idee #2, clean-room).
 * ============================================================ */
import { schaetzeTokens } from "../../ops/services/OpsService";

/** Grobe, provider-neutrale Token-Schätzung (~4 Zeichen/Token). */
export function schaetzeTokensText(text: string): number {
  return schaetzeTokens(text);
}

/** Summe über mehrere Textteile (z. B. System + Verlauf + Frage). */
export function schaetzeTokensViele(teile: (string | undefined | null)[]): number {
  return teile.reduce<number>((s, t) => s + schaetzeTokens(t || ""), 0);
}
