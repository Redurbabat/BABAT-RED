import type { IntentTreffer } from "./IntentTypes";
import { INTENT_REGELN, erkenneSprache } from "./IntentRules";

/* ============================================================
 * 🎯 RED Intent Router (Odysseus-Idee #1, clean-room TS).
 * Entscheidet GÜNSTIG und DETERMINISTISCH (kein LLM-Call), ob eine
 * Nachricht nur beantwortet werden soll (chat) oder eine konkrete
 * Aktion/ein Werkzeug gemeint ist. Consumer: RedAiView zeigt einen
 * Aktions-Chip; RED MAX nutzt es als Vor-Router.
 *
 * Prinzip (nicht kopiert, nur übernommen): Signale zählen, stärkste
 * Domäne gewinnt, sonst „chat". Fragewörter dämpfen Aktions-Domänen.
 * ============================================================ */

const FRAGE_MARKER = [
  "was ist", "was bedeutet", "was sind", "wieso", "warum", "wie funktioniert", "erkläre", "erklär",
  "what is", "what does", "why", "how does", "explain", "çi ye", "çima", // ku
];

/** Klassifiziert einen Nutzer-Text. Leerer/kurzer Text → chat. */
export function routeIntent(text: string): IntentTreffer {
  const roh = (text || "").trim();
  const sprache = erkenneSprache(roh);
  if (roh.length < 3) {
    return { domain: "chat", konfidenz: 0, sprache, signale: [] };
  }
  const t = ` ${roh.toLowerCase()} `;

  const istFrage = FRAGE_MARKER.some((f) => t.includes(f)) || roh.trim().endsWith("?");

  // Punkte je Domäne aus Schlüsselwort-Treffern sammeln.
  type Wertung = { punkte: number; regelIdx: number; signale: string[] };
  const perDomain = new Map<string, Wertung>();

  INTENT_REGELN.forEach((regel, idx) => {
    const treffer = regel.woerter.filter((w) => t.includes(w.toLowerCase()));
    if (!treffer.length) return;
    const vorhanden = perDomain.get(regel.domain);
    const punkte = (vorhanden?.punkte ?? 0) + treffer.length;
    // niedrigster Regel-Index (= höchste Priorität) merken
    const regelIdx = vorhanden ? Math.min(vorhanden.regelIdx, idx) : idx;
    const signale = [...(vorhanden?.signale ?? []), ...treffer];
    perDomain.set(regel.domain, { punkte, regelIdx, signale });
  });

  if (perDomain.size === 0) {
    return { domain: "chat", konfidenz: istFrage ? 0.6 : 0.2, sprache, signale: [] };
  }

  // Beste Domäne: meiste Punkte, bei Gleichstand höhere Regel-Priorität (kleiner Index).
  let bestDomain = "chat";
  let best: Wertung = { punkte: 0, regelIdx: 999, signale: [] };
  for (const [domain, w] of perDomain) {
    if (w.punkte > best.punkte || (w.punkte === best.punkte && w.regelIdx < best.regelIdx)) {
      best = w;
      bestDomain = domain;
    }
  }

  // Reine Wissensfrage („Was bedeutet Stromstärke?") bleibt chat, auch wenn ein
  // Fachwort eine Aktions-Domäne streift — außer die Aktion ist sehr klar (≥2 Signale).
  if (istFrage && best.punkte < 2 && bestDomain !== "navigation") {
    return { domain: "chat", konfidenz: 0.55, sprache, signale: best.signale };
  }

  const regel = INTENT_REGELN[best.regelIdx];
  const konfidenz = Math.min(1, 0.45 + best.punkte * 0.2);
  return {
    domain: regel.domain,
    konfidenz,
    vorschlagTab: regel.tab,
    aktion: regel.aktion,
    sprache,
    signale: [...new Set(best.signale)],
  };
}

/** Nur ausschlagen, wenn der Router eine echte Aktion (nicht chat) sicher genug sieht. */
export function intentAktion(text: string, schwelle = 0.6): IntentTreffer | null {
  const r = routeIntent(text);
  if (r.domain === "chat" || !r.vorschlagTab || r.konfidenz < schwelle) return null;
  return r;
}

/* Debug-Handle für DevTools/Verifikation (deterministisch, ohne Nebenwirkung). */
declare global { interface Window { __redIntent?: { route: typeof routeIntent; aktion: typeof intentAktion } } }
if (typeof window !== "undefined") window.__redIntent = { route: routeIntent, aktion: intentAktion };
