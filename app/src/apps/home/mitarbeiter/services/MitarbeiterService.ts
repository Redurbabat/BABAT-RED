import type { Entdeckung } from "../../discover/services/entdeckungTypes";
import { tageBis, type Countdown } from "../../countdowns/services/CountdownService";
import { nettoMinuten, wocheNetto, ueberzeitMinuten, formatDiff, type TagEintrag } from "../../../projects/arbeitszeit/services/ArbeitszeitService";
import { summeBudget, type Geschenk } from "../../geschenke/services/GeschenkService";
import type { Eintrag } from "../../watchlist/services/WatchlistService";
import type { Film } from "../../kino/services/KinoService";
import { zwischensumme, brutto, type Entwurf } from "../../../projects/offerte/services/OfferteService";
import { fortschritt, type Checkliste } from "../../../projects/checklisten/services/ChecklistService";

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

/** Größere Merkliste in RED Kino (≥ 5 geplante Filme/Serien). */
export function kinoSignal(list: Film[]): Entdeckung | null {
  const geplant = list.filter((f) => f.status === "geplant");
  if (geplant.length < 5) return null;
  return {
    typ: "statistik", icon: "🎬",
    titel: `${geplant.length} Filme auf deiner Merkliste`,
    detail: "Lust auf einen Filmabend? RED sucht dir einen aus.", zielTab: "kino", prio: 9,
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

/** Offerte-Entwurf mit Positionen → bereit zum Senden/Drucken. */
export function offerteSignal(entwurf: Entwurf): Entdeckung | null {
  if (!entwurf.positionen.length) return null;
  const netto = zwischensumme(entwurf.positionen);
  return {
    typ: "business", icon: "🧾",
    titel: `Offerte ${entwurf.titel?.trim() || "(Entwurf)"} bereit`,
    detail: `${entwurf.kunde?.trim() ? `${entwurf.kunde.trim()} · ` : ""}Brutto CHF ${brutto(netto, entwurf.satz).toLocaleString("de-CH", { maximumFractionDigits: 2 })}`,
    zielTab: "offerte", prio: 7,
  };
}

/** Angefangene Checkliste (teilweise erledigt) → dranbleiben. */
export function checklistenSignal(listen: Checkliste[]): Entdeckung | null {
  let best: { l: Checkliste; prozent: number } | null = null;
  for (const l of listen) {
    const fs = fortschritt(l);
    if (fs.gesamt === 0 || fs.erledigt === 0 || fs.erledigt >= fs.gesamt) continue;
    if (!best || fs.prozent > best.prozent) best = { l, prozent: fs.prozent };
  }
  if (!best) return null;
  return {
    typ: "statistik", icon: best.l.emoji || "📋",
    titel: `Checkliste „${best.l.name}" zu ${best.prozent}%`,
    detail: "noch nicht fertig — dranbleiben?", zielTab: "checklisten", prio: 8,
  };
}

/** Kollegen-Denken: verbindet offene Geschenkideen mit passenden anstehenden
 * Countdowns (Namens-Match) → ein handlungsstarkes Kombi-Signal. */
export function verbindungsSignale(geschenke: Geschenk[], countdowns: Countdown[], heute: string): Entdeckung[] {
  const out: Entdeckung[] = [];
  for (const g of geschenke) {
    if (g.erledigt || !g.person.trim()) continue;
    const name = g.person.trim().toLowerCase();
    let best: { t: number; c: Countdown } | null = null;
    for (const c of countdowns) {
      const t = tageBis(c.datum, heute);
      if (isNaN(t) || t < 0 || t > 30) continue;
      if (c.titel.toLowerCase().includes(name)) { if (!best || t < best.t) best = { t, c }; }
    }
    if (!best) continue;
    const wann = best.t === 0 ? "heute" : best.t === 1 ? "morgen" : `in ${best.t} Tagen`;
    out.push({
      typ: "person", icon: "🎁",
      titel: `${g.person}: ${(g.anlass.trim() || best.c.titel)} ${wann}`,
      detail: `Du hast schon eine Idee: ${g.idee}`,
      zielTab: "geschenke", prio: best.t <= 3 ? 3 : 6,
    });
  }
  return out;
}

const ANLASS_RE = /geburtstag|jubil|hochzeit|jahrestag|🎂|🎉|💍/i;
/** Lücken-Wächter: naht ein Anlass-Countdown (≤14 T), ohne dass es dazu schon
 * eine offene Geschenkidee gibt → freundlicher Vorschlag, eine zu planen. */
export function geschenkLueckenSignale(countdowns: Countdown[], geschenke: Geschenk[], heute: string): Entdeckung[] {
  const out: Entdeckung[] = [];
  for (const c of countdowns) {
    const t = tageBis(c.datum, heute);
    if (isNaN(t) || t < 0 || t > 14) continue;
    if (!ANLASS_RE.test(c.titel)) continue;
    const titel = c.titel.toLowerCase();
    const hatIdee = geschenke.some((g) => !g.erledigt && g.person.trim() && titel.includes(g.person.trim().toLowerCase()));
    if (hatIdee) continue;
    const wann = t === 0 ? "heute" : t === 1 ? "morgen" : `in ${t} Tagen`;
    out.push({
      typ: "luecke", icon: "🎁",
      titel: `${c.titel} ${wann} — noch keine Geschenkidee`,
      detail: "Jetzt eine planen?", zielTab: "geschenke", prio: t <= 3 ? 3 : 5,
    });
  }
  return out;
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
