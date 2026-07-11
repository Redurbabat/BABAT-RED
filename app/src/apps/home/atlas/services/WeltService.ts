import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { atlasDB } from "./AtlasService";
import { WELT_LAENDER, type WeltLand } from "../data/weltLaenderData";
import { landZusatz, type LandZusatz } from "../data/laenderZusatz";
import { landGrenzen } from "../data/landGrenzen";

export { landZusatz };
export type { LandZusatz };

/* ============================================================
 * RED Atlas — Welt-Service (3D-Globus).
 * EINZIGE Quelle für Länder-Fakten, Flaggen, Quiz und Lernkarten.
 * Fakten aus Natural Earth 110m (Public Domain, siehe
 * docs/atlas/WELT_DATEN.md). Alles deterministisch/offline —
 * kein Math.random (seed-basierter PRNG), kein externer Call.
 * Zustand additiv in db.atlas (weltBesucht/Gelernt/Favoriten/Quiz),
 * selbstheilend über atlasDB() (Muster ros()).
 * ============================================================ */

export type { WeltLand };

/* ---- Flaggen-Emoji aus ISO2 (Regional-Indicator-Symbole) ---- */
export function flaggeEmoji(iso2: string | null | undefined): string {
  if (!iso2 || iso2.length !== 2) return "🏳️";
  const A = 0x1f1e6;
  const c0 = iso2.toUpperCase().charCodeAt(0) - 65;
  const c1 = iso2.toUpperCase().charCodeAt(1) - 65;
  if (c0 < 0 || c0 > 25 || c1 < 0 || c1 > 25) return "🏳️";
  return String.fromCodePoint(A + c0) + String.fromCodePoint(A + c1);
}

/* ---- Fakten-Zugriff ---- */
export function alleLaender(): WeltLand[] {
  return WELT_LAENDER;
}
export function findeLand(iso3: string): WeltLand | undefined {
  return WELT_LAENDER.find((l) => l.iso3 === iso3);
}
export function sucheLaender(q: string): WeltLand[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return WELT_LAENDER.filter(
    (l) =>
      l.name.toLowerCase().includes(s) ||
      l.nameEn.toLowerCase().includes(s) ||
      (l.hauptstadt || "").toLowerCase().includes(s) ||
      l.iso2.toLowerCase() === s ||
      l.iso3.toLowerCase() === s,
  );
}
export function laenderNachKontinent(): Record<string, WeltLand[]> {
  const map: Record<string, WeltLand[]> = {};
  for (const l of WELT_LAENDER) (map[l.kontinent] ||= []).push(l);
  return map;
}
/** Länder derselben Subregion (für „Nachbarn / verwandt"). */
export function nachbarn(land: WeltLand, max = 8): WeltLand[] {
  return WELT_LAENDER.filter((l) => l.iso3 !== land.iso3 && l.subregion === land.subregion).slice(0, max);
}

/**
 * Echte Landgrenzen-Nachbarn (AT-036), gefiltert auf im Datensatz vorhandene
 * Länder. Leeres Ergebnis (Insel/Kleinstaat/nicht kuratiert) → Aufrufer kann
 * auf nachbarn() (Subregion) zurückfallen.
 */
export function grenzNachbarn(iso3: string): WeltLand[] {
  return landGrenzen(iso3).map((n) => findeLand(n)).filter((l): l is WeltLand => !!l);
}

/** Kürzeste Landgrenzen-Kette (BFS über den Grenz-Graph) zwischen zwei Ländern. */
export function grenzKette(vonIso3: string, zuIso3: string): WeltLand[] | null {
  if (vonIso3 === zuIso3) { const l = findeLand(vonIso3); return l ? [l] : null; }
  const queue: string[][] = [[vonIso3]];
  const gesehen = new Set([vonIso3]);
  while (queue.length) {
    const pfad = queue.shift()!;
    const kopf = pfad[pfad.length - 1];
    for (const n of landGrenzen(kopf)) {
      if (gesehen.has(n) || !findeLand(n)) continue;
      const neu = [...pfad, n];
      if (n === zuIso3) return neu.map((i) => findeLand(i)!).filter(Boolean);
      gesehen.add(n);
      queue.push(neu);
    }
  }
  return null; // kein Landweg (z. B. andere Landmasse / Insel)
}

