import type { DB, Flashcard } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs } from "../../../../features/wissen/services/WissenService";
import { noteSechsFortschritt } from "../../lernen/services/LernenService";
import { effektiveStabilitaet } from "../../recall/services/FsrsService";

/* ============================================================
 * 🔬 RED Lernlabor — abgeleitete Lern-Visualisierungen (rein lesend):
 * Aktivitäts-Heatmap, Schwächen-Radar, Leitner-Box. Nutzt vorhandene
 * Services wieder (quizVerlauf, noteSechsFortschritt, FSRS-Stabilität).
 * ============================================================ */

/* ---- 1) Aktivitäts-Heatmap aus dem Quiz-Verlauf ---- */
export interface HeatTag { datum: string; wert: number }

export function aktivitaetsHeatmap(db: DB, tage = 84): HeatTag[] {
  const verlauf = leseRedOs(db).quizVerlauf || [];
  const proTag = new Map<string, number>();
  for (const q of verlauf) {
    if (!q.datum) continue;
    const d = q.datum.slice(0, 10);
    proTag.set(d, (proTag.get(d) || 0) + (q.gesamt || 0));
  }
  const out: HeatTag[] = [];
  const heute = new Date();
  for (let i = tage - 1; i >= 0; i--) {
    const d = new Date(heute.getTime() - i * 86400000);
    const key = iso(d);
    out.push({ datum: key, wert: proTag.get(key) || 0 });
  }
  return out;
}

export function heatmapStufe(wert: number, max: number): number {
  if (wert <= 0) return 0;
  if (max <= 0) return 1;
  const r = wert / max;
  if (r > 0.66) return 4;
  if (r > 0.33) return 3;
  if (r > 0.1) return 2;
  return 1;
}

/* ---- 2) Schwächen-Radar aus den Fächer-Noten ---- */
export interface RadarPunkt { name: string; schnitt: number; luecke: number; prozent: number }

export function schwaechenRadar(db: DB): RadarPunkt[] {
  return noteSechsFortschritt(db)
    .filter((f) => f.schnitt > 0)
    .map((f) => ({ name: f.name, schnitt: f.schnitt, luecke: f.luecke, prozent: Math.round((f.schnitt / 6) * 100) }));
}

/* ---- 3) Leitner-Box: Karten nach SR-Reife ---- */
export interface LeitnerFach { stufe: number; label: string; anzahl: number }

/** 5 Boxen nach effektiver Stabilität (Tage). */
export function leitnerBoxen(db: DB): LeitnerFach[] {
  const karten: Flashcard[] = db.flashcards || [];
  const boxen: LeitnerFach[] = [
    { stufe: 1, label: "Neu / ungeübt", anzahl: 0 },
    { stufe: 2, label: "Kurzfristig (< 3 T)", anzahl: 0 },
    { stufe: 3, label: "Wachsend (3–14 T)", anzahl: 0 },
    { stufe: 4, label: "Gefestigt (14–60 T)", anzahl: 0 },
    { stufe: 5, label: "Langzeit (> 60 T)", anzahl: 0 },
  ];
  for (const k of karten) {
    const geuebt = (k.fsrsWdh ?? 0) > 0 || (k.srsWdh ?? 0) > 0;
    if (!geuebt) { boxen[0].anzahl++; continue; }
    const s = effektiveStabilitaet(k);
    if (s < 3) boxen[1].anzahl++;
    else if (s < 14) boxen[2].anzahl++;
    else if (s < 60) boxen[3].anzahl++;
    else boxen[4].anzahl++;
  }
  return boxen;
}
