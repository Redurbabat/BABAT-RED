import type { DB } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import { iso, fmtDate } from "../../../../utils/date";
import { calcBMI, istRehaAktiv, zielFaktor, WASSER_ZIEL_ML } from "./GesundheitService";
import { eintragHeute } from "../../wohl/services/WohlService";
import { calcStreak } from "../../../projects/gewohnheiten/services/GewohnheitenService";

/* ============================================================
 * ♡ RED Health OS — leitet ECHTE Health-Kennzahlen aus den
 * bestehenden lokalen Daten ab (Wasser, Schlaf, Gewicht, Blutdruck,
 * Gewohnheiten, Ziele). Keine Attrappen, keine Diagnose.
 * Prinzip wie LifeScore/CoreSnapshot: hier wird GERECHNET, eine
 * spätere KI (AI Coach) darf nur FORMULIEREN. Alles deterministisch.
 * ============================================================ */

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
// Wasser-Ziel: EINE Quelle in GesundheitService (war hier abweichend 3000)

/** Schlafdauer in Stunden aus Zubett-/Aufwach-Zeit (über Mitternacht). */
export function schlafStunden(einH: number, einM: number, aufH: number, aufM: number): number {
  let min = (aufH * 60 + aufM) - (einH * 60 + einM);
  if (min < 0) min += 1440;
  return Math.round((min / 60) * 10) / 10;
}

export interface HealthKarte {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  status: "Live" | "Info" | "Link";
  wert: string;      // aktueller echter Wert (oder "Offen")
  detail: string;    // erklärender Kontext aus echten Daten
  bullets: string[];
  tab: TabId;        // jede Karte hat ein echtes Ziel
}

export interface HealthOsStand {
  todayScore: number;
  waterScore: number;
  habitScore: number;
  sleepScore: number;
  recoveryMode: string;
  waterToday: number;
  briefing: string[];
  karten: HealthKarte[];
}

