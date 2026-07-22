import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { anstehendePruefungen, noteSechsFortschritt } from "../../../learning/lernen/services/LernenService";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import { heutePlan } from "../../../learning/lexis/services/LexisService";
import { berechneGami } from "../../../learning/lernen/services/GamificationService";
import { baueUebersicht } from "../../../projects/inventar/services/InventarService";
import { budgetUebersicht } from "../../../finance/budget/services/BudgetService";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { istAktivAm } from "../../../projects/gewohnheiten/services/GewohnheitenService";
import { alltagEntdeckungen } from "./AlltagInsights";
import { mehrEntdeckungen } from "./MehrInsights";
import { mehrEntdeckungen2 } from "./MehrInsights2";
import { leseVerworfen, insightKey } from "./discoverVerworfen";
import { neueBereichsSignale } from "./BereichsSignale";
import type { Entdeckung } from "./entdeckungTypes";

/* ============================================================
 * ✨ RED Discover — „Jeden Tag entdeckt RED etwas Neues".
 *
 * REIN abgeleitet aus vorhandenen Daten (kein Speicher): Wissenslücken,
 * fällige Dinge, offene Ziele/Gewohnheiten, lose Notizen und interessante
 * Statistiken. Nutzt die bestehenden Services wieder — keine Doppelung.
 * ============================================================ */

export type { Entdeckung, EntdeckungTyp } from "./entdeckungTypes";

/** Lokales Folge-Datum (YYYY-MM-DD → +1 Tag) ohne UTC-Drift — Muster utils/date.iso(). */
function plusTag(isoDatum: string): string {
  const [y, m, d] = isoDatum.split("-").map(Number);
  return iso(new Date(y, m - 1, d + 1));
}

