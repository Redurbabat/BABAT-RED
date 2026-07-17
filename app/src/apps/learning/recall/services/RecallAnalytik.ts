/* ============================================================
 * 📈 Recall-Analytik — abgeleitete Kennzahlen über der bestehenden FSRS-Schicht
 * (effektiveStabilitaet / recallWahrscheinlichkeit / fsrsFaellige). Reine,
 * deterministische Funktionen ohne Speicher → testbar. Kein Duplikat der
 * Scheduler-Logik, nur Auswertung.
 * ============================================================ */
import type { Flashcard } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { effektiveStabilitaet, recallWahrscheinlichkeit, fsrsFaellige } from "./FsrsService";

/** Ganztage zwischen zwei date-only-Strings (b − a), UTC-Anker → TZ-sicher. */
function tageDiff(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);
}

/** Datum-String + n Tage (UTC-Anker, gibt YYYY-MM-DD). */
function plusTage(isoStr: string, n: number): string {
  const d = new Date(isoStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Fälligkeitsdatum einer Karte: FSRS zuerst, sonst SM-2, sonst heute (nie geübt = jetzt fällig). */
function faelligDatum(k: Flashcard, heute: string): string {
  return k.fsrsFaellig ?? k.srsFaellig ?? heute;
}

/* ---------- Workload-Vorschau ---------- */

/** Fällige Karten je Tag über den Horizont (Überfällige & Nie-Geübte auf Tag 0). */
export function workloadVorschau(karten: Flashcard[], heute = iso(new Date()), tage = 7): { datum: string; faellig: number }[] {
  const out = Array.from({ length: Math.max(1, tage) }, (_, i) => ({ datum: plusTage(heute, i), faellig: 0 }));
  for (const k of karten) {
    let due = faelligDatum(k, heute);
    if (due < heute) due = heute; // überfällig → heute
    const idx = tageDiff(heute, due);
    if (idx >= 0 && idx < out.length) out[idx].faellig++;
  }
  return out;
}

/** Empfohlene Karten/Tag, um Rückstand + Fällige der nächsten `tage` Tage
 * gleichmäßig abzuarbeiten (Rundung auf, mind. 0). */
export function empfohleneTagesmenge(karten: Flashcard[], heute = iso(new Date()), tage = 7): number {
  const gesamt = workloadVorschau(karten, heute, tage).reduce((s, d) => s + d.faellig, 0);
  return Math.ceil(gesamt / Math.max(1, tage));
}

/* ---------- Mastery-Verteilung ---------- */

export type MasteryStufe = "neu" | "lernend" | "jung" | "reif" | "gefestigt";

export const MASTERY_LABEL: Record<MasteryStufe, string> = {
  neu: "Neu", lernend: "Lernend", jung: "Jung", reif: "Reif", gefestigt: "Gefestigt",
};

/** Reifegrad einer Karte anhand der effektiven Stabilität (Tage). */
export function masteryStufe(k: Flashcard): MasteryStufe {
  if (!(k.fsrsWdh ?? 0) && !(k.srsWdh ?? 0)) return "neu";
  const s = effektiveStabilitaet(k);
  if (s < 7) return "lernend";
  if (s < 21) return "jung";
  if (s < 100) return "reif";
  return "gefestigt";
}

/** Verteilung aller Karten über die Reifegrade. */
export function masteryVerteilung(karten: Flashcard[]): Record<MasteryStufe, number> {
  const v: Record<MasteryStufe, number> = { neu: 0, lernend: 0, jung: 0, reif: 0, gefestigt: 0 };
  for (const k of karten) v[masteryStufe(k)]++;
  return v;
}

/* ---------- Fach-Aufschlüsselung ---------- */

/** Recall-Kennzahlen je Fach (gesamt/fällig/Ø-Recall %), absteigend nach fällig. */
export function recallProFach(karten: Flashcard[], heute = new Date()): { fachId: string; gesamt: number; faellig: number; oRecall: number }[] {
  const heuteIso = iso(heute);
  const map = new Map<string, Flashcard[]>();
  for (const k of karten) (map.get(k.fachId) ?? map.set(k.fachId, []).get(k.fachId)!).push(k);
  return [...map.entries()].map(([fachId, ks]) => {
    const geuebt = ks.filter((k) => (k.fsrsWdh ?? 0) > 0 || (k.srsWdh ?? 0) > 0);
    const oRecall = geuebt.length ? Math.round((geuebt.reduce((s, k) => s + recallWahrscheinlichkeit(k, heute), 0) / geuebt.length) * 100) : 0;
    return { fachId, gesamt: ks.length, faellig: fsrsFaellige(ks, heuteIso).length, oRecall };
  }).sort((a, b) => b.faellig - a.faellig);
}

/* ---------- Retentions-Prognose ---------- */

/** Ø Recall (%) über geübte Karten an einem gegebenen Datum. */
export function oRecallAn(karten: Flashcard[], datum: Date): number {
  const geuebt = karten.filter((k) => (k.fsrsWdh ?? 0) > 0 || (k.srsWdh ?? 0) > 0);
  if (!geuebt.length) return 0;
  return Math.round((geuebt.reduce((s, k) => s + recallWahrscheinlichkeit(k, datum), 0) / geuebt.length) * 100);
}

/** Retention jetzt vs. in `tage` Tagen ohne Wiederholung (zeigt Verfall). */
export function prognoseRetention(karten: Flashcard[], heute = new Date(), tage = 7): { jetzt: number; spaeter: number; tage: number } {
  const spaeterDatum = new Date(heute);
  spaeterDatum.setDate(spaeterDatum.getDate() + tage);
  return { jetzt: oRecallAn(karten, heute), spaeter: oRecallAn(karten, spaeterDatum), tage };
}

/* ---------- Vergessenskurve & schwache Karten ---------- */

/** Erinnerungs-Wahrscheinlichkeit (%) einer Karte über die nächsten `tage` Tage. */
export function vergessenskurve(karte: Flashcard, tage = 30, heute = new Date()): { tag: number; prozent: number }[] {
  return Array.from({ length: Math.max(1, tage) + 1 }, (_, t) => {
    const d = new Date(heute);
    d.setDate(d.getDate() + t);
    return { tag: t, prozent: Math.round(recallWahrscheinlichkeit(karte, d) * 100) };
  });
}

/** Geübte Karten mit Recall unter der Schwelle, dringlichste zuerst. */
export function schwacheKarten(karten: Flashcard[], heute = new Date(), schwelle = 0.7): { karte: Flashcard; recall: number }[] {
  return karten
    .filter((k) => (k.fsrsWdh ?? 0) > 0 || (k.srsWdh ?? 0) > 0)
    .map((karte) => ({ karte, recall: recallWahrscheinlichkeit(karte, heute) }))
    .filter((x) => x.recall < schwelle)
    .sort((a, b) => a.recall - b.recall);
}
