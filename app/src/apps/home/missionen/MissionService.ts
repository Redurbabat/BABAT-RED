import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { computeHome } from "../home/services/HomeService";
import { berechneLifeScore } from "../lifescore/services/LifeScoreService";
import { ros } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🏆 RED Missionen — Gamification aus echten Daten.
 * RED leitet täglich Missionen aus dem tatsächlichen Zustand ab
 * (deterministisch, lokal). Jede Mission hat Live-Fortschritt; erfüllte
 * Missionen kann der Nutzer „einsammeln" → XP. Kein Zufall, keine KI.
 * ============================================================ */

export interface Mission {
  id: string;
  ico: string;
  titel: string;
  detail: string;
  fortschritt: number;
  ziel: number;
  erfuellt: boolean;
  xp: number;
}

/* ---- Katalog: jeder Generator liefert eine Mission oder null (n/a) ---- */
function katalog(db: DB, heute: string): Mission[] {
  const h = computeHome(db);
  const out: (Mission | null)[] = [];

  // Gewohnheiten heute alle abhaken
  if (h.habitsTotal > 0) {
    out.push({
      id: "habits", ico: "🏅", titel: "Alle Gewohnheiten abhaken",
      detail: `${h.habitsDone}/${h.habitsTotal} heute erledigt`,
      fortschritt: h.habitsDone, ziel: h.habitsTotal, erfuellt: h.habitsDone >= h.habitsTotal, xp: 30,
    });
  }

  // Fällige Lernkarten auf 0
  const faellig = (db.flashcards || []).filter((k) => k.srsFaellig && k.srsFaellig <= heute).length;
  const kartenGesamt = (db.flashcards || []).length;
  if (kartenGesamt > 0) {
    out.push({
      id: "karten", ico: "🎒", titel: "Fällige Lernkarten wiederholen",
      detail: faellig ? `${faellig} Karte(n) noch fällig` : "alle Karten wiederholt",
      fortschritt: faellig === 0 ? 1 : 0, ziel: 1, erfuellt: faellig === 0, xp: 40,
    });
  }

  // 📖 RED LEXIS: heute Wörter lernen + fällige Wiederholungen leeren
  const lexis = db.redOs?.lexis;
  const lexWoerter = lexis ? lexis.sprachen?.[lexis.aktiv]?.woerter ?? [] : [];
  if (lexWoerter.length > 0) {
    const sprache = lexis!.sprachen[lexis!.aktiv];
    const heuteGelernt = sprache?.letzterLerntag === heute;
    out.push({
      id: "lexis", ico: "📖", titel: "In RED LEXIS lernen",
      detail: heuteGelernt ? "heute gelernt ✓" : "heute noch nicht gelernt",
      fortschritt: heuteGelernt ? 1 : 0, ziel: 1, erfuellt: heuteGelernt, xp: 30,
    });
    const lexFaellig = lexWoerter.filter((w) => w.srsFaellig && w.srsFaellig <= heute).length;
    const schonGeuebt = lexWoerter.some((w) => w.srsWdh !== undefined);
    if (schonGeuebt) {
      out.push({
        id: "lexisFaellig", ico: "🦁", titel: "Fällige LEXIS-Wörter wiederholen",
        detail: lexFaellig ? `${lexFaellig} Wort/Wörter fällig` : "alle Wörter wiederholt",
        fortschritt: lexFaellig === 0 ? 1 : 0, ziel: 1, erfuellt: lexFaellig === 0, xp: 35,
      });
    }
  }

  // Keine überfällige Hausaufgabe
  const ueber = h.hausaufgaben.filter((x) => x.ueberfaellig).length;
  if (h.hausaufgaben.length > 0) {
    out.push({
      id: "hausaufgaben", ico: "📚", titel: "Keine überfällige Hausaufgabe",
      detail: ueber ? `${ueber} überfällig` : "nichts überfällig",
      fortschritt: ueber === 0 ? 1 : 0, ziel: 1, erfuellt: ueber === 0, xp: 35,
    });
  }

  // Wasser-Ziel (2 l)
  const wasserMl = (db.gesundheit?.wasser || []).filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);
  out.push({
    id: "wasser", ico: "💧", titel: "2 Liter Wasser trinken",
    detail: `${(wasserMl / 1000).toFixed(1)} l von 2 l`,
    fortschritt: Math.min(2000, wasserMl), ziel: 2000, erfuellt: wasserMl >= 2000, xp: 20,
  });

  // Heute eine Notiz schreiben
  const notizHeute = ros(db).notizen.some((n) => !n.vorlage && (n.geaendert || "").slice(0, 10) === heute);
  out.push({
    id: "notiz", ico: "🧠", titel: "Eine Notiz ins Brain schreiben",
    detail: notizHeute ? "heute geschrieben ✓" : "noch keine heute",
    fortschritt: notizHeute ? 1 : 0, ziel: 1, erfuellt: notizHeute, xp: 25,
  });

  // Life Score über 70 halten
  const ls = berechneLifeScore(db);
  if (ls.score !== null) {
    out.push({
      id: "lifescore", ico: "🏆", titel: "Life Score über 70",
      detail: `aktuell ${ls.score}/100`,
      fortschritt: Math.min(70, ls.score), ziel: 70, erfuellt: ls.score >= 70, xp: 30,
    });
  }

  return out.filter((m): m is Mission => m !== null).slice(0, 6);
}

