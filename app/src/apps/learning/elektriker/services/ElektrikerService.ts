import type { DB, Elektriker } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { EL_EXTRA_UEBUNGEN, EL_SIM_COMPS, EL_THEMEN } from "../data/elektrikerData";
import { ELEKTRO_QUIZ } from "../data/elektroQuiz";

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

/** Gesamter Fragenpool: Basis-Übung + Zusatzfragen (R3) je Thema. */
export function fragenPool(): ElPruefungFrage[] {
  // Nachtschicht Block 3: ELEKTRO_QUIZ (14 Themen × 10 Fragen) fließt in den
  // Pool — Prüfungen/Blitz/Schwachstellen ziehen automatisch aus allen Quellen.
  return EL_THEMEN.flatMap((t) =>
    [t.uebung, ...(EL_EXTRA_UEBUNGEN[t.id] || []), ...(ELEKTRO_QUIZ[t.id] || [])].map((u) => ({ ...u, thema: t.titel, ico: t.ico }))
  );
}

/* Fisher-Yates: gleichverteilt — anders als .sort(()=>Math.random()-0.5),
 * das verzerrt mischt und in manchen Engines instabil vergleicht. */
function mischen<T>(liste: T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildPruefung(count: number): ElPruefungFrage[] {
  const alle = fragenPool();
  return mischen(alle).slice(0, Math.min(count, alle.length));
}

/* ===== SCHWACHSTELLEN-TRAINING (R3 Stufe 2) ===== */

/** Falsche Antwort protokollieren (auch aus Prüfungen — Thema als Titel). */
export function merkeFehler(thema: string, frage: string) {
  return (db: DB) => {
    const d = elDB(db);
    d.fehler.push({ datum: iso(new Date()), thema, frage });
  };
}

/** Fehler-Themen (Titel), häufigste zuerst. */
export function schwachThemen(d: Elektriker): [string, number][] {
  const proThema: Record<string, number> = {};
  (d.fehler || []).forEach((f) => { proThema[f.thema] = (proThema[f.thema] || 0) + 1; });
  return Object.entries(proThema).sort((a, b) => b[1] - a[1]);
}

/** Prüfung gezielt aus den Fehler-Themen; Rest wird zufällig aufgefüllt. */
export function buildSchwachstellenPruefung(d: Elektriker, count: number): ElPruefungFrage[] {
  const schwach = new Set(schwachThemen(d).map(([titel]) => titel));
  const pool = fragenPool();
  const prio = mischen(pool.filter((f) => schwach.has(f.thema)));
  const rest = mischen(pool.filter((f) => !schwach.has(f.thema)));
  return [...prio, ...rest].slice(0, Math.min(count, pool.length));
}

/* ===== KARTEIKARTEN AUS THEMEN (R3 Stufe 2) ===== */
export interface ThemaKarte {
  front: string;
  back: string;
}

/** Alle Karteikarten, die ein Thema hergibt (Fragen + Formel-Karte). */
export function themaKarten(themaId: string): ThemaKarte[] {
  const t = EL_THEMEN.find((x) => x.id === themaId);
  if (!t) return [];
  const fragen = [t.uebung, ...(EL_EXTRA_UEBUNGEN[t.id] || []), ...(ELEKTRO_QUIZ[t.id] || [])].map((u) => ({
    front: `⚡ ${u.frage}`,
    back: `${u.antworten[u.richtig]} — ${u.erkl}`,
  }));
  const formelKarte = t.formeln.length
    ? [{ front: `⚡ ${t.titel}: Wie lauten die wichtigsten Formeln?`, back: t.formeln.join(" · ") }]
    : [];
  return [...fragen, ...formelKarte];
}

/** Nur die Karten, die noch nicht in db.flashcards existieren (Dedupe über front). */
export function neueThemaKarten(db: DB, themaId: string): ThemaKarte[] {
  const vorhanden = new Set((db.flashcards || []).map((k) => k.front));
  return themaKarten(themaId).filter((k) => !vorhanden.has(k.front));
}

/** Neue Themen-Karten als echte Lernkarten anlegen (sofort SM-2-fällig). */
export function fuegeThemaKartenHinzu(themaId: string) {
  return (db: DB) => {
    const neu = neueThemaKarten(db, themaId);
    if (!neu.length) return;
    db.flashcards = [
      ...(db.flashcards || []),
      ...neu.map((k) => ({ id: uid(), fachId: "", front: k.front, back: k.back })),
    ];
  };
}

/** Block 3 / kuratiert: wie viele Elektro-Karten insgesamt noch fehlen (alle 14 Themen). */
export function neueElektroKartenGesamt(db: DB): number {
  return EL_THEMEN.reduce((s, t) => s + neueThemaKarten(db, t.id).length, 0);
}

/** Block 3 / kuratiert: alle 14 Themen auf einmal ins SM-2 übernehmen (duplikatsicher). */
export function fuegeAlleElektroKartenHinzu() {
  return (db: DB) => {
    for (const t of EL_THEMEN) fuegeThemaKartenHinzu(t.id)(db);
  };
}

/** Block 3 / kuratiert: heute fällige Elektro-Karten (⚡-Front) im SM-2-Bestand. */
export function faelligeElektroKarten(db: DB): number {
  const heute = iso(new Date());
  return (db.flashcards || []).filter((k) => k.front.startsWith("⚡") && (!k.srsFaellig || k.srsFaellig <= heute)).length;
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
  if (!isNaN(U) && !isNaN(R)) return R === 0 ? "⚠️ R darf nicht 0 sein (Division durch null)." : `⚡ I = U / R = ${U} / ${R} = ${(U / R).toFixed(3)} A`;
  if (!isNaN(U) && !isNaN(I)) return I === 0 ? "⚠️ I darf nicht 0 sein (Division durch null)." : `⚡ R = U / I = ${U} / ${I} = ${(U / I).toFixed(3)} Ω`;
  return "Bitte genau 2 Werte eingeben.";
}

export function calcLeistung(U: number, I: number, P: number, R: number): string {
  let res = "";
  if (!isNaN(U) && !isNaN(I)) res += `P = U × I = ${(U * I).toFixed(1)} W\n`;
  if (!isNaN(U) && !isNaN(R)) res += R === 0 ? "P = U² / R: R darf nicht 0 sein\n" : `P = U² / R = ${(U * U / R).toFixed(1)} W\n`;
  if (!isNaN(I) && !isNaN(R)) res += `P = I² × R = ${(I * I * R).toFixed(1)} W\n`;
  if (!isNaN(P) && !isNaN(U)) res += U === 0 ? "I = P / U: U darf nicht 0 sein\n" : `I = P / U = ${(P / U).toFixed(3)} A\n`;
  if (!isNaN(P) && !isNaN(I)) res += I === 0 ? "U = P / I: I darf nicht 0 sein\n" : `U = P / I = ${(P / I).toFixed(2)} V\n`;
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

/* ===== FORMELTRAINER (R3) =====
 * Generiert Zahlenaufgaben mit zufälligen, "schönen" Werten.
 * Reine Logik ohne DOM — die UI fragt nur neueFormelAufgabe() ab
 * und prüft mit pruefeFormelAntwort() (1 % Toleranz für Rundung). */
export interface FormelAufgabe {
  thema: string;
  frage: string;
  einheit: string;
  loesung: number;
  weg: string;
}

function zufall(werte: number[]): number {
  return werte[Math.floor(Math.random() * werte.length)];
}

const FORMEL_GENERATOREN: (() => FormelAufgabe)[] = [
  () => { // Ohm: U gesucht
    const R = zufall([5, 10, 22, 47, 100]), I = zufall([0.5, 1, 2, 4]);
    return { thema: "Ohmsches Gesetz", frage: `Durch einen Widerstand von ${R} Ω fliessen ${I} A. Wie gross ist die Spannung U?`, einheit: "V", loesung: R * I, weg: `U = R × I = ${R} × ${I} = ${R * I} V` };
  },
  () => { // Ohm: I gesucht
    const U = zufall([12, 24, 48, 230]), R = zufall([4, 6, 12, 46, 115]);
    return { thema: "Ohmsches Gesetz", frage: `An ${R} Ω liegen ${U} V an. Welcher Strom I fliesst?`, einheit: "A", loesung: U / R, weg: `I = U / R = ${U} / ${R} = ${(U / R).toFixed(3)} A` };
  },
  () => { // Ohm: R gesucht
    const U = zufall([12, 24, 48, 230]), I = zufall([0.5, 1, 2, 5]);
    return { thema: "Ohmsches Gesetz", frage: `An einem Bauteil liegen ${U} V, es fliessen ${I} A. Wie gross ist der Widerstand R?`, einheit: "Ω", loesung: U / I, weg: `R = U / I = ${U} / ${I} = ${(U / I).toFixed(2)} Ω` };
  },
  () => { // Leistung: P gesucht
    const U = zufall([12, 24, 230, 400]), I = zufall([0.5, 2, 5, 8]);
    return { thema: "Leistung", frage: `Ein Gerät läuft mit ${U} V und zieht ${I} A. Welche Leistung P nimmt es auf?`, einheit: "W", loesung: U * I, weg: `P = U × I = ${U} × ${I} = ${U * I} W` };
  },
  () => { // Leistung: I gesucht
    const P = zufall([460, 920, 1150, 2300]), U = 230;
    return { thema: "Leistung", frage: `Ein ${P}-W-Gerät hängt an ${U} V. Welcher Strom I fliesst?`, einheit: "A", loesung: P / U, weg: `I = P / U = ${P} / ${U} = ${(P / U).toFixed(2)} A` };
  },
  () => { // Energie in kWh
    const P = zufall([500, 1000, 1500, 2000]), t = zufall([2, 3, 4, 8]);
    return { thema: "Energie", frage: `Ein Gerät mit ${P} W läuft ${t} Stunden. Wie viel Energie verbraucht es (in kWh)?`, einheit: "kWh", loesung: (P / 1000) * t, weg: `W = P × t = ${P / 1000} kW × ${t} h = ${((P / 1000) * t).toFixed(2)} kWh` };
  },
  () => { // Reihenschaltung
    const a = zufall([10, 15, 22, 33]), b = zufall([10, 20, 47, 68]), c = zufall([0, 0, 10, 100]);
    const Rs = c ? [a, b, c] : [a, b];
    const sum = Rs.reduce((x, y) => x + y, 0);
    return { thema: "Reihenschaltung", frage: `Widerstände von ${Rs.join(" Ω, ")} Ω sind in Reihe geschaltet. Wie gross ist R_ges?`, einheit: "Ω", loesung: sum, weg: `R_ges = ${Rs.join(" + ")} = ${sum} Ω` };
  },
  () => { // Parallelschaltung (2 Widerstände)
    const a = zufall([10, 20, 30, 40]), b = zufall([20, 40, 60]);
    const R = 1 / (1 / a + 1 / b);
    return { thema: "Parallelschaltung", frage: `${a} Ω und ${b} Ω sind parallel geschaltet. Wie gross ist R_ges?`, einheit: "Ω", loesung: R, weg: `1/R_ges = 1/${a} + 1/${b} → R_ges = ${R.toFixed(2)} Ω` };
  },
  () => { // Drehstrom-Leistung
    const I = zufall([5, 10, 16]), cos = zufall([0.8, 0.9, 1]);
    const P = Math.sqrt(3) * 400 * I * cos;
    return { thema: "Drehstrom", frage: `Drehstrommotor: 400 V, ${I} A, cosφ = ${cos}. Welche Leistung P (in W)?`, einheit: "W", loesung: P, weg: `P = √3 × U × I × cosφ = 1.732 × 400 × ${I} × ${cos} = ${Math.round(P)} W` };
  },
];

export function neueFormelAufgabe(): FormelAufgabe {
  return FORMEL_GENERATOREN[Math.floor(Math.random() * FORMEL_GENERATOREN.length)]();
}

/** Antwort prüfen: 1 % relative Toleranz (Rundungen beim Kopfrechnen). */
export function pruefeFormelAntwort(aufgabe: FormelAufgabe, eingabe: number): boolean {
  if (isNaN(eingabe)) return false;
  const abw = Math.abs(eingabe - aufgabe.loesung);
  return abw <= Math.max(Math.abs(aufgabe.loesung) * 0.01, 0.01);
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
