import type { DB } from "../../database/schema";
import { iso } from "../../utils/date";
import { computeHome } from "../home/services/HomeService";
import { berechneLifeScore } from "../lifescore/services/LifeScoreService";
import { ros } from "../wissen/services/WissenService";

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

  return out.filter((m): m is Mission => m !== null).slice(0, 5);
}

export function tagesMissionen(db: DB, jetzt = new Date()): Mission[] {
  return katalog(db, iso(jetzt));
}

/* ---- XP / Level ---- */
export function leseGamification(db: DB): { xp: number; claims: string[] } {
  return { xp: 0, claims: [], ...(db.redOs?.gamification || {}) };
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

/** Erfüllte Mission einsammeln → XP gutschreiben (einmal pro Tag/Mission). */
export function sammleEin(mission: Mission, jetzt = new Date()) {
  return (db: DB) => {
    if (!mission.erfuellt) return;
    const r = ros(db);
    if (!r.gamification) r.gamification = { xp: 0, claims: [] };
    const key = claimKey(iso(jetzt), mission.id);
    if (r.gamification.claims.includes(key)) return;
    r.gamification.xp += mission.xp;
    r.gamification.claims = [...r.gamification.claims, key];
  };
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