export function tagesMissionen(db: DB, jetzt = new Date()): Mission[] {
  return katalog(db, iso(jetzt));
}

/* ---- XP / Level ---- */
export interface GamificationState {
  xp: number; claims: string[]; streak: number; letzterTag: string; verlauf: { datum: string; xp: number }[];
}
export function leseGamification(db: DB): GamificationState {
  return { xp: 0, claims: [], streak: 0, letzterTag: "", verlauf: [], ...(db.redOs?.gamification || {}) };
}
export function levelFuer(xp: number): { level: number; imLevel: number; proLevel: number } {
  const proLevel = 100;
  const level = Math.floor(xp / proLevel) + 1;
  return { level, imLevel: xp % proLevel, proLevel };
}
export function claimKey(datum: string, missionId: string): string {
  return `${datum}:${missionId}`;
}
export function istEingesammelt(db: DB, datum: string, missionId: string): boolean {
  return leseGamification(db).claims.includes(claimKey(datum, missionId));
}

/** Erfüllte Mission einsammeln → XP gutschreiben (einmal pro Tag/Mission).
 * Pflegt Streak (aufeinanderfolgende Sammel-Tage) und XP-Verlauf. */
export function sammleEin(mission: Mission, jetzt = new Date()) {
  return (db: DB) => {
    if (!mission.erfuellt) return;
    const r = ros(db);
    if (!r.gamification) r.gamification = { xp: 0, claims: [] };
    const g = r.gamification;
    const heute = iso(jetzt);
    const key = claimKey(heute, mission.id);
    if ((g.claims || []).includes(key)) return;
    g.xp += mission.xp;
    g.claims = [...(g.claims || []), key];

    // Streak: heute schon gesammelt → unverändert; gestern → +1; sonst → 1.
    const gestern = iso(new Date(jetzt.getTime() - 86400000));
    if (g.letzterTag !== heute) {
      g.streak = g.letzterTag === gestern ? (g.streak || 0) + 1 : 1;
      g.letzterTag = heute;
    }

    // XP-Verlauf (für Season/Chart)
    const v = g.verlauf || [];
    const eintrag = v.find((e) => e.datum === heute);
    if (eintrag) eintrag.xp += mission.xp;
    else v.push({ datum: heute, xp: mission.xp });
    g.verlauf = v.slice(-90);
  };
}

/* ---- 🌱 RED Evolution: Stufe nach Level ---- */
export function evolutionStufe(level: number): { ico: string; titel: string } {
  if (level >= 10) return { ico: "🌟", titel: "Meister" };
  if (level >= 7) return { ico: "🔥", titel: "Macher" };
  if (level >= 4) return { ico: "⚡", titel: "Aufsteiger" };
  if (level >= 2) return { ico: "🌿", titel: "Setzling" };
  return { ico: "🌱", titel: "Funke" };
}

