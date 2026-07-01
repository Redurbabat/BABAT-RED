import type { DB, Elektriker } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { EL_THEMEN, EL_SIM_COMPS } from "../data/elektrikerData";

export function elDB(db: DB): Elektriker {
  if (!db.elektriker) {
    db.elektriker = {
      lernzeit: 0,
      xp: 0,
      streak: 0,
      letzterTag: null,
      fortschritt: {},
      fehler: [],
      berechnungen: 0,
      schaltungen: 0,
      pruefungen: [],
      favoriten: [],
      notizen: {},
    };
  }
  return db.elektriker;
}

function updateStreak(d: Elektriker) {
  const today = iso(new Date());
  if (d.letzterTag === today) return;
  const yesterday = iso(new Date(Date.now() - 86400000));
  d.streak = d.letzterTag === yesterday ? (d.streak || 0) + 1 : 1;
  d.letzterTag = today;
}

export function themaDone(id: string) {
  return (db: DB) => {
    const d = elDB(db);
    if (d.fortschritt[id]) return;
    d.fortschritt[id] = { datum: iso(new Date()) };
    d.lernzeit = (d.lernzeit || 0) + 15;
    updateStreak(d);
  };
}

export function quizFalsch(themaId: string) {
  return (db: DB) => {
    const d = elDB(db);
    const t = EL_THEMEN.find((x) => x.id === themaId);
    if (!t) return;
    d.fehler.push({ datum: iso(new Date()), thema: t.titel, frage: t.uebung.frage });
  };
}

export function bumpBerechnung() {
  return (db: DB) => {
    const d = elDB(db);
    d.berechnungen = (d.berechnungen || 0) + 1;
  };
}

export function bumpSchaltung() {
  return (db: DB) => {
    const d = elDB(db);
    d.schaltungen = (d.schaltungen || 0) + 1;
  };
}

/* ===== PRÜFUNGEN ===== */
export interface ElPruefungFrage {
  frage: string;
  antworten: string[];
  richtig: number;
  erkl: string;
  thema: string;
  ico: string;
}

export function buildPruefung(count: number): ElPruefungFrage[] {
  const alle = EL_THEMEN.map((t) => ({ ...t.uebung, thema: t.titel, ico: t.ico }));
  return alle.sort(() => Math.random() - 0.5).slice(0, Math.min(count, alle.length));
}

export function pruefungAbschliessen(typ: string, richtig: number, total: number) {
  return (db: DB) => {
    const d = elDB(db);
    d.pruefungen.push({ datum: iso(new Date()), typ, richtig, total });
    d.lernzeit = (d.lernzeit || 0) + Math.round(total * 1.5);
    updateStreak(d);
  };
}

/* ===== BERECHNUNGEN (reine Funktionen) ===== */
export function calcOhm(U: number, I: number, R: number): string {
  if (!isNaN(I) && !isNaN(R)) return `⚡ U = R × I = ${R} × ${I} = ${(R * I).toFixed(3)} V`;
  if (!isNaN(U) && !isNaN(R)) return `⚡ I = U / R = ${U} / ${R} = ${(U / R).toFixed(3)} A`;
  if (!isNaN(U) && !isNaN(I)) return `⚡ R = U / I = ${U} / ${I} = ${(U / I).toFixed(3)} Ω`;
  return "Bitte genau 2 Werte eingeben.";
}

export function calcLeistung(U: number, I: number, P: number, R: number): string {
  let res = "";
  if (!isNaN(U) && !isNaN(I)) res += `P = U × I = ${(U * I).toFixed(1)} W\n`;
  if (!isNaN(U) && !isNaN(R)) res += `P = U² / R = ${(U * U / R).toFixed(1)} W\n`;
  if (!isNaN(I) && !isNaN(R)) res += `P = I² × R = ${(I * I * R).toFixed(1)} W\n`;
  if (!isNaN(P) && !isNaN(U)) res += `I = P / U = ${(P / U).toFixed(3)} A\n`;
  if (!isNaN(P) && !isNaN(I)) res += `U = P / I = ${(P / I).toFixed(2)} V\n`;
  return res || "Bitte mindestens 2 Werte eingeben.";
}

