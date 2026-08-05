import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import type { Entdeckung } from "./entdeckungTypes";
// Quellen wiederverwenden (REGEL 6) — nur lesend, keine Duplikate:
import { kommendeGeburtstage } from "../../../projects/alltaghelfer/services/AlltagService";
import { alleReiseStatus } from "../../reisen/services/ReisenService";
import { leseKunden } from "../../../projects/business/services/BusinessService";
import { leseIdeen } from "../../../projects/creator/services/CreatorService";
import { calcStreak, istAktivAm } from "../../../projects/gewohnheiten/services/GewohnheitenService";
import { findeZukunftsnachrichten } from "../../zukunft/services/FutureMemoryService";

/* ============================================================
 * ✨ AlltagInsights — die bisher ungenutzten Alltag-Datenquellen als
 * automatische Tages-Entdeckungen: Geburtstage, Reise-Countdown + offene
 * Packliste, Business-Follow-ups, Gewohnheits-Streak in Gefahr, heute fällige
 * Content-Veröffentlichung, fällige Zukunfts-Notizen und „mal wieder melden".
 * REIN abgeleitet (kein Speicher, keine KI), stützt sich auf bestehende Services.
 * ============================================================ */

/** Tage seit einem ISO-Datum (lokal). */
function tageSeit(isoDatum: string, heute: string): number {
  const a = Date.parse(isoDatum.slice(0, 10) + "T00:00:00");
  const b = Date.parse(heute + "T00:00:00");
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / 86_400_000);
}

export function alltagEntdeckungen(db: DB, heute = iso(new Date())): Entdeckung[] {
  const out: Entdeckung[] = [];
  const heuteDate = new Date(heute + "T00:00:00");

  // 🎂 Geburtstage in den nächsten 14 Tagen
  const gebs = kommendeGeburtstage(db.kontakte ?? [], heuteDate, 14);
  if (gebs.length) {
    const g = gebs[0];
    const wann = g.inTagen === 0 ? "heute" : g.inTagen === 1 ? "morgen" : `in ${g.inTagen} Tagen`;
    out.push({
      typ: "person", icon: "🎂", titel: `Geburtstag: ${g.name} ${wann}`,
      detail: g.wird ? `wird ${g.wird}${gebs.length > 1 ? ` · +${gebs.length - 1} weitere` : ""}` : (gebs.length > 1 ? `+${gebs.length - 1} weitere in 14 Tagen` : "Denk an eine Nachricht"),
      zielTab: "kontakte", prio: g.inTagen <= 1 ? 2 : g.inTagen <= 7 ? 5 : 7,
    });
  }

  // ✈️ Reise-Countdown (nächste 30 Tage) + offene Packliste
  const reisen = alleReiseStatus(db, heuteDate).filter((r) => r.tageBis != null && r.tageBis >= 0 && r.tageBis <= 30);
  if (reisen.length) {
    const r = reisen[0];
    const offen = r.r.checkliste.filter((c) => !c.done).length;
    const wann = r.tageBis === 0 ? "heute" : r.tageBis === 1 ? "morgen" : `in ${r.tageBis} Tagen`;
    out.push({
      typ: "reise", icon: "✈️", titel: `Reise ${r.r.ziel || r.r.titel} ${wann}`,
      detail: offen > 0 ? `${offen} Packlisten-Punkt${offen === 1 ? "" : "e"} noch offen` : `Packliste ${r.packQuote} erledigt`,
      zielTab: "reisen", prio: (r.tageBis ?? 30) <= 7 ? 3 : 6,
    });
  }

  // 💼 Business: offene Angebote
  const kunden = leseKunden(db);
  const offeneAngebote = kunden.flatMap((k) => k.angebote).filter((a) => a.status === "offen");
  if (offeneAngebote.length) {
    const summe = offeneAngebote.reduce((s, a) => s + (a.betrag || 0), 0);
    out.push({
      typ: "business", icon: "💼", titel: `${offeneAngebote.length} offene${offeneAngebote.length === 1 ? "s Angebot" : " Angebote"}`,
      detail: `${summe.toLocaleString("de-CH")} CHF in der Pipeline — dranbleiben`,
      zielTab: "business", prio: 5,
    });
  }

  // 🎬 Content heute veröffentlichen
  const heuteContent = leseIdeen(db).filter((c) => c.datum === heute && c.status !== "veroeffentlicht");
  if (heuteContent.length) {
    out.push({
      typ: "faellig", icon: "🎬", titel: `${heuteContent.length} Beitrag${heuteContent.length === 1 ? "" : "e"} heute geplant`,
      detail: heuteContent.map((c) => c.titel).slice(0, 2).join(" · "),
      zielTab: "contentplan", prio: 1,
    });
  }

  // 🔮 Zukunfts-Notiz an dich selbst — heute fällig
  const zukunft = findeZukunftsnachrichten(db, heuteDate).faellig;
  if (zukunft.length) {
    out.push({
      typ: "faellig", icon: "🔮", titel: `${zukunft.length} Nachricht${zukunft.length === 1 ? "" : "en"} aus der Vergangenheit`,
      detail: zukunft[0].text.slice(0, 90) || "Eine Zukunfts-Notiz ist heute fällig",
      zielTab: "zukunft", prio: 2,
    });
  }

  // 🔥 Gewohnheits-Streak in Gefahr (heute aktiv, noch nicht abgehakt, Streak ≥ 3)
  const gefahr = (db.gewohnheiten ?? [])
    .filter((g) => istAktivAm(g, heuteDate) && !(g.checks ?? []).includes(heute) && calcStreak(g) >= 3)
    .map((g) => ({ name: g.name, streak: calcStreak(g) }))
    .sort((a, b) => b.streak - a.streak);
  if (gefahr.length) {
    const g = gefahr[0];
    out.push({
      typ: "faellig", icon: "🔥", titel: `Streak in Gefahr: ${g.name}`,
      detail: `${g.streak} Tage Serie${gefahr.length > 1 ? ` (+${gefahr.length - 1} weitere)` : ""} — heute noch abhaken`,
      zielTab: "gewohnheiten", prio: 4,
    });
  }

  // 📞 „Mal wieder melden" — Kontakt seit > 90 Tagen nicht gemeldet
  const reconnect = (db.kontakte ?? []).filter((k) => k.zuletztGemeldet && tageSeit(k.zuletztGemeldet, heute) > 90);
  if (reconnect.length) {
    const k = [...reconnect].sort((a, b) => tageSeit(a.zuletztGemeldet!, heute) - tageSeit(b.zuletztGemeldet!, heute)).at(-1)!;
    out.push({
      typ: "person", icon: "📞", titel: `Lange nichts von ${k.name} gehört`,
      detail: `Zuletzt vor ${tageSeit(k.zuletztGemeldet!, heute)} Tagen${reconnect.length > 1 ? ` · +${reconnect.length - 1} weitere` : ""}`,
      zielTab: "kontakte", prio: 8,
    });
  }

  return out;
}
