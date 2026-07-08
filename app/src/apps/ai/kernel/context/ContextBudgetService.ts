import type { DB } from "../../../../database/schema";
import { kiConfig } from "../../agenten/services/OllamaService";
import { fensterFuerModell, type ModelFenster } from "./ModelContextRegistry";
import { schaetzeTokensViele } from "./TokenEstimator";

/* ============================================================
 * 📐 Context-Budget (Odysseus-Idee #2, clean-room TS).
 * Budget = Fenster − Antwort-Reserve − Sicherheits-Headroom.
 * Ein kleines lokales Modell bekommt weniger, ein großes Cloud-
 * Modell mehr — nie randvoll. Rein deterministisch, kein Netz.
 * ============================================================ */

export interface ContextBudget {
  model: string;
  fenster: number;
  antwortReserve: number;
  headroom: number;
  /** Nutzbares Eingabe-Budget in Tokens (immer > 0). */
  budget: number;
  lokal: boolean;
}

/** 8 % Sicherheits-Headroom, min. 256 Tokens. */
function headroomFuer(f: ModelFenster): number {
  return Math.max(256, Math.round(f.fenster * 0.08));
}

/** Budget aus dem aktuell gewählten KI-Modell ableiten. */
export function contextBudget(db: DB): ContextBudget {
  const model = kiConfig(db).model || "";
  const f = fensterFuerModell(model);
  const headroom = headroomFuer(f);
  const budget = Math.max(512, f.fenster - f.antwortReserve - headroom);
  return { model, fenster: f.fenster, antwortReserve: f.antwortReserve, headroom, budget, lokal: f.lokal };
}

/** Passt eine geplante Eingabe (Textteile) ins Budget? */
export function passtInsBudget(db: DB, teile: (string | undefined | null)[]): { passt: boolean; tokens: number; budget: number } {
  const { budget } = contextBudget(db);
  const tokens = schaetzeTokensViele(teile);
  return { passt: tokens <= budget, tokens, budget };
}

/** Kürzt eine Liste (neueste zuerst behalten), bis sie ins Budget passt.
 * Generisch: `text(item)` liefert den zu zählenden Text. Reihenfolge bleibt. */
export function kuerzeAufBudget<T>(db: DB, items: T[], text: (t: T) => string, reserveTeile: (string | null | undefined)[] = []): T[] {
  const { budget } = contextBudget(db);
  const reserve = schaetzeTokensViele(reserveTeile);
  let verfuegbar = Math.max(0, budget - reserve);
  const behalten: T[] = [];
  // von hinten (neueste) nach vorne auffüllen
  for (let i = items.length - 1; i >= 0; i--) {
    const t = schaetzeTokensViele([text(items[i])]);
    if (t > verfuegbar) break;
    verfuegbar -= t;
    behalten.unshift(items[i]);
  }
  // mindestens das neueste Element behalten (sonst leerer Kontext)
  if (behalten.length === 0 && items.length) behalten.push(items[items.length - 1]);
  return behalten;
}

/* Debug-Handle für DevTools/Verifikation. */
declare global { interface Window { __redContext?: { budget: (db: DB) => ContextBudget } } }
if (typeof window !== "undefined") window.__redContext = { budget: contextBudget };
