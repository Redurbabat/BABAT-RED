import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { calcStreak, istAktivAm } from "../../../projects/gewohnheiten/services/GewohnheitenService";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import type { Entdeckung } from "./entdeckungTypes";

/* ============================================================
 * ✨ MehrInsights2 (50-Features R2 Welle 3) — 10 weitere Tages-Insight-
 * Generatoren mit ANDEREN Anlässen als MehrInsights. Muster identisch:
 * rein abgeleitet, jede meldet nur bei echtem Anlass.
 * ============================================================ */

const tageSeit = (datum: string, heute: string): number =>
  Math.round((Date.parse(`${heute}T00:00:00`) - Date.parse(`${datum}T00:00:00`)) / 86_400_000);

function vorTagen(heute: string, n: number): string {
  const [y, m, d] = heute.split("-").map(Number);
  return iso(new Date(y, m - 1, d - n));
}

export function mehrEntdeckungen2(db: DB, heute = iso(new Date())): Entdeckung[] {
  const out: Entdeckung[] = [];
  const g = db.gesundheit;
  const heuteDatum = new Date(`${heute}T00:00:00`);

  // 1) 🔥 Streak in Gefahr: lange Serie, heute aktiv, noch nicht abgehakt.
  const gefahr = (db.gewohnheiten ?? [])
    .filter((h) => istAktivAm(h, heuteDatum) && !(h.checks ?? []).includes(heute) && calcStreak(h) >= 3)
    .sort((a, b) => calcStreak(b) - calcStreak(a))[0];
  if (gefahr) {
    out.push({ typ: "ziel", icon: "🔥", titel: `Serie in Gefahr: „${gefahr.name}"`,
      detail: `${calcStreak(gefahr)} Tage am Stück — heute abhaken, sonst reißt sie`, zielTab: "gewohnheiten", prio: 1 });
  }

  // 2) 📉 Ausgaben-Ausreißer heute (mehr als das Doppelte des 30-Tage-Schnitts).
  const eintraege = db.finanzen?.eintraege ?? [];
  const ab30 = vorTagen(heute, 29);
  const aus30 = eintraege.filter((e) => e.typ === "aus" && e.date >= ab30 && e.date <= heute).reduce((s, e) => s + e.betrag, 0);
  const heuteAus = eintraege.filter((e) => e.typ === "aus" && e.date === heute).reduce((s, e) => s + e.betrag, 0);
  const schnitt = aus30 / 30;
  if (heuteAus > 0 && schnitt > 0 && heuteAus > schnitt * 2) {
    out.push({ typ: "statistik", icon: "📉", titel: `Heute überdurchschnittlich ausgegeben`,
      detail: `${heuteAus.toFixed(0)} CHF — mehr als das Doppelte deines Tagesschnitts`, zielTab: "finanzen", prio: 4 });
  }

  // 3) 💤 Drei kurze Nächte in Folge (< 6 h).
  const letzte3 = [...(g?.schlaf ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (letzte3.length === 3 && letzte3.every((s) => s.einH > 0 && s.einH < 6) && tageSeit(letzte3[0].date, heute) <= 1) {
    out.push({ typ: "statistik", icon: "💤", titel: "Drei kurze Nächte in Folge",
      detail: "Dein Körper braucht Erholung — heute früher ins Bett", zielTab: "gesundheit", prio: 3 });
  }

  // 4) 📅 Heute termin-frei (nur wer den Kalender nutzt).
  const kalender = db.kalender ?? [];
  if (kalender.length >= 3 && !kalender.some((e) => e.date === heute)) {
    out.push({ typ: "statistik", icon: "📅", titel: "Heute keine Termine",
      detail: "Freier Tag — vielleicht Zeit für ein Ziel oder eine Lern-Session", zielTab: "kalender", prio: 9 });
  }

  // 5) 🧊 Kern-Notiz verstaubt (Favorit, seit > 30 Tagen nicht bearbeitet).
  const kalt = (leseRedOs(db).notizen ?? []).filter((n) => n.favorit && !n.vorlage && n.geaendert)
    .sort((a, b) => a.geaendert.localeCompare(b.geaendert))[0];
  if (kalt && tageSeit(kalt.geaendert.slice(0, 10), heute) > 30) {
    out.push({ typ: "luecke", icon: "🧊", titel: `Kern-Notiz verstaubt: „${kalt.titel}"`,
      detail: `Favorit, seit ${tageSeit(kalt.geaendert.slice(0, 10), heute)} Tagen nicht angefasst`, zielTab: "wissen", prio: 8 });
  }

  // 6) 🎒 Viele fällige Lernkarten (> 20) — Sammel-Session lohnt sich.
  const faellig = fsrsFaellige(db.flashcards ?? [], heute).length;
  if (faellig > 20) {
    out.push({ typ: "faellig", icon: "🎒", titel: `${faellig} Karten fällig — Sammel-Session`,
      detail: "Am Stück wiederholen bringt heute den größten Schub", zielTab: "recall", prio: 2 });
  }

  // 7) 🌡 Letzter Blutdruck erhöht (informativ, keine Diagnose).
  const bd = [...(g?.blutdruck ?? [])].sort((a, b) => b.date.localeCompare(a.date))[0];
  if (bd && (bd.sys >= 140 || bd.dia >= 90)) {
    out.push({ typ: "luecke", icon: "🌡", titel: `Letzter Blutdruck erhöht: ${bd.sys}/${bd.dia}`,
      detail: "Beobachten und bei Bedarf ärztlich abklären", zielTab: "gesundheit", prio: 5 });
  }

  // 8) 🗓 Monatsende naht (≤ 3 Tage) — Budget-Rückblick, nur mit Finanzdaten.
  const [y, m, d] = heute.split("-").map(Number);
  const letzterTag = new Date(y, m, 0).getDate();
  if (letzterTag - d <= 3 && eintraege.length > 0) {
    out.push({ typ: "faellig", icon: "🗓", titel: `Monatsende in ${letzterTag - d} Tag${letzterTag - d === 1 ? "" : "en"}`,
      detail: "Guter Moment für einen Blick auf Budget und Monatsbilanz", zielTab: "budget", prio: 6 });
  }

  // 9) ⏰ Mehrere Erinnerungen morgen — vorbereiten.
  const morgen = vorTagen(heute, -1);
  const morgenErinnerungen = (db.erinnerungen ?? []).filter((r) => !r.erledigt && iso(new Date(r.zeit)) === morgen).length;
  if (morgenErinnerungen >= 2) {
    out.push({ typ: "faellig", icon: "⏰", titel: `${morgenErinnerungen} Erinnerungen morgen`,
      detail: "Ein Blick heute Abend spart morgen Stress", zielTab: "erinnerungen", prio: 7 });
  }

  // 10) 🎯 Offenes Ziel ohne Frist — eine Deadline hilft beim Dranbleiben.
  const ohneFrist = (db.ziele ?? []).find((z) => !z.done && !z.frist);
  if (ohneFrist) {
    out.push({ typ: "ziel", icon: "🎯", titel: `Ziel ohne Frist: „${ohneFrist.txt}"`,
      detail: "Setz ein Datum — mit Deadline bleibst du eher dran", zielTab: "ziele", prio: 10 });
  }

  return out;
}
