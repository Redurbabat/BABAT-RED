import type { DB } from "../../../../database/schema";
import { anstehendePruefungen } from "../../../learning/lernen/services/LernenService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🧭 RED Life GPS (Blueprint FUT-002) — GPS für dein Leben.
 * Leitet REIN deterministisch (kein Speicher, keine KI) aus Zielen,
 * Prüfungen und Gewohnheiten eine priorisierte Route mit Etappen,
 * Ampel-Status und konkretem nächsten Schritt ab (Muster: RED Path).
 * ============================================================ */

export type Ampel = "gruen" | "gelb" | "rot";

export interface Etappe {
  id: string;
  icon: string;
  titel: string;
  ampel: Ampel;
  begruendung: string;      // warum diese Ampel
  naechsterSchritt: string; // konkrete nächste Handlung
  sprungTab: "ziele" | "lernen" | "gewohnheiten";
  sortKey: number;          // kleiner = dringender
}

/* Tagesgrenze LOKAL via utils/date.iso — Checks werden lokal gestempelt (GewohnheitenService). */
const tageBis = (datum: string, heuteS: string) =>
  Math.round((Date.parse(datum + "T00:00:00Z") - Date.parse(heuteS + "T00:00:00Z")) / 86_400_000);

export function baueRoute(db: DB, heute = new Date()): { etappen: Etappe[]; freieFahrt: boolean } {
  const heuteS = iso(heute);
  const etappen: Etappe[] = [];

  // 1) Offene Ziele — Frist & Fortschritt bestimmen die Ampel.
  for (const z of db.ziele.filter((z) => !z.done)) {
    const offeneMs = (z.milestones ?? []).filter((m) => !m.done);
    const schritt = offeneMs[0]?.txt || (z.pct < 100 ? "Fortschritt eintragen" : "Ziel abschließen");
    let ampel: Ampel = "gruen";
    let begruendung = `Fortschritt ${z.pct} %`;
    let sortKey = 1000 - z.pct;
    if (z.frist) {
      const t = tageBis(z.frist, heuteS);
      if (t < 0) { ampel = "rot"; begruendung = `Frist ${z.frist} überschritten (${Math.abs(t)} Tage)`; sortKey = t; }
      else if (t <= 14) { ampel = "gelb"; begruendung = `Frist in ${t} Tag(en), erst ${z.pct} %`; sortKey = t; }
      else begruendung = `Frist in ${t} Tagen · ${z.pct} %`;
    }
    etappen.push({
      id: "ziel_" + z.id, icon: "🎯", titel: z.txt, ampel, begruendung,
      naechsterSchritt: schritt, sprungTab: "ziele", sortKey,
    });
  }

  // 2) Anstehende Prüfungen — nahe Termine sind Pflicht-Etappen.
  for (const p of anstehendePruefungen(db, heuteS)) {
    const t = tageBis(p.date, heuteS);
    const ampel: Ampel = t <= 3 ? "rot" : t <= 10 ? "gelb" : "gruen";
    etappen.push({
      id: "pr_" + p.id, icon: "📝", titel: `Prüfung: ${p.titel}`,
      ampel,
      begruendung: t === 0 ? "heute!" : `in ${t} Tag(en) (${p.date})`,
      naechsterSchritt: "Lernblock einplanen und Stoff wiederholen",
      sprungTab: "lernen", sortKey: t - 100, // Prüfungen vor Zielen gleicher Nähe
    });
  }

  // 3) Gewohnheiten — 7-Tage-Quote < 50 % ist ein Hindernis auf der Route.
  const letzte7: string[] = [];
  for (let i = 0; i < 7; i++) { const d = new Date(heute); d.setDate(d.getDate() - i); letzte7.push(iso(d)); }
  for (const g of db.gewohnheiten) {
    const done = letzte7.filter((t) => g.checks.includes(t)).length;
    if (done <= 3) {
      etappen.push({
        id: "gw_" + g.id, icon: g.ico || "✅", titel: `Gewohnheit: ${g.name}`,
        ampel: done <= 1 ? "rot" : "gelb",
        begruendung: `nur ${done}/7 Tage diese Woche`,
        naechsterSchritt: "Heute abhaken — kleine Version zählt auch",
        sprungTab: "gewohnheiten", sortKey: 200 + done,
      });
    }
  }

  etappen.sort((a, b) => a.sortKey - b.sortKey);
  return { etappen, freieFahrt: etappen.every((e) => e.ampel === "gruen") };
}
