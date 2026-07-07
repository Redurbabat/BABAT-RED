import type {
  DB, InvestAlarm, InvestAnalyse, InvestPosition, InvestProfil, InvestRisiko,
  InvestState, InvestWatchItem,
} from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { kiChat, kiConfig } from "../../../ai/agenten/services/OllamaService";
import { ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 📈 RED Invest AI — persönlicher Investment-Assistent (Stufe 1).
 * Grundsätze:
 *  - KEINE Anlageberatung: RED erklärt und ordnet ein, entscheidet nie.
 *  - Profil + Regeln des Nutzers sind der Kontext JEDER Analyse.
 *  - KI nur über den im RED-AI-Panel konfigurierten Anbieter (eigener Key);
 *    ohne KI gibt es einen deterministischen Basis-Check.
 *  - Live-Kurse Stufe 1: nur Krypto via CoinGecko (kostenlos, ohne Key).
 * Doku + Commander-Roadmap: docs/RED_FINANCE_AI.md
 * ============================================================ */

export const RISIKO_STUFEN: { id: InvestRisiko; ico: string; label: string; hinweis: string }[] = [
  { id: "sehr_sicher", ico: "🟢", label: "Sehr sicher", hinweis: "Kapitalerhalt zuerst — viel Cash/Gold, breite ETFs." },
  { id: "ausgewogen", ico: "🟡", label: "Ausgewogen", hinweis: "Mischung aus Wachstum und Stabilität." },
  { id: "wachstum", ico: "🟠", label: "Wachstum", hinweis: "Mehr Aktien, längerer Horizont, mehr Schwankung." },
  { id: "aggressiv", ico: "🔴", label: "Aggressiv", hinweis: "Hohe Schwankungen bewusst akzeptiert." },
  { id: "spekulativ", ico: "🔴🔴", label: "Sehr spekulativ", hinweis: "Totalverlust einzelner Positionen möglich." },
];

export const MAERKTE = [
  { id: "usa", label: "🇺🇸 USA" },
  { id: "deutschland", label: "🇩🇪 Deutschland" },
  { id: "europa", label: "🇪🇺 Europa" },
  { id: "schweiz", label: "🇨🇭 Schweiz" },
  { id: "japan", label: "🇯🇵 Japan" },
  { id: "china", label: "🇨🇳 China" },
  { id: "weltweit", label: "🌍 Weltweit" },
];

export const BRANCHEN = [
  { id: "ki", label: "🤖 KI" },
  { id: "robotik", label: "🦾 Robotik" },
  { id: "energie", label: "⚡ Energie" },
  { id: "medizin", label: "🧬 Medizin" },
  { id: "gaming", label: "🎮 Gaming" },
  { id: "raumfahrt", label: "🚀 Raumfahrt" },
  { id: "cybersecurity", label: "🛡 Cybersecurity" },
  { id: "banken", label: "🏦 Banken" },
  { id: "immobilien", label: "🏠 Immobilien" },
  { id: "konsum", label: "🛒 Konsum" },
];

export const KRYPTOS = [
  { id: "btc", label: "₿ Bitcoin", coingeckoId: "bitcoin" },
  { id: "eth", label: "Ξ Ethereum", coingeckoId: "ethereum" },
  { id: "sol", label: "◎ Solana", coingeckoId: "solana" },
  { id: "xrp", label: "✕ XRP", coingeckoId: "ripple" },
  { id: "ada", label: "₳ Cardano", coingeckoId: "cardano" },
  { id: "meme", label: "🐕 Memecoins", coingeckoId: "dogecoin" },
];

export const REGEL_VORLAGEN = [
  "Keine Pennystocks.",
  "Keine Meme-Coins.",
  "Nur Dividendenaktien.",
  "Nur ESG-Unternehmen.",
  "Keine Unternehmen mit hoher Verschuldung.",
  "Keine Einzelposition über 10 % des Portfolios.",
  "Ich akzeptiere hohes Risiko.",
];

const LEERES_PROFIL: InvestProfil = {
  eingerichtet: false,
  betrag: 300,
  rhythmus: "monatlich",
  waehrung: "CHF",
  risiko: "ausgewogen",
  klassen: { aktien: 40, etf: 30, krypto: 15, gold: 5, cash: 10 },
  maerkte: ["weltweit"],
  branchen: [],
  kryptos: ["btc", "eth"],
  regeln: [],
};

/** Selbstheilender Zugriff auf den Invest-Zustand (Muster wie ros()/atlasDB()). */
export function investDB(db: DB): InvestState {
  const r = ros(db);
  if (!r.invest) {
    r.invest = { profil: { ...LEERES_PROFIL }, watchlist: [], alarme: [], positionen: [] };
  }
  return r.invest;
}

export function leseInvest(db: DB): InvestState {
  return (
    db.redOs?.invest ?? { profil: { ...LEERES_PROFIL }, watchlist: [], alarme: [], positionen: [] }
  );
}

/* ===== Mutatoren ===== */

export function speichereProfil(profil: InvestProfil) {
  return (db: DB) => { investDB(db).profil = { ...profil, eingerichtet: true }; };
}

export function addWatchItem(symbol: string, name: string, typ: InvestWatchItem["typ"], coingeckoId?: string) {
  return (db: DB) => {
    const inv = investDB(db);
    const sym = symbol.trim().toUpperCase();
    if (!sym || inv.watchlist.some((w) => w.symbol === sym)) return;
    inv.watchlist = [
      ...inv.watchlist,
      { id: uid(), symbol: sym, name: name.trim() || sym, typ, coingeckoId, hinzugefuegt: iso(new Date()) },
    ];
  };
}

export function entferneWatchItem(id: string) {
  return (db: DB) => {
    const inv = investDB(db);
    inv.watchlist = inv.watchlist.filter((w) => w.id !== id);
  };
}

export function speichereAnalyse(id: string, analyse: InvestAnalyse) {
  return (db: DB) => {
    const inv = investDB(db);
    inv.watchlist = inv.watchlist.map((w) => (w.id === id ? { ...w, analyse } : w));
  };
}

export function addAlarm(symbol: string, richtung: InvestAlarm["richtung"], preis: number, waehrung: string) {
  return (db: DB) => {
    const inv = investDB(db);
    if (!symbol.trim() || !(preis > 0)) return;
    inv.alarme = [...inv.alarme, { id: uid(), symbol: symbol.trim().toUpperCase(), richtung, preis, waehrung }];
  };
}

export function entferneAlarm(id: string) {
  return (db: DB) => {
    const inv = investDB(db);
    inv.alarme = inv.alarme.filter((a) => a.id !== id);
  };
}

export function markiereAlarmAusgeloest(id: string) {
  return (db: DB) => {
    const inv = investDB(db);
    inv.alarme = inv.alarme.map((a) => (a.id === id ? { ...a, ausgeloest: iso(new Date()) } : a));
  };
}

export function addPosition(p: Omit<InvestPosition, "id">) {
  return (db: DB) => {
    const inv = investDB(db);
    if (!p.symbol.trim() || !(p.wert >= 0)) return;
    inv.positionen = [...inv.positionen, { ...p, id: uid(), symbol: p.symbol.trim().toUpperCase() }];
  };
}

export function entfernePosition(id: string) {
  return (db: DB) => {
    const inv = investDB(db);
    inv.positionen = inv.positionen.filter((p) => p.id !== id);
  };
}

/* ===== Portfolio-Kontext (deterministisch, lokal) ===== */

export interface PortfolioHinweis { ico: string; text: string; ton: "ok" | "warnung" }

export function portfolioHinweise(inv: InvestState): PortfolioHinweis[] {
  const pos = inv.positionen;
  if (!pos.length) return [];
  const gesamt = pos.reduce((s, p) => s + p.wert, 0);
  if (gesamt <= 0) return [];
  const out: PortfolioHinweis[] = [];
  const w = inv.profil.waehrung;

  // Klumpenrisiko: grösste Einzelposition vs. Max-Regel.
  const max = inv.profil.maxPositionProzent ?? 0;
  const groesste = [...pos].sort((a, b) => b.wert - a.wert)[0];
  const groessteProzent = (groesste.wert / gesamt) * 100;
  if (max > 0 && groessteProzent > max) {
    out.push({ ico: "⚠️", ton: "warnung", text: `${groesste.name} macht ${groessteProzent.toFixed(0)} % deines Portfolios aus — deine Regel erlaubt max. ${max} % pro Position.` });
  }

  // Krypto-Anteil vs. Zielallokation.
  const kryptoWert = pos.filter((p) => p.typ === "krypto").reduce((s, p) => s + p.wert, 0);
  const kryptoProzent = (kryptoWert / gesamt) * 100;
  const kryptoZiel = inv.profil.klassen.krypto;
  if (kryptoProzent > kryptoZiel + 5) {
    out.push({ ico: "₿", ton: "warnung", text: `Krypto liegt bei ${kryptoProzent.toFixed(0)} % — dein Ziel sind ${kryptoZiel} %. Neues Geld eher in andere Klassen lenken.` });
  }

  // Branchen-Klumpen: eine Branche über 40 %.
  const branchen = new Map<string, number>();
  for (const p of pos) if (p.branche) branchen.set(p.branche, (branchen.get(p.branche) ?? 0) + p.wert);
  for (const [branche, wert] of branchen) {
    const anteil = (wert / gesamt) * 100;
    if (anteil > 40) {
      out.push({ ico: "🧺", ton: "warnung", text: `Dein Portfolio besteht zu ${anteil.toFixed(0)} % aus ${brancheLabel(branche)}. Eine Beimischung aus anderen Branchen würde dein Risiko besser verteilen.` });
    }
  }

  if (!out.length) {
    out.push({ ico: "✅", ton: "ok", text: `Portfolio (${gesamt.toFixed(0)} ${w}) wirkt nach deinen Regeln ausgewogen verteilt.` });
  }
  return out;
}

export function brancheLabel(id: string): string {
  return BRANCHEN.find((b) => b.id === id)?.label.replace(/^\S+\s/, "") ?? id;
}

/* ===== Live-Kurse (Stufe 1: nur Krypto, CoinGecko ohne Key) ===== */

export interface KursInfo { id: string; preis: number; aenderung24h: number }

export async function kryptoKurse(coingeckoIds: string[], waehrung: string): Promise<Map<string, KursInfo>> {
  const ids = [...new Set(coingeckoIds.filter(Boolean))];
  const out = new Map<string, KursInfo>();
  if (!ids.length) return out;
  const vs = waehrung.toLowerCase() === "eur" ? "eur" : waehrung.toLowerCase() === "usd" ? "usd" : "chf";
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(",")}&vs_currencies=${vs}&include_24hr_change=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  const json = (await res.json()) as Record<string, Record<string, number>>;
  for (const id of ids) {
    const e = json[id];
    if (e && typeof e[vs] === "number") {
      out.set(id, { id, preis: e[vs], aenderung24h: e[`${vs}_24h_change`] ?? 0 });
    }
  }
  return out;
}

