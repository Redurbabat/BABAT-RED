import type { DB } from "../../../database/schema";
import { fmtDate, iso } from "../../../utils/date";
import { computeHome } from "../home/services/HomeService";
import { lifeScoreVerlauf } from "../lifescore/services/LifeScoreService";
import { leseGamification } from "../missionen/MissionService";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { calcStreak, bestStreak } from "../../projects/gewohnheiten/services/GewohnheitenService";

/* ============================================================
 * 📊 RED Wochenrückblick-Film — verdichtet die letzten 7 Tage zu
 * animierten Film-Slides. Rein deterministisch & lokal aus echten
 * Daten (Life Score, XP/Missionen, Streak, Notizen, Gewohnheiten).
 * ============================================================ */

export interface FilmSlide {
  ico: string;
  eyebrow: string;
  titel: string;
  wert: string;
  detail: string;
  farbe: string;
}

export function wochenFilm(db: DB, jetzt = new Date()): { zeitraum: string; slides: FilmSlide[] } {
  const heute = iso(jetzt);
  const vor7 = iso(new Date(jetzt.getTime() - 6 * 86400000));
  const zeitraum = `${fmtDate(vor7)} – ${fmtDate(heute)}`;
  const name = db.profil?.name || "Redur";
  const h = computeHome(db);

  // Life Score der Woche
  const ls = lifeScoreVerlauf(db).filter((e) => e.datum >= vor7);
  const lsAvg = ls.length ? Math.round(ls.reduce((s, e) => s + e.score, 0) / ls.length) : null;
  const best = ls.length ? ls.reduce((m, e) => (e.score > m.score ? e : m)) : null;

  // XP / Missionen der Woche
  const g = leseGamification(db);
  const xpWoche = g.verlauf.filter((e) => e.datum >= vor7).reduce((s, e) => s + e.xp, 0);
  const missionenWoche = g.claims.filter((k) => k.split(":")[0] >= vor7).length;

  // Wissen der Woche
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const notizenWoche = notizen.filter((n) => (n.geaendert || "").slice(0, 10) >= vor7).length;

  // Health-Kapitel (500er #289): Wasser/Schlaf/Schritte der Woche, rein abgeleitet
  const ge = db.gesundheit;
  const wasserWoche = ge.wasser.filter((w) => w.date >= vor7).reduce((s, w) => s + w.ml, 0);
  const schlafWoche = ge.schlaf.filter((s) => s.date >= vor7);
  const schlafAvg = schlafWoche.length
    ? Math.round((schlafWoche.reduce((s, e) => {
        let min = e.aufH * 60 + e.aufM - (e.einH * 60 + e.einM);
        if (min < 0) min += 1440;
        return s + min / 60;
      }, 0) / schlafWoche.length) * 10) / 10
    : null;
  const schritteWoche = (ge.schritte || []).filter((s) => s.date >= vor7).reduce((s, e) => s + e.n, 0);
  const healthWert = wasserWoche ? `${(wasserWoche / 1000).toFixed(1)} l` : schlafAvg !== null ? `${schlafAvg} h` : "—";
  const healthDetail = [
    wasserWoche ? `${(wasserWoche / 1000).toFixed(1)} l getrunken` : "",
    schlafAvg !== null ? `Ø ${schlafAvg} h Schlaf` : "",
    schritteWoche ? `${schritteWoche.toLocaleString("de-CH")} Schritte` : "",
  ].filter(Boolean).join(" · ") || "Erfasse Wasser/Schlaf, dann füllt sich dein Health-Kapitel";

  // Ziel-Meilensteine der Woche (500er #356)
  const meilensteine = (db.ziele || []).flatMap((z) =>
    (z.milestones || []).filter((m) => m.done && m.doneAm && m.doneAm >= vor7).map((m) => ({ ziel: z.txt, txt: m.txt }))
  );

  const slides: FilmSlide[] = [
    { ico: "🎬", eyebrow: "RED WOCHENRÜCKBLICK", titel: "Deine Woche", wert: zeitraum, detail: "Los geht dein Film …", farbe: "#7dd3fc" },
    { ico: "🏆", eyebrow: "LIFE SCORE", titel: "Dein Wochenschnitt", wert: lsAvg !== null ? `${lsAvg}/100` : "—", detail: best ? `Bester Tag: ${best.score} am ${fmtDate(best.datum)}` : "Erfasse Daten, dann füllt sich der Score", farbe: "#37b24d" },
    { ico: "⭐", eyebrow: "MISSIONEN", titel: "Diese Woche gesammelt", wert: `${xpWoche} XP`, detail: `${missionenWoche} Mission${missionenWoche === 1 ? "" : "en"} erledigt`, farbe: "#f59f00" },
    { ico: "🔥", eyebrow: "STREAK", titel: "Deine Serie", wert: `${g.streak} Tage`, detail: g.streak > 0 ? "Nicht abreißen lassen!" : "Starte heute deine Serie", farbe: "#fb7185" },
    { ico: "🧠", eyebrow: "SECOND BRAIN", titel: "Am Wissen gearbeitet", wert: `${notizenWoche}`, detail: `${notizenWoche === 1 ? "Notiz" : "Notizen"} bearbeitet · ${notizen.length} im Brain`, farbe: "#a78bfa" },
    { ico: "🏅", eyebrow: "GEWOHNHEITEN", titel: "Heute erledigt", wert: h.habitsTotal ? `${h.habitsDone}/${h.habitsTotal}` : "—", detail: gewohnheitenDetail(db) ?? (h.habitsTotal ? "Kleine Schritte, große Wirkung" : "Leg dir eine Gewohnheit an"), farbe: "#67e8f9" },
    { ico: "❤️", eyebrow: "HEALTH", titel: "Dein Körper diese Woche", wert: healthWert, detail: healthDetail, farbe: "#fb923c" },
    ...(meilensteine.length ? [{ ico: "🎯", eyebrow: "ZIELE", titel: "Meilensteine erreicht", wert: `${meilensteine.length}`, detail: meilensteine.slice(0, 2).map((m) => `„${m.txt}" (${m.ziel})`).join(" · "), farbe: "#38bdf8" }] : []),
    { ico: "🚀", eyebrow: "AUSBLICK", titel: `Weiter so, ${name}`, wert: "", detail: "Nächste Woche wird stark. RED ist dabei.", farbe: "#f0abfc" },
  ];

  return { zeitraum, slides };
}

/** Gewohnheiten-Kapitel (500er #367): beste laufende Serie + gerissene Serien
 * (Serie aktuell 0, Bestwert ≥ 3 — die tat mal weh). Rein abgeleitet. */
function gewohnheitenDetail(db: DB): string | null {
  const gwh = db.gewohnheiten || [];
  if (!gwh.length) return null;
  const mitStreak = gwh.map((g) => ({ g, streak: calcStreak(g), best: bestStreak(g) }));
  const beste = mitStreak.reduce((m, x) => (x.streak > m.streak ? x : m), mitStreak[0]);
  const gerissen = mitStreak.filter((x) => x.streak === 0 && x.best >= 3);
  const teile: string[] = [];
  if (beste.streak > 0) teile.push(`Beste Serie: ${beste.g.name} (${beste.streak} Tage)`);
  if (gerissen.length) teile.push(`${gerissen.length} Serie${gerissen.length === 1 ? "" : "n"} gerissen — neu starten!`);
  return teile.length ? teile.join(" · ") : null;
}