export function berechneHealthOs(db: DB): HealthOsStand {
  const heute = iso(new Date());
  const g = db.gesundheit;
  const habits = db.gewohnheiten || [];
  // Kur/Reha-Modus (500er #300): Ziele temporär reduziert (75 %)
  const reha = istRehaAktiv(db, heute);
  const wasserZiel = Math.round(WASSER_ZIEL_ML * zielFaktor(db, heute));

  // --- Wasser ---
  const waterToday = g.wasser.find((e) => e.date === heute)?.ml ?? 0;
  const letzte7 = [...g.wasser].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const wasserSchnitt = letzte7.length ? Math.round(letzte7.reduce((s, e) => s + e.ml, 0) / letzte7.length) : 0;
  const waterScore = clamp((waterToday / wasserZiel) * 100);

  // --- Schlaf ---
  const lastSleep = [...g.schlaf].sort((a, b) => b.date.localeCompare(a.date))[0];
  const sleepDur = lastSleep ? schlafStunden(lastSleep.einH, lastSleep.einM, lastSleep.aufH, lastSleep.aufM) : 0;
  const sleepScore = lastSleep ? clamp(Math.max(30, (lastSleep.qual / 5) * 100)) : 68;

  // --- Gewohnheiten / Challenges ---
  const habitsDone = habits.filter((h) => (h.checks || []).includes(heute)).length;
  const habitScore = habits.length ? clamp((habitsDone / habits.length) * 100) : 70;
  const besteStreak = habits.reduce((max, h) => Math.max(max, calcStreak(h)), 0);

  // --- Today Score & Recovery (transparent gemittelt) ---
  const todayScore = Math.round((waterScore + habitScore + sleepScore) / 3);
  const recoveryMode = reha
    ? "Pause oder leicht (Kur/Reha)"
    : todayScore >= 82 ? "Normal bis intensiv" : todayScore >= 62 ? "Leicht bis normal" : "Pause oder leicht";

  // --- Gewicht / BMI ---
  const lastWeight = [...g.gewicht].sort((a, b) => b.date.localeCompare(a.date))[0];
  const vorWeight = [...g.gewicht].sort((a, b) => b.date.localeCompare(a.date))[1];
  const bmi = lastWeight ? calcBMI(g.groesse || 0, lastWeight.kg) : null;
  const gewTrend = lastWeight && vorWeight ? Math.round((lastWeight.kg - vorWeight.kg) * 10) / 10 : null;

  // --- Blutdruck ---
  const lastBp = [...g.blutdruck].sort((a, b) => b.date.localeCompare(a.date))[0];

  // --- Ziele (Health-relevant = alle offenen) ---
  const offeneZiele = (db.ziele || []).filter((z) => !z.done);

  // Wohl-Check-in-Ritual (500er #285): 3-Fragen-Karte am Morgen
  const checkin = eintragHeute(db);

  const briefing = [
    ...(reha ? ["🌿 Kur/Reha-Modus aktiv — Ziele auf 75 % reduziert."] : []),
    `Wasser: ${waterToday} ml von ${wasserZiel} ml${wasserSchnitt ? ` (Ø ${wasserSchnitt} ml)` : ""}.`,
    lastSleep ? `Schlaf: ${sleepDur} h, Qualität ${lastSleep.qual}/5.` : "Schlaf: noch nicht erfasst.",
    `Gewohnheiten: ${habitsDone}/${habits.length || 0} heute${besteStreak ? `, beste Serie ${besteStreak} Tage` : ""}.`,
    `Empfehlung: ${recoveryMode}. Health-Daten bleiben privat.`,
  ];

  const karten: HealthKarte[] = [
    {
      id: "checkin", icon: "🌿", title: "Wohl-Check-in", subtitle: "3 Fragen am Morgen", status: "Live",
      wert: checkin ? "✓ erledigt" : "Offen",
      detail: checkin
        ? `Heute: Stimmung ${checkin.stimmung}/5 · Energie ${checkin.energie}/5`
        : "Stimmung, Energie, ein Satz — 30 Sekunden Morgen-Ritual.",
      bullets: [checkin ? "Heute schon eingecheckt" : "Wie ist die Stimmung?", checkin ? "Abends gern aktualisieren" : "Wie viel Energie?", "Bleibt privat (nie an KI)"],
      tab: "wohl",
    },
    {
      id: "hydration", icon: "💧", title: "Hydration", subtitle: "Wasser & Tagesziel", status: "Live",
      wert: `${waterToday} ml`, detail: `Ziel ${wasserZiel} ml${reha ? " (Reha)" : ""}${wasserSchnitt ? ` · Ø ${wasserSchnitt} ml (7 Tage)` : ""}`,
      bullets: [`Heute ${waterScore}% vom Ziel`, wasserSchnitt ? `Schnitt ${wasserSchnitt} ml` : "Noch keine Historie", "Im Gesundheit-Modul erfassen"],
      tab: "gesundheit",
    },
    {
      id: "sleep", icon: "😴", title: "Sleep", subtitle: "Schlaf & Erholung", status: "Live",
      wert: lastSleep ? `${sleepDur} h` : "Offen", detail: lastSleep ? `Qualität ${lastSleep.qual}/5 · ${fmtDate(lastSleep.date)}` : "noch kein Eintrag",
      bullets: [lastSleep ? `Dauer ${sleepDur} h` : "Schlaf eintragen", lastSleep ? `Qualität ${lastSleep.qual}/5` : "—", "Recovery-Signal für heute"],
      tab: "gesundheit",
    },
    {
      id: "biometrics", icon: "⚖️", title: "Biometrics", subtitle: "Gewicht & BMI", status: "Live",
      wert: lastWeight ? `${lastWeight.kg} kg` : "Offen",
      detail: bmi ? `BMI ${bmi.bmi} · ${bmi.kategorie}${gewTrend !== null ? ` · ${gewTrend > 0 ? "+" : ""}${gewTrend} kg` : ""}` : (lastWeight ? "Größe für BMI eintragen" : "noch kein Eintrag"),
      bullets: [lastWeight ? `Aktuell ${lastWeight.kg} kg` : "Gewicht eintragen", bmi ? `BMI ${bmi.bmi} (${bmi.kategorie})` : "BMI: Größe fehlt", gewTrend !== null ? `Trend ${gewTrend > 0 ? "+" : ""}${gewTrend} kg` : "Trend ab 2 Einträgen"],
      tab: "gesundheit",
    },
    {
      id: "recovery", icon: "◬", title: "Recovery", subtitle: "Belastungsempfehlung", status: "Info",
      wert: recoveryMode, detail: `Aus Wasser (${waterScore}), Schlaf (${sleepScore}) und Gewohnheiten (${habitScore}). Keine Diagnose.`,
      bullets: [`Today Score ${todayScore}`, `Empfehlung: ${recoveryMode}`, "Transparent berechnet"],
      tab: "gesundheit",
    },
    {
      id: "bloodpressure", icon: "🫀", title: "Blutdruck", subtitle: "Sys / Dia / Puls", status: "Live",
      wert: lastBp ? `${lastBp.sys}/${lastBp.dia}` : "Offen",
      detail: lastBp ? `Puls ${lastBp.puls} · ${fmtDate(lastBp.date)}` : "noch kein Eintrag",
      bullets: [lastBp ? `${lastBp.sys}/${lastBp.dia} mmHg` : "Blutdruck eintragen", lastBp ? `Puls ${lastBp.puls}` : "—", "Im Gesundheit-Modul"],
      tab: "gesundheit",
    },
    {
      id: "challenges", icon: "✓", title: "Challenges", subtitle: "Gewohnheiten & Serien", status: "Live",
      wert: `${habitsDone}/${habits.length || 0}`,
      detail: besteStreak ? `Beste Serie ${besteStreak} Tage · ${habitScore}% heute` : `${habitScore}% heute erledigt`,
      bullets: [`${habitsDone} von ${habits.length || 0} heute`, besteStreak ? `Längste Serie ${besteStreak} Tage` : "Serie starten", "100-Tage-Challenges als Gewohnheit"],
      tab: "gewohnheiten",
    },
    {
      id: "goals", icon: "◎", title: "Goals", subtitle: "Körper- & Fitnessziele", status: "Link",
      wert: `${offeneZiele.length}`, detail: offeneZiele.length ? `${offeneZiele.length} offene Ziele` : "keine offenen Ziele",
      bullets: ["Muskelaufbau / Fettverlust", "Ausdauer / Marathon", "Fortschritt im Zielsystem"],
      tab: "ziele",
    },
    {
      id: "analytics", icon: "▥", title: "Analytics", subtitle: "Charts & Reports", status: "Link",
      wert: "Statistik", detail: "Heatmaps, Monats- und Jahresbericht über deine Daten.",
      bullets: ["Heatmaps", "Monatsbericht", "Jahresbericht"],
      tab: "statistik",
    },
    {
      id: "coach", icon: "AI", title: "AI Coach", subtitle: "Trainer via RED Council", status: "Link",
      wert: "RED AI", detail: "Der Coach nutzt RED AI. Health-Daten gehen nur mit klarer Zustimmung an externe KI.",
      bullets: ["Motivation", "Tagesplan", "Recovery-Hinweis"],
      tab: "redai",
    },
    {
      id: "knowledge", icon: "□", title: "Knowledge", subtitle: "Health-Wissen im Brain", status: "Link",
      wert: "Brain", detail: "Trainingswissen, Rezepte und Regeln als Notizen mit Wikilinks.",
      bullets: ["Wikilinks", "Templates", "Quellen"],
      tab: "wissen",
    },
  ];

  return { todayScore, waterScore, habitScore, sleepScore, recoveryMode, waterToday, briefing, karten };
}
