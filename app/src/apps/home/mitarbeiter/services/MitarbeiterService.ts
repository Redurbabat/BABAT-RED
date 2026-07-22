import type { Entdeckung } from "../../discover/services/entdeckungTypes";
import { tageBis, type Countdown } from "../../countdowns/services/CountdownService";
import { nettoMinuten, wocheNetto, ueberzeitMinuten, formatDiff, type TagEintrag } from "../../../projects/arbeitszeit/services/ArbeitszeitService";
import { summeBudget, type Geschenk } from "../../geschenke/services/GeschenkService";
import type { Eintrag } from "../../watchlist/services/WatchlistService";

/* ============================================================
 * 🤝 RED Mitarbeiter — Wahrnehmung über die NEUEN Bereiche.
 * Reine Signal-Funktionen im geteilten `Entdeckung`-Typ, damit sie
 * sich nahtlos mit den bestehenden Insights (sichtbareEntdeckungen)
 * mischen. Der Bereich macht RED zum mitdenkenden Kollegen — er nimmt
 * auch die neuen Bereiche wahr, nicht nur die alten. Kein Speicher.
 * ============================================================ */

/** Countdowns, die in 0–7 Tagen anstehen → Erinnerungs-Signale. */
export function countdownSignale(cds: Countdown[], heute: string): Entdeckung[] {
  const out: Entdeckung[] = [];
  for (const c of cds) {
    const t = tageBis(c.datum, heute);
    if (isNaN(t) || t < 0 || t > 7) continue;
    const wann = t === 0 ? "heute" : t === 1 ? "morgen" : `in ${t} Tagen`;
    out.push({
      typ: "faellig", icon: c.emoji || "📅",
      titel: `${c.titel} ${wann}`, detail: c.datum,
      zielTab: "countdowns", prio: t === 0 ? 1 : t <= 2 ? 2 : 5,
    });
  }
  return out;
}

/** Über-/Unterzeit der laufenden Arbeitswoche (ab ±1 h Abweichung). */
export function arbeitszeitSignal(woche: TagEintrag[], sollTagStunden: number): Entdeckung | null {
  const arbeitstage = woche.filter((t) => (nettoMinuten(t.start, t.ende, t.pauseMin) ?? 0) > 0).length;
  if (arbeitstage === 0) return null;
  const diff = ueberzeitMinuten(wocheNetto(woche), arbeitstage * sollTagStunden);
  if (Math.abs(diff) < 60) return null;
  const ueber = diff >= 0;
  return {
    typ: "statistik", icon: ueber ? "⏱" : "🕗",
    titel: ueber ? `Überzeit diese Woche: ${formatDiff(diff)}` : `Unterzeit diese Woche: ${formatDiff(diff)}`,
    detail: `${arbeitstage} Arbeitstage erfasst`, zielTab: "arbeitszeit", prio: 6,
  };
}

/** Offene Geschenkideen mit Budget. */
export function geschenkeSignal(list: Geschenk[]): Entdeckung | null {
  const offen = list.filter((g) => !g.erledigt);
  if (offen.length === 0) return null;
  const budget = summeBudget(list, true);
  return {
    typ: "ziel", icon: "🎁",
    titel: `${offen.length} offene Geschenkidee${offen.length === 1 ? "" : "n"}`,
    detail: budget > 0 ? `geplantes Budget CHF ${budget.toLocaleString("de-CH", { maximumFractionDigits: 2 })}` : "noch ohne Budget",
    zielTab: "geschenke", prio: 8,
  };
}

/** Größerer Stau auf der Watchlist (≥ 5 geplante Titel). */
export function watchlistSignal(list: Eintrag[]): Entdeckung | null {
  const geplant = list.filter((e) => e.status === "geplant");
  if (geplant.length < 5) return null;
  return {
    typ: "statistik", icon: "🎬",
    titel: `${geplant.length} Titel auf deiner Watchlist`,
    detail: "Lust auf einen Filmabend?", zielTab: "watchlist", prio: 9,
  };
}

/** Nächster Feiertag innerhalb von 21 Tagen. */
export function feiertagSignal(feiertage: { name: string; datum: string }[], heute: string): Entdeckung | null {
  let naechster: { name: string; datum: string; t: number } | null = null;
  for (const f of feiertage) {
    const t = tageBis(f.datum, heute);
    if (isNaN(t) || t < 0 || t > 21) continue;
    if (!naechster || t < naechster.t) naechster = { ...f, t };
  }
  if (!naechster) return null;
  const wann = naechster.t === 0 ? "heute" : naechster.t === 1 ? "morgen" : `in ${naechster.t} Tagen`;
  return {
    typ: "faellig", icon: "📅",
    titel: `${naechster.name} ${wann}`, detail: naechster.datum,
    zielTab: "feiertage", prio: naechster.t <= 3 ? 4 : 7,
  };
}

/** Alle Signale nach Priorität sortieren (kleiner = wichtiger, stabil). */
export function sortiereLage(signale: Entdeckung[]): Entdeckung[] {
  return signale.map((s, i) => ({ s, i })).sort((a, b) => a.s.prio - b.s.prio || a.i - b.i).map((x) => x.s);
}

/** Kurzer Gruß je nach Tageszeit (aus einer Stunde 0–23). */
export function begruessung(stunde: number): string {
  if (stunde < 5) return "Noch wach?";
  if (stunde < 11) return "Guten Morgen!";
  if (stunde < 14) return "Guten Tag!";
  if (stunde < 18) return "Hallo!";
  return "Guten Abend!";
}