export interface KontinentFortschritt {
  kontinent: string;
  gesamt: number;
  gelernt: number;
  prozent: number;
  fertig: boolean;
  naechstes: WeltLand | null; // nächstes ungelerntes Land (grösstes zuerst)
}

/**
 * Kontinent-Lernpfad (AT-033): Fortschritt je Kontinent + Empfehlung, welchen
 * Kontinent man als Nächstes „meistern" sollte (der am weitesten fortgeschrittene,
 * noch nicht fertige — „erst Europa fertig, dann …"). Rein abgeleitet, kein Speicher.
 */
export function kontinentLernpfad(gelernt: string[]): { kontinente: KontinentFortschritt[]; empfehlung: KontinentFortschritt | null } {
  const gel = new Set(gelernt);
  const gruppen = laenderNachKontinent();
  const kontinente: KontinentFortschritt[] = Object.entries(gruppen)
    .filter(([k]) => k !== "Antarktis")
    .map(([kontinent, laender]) => {
      const mitHs = laender.filter((l) => l.hauptstadt);
      const anzahlGelernt = mitHs.filter((l) => gel.has(l.iso3)).length;
      const offen = mitHs.filter((l) => !gel.has(l.iso3)).sort((a, b) => b.einwohner - a.einwohner);
      const gesamt = mitHs.length;
      return {
        kontinent,
        gesamt,
        gelernt: anzahlGelernt,
        prozent: gesamt ? Math.round((anzahlGelernt / gesamt) * 100) : 0,
        fertig: gesamt > 0 && anzahlGelernt === gesamt,
        naechstes: offen[0] ?? null,
      };
    })
    .sort((a, b) => b.prozent - a.prozent || b.gesamt - a.gesamt);
  // Empfehlung: der am weitesten fortgeschrittene, aber noch nicht fertige Kontinent.
  const empfehlung = kontinente.find((k) => !k.fertig && k.naechstes) ?? null;
  return { kontinente, empfehlung };
}

/** Ungefähre Zeitzone rein aus dem Längengrad (15° = 1 h). Bewusst als
 * Näherung gekennzeichnet — echte Zeitzonen folgen politischen Grenzen. */
export function zeitzoneUngefaehr(lon: number): string {
  const off = Math.round(lon / 15);
  if (off === 0) return "UTC";
  return `UTC${off > 0 ? "+" : "−"}${Math.abs(off)}`;
}
/** Ganzzahliger Stunden-Offset zur UTC aus dem Längengrad (Näherung). AT-099. */
export function zeitzoneOffset(lon: number): number {
  return Math.round(lon / 15);
}
/** Ortszeit (HH:MM) an der gegebenen Länge für einen UTC-Zeitpunkt (Näherung). */
export function ortsZeit(lon: number, jetzt = new Date()): string {
  const utcMs = jetzt.getTime() + jetzt.getTimezoneOffset() * 60000;
  const ort = new Date(utcMs + zeitzoneOffset(lon) * 3600000);
  return `${String(ort.getHours()).padStart(2, "0")}:${String(ort.getMinutes()).padStart(2, "0")}`;
}
/** Fortschritt in der Subregion eines Landes (Regionen-Mission, AT-064). */
export function subregionFortschritt(land: WeltLand, gelernt: string[]): { gelernt: number; gesamt: number; prozent: number } {
  const gel = new Set(gelernt);
  const inRegion = WELT_LAENDER.filter((l) => l.subregion === land.subregion && l.hauptstadt);
  const g = inRegion.filter((l) => gel.has(l.iso3)).length;
  const gesamt = inRegion.length;
  return { gelernt: g, gesamt, prozent: gesamt ? Math.round((g / gesamt) * 100) : 0 };
}

export function formatEinwohner(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2).replace(".", ",") + " Mrd.";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(".", ",") + " Mio.";
  if (n >= 1_000) return Math.round(n / 1000) + " Tsd.";
  return String(n);
}