/* ---- 🎖 Abzeichen ---- */
export interface Badge {
  id: string; ico: string; titel: string; detail: string; erreicht: boolean;
  /** Ist/Ziel für „fast erreicht" (500er #360) — Einheit steckt im detail-Text. */
  ist: number; ziel: number;
}
export function badges(db: DB): Badge[] {
  const g = leseGamification(db);
  const level = levelFuer(g.xp).level;
  const gesammelt = g.claims.length;
  const def: Omit<Badge, "erreicht">[] = [
    { id: "erste", ico: "🥇", titel: "Erste Mission", detail: "Sammle deine erste Mission ein", ist: gesammelt, ziel: 1 },
    { id: "streak3", ico: "🔥", titel: "3-Tage-Streak", detail: "3 Tage in Folge sammeln", ist: g.streak, ziel: 3 },
    { id: "streak7", ico: "🔥", titel: "Wochen-Streak", detail: "7 Tage in Folge", ist: g.streak, ziel: 7 },
    { id: "xp100", ico: "💯", titel: "100 XP", detail: "Sammle insgesamt 100 XP", ist: g.xp, ziel: 100 },
    { id: "level5", ico: "🌟", titel: "Level 5", detail: "Erreiche Level 5", ist: level, ziel: 5 },
    { id: "missionen25", ico: "🏆", titel: "25 Missionen", detail: "Sammle 25 Missionen ein", ist: gesammelt, ziel: 25 },
  ];
  return def.map((b) => ({ ...b, erreicht: b.ist >= b.ziel }));
}

/* ---- 📅 Season (aktueller Monat) ---- */
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export function seasonInfo(db: DB, jetzt = new Date()): { name: string; xp: number } {
  const g = leseGamification(db);
  const prefix = iso(jetzt).slice(0, 7); // "YYYY-MM"
  const xp = g.verlauf.filter((e) => e.datum.startsWith(prefix)).reduce((s, e) => s + e.xp, 0);
  return { name: `${MONATE[jetzt.getMonth()]} ${jetzt.getFullYear()}`, xp };
}

/* ---- Entdeckung des Tages (deterministisch per Tag-des-Jahres) ---- */
const ENTDECKUNGEN = [
  "🌌 Öffne RED Universe und flieg einmal durch deine Galaxie.",
  "🧠 Verknüpfe zwei Notizen im Brain mit einem [[Wikilink]].",
  "🔮 Spiel eine Entscheidung im Was-wäre-wenn-Simulator durch.",
  "📈 Lass Invest AI einen Titel deiner Watchlist bewerten.",
  "🏗 Bau dir im Creator Studio ein eigenes Widget.",
  "⚡ Wiederhole ein Elektrotechnik-Thema für dein Ziel Note 6.",
  "🎯 Setz dir ein neues Ziel mit einem ersten Meilenstein.",
  "🗺 Schau im RED Atlas, wann dein nächster Bus fährt.",
  "🔊 Lass dir dein Tages-Briefing in der Singularity vorlesen.",
  "🏅 Häng heute alle Gewohnheiten ab und sichere deinen Streak.",
];
export function entdeckungHeute(jetzt = new Date()): string {
  const tag = Math.floor((jetzt.getTime() - new Date(jetzt.getFullYear(), 0, 0).getTime()) / 86400000);
  return ENTDECKUNGEN[tag % ENTDECKUNGEN.length];
}

/* ---- 📊 XP-Aufschlüsselung (500er #358): woher kamen die Punkte ---- */
const MISSION_LABELS: Record<string, { ico: string; titel: string }> = {
  gewohnheiten: { ico: "🏅", titel: "Gewohnheiten" },
  karten: { ico: "🃏", titel: "Lernkarten" },
  notiz: { ico: "🧠", titel: "Notizen" },
  wasser: { ico: "💧", titel: "Wasser" },
  finanzen: { ico: "💰", titel: "Finanzen" },
  lifescore: { ico: "🏆", titel: "Life Score" },
  lexis: { ico: "🗣", titel: "LEXIS" },
  lexistraining: { ico: "🗣", titel: "LEXIS-Training" },
};

export interface XpQuelle { id: string; ico: string; titel: string; anzahl: number }

