import type { DB } from "../database/schema";
import { leseCeoConsent } from "./consent";

/* ============================================================
 * ⚙️ BABAT Kernel (lite) — Vision #1 des OS-Fahrplans.
 * Drei kleine, verbindende Bausteine — bewusst KEIN Framework:
 *
 * 1) EventBus: Module melden, was passiert (notiz.neu, buchung.neu …).
 *    Consumer: Automation Engine (Wenn→Dann), künftig Memory/Graph.
 *    emit() feuert per queueMicrotask NACH dem laufenden Store-Update —
 *    Handler dürfen also selbst dbStore.update() aufrufen, ohne in den
 *    gerade laufenden Mutator hineinzuschreiben.
 *
 * 2) Event-Verlauf: kleiner Ring-Puffer (nur im Speicher) — macht für
 *    UI und Debugging sichtbar, was zuletzt im System passiert ist.
 *
 * 3) Freigaben: verallgemeinert das consent.ts-Muster. Tresor und
 *    Tagebuch-Inhalte haben hier grundsätzlich KEINEN Schalter —
 *    es gibt keinen Codepfad, der sie herausgibt.
 * ============================================================ */

export type KernelEventName =
  | "notiz.neu"
  | "aufgabe.neu"
  | "dokument.neu"
  | "karte.gelernt"
  | "buchung.neu"
  | "tab.gewechselt"
  // Semantische Ereignisse (Odysseus-Idee #6) — für Schwellen-Regeln
  | "lernen.session.fertig"
  | "lexis.wort.falsch"
  | "finanz.budget.ueber"
  | "redmax.build.fertig";

export interface KernelEvent {
  name: KernelEventName;
  /** Menschenlesbares Detail (Titel/Betrag/…), max. ~80 Zeichen. */
  detail: string;
  zeit: string; // ISO-Zeitstempel
}

/** Beschreibungen für UI (Automation-Regeln, Event-Verlauf). */
export const KERNEL_EVENTS: Record<KernelEventName, { ico: string; label: string }> = {
  "notiz.neu": { ico: "□", label: "Neue Notiz angelegt" },
  "aufgabe.neu": { ico: "✓", label: "Neue Aufgabe erstellt" },
  "dokument.neu": { ico: "▧", label: "Dokument abgelegt" },
  "karte.gelernt": { ico: "▣", label: "Lernkarte bewertet" },
  "buchung.neu": { ico: "◫", label: "Finanz-Buchung erfasst" },
  "tab.gewechselt": { ico: "⌂", label: "Bereich gewechselt" },
  "lernen.session.fertig": { ico: "🎓", label: "Lern-Session beendet" },
  "lexis.wort.falsch": { ico: "🔤", label: "Vokabel falsch beantwortet" },
  "finanz.budget.ueber": { ico: "⚠️", label: "Budget überschritten" },
  "redmax.build.fertig": { ico: "🟥", label: "RED MAX: Build fertig" },
};

type Handler = (ev: KernelEvent) => void;
const handlers = new Map<KernelEventName | "*", Set<Handler>>();
const verlauf: KernelEvent[] = [];
const VERLAUF_MAX = 50;

/** Handler registrieren. "*" hört alle Events. Gibt die Abmelde-Funktion zurück. */
export function on(name: KernelEventName | "*", handler: Handler): () => void {
  if (!handlers.has(name)) handlers.set(name, new Set());
  handlers.get(name)!.add(handler);
  return () => handlers.get(name)?.delete(handler);
}

/** Event melden. Läuft entkoppelt (Microtask), Handler-Fehler bleiben lokal. */
export function emit(name: KernelEventName, detail = ""): void {
  const ev: KernelEvent = { name, detail: String(detail).slice(0, 80), zeit: new Date().toISOString() };
  verlauf.unshift(ev);
  if (verlauf.length > VERLAUF_MAX) verlauf.length = VERLAUF_MAX;
  queueMicrotask(() => {
    for (const h of [...(handlers.get(name) ?? []), ...(handlers.get("*") ?? [])]) {
      try { h(ev); } catch (e) { console.error(`Kernel-Handler für ${name} fehlgeschlagen:`, e); }
    }
  });
}

/** Die letzten Ereignisse (neueste zuerst) — nur In-Memory, nichts wird gespeichert. */
export function letzteEvents(): KernelEvent[] {
  return [...verlauf];
}

/* Debug-Handle für DevTools/Verifikation (read-only auf den Verlauf). */
declare global { interface Window { __redKernel?: { letzteEvents: typeof letzteEvents } } }
if (typeof window !== "undefined") window.__redKernel = { letzteEvents };

/* ===== Freigaben ===================================================== */

export type FreigabeId = "ki.finanzen" | "ki.gesundheit" | "automation.ki";

export const FREIGABEN: { id: FreigabeId; label: string; hinweis: string; standard: boolean }[] = [
  { id: "ki.finanzen", label: "KI darf Finanz-Aggregate sehen", hinweis: "Monatsbilanz für CEO/Analysen (wie bisher).", standard: true },
  { id: "ki.gesundheit", label: "KI darf Gesundheits-Aggregate sehen", hinweis: "Tageswerte Wasser/Schlaf/Gewicht.", standard: false },
  { id: "automation.ki", label: "Automation darf KI-Aktionen ausführen", hinweis: "Wenn→Dann-Regeln mit KI-Schritt (z. B. Zusammenfassen).", standard: false },
];

/** Freigabe lesen. ki.finanzen/ki.gesundheit delegieren an die bestehende
 * Consent-Matrix (eine Wahrheit, kein zweiter Schalter). */
export function hatFreigabe(db: DB, id: FreigabeId): boolean {
  if (id === "ki.finanzen") return leseCeoConsent(db).finanzen;
  if (id === "ki.gesundheit") return leseCeoConsent(db).gesundheit;
  const def = FREIGABEN.find((f) => f.id === id)?.standard ?? false;
  return db.settings.freigaben?.[id] ?? def;
}

/** Mutator: Freigabe setzen (ki.* landet in der Consent-Matrix). */
export function setzeFreigabe(id: FreigabeId, wert: boolean) {
  return (db: DB) => {
    if (id === "ki.finanzen" || id === "ki.gesundheit") {
      if (!db.redOs) return;
      db.redOs.ceoConsent = { finanzen: true, gesundheit: false, ...db.redOs.ceoConsent, [id === "ki.finanzen" ? "finanzen" : "gesundheit"]: wert };
      return;
    }
    if (!db.settings.freigaben) db.settings.freigaben = {};
    db.settings.freigaben[id] = wert;
  };
}