/* ---- Zustand (additiv, selbstheilend) ---- */
function ensure(db: DB) {
  const a = atlasDB(db);
  a.weltBesucht ??= [];
  a.weltGelernt ??= [];
  a.weltFavoriten ??= [];
  a.weltQuiz ??= {};
  a.weltBadges ??= [];
  a.weltWunsch ??= [];
  a.weltVerlauf ??= [];
  a.weltAktivTage ??= [];
  a.weltFehler ??= [];
  return a;
}
/** Heutigen (lokalen) Tag als Lernaktivität stempeln (idempotent, Kappe 400). AT-062. */
function stempleAktiv(a: ReturnType<typeof atlasDB>) {
  const heute = iso(new Date());
  if (!a.weltAktivTage!.includes(heute)) a.weltAktivTage = [...a.weltAktivTage!, heute].slice(-400);
}
export interface WeltStand {
  besucht: string[];
  gelernt: string[];
  favoriten: string[];
  quiz: Record<string, { richtig: number; gesamt: number }>;
  badges: string[];
  wunsch: string[];
  verlauf: string[];
  fehler: string[];
}
export function leseWelt(db: DB): WeltStand {
  const a = db.atlas;
  return {
    besucht: a?.weltBesucht ?? [],
    gelernt: a?.weltGelernt ?? [],
    favoriten: a?.weltFavoriten ?? [],
    quiz: a?.weltQuiz ?? {},
    badges: a?.weltBadges ?? [],
    wunsch: a?.weltWunsch ?? [],
    verlauf: a?.weltVerlauf ?? [],
    fehler: a?.weltFehler ?? [],
  };
}
/** Falsch beantwortetes Land merken (dedup, Kappe 60). AT-072. */
export function merkeFehler(iso3: string) {
  return (db: DB) => {
    if (!iso3) return;
    const a = ensure(db);
    a.weltFehler = [iso3, ...a.weltFehler!.filter((x) => x !== iso3)].slice(0, 60);
  };
}
/** Land aus der Fehlerliste nehmen (richtig beantwortet). */
export function loescheFehler(iso3: string) {
  return (db: DB) => {
    const a = ensure(db);
    a.weltFehler = a.weltFehler!.filter((x) => x !== iso3);
  };
}
/** Übungsquiz nur über die falsch beantworteten Länder (deterministisch). */
export function baueFehlerQuiz(fehler: string[], seed = 1): QuizFrage[] {
  const laender = fehler.map((iso3) => findeLand(iso3)).filter((l): l is WeltLand => !!l);
  if (laender.length === 0) return [];
  return baueLaenderQuiz(Math.min(laender.length, 15), laender, seed);
}
export function toggleWunsch(iso3: string) {
  return (db: DB) => {
    const a = ensure(db);
    a.weltWunsch = a.weltWunsch!.includes(iso3) ? a.weltWunsch!.filter((x) => x !== iso3) : [...a.weltWunsch!, iso3];
  };
}
/** Zuletzt geöffnetes Land oben einreihen (dedup, Kappe 12). AT-041. */
export function merkeVerlauf(iso3: string) {
  return (db: DB) => {
    const a = ensure(db);
    a.weltVerlauf = [iso3, ...a.weltVerlauf!.filter((x) => x !== iso3)].slice(0, 12);
  };
}

/* ---- Land des Tages (deterministisch, Tag-des-Jahres) ---- */
export function landDesTages(datum = new Date()): WeltLand {
  const mitHs = WELT_LAENDER.filter((l) => l.hauptstadt);
  const tag = Math.floor((datum.getTime() - new Date(datum.getFullYear(), 0, 0).getTime()) / 86400000);
  const idx = (datum.getFullYear() * 7 + tag * 13) % mitHs.length;
  return mitHs[idx];
}

/* ---- Distanz (Großkreis / Haversine, km) ---- */
export function distanzKm(a: WeltLand, b: WeltLand): number {
  const la1 = (a.hauptstadtLat ?? a.lat) * Math.PI / 180;
  const la2 = (b.hauptstadtLat ?? b.lat) * Math.PI / 180;
  const dLa = la2 - la1;
  const dLo = ((b.hauptstadtLon ?? b.lon) - (a.hauptstadtLon ?? a.lon)) * Math.PI / 180;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLo / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h))));
}

