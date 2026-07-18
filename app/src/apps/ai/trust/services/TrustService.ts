import type { DB, TrustState, TrustTier, TrustAktion } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";

export type { TrustState, TrustTier, TrustAktion };

/* ============================================================
 * 🛡 RED Trust — „loop/verify" + Trust-Ledger aus dem RED-Max-Report, local-first.
 * „Kein Commit ohne Verifier, keine Autonomie ohne Ledger." Jede autonome/KI-
 * Aktion wird deterministisch verifiziert und im Ledger verbucht; ihr Vertrauens-
 * Tier steigt (watch→queue→auto) mit der Trefferquote und fällt bei Drift.
 * Alles lokal unter redOs.trust (Datenpaket-tabu).
 * ============================================================ */

const CAP = 120;
const iso = () => new Date().toISOString();

/* ===== Verifier (deterministisch, lokal) ===== */
export interface VerifyErgebnis { ok: boolean; gruende: string[] }

// Muster, die in einer KI-/Automations-Ausgabe NICHTS verloren haben (Privat-Leak-Wächter).
// Der `sk-ant-`-Zweig fängt Anthropic/Claude-Keys (z. B. sk-ant-api03-…), die der generische
// `sk-[a-z0-9]{20}`-Zweig verpasst (der Bindestrich nach „sk-ant" bricht den 20er-Lauf).
const LEAK_MUSTER = /(passwort\s*[:=]|api[_-]?key|secret\s*[:=]|BABAT_RED_VAULT|-----BEGIN|sk-[a-z0-9]{20}|sk-ant-[a-z0-9_-]{10,})/i;

export function verifiziere(kind: string, payload: { titel?: string; text?: string; ziel?: string }): VerifyErgebnis {
  const gruende: string[] = [];
  let ok = true;
  // Leerheits-Prüfung nutzt Titel+Text; der Leak-Wächter scannt ZUSÄTZLICH `ziel`
  // (er soll „IMMER" gelten — ein Leak im Ziel darf nicht durchrutschen).
  const text = `${payload.titel || ""} ${payload.text || ""}`.trim();
  const leakText = [payload.titel, payload.text, payload.ziel].filter(Boolean).join(" ");

  if (kind === "notiz" || kind === "text") {
    if (!text) { ok = false; gruende.push("leerer Inhalt — nichts zu schreiben"); }
  }
  if (kind === "ziel") {
    if (!payload.ziel || payload.ziel.trim().length < 3) { ok = false; gruende.push("ungültiges/leeres Ziel"); }
  }
  // Privat-Leak-Wächter gilt IMMER (inkl. Ziel-Feld)
  if (LEAK_MUSTER.test(leakText)) { ok = false; gruende.push("Privat-Leak erkannt (Passwort/Key/Tresor) — blockiert"); }

  if (ok && !gruende.length) gruende.push("Prüfungen bestanden");
  return { ok, gruende };
}

/* ===== Ledger ===== */
export function trustState(db: DB): TrustState {
  const r = ros(db);
  if (!r.trust) r.trust = { aktionen: {}, ereignisse: [] };
  if (!r.trust.aktionen) r.trust.aktionen = {};
  if (!Array.isArray(r.trust.ereignisse)) r.trust.ereignisse = [];
  return r.trust;
}

export function leseTrust(db: DB): TrustState {
  return leseRedOs(db).trust ?? { aktionen: {}, ereignisse: [] };
}

/* Benannte Schwellen statt nackter Literale — die Werte steuern, ab wann eine Aktion
 * automatisch übernehmen darf, und sollen beim Tuning auffindbar/nachvollziehbar sein. */
export const AUTO_TIER_MIN_LAEUFE = 10;
export const AUTO_TIER_MIN_RATE = 0.9;
export const QUEUE_TIER_MIN_LAEUFE = 3;
export const QUEUE_TIER_MIN_RATE = 0.7;

/** Report-Lifecycle: watch → queue → auto (steigt mit Trefferquote, fällt bei Drift). */
export function berechneTier(laeufe: number, ok: number): TrustTier {
  const rate = laeufe ? ok / laeufe : 0;
  if (laeufe >= AUTO_TIER_MIN_LAEUFE && rate >= AUTO_TIER_MIN_RATE) return "auto";
  if (laeufe >= QUEUE_TIER_MIN_LAEUFE && rate >= QUEUE_TIER_MIN_RATE) return "queue";
  return "watch";
}

/** Verbucht eine Aktion im Ledger (in-mutator, Muster wie `log()`). */
export function verbucheAktion(db: DB, id: string, label: string, ok: boolean, gruende: string[]): void {
  const s = trustState(db);
  const a: TrustAktion = s.aktionen[id] || { id, label, laeufe: 0, ok: 0, tier: "watch" };
  a.label = label;
  a.laeufe += 1;
  if (ok) a.ok += 1;
  a.tier = berechneTier(a.laeufe, a.ok);
  a.letzteZeit = iso();
  a.letzterGrund = gruende[0] || "";
  s.aktionen[id] = a;
  s.ereignisse = [{ id: uid(), zeit: iso(), aktion: id, ok, gruende }, ...s.ereignisse].slice(0, CAP);
}

/** Das Verify-Gate: verifiziert, verbucht und wendet NUR bei Erfolg an. */
export function mitVerifizierung(
  db: DB, id: string, label: string, kind: string,
  payload: { titel?: string; text?: string; ziel?: string },
  anwenden: (db: DB) => void,
): VerifyErgebnis {
  const erg = verifiziere(kind, payload);
  verbucheAktion(db, id, label, erg.ok, erg.gruende);
  if (erg.ok) anwenden(db);
  return erg;
}

/* ===== Auswertung (rein ableitend) ===== */
export interface TrustUebersicht {
  aktionen: TrustAktion[];
  ereignisse: TrustState["ereignisse"];
  proTier: Record<TrustTier, number>;
  okRate: number;
  gesamtLaeufe: number;
}

export function trustUebersicht(db: DB): TrustUebersicht {
  const s = leseTrust(db);
  const aktionen = Object.values(s.aktionen).sort((a, b) => b.laeufe - a.laeufe);
  const proTier: Record<TrustTier, number> = { watch: 0, queue: 0, auto: 0 };
  let laeufe = 0, ok = 0;
  for (const a of aktionen) { proTier[a.tier] += 1; laeufe += a.laeufe; ok += a.ok; }
  return { aktionen, ereignisse: s.ereignisse.slice(0, 30), proTier, okRate: laeufe ? ok / laeufe : 0, gesamtLaeufe: laeufe };
}

export const TIER_LABEL: Record<TrustTier, string> = {
  watch: "👀 Watch (beobachtet)",
  queue: "📋 Queue (bestätigt)",
  auto: "⚡ Auto (autonom)",
};
