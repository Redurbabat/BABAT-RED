import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * ⚡ Energy Graph — „wann bist du produktiv?" (Nutzer-Vision #20). Leitet aus den
 * Zeitstempeln deiner Aktivität einen Tages-/Wochen-Rhythmus ab: Stunde × Wochentag.
 * Rein lokal, deterministisch. Privat: nur redOs.notizen + nicht-private
 * Zeitstempel (Termine/Ops/Conductor) — Tagebuch/Tresor/Intima tauchen NIE auf.
 * ============================================================ */

export interface EnergyGraph {
  gesamt: number;
  proStunde: number[];       // [24]
  proWochentag: number[];    // [7] Mo..So
  heat: number[][];          // [7][24]
  maxZelle: number;
  topStunde: number;
  topWochentag: number;      // 0..6 (Mo..So)
  phase: string;             // „Frühaufsteher" / „Nachtmensch" …
}

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
export const WOCHENTAGE = WT;

/** JS getDay(): 0=So..6=Sa → 0=Mo..6=So */
function wtIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}

function* zeitstempel(db: DB): Generator<string> {
  for (const n of leseRedOs(db).notizen) {
    if (n.vorlage) continue;
    if (n.erstellt) yield n.erstellt;
    if (n.geaendert && n.geaendert !== n.erstellt) yield n.geaendert;
  }
  for (const k of db.kalender || []) {
    if (k.date && k.time) yield `${k.date}T${k.time}`;
  }
  const r = leseRedOs(db);
  for (const e of r.ops?.log || []) if (e.zeit) yield e.zeit;
  for (const t of r.conductor?.ticks || []) if (t.zeit) yield t.zeit;
}

export function baueEnergie(db: DB): EnergyGraph {
  const proStunde = new Array(24).fill(0);
  const proWochentag = new Array(7).fill(0);
  const heat: number[][] = Array.from({ length: 7 }, () => new Array(24).fill(0));
  let gesamt = 0;

  for (const iso of zeitstempel(db)) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) continue;
    const h = d.getHours();
    const w = wtIndex(d);
    if (h < 0 || h > 23) continue;
    proStunde[h] += 1;
    proWochentag[w] += 1;
    heat[w][h] += 1;
    gesamt += 1;
  }

  let maxZelle = 0;
  for (const reihe of heat) for (const v of reihe) if (v > maxZelle) maxZelle = v;

  const topStunde = proStunde.indexOf(Math.max(...proStunde, 0));
  const topWochentag = proWochentag.indexOf(Math.max(...proWochentag, 0));

  // Phase aus dem Schwerpunkt der Stunden
  const summe = proStunde.reduce((a, b) => a + b, 0) || 1;
  const schwerpunkt = proStunde.reduce((acc, c, h) => acc + c * h, 0) / summe;
  const phase = gesamt === 0 ? "—"
    : schwerpunkt < 9 ? "🌅 Frühaufsteher"
    : schwerpunkt < 13 ? "☀️ Vormittags-Typ"
    : schwerpunkt < 18 ? "🌤 Nachmittags-Typ"
    : schwerpunkt < 22 ? "🌆 Abend-Typ"
    : "🌙 Nachtmensch";

  return { gesamt, proStunde, proWochentag, heat, maxZelle, topStunde, topWochentag, phase };
}