export interface SpfallResult {
  ok: boolean;
  dU: number;
  dUPct: number;
  empfehlung: number | null;
}

export function calcSpfall(L: number, I: number, A: number, Un: number, rho: number): SpfallResult | null {
  if (isNaN(L) || isNaN(I) || isNaN(A)) return null;
  const dU = (2 * L * I * rho) / A;
  const dUPct = (dU / Un) * 100;
  const ok = dUPct <= 3;
  return {
    ok,
    dU,
    dUPct,
    empfehlung: ok ? null : Math.ceil(((2 * L * I * rho) / (Un * 0.03)) * 10) / 10,
  };
}

export interface KabelResult {
  berechnet: number;
  empfehlung: number;
  dUmax: number;
}

export function calcKabel(I: number, L: number, Un: number, dUPct: number): KabelResult | null {
  if (isNaN(I) || isNaN(L)) return null;
  const dUmax = (Un * dUPct) / 100;
  const A = (2 * 0.0172 * L * I) / dUmax;
  const stdQuerschn = [1, 1.5, 2.5, 4, 6, 10, 16, 25, 35];
  const empf = stdQuerschn.find((q) => q >= A) || 35;
  return { berechnet: A, empfehlung: empf, dUmax };
}

export interface SicherungResult {
  betriebsstrom: number;
  ls: number;
  querschnitt: string;
}

export function calcSicherung(P: number, U: number, pf: number, gf: number): SicherungResult | null {
  if (isNaN(P)) return null;
  const I = (P / (U * pf)) * gf;
  const stdLS = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63];
  const ls = stdLS.find((l) => l >= I * 1.25) || 63;
  const querschnitt = ls <= 16 ? "2.5" : ls <= 25 ? "4" : ls <= 32 ? "6" : "10";
  return { betriebsstrom: I, ls, querschnitt };
}

export interface ReiheResult {
  Rges: number;
  details: string;
  Iges: number | null;
  teilWerte: string;
}

export function calcReihe(raw: string, U: number, mode: "reihe" | "parallel"): ReiheResult | null {
  const Rs = raw.split(/[,;\s]+/).map(Number).filter((n) => !isNaN(n) && n > 0);
  if (!Rs.length) return null;
  let Rges: number, details: string;
  if (mode === "reihe") {
    Rges = Rs.reduce((a, b) => a + b, 0);
    details = `R_ges = ${Rs.join(" + ")} = ${Rges.toFixed(3)} Ω`;
  } else {
    const inv = Rs.reduce((a, r) => a + 1 / r, 0);
    Rges = 1 / inv;
    details = `1/R_ges = ${Rs.map((r) => "1/" + r).join(" + ")} → R_ges = ${Rges.toFixed(3)} Ω`;
  }
  const Iges = !isNaN(U) ? U / Rges : null;
  let teilWerte = "";
  if (mode === "reihe" && Iges) teilWerte = Rs.map((r, i) => `U${i + 1} = ${(Iges * r).toFixed(2)} V`).join(" | ");
  else if (mode === "parallel" && !isNaN(U)) teilWerte = Rs.map((r, i) => `I${i + 1} = ${(U / r).toFixed(3)} A`).join(" | ");
  return { Rges, details, Iges, teilWerte };
}

/* ===== SIMULATOR ===== */
export interface SimResult {
  ok: boolean;
  leer: boolean;
  tipps: string[];
  count: number;
  bauteile: string;
}