/** Claims je Mission zählen — ehrlich: XP-Werte je Claim sind nicht
 * historisiert, deshalb Anzahl statt exakter XP-Summe. */
export function xpAufschluesselung(db: DB): XpQuelle[] {
  const zaehler = new Map<string, number>();
  for (const key of leseGamification(db).claims) {
    const id = key.split(":")[1] || key;
    zaehler.set(id, (zaehler.get(id) || 0) + 1);
  }
  return [...zaehler.entries()]
    .map(([id, anzahl]) => ({ id, anzahl, ...(MISSION_LABELS[id] || { ico: "⭐", titel: id }) }))
    .sort((a, b) => b.anzahl - a.anzahl);
}

/* ---- 📅 Quartals-Season (500er #359) ---- */
export interface QuartalsBericht {
  name: string;       // z. B. "Season Q3 2026"
  xp: number;
  aktiveTage: number;
  topQuelle: XpQuelle | null;
  endetAm: string;    // ISO
}

export function quartalsBericht(db: DB, jetzt = new Date()): QuartalsBericht {
  const g = leseGamification(db);
  const q = Math.floor(jetzt.getMonth() / 3); // 0..3
  const von = iso(new Date(jetzt.getFullYear(), q * 3, 1));
  const bis = iso(new Date(jetzt.getFullYear(), q * 3 + 3, 0));
  const imQuartal = g.verlauf.filter((e) => e.datum >= von && e.datum <= bis);
  const claimsImQuartal = g.claims.filter((k) => { const d = k.split(":")[0]; return d >= von && d <= bis; });
  const zaehler = new Map<string, number>();
  for (const k of claimsImQuartal) { const id = k.split(":")[1]; zaehler.set(id, (zaehler.get(id) || 0) + 1); }
  const top = [...zaehler.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    name: `Season Q${q + 1} ${jetzt.getFullYear()}`,
    xp: imQuartal.reduce((s, e) => s + e.xp, 0),
    aktiveTage: imQuartal.length,
    topQuelle: top ? { id: top[0], anzahl: top[1], ...(MISSION_LABELS[top[0]] || { ico: "⭐", titel: top[0] }) } : null,
    endetAm: bis,
  };
}

/* ---- 🎁 Belohnungs-Regal (500er #365) ---- */

/** Verfügbares XP-Guthaben (Gesamt minus eingelöst) — das Level rechnet
 * weiter mit Gesamt-XP, Einlösen kostet nur Guthaben. */
export function verfuegbareXp(db: DB): number {
  const g = db.redOs?.gamification;
  return Math.max(0, (g?.xp || 0) - (g?.ausgegebenXp || 0));
}

export function leseBelohnungen(db: DB): { id: string; titel: string; kostenXp: number; zuletzt?: string }[] {
  return db.redOs?.gamification?.belohnungen || [];
}

export function addBelohnung(titel: string, kostenXp: number) {
  return (db: DB) => {
    const r = ros(db);
    if (!r.gamification) r.gamification = { xp: 0, claims: [] };
    if (!r.gamification.belohnungen) r.gamification.belohnungen = [];
    r.gamification.belohnungen.push({ id: "bel_" + Math.random().toString(36).slice(2, 10), titel: titel.trim(), kostenXp: Math.max(1, Math.round(kostenXp)) });
  };
}

export function loescheBelohnung(id: string) {
  return (db: DB) => {
    const g = ros(db).gamification;
    if (g?.belohnungen) g.belohnungen = g.belohnungen.filter((b) => b.id !== id);
  };
}

/** Einlösen: zieht die Kosten vom Guthaben ab (wiederholbar). */
export function loeseBelohnungEin(id: string, jetzt = new Date()) {
  return (db: DB) => {
    const g = ros(db).gamification;
    const b = g?.belohnungen?.find((x) => x.id === id);
    if (!g || !b) return;
    const verfuegbar = Math.max(0, (g.xp || 0) - (g.ausgegebenXp || 0));
    if (verfuegbar < b.kostenXp) return;
    g.ausgegebenXp = (g.ausgegebenXp || 0) + b.kostenXp;
    b.zuletzt = iso(jetzt);
  };
}