/** Alarme gegen aktuelle Kurse prüfen; liefert die frisch ausgelösten. */
export function pruefeAlarme(inv: InvestState, kurseNachSymbol: Map<string, number>): InvestAlarm[] {
  return inv.alarme.filter((a) => {
    if (a.ausgeloest) return false;
    const kurs = kurseNachSymbol.get(a.symbol);
    if (kurs === undefined) return false;
    return a.richtung === "unter" ? kurs <= a.preis : kurs >= a.preis;
  });
}

/* ===== KI-Analyse (über RED-AI-Anbieter des Nutzers) ===== */

export function kiVerfuegbar(db: DB): boolean {
  const cfg = kiConfig(db);
  return cfg.provider === "openai" ? !!cfg.key : true;
}

function profilText(p: InvestProfil): string {
  const risiko = RISIKO_STUFEN.find((r) => r.id === p.risiko);
  const teile = [
    `Betrag: ${p.betrag} ${p.waehrung} ${p.rhythmus}`,
    `Risikoprofil: ${risiko?.label ?? p.risiko}`,
    `Zielallokation: Aktien ${p.klassen.aktien}%, ETFs ${p.klassen.etf}%, Krypto ${p.klassen.krypto}%, Gold ${p.klassen.gold}%, Cash ${p.klassen.cash}%`,
    p.maerkte.length ? `Märkte: ${p.maerkte.join(", ")}` : "",
    p.branchen.length ? `Interessante Branchen: ${p.branchen.map(brancheLabel).join(", ")}` : "",
    p.alter ? `Alter: ${p.alter}` : "",
    p.horizontJahre ? `Anlagehorizont: ${p.horizontJahre} Jahre` : "",
    p.maxPositionProzent ? `Max. Einzelposition: ${p.maxPositionProzent} %` : "",
    p.regeln.length ? `Persönliche Regeln:\n${p.regeln.map((r) => `- ${r}`).join("\n")}` : "Keine eigenen Regeln definiert.",
  ];
  return teile.filter(Boolean).join("\n");
}