export function simValidate(cells: Record<number, string>): SimResult {
  const vals = Object.values(cells);
  const count = vals.length;
  if (count === 0) return { ok: false, leer: true, tipps: [], count: 0, bauteile: "" };

  const hasLS = vals.includes("ls");
  const hasFI = vals.includes("fi");
  const hasLampe = vals.includes("lampe");
  const hasSteckdose = vals.includes("steckdose");
  const hasSchalter = vals.includes("schalter");
  const hasLeitung = vals.includes("leitung");

  const tipps: string[] = [];
  if (!hasLS) tipps.push("⚡ Kein Leitungsschutzschalter (LS) vorhanden — Leitungsschutz fehlt!");
  if (!hasFI && (hasSteckdose || hasLampe)) tipps.push("🛡️ Kein FI-Schutzschalter — Personenschutz fehlt (Pflicht nach NIN)!");
  if (hasLampe && !hasSchalter) tipps.push("💡 Lampe ohne Schalter — wie soll man sie ausschalten?");
  if (!hasLeitung) tipps.push("━ Keine Leitungen — Bauteile müssen verbunden sein.");

  const bauteile = [...new Set(vals)].map((c) => EL_SIM_COMPS[c]?.lbl || c).join(", ");
  return { ok: tipps.length === 0, leer: false, tipps, count, bauteile };
}

export const SIM_EXAMPLE: Record<number, string> = {
  0: "ls", 1: "leitung", 2: "fi", 3: "leitung", 4: "schalter", 5: "leitung", 6: "lampe", 9: "leitung", 17: "steckdose",
};

/* ===== STATISTIK ===== */
export interface ElStatistik {
  lernzeit: number;
  themenGelernt: number;
  themenGesamt: number;
  pruefungen: number;
  avgPct: number;
  berechnungen: number;
  streak: number;
  topFehler: [string, number][];
}

export function statistik(d: Elektriker): ElStatistik {
  const pruefs = d.pruefungen || [];
  const avgPct = pruefs.length
    ? Math.round(pruefs.reduce((a, p) => a + (p.richtig / p.total) * 100, 0) / pruefs.length)
    : 0;
  const fehlerProThema: Record<string, number> = {};
  (d.fehler || []).forEach((f) => {
    fehlerProThema[f.thema] = (fehlerProThema[f.thema] || 0) + 1;
  });
  const topFehler = Object.entries(fehlerProThema).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return {
    lernzeit: d.lernzeit || 0,
    themenGelernt: Object.keys(d.fortschritt || {}).length,
    themenGesamt: EL_THEMEN.length,
    pruefungen: pruefs.length,
    avgPct,
    berechnungen: d.berechnungen || 0,
    streak: d.streak || 0,
    topFehler,
  };
}

export const EL_TIPPS = [
  "Bevor du an einer Leitung arbeitest: Spannungsfreiheit mit einem Spannungsprüfer feststellen — nie nur auf den Sicherungskasten vertrauen!",
  "Die 5 Sicherheitsregeln retten Leben: Freischalten → Sichern → Feststellen → Erden → Abdecken. In dieser Reihenfolge.",
  "FI-Schutzschalter monatlich mit der Prüftaste testen. Ein defekter FI schützt nicht.",
  "Spannungsfall bei langen Leitungen berechnen: mehr als 3% sind nach NIN nicht zulässig.",
  "Kabelfarben merken: Braun/Schwarz/Grau = Phase, Blau = Null, Grün-Gelb = PE.",
  "LS-Typ B für Haushaltsgeräte, Typ C für Motoren — verwechseln kann teuer werden.",
  "Aderendhülsen nicht vergessen! Litzen in Klemmen ohne Hülse lockern sich und können Brandgefahr verursachen.",
  "Messgeräte-Kategorie beachten: CAT III oder CAT IV für Installationsarbeiten — CAT I/II reicht nicht.",
  "Bei 400 V Drehstrom: Niemals die Phasenreihenfolge ignorieren — falsche Reihenfolge dreht Motoren rückwärts!",
  "Der FI-Schutzschalter schützt Personen, der LS schützt die Leitung — beide sind unverzichtbar.",
];

export function tippDesTages(): string {
  return EL_TIPPS[new Date().getDate() % EL_TIPPS.length];
}
