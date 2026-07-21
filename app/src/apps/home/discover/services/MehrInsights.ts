import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import type { Entdeckung } from "./entdeckungTypes";

/* ============================================================
 * ✨ MehrInsights (50-Funktionen Welle 3) — 10 zusätzliche Tages-Insight-
 * Generatoren für RED Discover. Muster wie AlltagInsights: REIN abgeleitet,
 * jede Funktion pusht nur, wenn es wirklich etwas zu melden gibt (kein
 * Nörgeln bei frischen/leeren Bereichen). Wird in DiscoverService gespreadet.
 * ============================================================ */

const tageSeit = (datum: string, heute: string): number =>
  Math.round((Date.parse(`${heute}T00:00:00`) - Date.parse(`${datum}T00:00:00`)) / 86_400_000);

export function mehrEntdeckungen(db: DB, heute = iso(new Date())): Entdeckung[] {
  const out: Entdeckung[] = [];
  const g = db.gesundheit;

  // 1) 💧 Wasser heute niedrig — nur bei Nutzern, die Wasser überhaupt tracken.
  const wasser = g?.wasser ?? [];
  if (wasser.length > 0) {
    const heuteMl = wasser.filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);
    if (heuteMl < 1000) {
      out.push({ typ: "faellig", icon: "💧", titel: heuteMl === 0 ? "Heute noch nichts getrunken" : `Erst ${heuteMl} ml heute`,
        detail: "Ziel sind ~2 Liter — Zeit für ein Glas Wasser", zielTab: "gesundheit", prio: 6 });
    }
  }

  // 2) 😴 Schlaf letzte Nacht kurz (< 6 h).
  const schlaf = [...(g?.schlaf ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (schlaf && schlaf.einH > 0 && schlaf.einH < 6 && tageSeit(schlaf.date, heute) <= 1) {
    out.push({ typ: "statistik", icon: "😴", titel: `Nur ${schlaf.einH.toFixed(1)} h Schlaf letzte Nacht`,
      detail: "Wenig Schlaf — heute bewusst früher runterfahren", zielTab: "gesundheit", prio: 7 });
  }

  // 3) ⚖️ Gewicht lange nicht erfasst (> 14 Tage, aber schon mal getrackt).
  const gewicht = [...(g?.gewicht ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (gewicht && tageSeit(gewicht.date, heute) > 14) {
    out.push({ typ: "luecke", icon: "⚖️", titel: "Gewicht länger nicht erfasst",
      detail: `Letzter Eintrag vor ${tageSeit(gewicht.date, heute)} Tagen`, zielTab: "gesundheit", prio: 9 });
  }

  // 4) 📓 Tagebuch-Pause (letzter Eintrag > 5 Tage her).
  const tb = [...(db.tagebuch ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (tb && tageSeit(tb.date, heute) > 5) {
    out.push({ typ: "luecke", icon: "📓", titel: "Dein Tagebuch vermisst dich",
      detail: `Letzter Eintrag vor ${tageSeit(tb.date, heute)} Tagen`, zielTab: "tagebuch", prio: 9 });
  }

  // 5) 🎯 Ziel-Endspurt (≥ 80 % erreicht, nicht fertig, nicht überfällig).
  const endspurt = (db.ziele ?? []).find((z) => !z.done && z.pct >= 80 && (!z.frist || z.frist >= heute));
  if (endspurt) {
    out.push({ typ: "ziel", icon: "🏁", titel: `Endspurt: „${endspurt.txt}"`,
      detail: `${endspurt.pct} % geschafft — der letzte Schritt fehlt noch`, zielTab: "ziele", prio: 3 });
  }

  // 6) 📚 Buch stockt (Status „lesen", seit > 14 Tagen nicht angefasst).
  const stockt = (db.buecher ?? []).find((b) => b.status === "lesen" && b.date && tageSeit(b.date, heute) > 14);
  if (stockt) {
    out.push({ typ: "luecke", icon: "📚", titel: `„${stockt.titel}" liegt seit ${tageSeit(stockt.date, heute)} Tagen`,
      detail: "Ein paar Seiten heute halten die Lese-Serie am Leben", zielTab: "buecher", prio: 8 });
  }

  // 7) 🛒 Einkaufsliste voll (≥ 5 offene Artikel).
  const offen = (db.einkaufsliste ?? []).filter((e) => !e.done).length;
  if (offen >= 5) {
    out.push({ typ: "faellig", icon: "🛒", titel: `${offen} Artikel auf der Einkaufsliste`,
      detail: "Vielleicht Zeit für einen Sammel-Einkauf", zielTab: "einkaufsliste", prio: 7 });
  }

  // 8) ⏰ Erinnerung heute fällig (einmalig, nicht erledigt, Zeit heute).
  const faelligeErinnerung = (db.erinnerungen ?? []).filter((r) => !r.erledigt && iso(new Date(r.zeit)) === heute);
  if (faelligeErinnerung.length) {
    out.push({ typ: "faellig", icon: "⏰", titel: `${faelligeErinnerung.length} Erinnerung${faelligeErinnerung.length === 1 ? "" : "en"} heute`,
      detail: faelligeErinnerung.map((r) => r.text).slice(0, 2).join(" · "), zielTab: "erinnerungen", prio: 2 });
  }

  // 9) 💡 Viele Notizen, keine als Favorit markiert — Kernwissen sichtbar machen.
  const notizen = (leseRedOs(db).notizen ?? []).filter((n) => !n.vorlage);
  if (notizen.length >= 10 && !notizen.some((n) => n.favorit)) {
    out.push({ typ: "luecke", icon: "💡", titel: "Noch keine Kern-Notiz markiert",
      detail: `${notizen.length} Notizen — markiere die wichtigsten als ⭐ Favorit`, zielTab: "wissen", prio: 10 });
  }

  // 10) 💰 Heutige Ausgaben-Summe (informativ, nur wenn heute etwas ausgegeben wurde).
  const heuteAus = (db.finanzen?.eintraege ?? []).filter((e) => e.typ === "aus" && e.date === heute).reduce((s, e) => s + e.betrag, 0);
  if (heuteAus > 0) {
    out.push({ typ: "statistik", icon: "💰", titel: `Heute ${heuteAus.toFixed(0)} CHF ausgegeben`,
      detail: "Im Blick behalten hält das Budget gesund", zielTab: "finanzen", prio: 9 });
  }

  return out;
}