function portfolioText(inv: InvestState): string {
  if (!inv.positionen.length) return "Portfolio: noch leer.";
  const gesamt = inv.positionen.reduce((s, p) => s + p.wert, 0);
  return `Portfolio (gesamt ${gesamt.toFixed(0)} ${inv.profil.waehrung}):\n` +
    inv.positionen.map((p) => `- ${p.name} (${p.symbol}, ${p.typ}${p.branche ? `, ${brancheLabel(p.branche)}` : ""}): ${p.wert.toFixed(0)} ${inv.profil.waehrung}`).join("\n");
}

/** KI-Analyse eines Watchlist-Titels IM KONTEXT von Profil + Portfolio. */
export async function analysiereTitel(db: DB, item: InvestWatchItem): Promise<InvestAnalyse> {
  const inv = leseInvest(db);
  const system = [
    "Du bist der RED Invest-Analyst: nüchtern, faktenbasiert, auf Deutsch.",
    "Du gibst NIE eine Kauf-Order und bist KEINE Anlageberatung — du ordnest ein und erklärst.",
    "Bewerte den Titel IMMER im Kontext des Nutzer-Profils, seiner Regeln und seines Portfolios.",
    "Antworte AUSSCHLIESSLICH als JSON mit exakt diesen Feldern:",
    `{"score":0-100,"risiko":"niedrig|mittel|hoch","bewertung":"...","langfristig":"...","kurzfristig":"...","empfehlung":"...","gruende":["..."],"risiken":["..."],"regelKonflikte":["..."]}`,
    "gruende/risiken: je 3-6 kurze Punkte. regelKonflikte: leer, wenn keine Regel verletzt ist.",
  ].join("\n");
  const frage = [
    `Analysiere: ${item.name} (${item.symbol}, ${item.typ}).`,
    "",
    "=== Nutzer-Profil ===",
    profilText(inv.profil),
    "",
    "=== " + portfolioText(inv),
  ].join("\n");
  const antwort = await kiChat(db, [
    { role: "system", content: system },
    { role: "user", content: frage },
  ]);
  return parseAnalyse(antwort);
}

