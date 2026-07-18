import type { PathSchritt, PathTyp } from "./PathService";

/* ============================================================
 * RED Path — Zusammenfassung der Tages-Session (reine Ableitung).
 *
 * Leitet aus einem bereits gebauten Plan (baueTagesplan) ergänzende
 * Kennzahlen ab: eine grobe Zeitschätzung fürs Zeitbudget, eine
 * lesbare Dauer-Formatierung und einen begründeten Motivations-Satz.
 * Dupliziert weder baueTagesplan noch pathStatus — arbeitet nur auf
 * dem fertigen Plan. Kein neuer Speicher, kein Schema.
 * ============================================================ */

/** Grund-Aufwand je Schritt-Typ in Minuten (Einstieg/Fixanteil). */
export const PATH_BASIS_MIN: Record<PathTyp, number> = {
  pruefung: 5, // Coach öffnen, Kontext holen
  recall: 1,
  fach: 15, // Fach-Block ohne Karten-Zählung
  lexis: 1,
  graph: 8, // ein neuer Netz-Baustein
};

/** Zusatz-Aufwand je gezählter Aufgabe (Karte/Vokabel) in Minuten. */
export const PATH_PRO_ITEM_MIN: Record<PathTyp, number> = {
  pruefung: 0.5,
  recall: 0.5,
  fach: 0, // hat keine anzahl
  lexis: 0.5,
  graph: 0, // hat keine anzahl
};

/**
 * Grobe Gesamtdauer der Session in ganzen Minuten (gerundet).
 * Basis-Aufwand je Schritt + pro gezählter Aufgabe. Leerer Plan → 0.
 */
export function schaetzeDauerMin(plan: PathSchritt[]): number {
  const total = plan.reduce(
    (s, x) => s + PATH_BASIS_MIN[x.typ] + (x.anzahl ?? 0) * PATH_PRO_ITEM_MIN[x.typ],
    0,
  );
  return Math.round(total);
}

/** Minuten menschenlesbar: "0 Min", "21 Min", "1 Std", "1 Std 15 Min". */
export function formatiereDauer(min: number): string {
  if (min <= 0) return "0 Min";
  if (min < 60) return `${min} Min`;
  const h = Math.floor(min / 60);
  const rest = min % 60;
  return rest > 0 ? `${h} Std ${rest} Min` : `${h} Std`;
}

/**
 * Ein begründeter Motivations-Satz, abgeleitet aus dem Plan-Inhalt.
 * Eine nahe Prüfung (prio 0 = in ≤ 7 Tagen) gewinnt; sonst nach Umfang.
 */
export function pathMotivation(plan: PathSchritt[]): string {
  if (plan.length === 0) return "Alles erledigt für heute. 🎉";
  const dringend = plan.some((s) => s.typ === "pruefung" && s.prio === 0);
  if (dringend) return "Eine Prüfung steht nah — heute zählt jeder Schritt. 💪";
  if (plan.length >= 4) return "Voller Plan — ein Schritt nach dem anderen, du schaffst das. 🚀";
  if (plan.length === 1) return "Nur eine Sache heute — schnell erledigt. ✨";
  return "Ein überschaubarer Plan — leg los, solange der Kopf frisch ist. 🌱";
}
