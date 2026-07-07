import type { DB } from "../../../database/schema";
import { berechneLifeScore, lifeScoreVerlauf } from "../../../features/lifescore/services/LifeScoreService";
import { teamBefund } from "../../../features/agenten/services/TeamAnalyse";
import { AGENTS } from "../../../features/agenten/data/agents";

/* ============================================================
 * 🧠 RED Singularity Core — die verbindende Intelligenz.
 * Rein deterministisch & lokal: fasst Life Score, alle Space-Status
 * und die Agenten zu EINER Lage zusammen und leitet konkrete
 * Optimierungs-Vorschläge ab (CoreSnapshot-Muster: eine spätere KI
 * darf nur formulieren, nie rechnen).
 * ============================================================ */

export interface OptVorschlag {
  ico: string;
  titel: string;
  detail: string;
  tab: string;
  prio: number; // kleiner = wichtiger
}

export interface SystemStatus {
  id: string;
  name: string;
  emoji: string;
  farbe: string;
  text: string;
  dringlich: boolean;
  tab: string;
}

export interface SingularityLage {
  score: number | null;
  stufe: { label: string; farbe: string; ico: string };
  wochenSchnitt: number | null;
  trend: "steigend" | "fallend" | "stabil" | null;
  status: SystemStatus[];
  dringend: number;
  vorschlaege: OptVorschlag[];
}

export function singularityLage(db: DB): SingularityLage {
  const life = berechneLifeScore(db);
  const befunde = teamBefund(db);

  // System-Status je Agent/Space (Name + Emoji aus der Registry).
  const status: SystemStatus[] = AGENTS.map((a) => {
    const b = befunde[a.id];
    return b ? {
      id: a.id, name: a.name, emoji: a.emoji, farbe: a.farbe,
      text: b.text, dringlich: b.dringlich, tab: b.bereich,
    } : null;
  }).filter((x): x is SystemStatus => x !== null);

  const dringend = status.filter((s) => s.dringlich).length;

  // Wochen-Trend aus dem Life-Score-Verlauf.
  const verlauf = lifeScoreVerlauf(db);
  const letzte7 = verlauf.slice(-7);
  const wochenSchnitt = letzte7.length
    ? Math.round(letzte7.reduce((s, e) => s + e.score, 0) / letzte7.length)
    : null;
  let trend: SingularityLage["trend"] = null;
  if (verlauf.length >= 4) {
    const halb = Math.floor(verlauf.length / 2);
    const alt = verlauf.slice(0, halb);
    const neu = verlauf.slice(halb);
    const dA = alt.reduce((s, e) => s + e.score, 0) / alt.length;
    const dN = neu.reduce((s, e) => s + e.score, 0) / neu.length;
    trend = dN - dA > 3 ? "steigend" : dN - dA < -3 ? "fallend" : "stabil";
  }

  // ===== Optimierungs-Vorschläge =====
  const vorschlaege: OptVorschlag[] = [];

  // 1) Schwächste Life-Score-Bereiche (< 70) = grösste Hebel.
  life.teile
    .filter((t) => t.wert !== null && (t.wert as number) < 70)
    .sort((a, b) => (a.wert as number) - (b.wert as number))
    .slice(0, 3)
    .forEach((t, i) => {
      vorschlaege.push({
        ico: t.ico,
        titel: `Hebel: ${t.label} (${t.wert}/100)`,
        detail: t.detail,
        tab: tabFuerTeil(t.id),
        prio: 10 + i,
      });
    });

  // 2) Dringliche System-Status (überfällige Aufgaben, Backup fehlt …).
  status.filter((s) => s.dringlich).slice(0, 3).forEach((s, i) => {
    vorschlaege.push({
      ico: "⚠️", titel: `${s.name}: Handlungsbedarf`, detail: s.text, tab: s.tab, prio: i,
    });
  });

  vorschlaege.sort((a, b) => a.prio - b.prio);

  if (!vorschlaege.length) {
    vorschlaege.push({
      ico: "✨", titel: "Alles im grünen Bereich",
      detail: "Keine akuten Baustellen. Guter Moment, um im Wissens-Space vorzuarbeiten oder ein Ziel voranzutreiben.",
      tab: "knowledge", prio: 0,
    });
  }

  return {
    score: life.score, stufe: life.stufe, wochenSchnitt, trend,
    status, dringend, vorschlaege: vorschlaege.slice(0, 5),
  };
}

function tabFuerTeil(id: string): string {
  const map: Record<string, string> = {
    habits: "gewohnheiten", produktiv: "schule", lernen: "lernen",
    health: "gesundheit", finanzen: "finanzen", wissen: "knowledge", ziele: "ziele",
  };
  return map[id] || "dashboard";
}