/* ---- Ranglisten (rein abgeleitet) ---- */
export type RangFeld = "einwohner" | "bipMioUsd";
export function rangliste(feld: RangFeld, n = 10, absteigend = true): WeltLand[] {
  const sortiert = [...WELT_LAENDER].filter((l) => l[feld] > 0).sort((a, b) => (absteigend ? b[feld] - a[feld] : a[feld] - b[feld]));
  return sortiert.slice(0, n);
}
export function markiereBesucht(iso3: string) {
  return (db: DB) => {
    const a = ensure(db);
    if (!a.weltBesucht!.includes(iso3)) a.weltBesucht = [...a.weltBesucht!, iso3];
  };
}
export function toggleGelernt(iso3: string) {
  return (db: DB) => {
    const a = ensure(db);
    a.weltGelernt = a.weltGelernt!.includes(iso3)
      ? a.weltGelernt!.filter((x) => x !== iso3)
      : [...a.weltGelernt!, iso3];
    stempleAktiv(a);
    pruefeBadges(a);
  };
}
export function toggleWeltFavorit(iso3: string) {
  return (db: DB) => {
    const a = ensure(db);
    a.weltFavoriten = a.weltFavoriten!.includes(iso3)
      ? a.weltFavoriten!.filter((x) => x !== iso3)
      : [...a.weltFavoriten!, iso3];
  };
}
export function speichereQuizErgebnis(iso3: string, richtig: number, gesamt: number) {
  return (db: DB) => {
    const a = ensure(db);
    const alt = a.weltQuiz![iso3] ?? { richtig: 0, gesamt: 0 };
    a.weltQuiz = { ...a.weltQuiz!, [iso3]: { richtig: alt.richtig + richtig, gesamt: alt.gesamt + gesamt } };
    stempleAktiv(a);
    pruefeBadges(a);
  };
}