export function baueEntdeckungen(db: DB, heute = iso(new Date())): Entdeckung[] {
  const out: Entdeckung[] = [];
  const karten = db.flashcards || [];

  // Termine heute (nicht erledigt) — höchste Alltags-Priorität
  const kalender = db.kalender || [];
  const heuteTermine = kalender.filter((e) => e.date === heute && !e.erledigt);
  if (heuteTermine.length) {
    const erst = [...heuteTermine].sort((a, b) => (a.time || "99").localeCompare(b.time || "99"))[0];
    out.push({ typ: "faellig", icon: "📅", titel: `${heuteTermine.length} Termin${heuteTermine.length === 1 ? "" : "e"} heute`,
      detail: `${erst.time ? `${erst.time} · ` : ""}${erst.title}${heuteTermine.length > 1 ? ` (+${heuteTermine.length - 1})` : ""}`,
      zielTab: "kalender", prio: 0 });
  }
  // Termine morgen — Vorbereitungs-Hinweis
  const morgen = plusTag(heute);
  const morgenTermine = kalender.filter((e) => e.date === morgen && !e.erledigt);
  if (morgenTermine.length) {
    out.push({ typ: "faellig", icon: "🗓", titel: `${morgenTermine.length} Termin${morgenTermine.length === 1 ? "" : "e"} morgen`,
      detail: morgenTermine.map((e) => e.title).slice(0, 3).join(" · "), zielTab: "kalender", prio: 4 });
  }

  // Nahe Prüfung
  const pr = anstehendePruefungen(db, heute)[0];
  if (pr && pr.inTagen <= 21) {
    out.push({ typ: "faellig", icon: "📝", titel: `${pr.fachName}-Prüfung in ${pr.inTagen} Tag${pr.inTagen === 1 ? "" : "en"}`,
      detail: pr.faelligImFach > 0 ? `${pr.faelligImFach} Karten im Fach fällig` : `${pr.kartenImFach} Karten im Fach`,
      zielTab: "pruefungscoach", prio: pr.inTagen <= 7 ? 0 : 3 });
  }

  // Fällige Recall-Karten
  const faellig = fsrsFaellige(karten, heute).length;
  if (faellig > 0) out.push({ typ: "faellig", icon: "🧠", titel: `${faellig} Karte${faellig === 1 ? "" : "n"} heute fällig`, detail: "RED Recall wartet auf dich", zielTab: "recall", prio: 1 });

  // LEXIS-Tagesziel
  const lex = heutePlan(db);
  const lexN = lex.neu.length + lex.wdh.length;
  if (lexN > 0) out.push({ typ: "faellig", icon: "📖", titel: `${lexN} Vokabel${lexN === 1 ? "" : "n"} für heute`, detail: `${lex.wdh.length} Wiederholung, ${lex.neu.length} neu`, zielTab: "lexis", prio: 4 });

  // Wissenslücke: schwächstes Fach
  const schwach = noteSechsFortschritt(db).find((f) => f.schnitt > 0 && f.luecke > 0);
  if (schwach) out.push({ typ: "luecke", icon: "🎯", titel: `Wissenslücke: ${schwach.name}`, detail: `Ø ${schwach.schnitt} — größte Lücke zur 6 (${schwach.luecke})`, zielTab: "schule", prio: 5 });

  // Überfällige Ziele
  const ueberfaellig = (db.ziele || []).filter((z) => !z.done && z.frist && z.frist < heute).length;
  if (ueberfaellig > 0) out.push({ typ: "ziel", icon: "◎", titel: `${ueberfaellig} überfällige${ueberfaellig === 1 ? "s Ziel" : " Ziele"}`, detail: "Frist überschritten — dranbleiben oder anpassen", zielTab: "ziele", prio: 2 });

  // Gewohnheiten heute offen — nur HEUTE aktive zählen (istAktivAm), sonst
  // meldet RED an Wochentagen, an denen die Gewohnheit gar nicht ansteht.
  const heuteDatum = new Date(heute + "T00:00:00");
  const offen = (db.gewohnheiten || []).filter((g) => istAktivAm(g, heuteDatum) && !(g.checks || []).includes(heute)).length;
  if (offen > 0) out.push({ typ: "ziel", icon: "✓", titel: `${offen} Gewohnheit${offen === 1 ? "" : "en"} heute offen`, detail: "Kleiner Haken, große Wirkung", zielTab: "gewohnheiten", prio: 6 });

  // Lose Notizen (ohne [[Verknüpfung]])
  const notizen = leseRedOs(db).notizen || [];
  const lose = notizen.filter((n) => !n.vorlage && !/\[\[.+?\]\]/.test(n.inhalt)).length;
  if (lose >= 3) out.push({ typ: "luecke", icon: "🕸", titel: `${lose} Notizen ohne Verknüpfung`, detail: "Verbinde sie im Brain zu einem Netz", zielTab: "wissen", prio: 7 });

  // Budget: überschrittene/knappe Kategorien im laufenden Monat — nur wenn der Nutzer Budgets gesetzt hat.
  const budgetZeilen = budgetUebersicht(db, heute.slice(0, 7)).filter((z) => z.budget > 0);
  const ueber = budgetZeilen.filter((z) => z.prozent >= 100);
  const knapp = budgetZeilen.filter((z) => z.prozent >= 80 && z.prozent < 100);
  if (ueber.length) {
    out.push({ typ: "luecke", icon: "💸", titel: `Budget überschritten: ${ueber.length} Kategorie${ueber.length === 1 ? "" : "n"}`,
      detail: ueber.map((z) => `${z.kat} ${z.prozent} %`).slice(0, 3).join(" · "), zielTab: "budget", prio: 2 });
  } else if (knapp.length) {
    out.push({ typ: "luecke", icon: "⚠️", titel: `Budget fast erreicht: ${knapp.length} Kategorie${knapp.length === 1 ? "" : "n"}`,
      detail: knapp.map((z) => `${z.kat} ${z.prozent} %`).slice(0, 3).join(" · "), zielTab: "budget", prio: 5 });
  }

  // Inventar: Garantie läuft bald ab (≤60 Tage) — nutzt die bestehende InventarService-Logik.
  const garantie = baueUebersicht(db, new Date(`${heute}T00:00:00`)).garantieWarnungen;
  if (garantie.length) {
    out.push({ typ: "faellig", icon: "🛡", titel: `Garantie läuft bald ab: ${garantie.length} Gerät${garantie.length === 1 ? "" : "e"}`,
      detail: garantie.map((g) => `${g.name} (bis ${g.garantieBis})`).slice(0, 2).join(" · "), zielTab: "inventar", prio: 6 });
  }

  // Statistik: Streak/Level
  const gami = berechneGami(db);
  if (gami.streak > 0 || gami.xp > 0) out.push({ typ: "statistik", icon: "🔥", titel: `${gami.streak} Tage Lern-Streak · Level ${gami.level}`, detail: `${gami.xp} XP — ${gami.titel}`, zielTab: "learning", prio: 8 });

  // 🗓 Alltag-Quellen: Geburtstage, Reisen, Business, Content, Zukunft, Streak-Gefahr, Reconnect.
  out.push(...alltagEntdeckungen(db, heute));
  // ✨ Welle 3: 10 zusätzliche Insights (Wasser/Schlaf/Gewicht/Tagebuch/Ziel-Endspurt/
  // Buch/Einkauf/Erinnerung/Favoriten/Ausgaben).
  out.push(...mehrEntdeckungen(db, heute));
  // ✨ R2 Welle 3: 10 weitere Insights (Streak-Gefahr/Ausreißer/Nächte/frei/
  // verstaubt/Karten-Batch/Blutdruck/Monatsende/Erinnerungen morgen/Ziel ohne Frist).
  out.push(...mehrEntdeckungen2(db, heute));

  return out.sort((a, b) => a.prio - b.prio);
}

/** Wie baueEntdeckungen, aber ohne die heute verworfenen Insights (Welle 12).
 * baueEntdeckungen bleibt bewusst PURE (Tests) — der localStorage-Filter lebt nur hier. */
export function sichtbareEntdeckungen(db: DB, heute = iso(new Date())): Entdeckung[] {
  const verworfen = leseVerworfen(heute);
  // baueEntdeckungen bleibt PURE; die localStorage-Signale der neuen Bereiche
  // kommen hier dazu (Muster wie der Verworfen-Filter) und sind ebenso verwerfbar.
  return [...baueEntdeckungen(db, heute), ...neueBereichsSignale(heute)]
    .filter((e) => !verworfen.has(insightKey(e.typ, e.titel)))
    .sort((a, b) => a.prio - b.prio);
}