/** Robustes Parsen der KI-Antwort (JSON auch aus ```-Blöcken fischen). */
export function parseAnalyse(text: string): InvestAnalyse {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("KI-Antwort enthielt kein JSON.");
  const raw = JSON.parse(match[0]) as Partial<InvestAnalyse> & { score?: number | string };
  const liste = (v: unknown): string[] => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 8) : []);
  const score = Math.max(0, Math.min(100, Math.round(Number(raw.score) || 0)));
  return {
    datum: iso(new Date()),
    score,
    risiko: String(raw.risiko ?? "mittel"),
    bewertung: String(raw.bewertung ?? "—"),
    langfristig: String(raw.langfristig ?? "—"),
    kurzfristig: String(raw.kurzfristig ?? "—"),
    empfehlung: String(raw.empfehlung ?? "—"),
    gruende: liste(raw.gruende),
    risiken: liste(raw.risiken),
    regelKonflikte: liste(raw.regelKonflikte),
  };
}

/** Deterministischer Basis-Check ohne KI: prüft NUR die eigenen Regeln/Allokation. */
export function basisCheck(inv: InvestState, item: InvestWatchItem): InvestAnalyse {
  const konflikte: string[] = [];
  const p = inv.profil;
  if (item.typ === "krypto" && p.klassen.krypto <= 0) {
    konflikte.push("Krypto ist in deiner Zielallokation mit 0 % vorgesehen.");
  }
  if (item.typ === "krypto" && item.symbol !== "BTC" && item.symbol !== "ETH" &&
      p.regeln.some((r) => r.toLowerCase().includes("meme"))) {
    konflikte.push("Deine Regel schliesst Meme-Coins aus — bitte selbst prüfen, ob dieser Coin dazu zählt.");
  }
  return {
    datum: iso(new Date()),
    score: 50,
    risiko: item.typ === "krypto" ? "hoch" : "mittel",
    bewertung: "Ohne KI-Anbieter nur Regel-Check — keine inhaltliche Bewertung.",
    langfristig: "—",
    kurzfristig: "—",
    empfehlung: "KI-Anbieter im RED-AI-Panel einrichten (z. B. Groq, kostenlos) für die volle Analyse.",
    gruende: [],
    risiken: item.typ === "krypto" ? ["Krypto: hohe Schwankungen, Totalverlust möglich."] : [],
    regelKonflikte: konflikte,
  };
}

export function sterne(score: number): string {
  const n = Math.max(1, Math.min(5, Math.round(score / 20)));
  return "⭐".repeat(n);
}