/* ---- Lern-Streak & Wochen-Aktivität (rein abgeleitet, AT-062/063) ---- */
export function lernStreak(db: DB, heute = new Date()): number {
  const tage = new Set(db.atlas?.weltAktivTage ?? []);
  if (tage.size === 0) return 0;
  // Streak zählt ab heute; ist heute noch nichts getan, ab gestern (tolerant, Muster calcStreak).
  const d = new Date(heute);
  if (!tage.has(iso(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (tage.has(iso(d))) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}
/** Anzahl aktiver Tage in den letzten 7 Tagen (inkl. heute). */
export function wochenAktiv(db: DB, heute = new Date()): number {
  const tage = new Set(db.atlas?.weltAktivTage ?? []);
  let n = 0;
  const d = new Date(heute);
  for (let i = 0; i < 7; i++) { if (tage.has(iso(d))) n++; d.setDate(d.getDate() - 1); }
  return n;
}
/** Wochenziel (aktive Lern-Tage/Woche): lesen (Standard 5) + setzen (1–7). AT-065. */
export function leseWochenziel(db: DB): number {
  const z = db.atlas?.weltWochenziel;
  return z && z >= 1 && z <= 7 ? z : 5;
}
export function setzeWochenziel(n: number) {
  return (db: DB) => { ensure(db).weltWochenziel = Math.min(7, Math.max(1, Math.round(n))); };
}

/* ---- Statistik (rein abgeleitet, AT-071) ---- */
export interface WeltStatistik {
  laenderGesamt: number;
  gelernt: number;
  besucht: number;
  favoriten: number;
  wunsch: number;
  prozentGelernt: number;
  quizRichtig: number;
  quizGesamt: number;
  quizQuote: number; // 0–100
  badges: number;
  starkerKontinent: string | null;
  schwacherKontinent: string | null;
}
export function weltStatistik(db: DB): WeltStatistik {
  const s = leseWelt(db);
  const gesamt = WELT_LAENDER.filter((l) => l.hauptstadt).length;
  const quizRichtig = Object.values(s.quiz).reduce((n, q) => n + q.richtig, 0);
  const quizGesamt = Object.values(s.quiz).reduce((n, q) => n + q.gesamt, 0);
  const { kontinente } = kontinentLernpfad(s.gelernt);
  const mitFortschritt = kontinente.filter((k) => k.gesamt > 0);
  const stark = mitFortschritt.length ? mitFortschritt[0] : null;
  const schwach = mitFortschritt.length ? mitFortschritt[mitFortschritt.length - 1] : null;
  return {
    laenderGesamt: gesamt,
    gelernt: s.gelernt.length,
    besucht: s.besucht.length,
    favoriten: s.favoriten.length,
    wunsch: s.wunsch.length,
    prozentGelernt: gesamt ? Math.round((s.gelernt.length / gesamt) * 100) : 0,
    quizRichtig,
    quizGesamt,
    quizQuote: quizGesamt ? Math.round((quizRichtig / quizGesamt) * 100) : 0,
    badges: s.badges.length,
    starkerKontinent: stark && stark.prozent > 0 ? stark.kontinent : null,
    schwacherKontinent: schwach && schwach !== stark ? schwach.kontinent : null,
  };
}

/* ---- Lernstand Export/Import (AT-070) ---- */
export interface LernstandExport {
  typ: "red-atlas-lernstand";
  version: 1;
  besucht: string[];
  gelernt: string[];
  favoriten: string[];
  wunsch: string[];
  quiz: Record<string, { richtig: number; gesamt: number }>;
}
export function exportLernstand(db: DB): LernstandExport {
  const s = leseWelt(db);
  return { typ: "red-atlas-lernstand", version: 1, besucht: s.besucht, gelernt: s.gelernt, favoriten: s.favoriten, wunsch: s.wunsch, quiz: s.quiz };
}
/** Additiv zusammenführen (nie löschen); Quiz-Zahlen werden aufaddiert. */
export function importLernstand(data: LernstandExport) {
  return (db: DB) => {
    if (!data || data.typ !== "red-atlas-lernstand") return;
    const a = ensure(db);
    const merge = (alt: string[], neu: string[] = []) => [...new Set([...alt, ...neu])];
    a.weltBesucht = merge(a.weltBesucht!, data.besucht);
    a.weltGelernt = merge(a.weltGelernt!, data.gelernt);
    a.weltFavoriten = merge(a.weltFavoriten!, data.favoriten);
    a.weltWunsch = merge(a.weltWunsch!, data.wunsch);
    const q = { ...a.weltQuiz! };
    for (const [iso3, v] of Object.entries(data.quiz ?? {})) {
      const alt = q[iso3] ?? { richtig: 0, gesamt: 0 };
      q[iso3] = { richtig: alt.richtig + v.richtig, gesamt: alt.gesamt + v.gesamt };
    }
    a.weltQuiz = q;
    pruefeBadges(a);
  };
}

/* ---- Abzeichen (rein abgeleitet aus dem Fortschritt) ---- */
export const WELT_BADGES: { id: string; name: string; ico: string; test: (s: WeltStand) => boolean }[] = [
  { id: "erster", name: "Erster Kontakt", ico: "🌍", test: (s) => s.besucht.length >= 1 },
  { id: "entdecker", name: "Entdecker (10 Länder)", ico: "🧭", test: (s) => s.besucht.length >= 10 },
  { id: "weltenbummler", name: "Weltenbummler (50)", ico: "✈️", test: (s) => s.besucht.length >= 50 },
  { id: "gelehrter", name: "Gelehrter (25 gelernt)", ico: "🎓", test: (s) => s.gelernt.length >= 25 },
  { id: "quizmeister", name: "Quizmeister (100 richtig)", ico: "🏆", test: (s) => Object.values(s.quiz).reduce((n, q) => n + q.richtig, 0) >= 100 },
];
function pruefeBadges(a: ReturnType<typeof atlasDB>) {
  const s = leseWelt({ atlas: a } as DB);
  const neu = WELT_BADGES.filter((b) => b.test(s)).map((b) => b.id);
  a.weltBadges = neu;
}

/* ---- Seed-PRNG (deterministisch) ---- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mischen<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function tagesSeed(): number {
  const d = new Date();
  return d.getFullYear() * 1000 + Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
}

/* ---- Quiz-Generator (deterministisch) ---- */
export type QuizArt = "hauptstadt" | "kontinent" | "flagge" | "landZuHauptstadt";
export interface QuizFrage {
  art: QuizArt;
  frage: string;
  optionen: string[];
  richtig: number; // Index in optionen
  iso3: string; // Land, um das es geht
}

/** Baut `n` Quizfragen aus einer Länder-Auswahl (Default: alle mit Hauptstadt).
 * seed steuert Reproduzierbarkeit (Default: Tag-des-Jahres). */
export function baueLaenderQuiz(n = 10, pool?: WeltLand[], seed = tagesSeed(), nurArt?: QuizArt): QuizFrage[] {
  const rnd = mulberry32(seed);
  // Für „nur Flaggen/Kontinent" reicht jedes Land; sonst nur Länder mit Hauptstadt.
  const basis = (pool ?? WELT_LAENDER).filter((l) => (nurArt === "flagge" || nurArt === "kontinent" ? true : l.hauptstadt));
  const kandidaten = mischen(basis, rnd).slice(0, n);
  const arten: QuizArt[] = ["hauptstadt", "kontinent", "flagge", "landZuHauptstadt"];
  return kandidaten.map((land, i) => baueFrage(land, nurArt ?? arten[i % arten.length], rnd));
}

function baueFrage(land: WeltLand, art: QuizArt, rnd: () => number): QuizFrage {
  const andere = mischen(WELT_LAENDER.filter((l) => l.iso3 !== land.iso3), rnd);
  if (art === "kontinent") {
    const falsche = [...new Set(andere.map((l) => l.kontinent).filter((k) => k !== land.kontinent))].slice(0, 3);
    const opt = mischen([land.kontinent, ...falsche], rnd);
    return { art, frage: `Zu welchem Kontinent gehört ${land.name} ${flaggeEmoji(land.iso2)}?`, optionen: opt, richtig: opt.indexOf(land.kontinent), iso3: land.iso3 };
  }
  if (art === "flagge") {
    const falsche = andere.slice(0, 3).map((l) => `${flaggeEmoji(l.iso2)} ${l.name}`);
    const richtigT = `${flaggeEmoji(land.iso2)} ${land.name}`;
    const opt = mischen([richtigT, ...falsche], rnd);
    return { art, frage: `Welche Flagge/Land ist ${land.name}?`, optionen: opt, richtig: opt.indexOf(richtigT), iso3: land.iso3 };
  }
  if (art === "landZuHauptstadt") {
    const falsche = andere.slice(0, 3).map((l) => l.name);
    const opt = mischen([land.name, ...falsche], rnd);
    return { art, frage: `Welches Land hat die Hauptstadt ${land.hauptstadt}?`, optionen: opt, richtig: opt.indexOf(land.name), iso3: land.iso3 };
  }
  // hauptstadt
  const falsche = andere.filter((l) => l.hauptstadt).slice(0, 3).map((l) => l.hauptstadt!);
  const opt = mischen([land.hauptstadt!, ...falsche], rnd);
  return { art, frage: `Was ist die Hauptstadt von ${land.name} ${flaggeEmoji(land.iso2)}?`, optionen: opt, richtig: opt.indexOf(land.hauptstadt!), iso3: land.iso3 };
}

/** Quiz NUR über ein bestimmtes Land (4 Fragen, je eine Art) — für die Detailseite. */
export function baueLandQuiz(iso3: string, seed = tagesSeed()): QuizFrage[] {
  const land = findeLand(iso3);
  if (!land) return [];
  const rnd = mulberry32(seed + iso3.charCodeAt(0) * 7 + iso3.charCodeAt(1) * 13);
  const arten: QuizArt[] = land.hauptstadt ? ["hauptstadt", "kontinent", "flagge", "landZuHauptstadt"] : ["kontinent", "flagge"];
  return arten.map((a) => baueFrage(land, a, rnd));
}

/* ---- Lernkarten je Land (front/back) ---- */
export interface LandKarte {
  front: string;
  back: string;
}
export function baueLandKarten(iso3: string): LandKarte[] {
  const l = findeLand(iso3);
  if (!l) return [];
  const karten: LandKarte[] = [];
  if (l.hauptstadt) karten.push({ front: `Hauptstadt von ${l.name}?`, back: l.hauptstadt });
  karten.push({ front: `Kontinent von ${l.name}?`, back: l.kontinent });
  karten.push({ front: `Flagge von ${l.name}?`, back: `${flaggeEmoji(l.iso2)} (${l.iso2})` });
  karten.push({ front: `Einwohner von ${l.name}? (ungefähr)`, back: formatEinwohner(l.einwohner) });
  karten.push({ front: `Region von ${l.name}?`, back: l.subregion });
  const z = landZusatz(iso3);
  if (z) {
    karten.push({ front: `Währung von ${l.name}?`, back: `${z.waehrung} (${z.code})` });
    karten.push({ front: `Amtssprache(n) von ${l.name}?`, back: z.sprachen.join(", ") });
  }
  return karten;
}
