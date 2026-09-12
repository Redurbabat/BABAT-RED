import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 💡 RED Insight — eine konkrete nächste Handlung aus lokalen Daten.
 *
 * Die Regeln lesen ausschliesslich das, was ohnehin im Gerät liegt
 * (Termine, Aufgaben, Schlaf, Wasser). Kein Modellaufruf, kein
 * Netzwerk, keine privaten Bereiche (Tagebuch, Tresor, Intima).
 *
 * Der Dienst ist eine reine Funktion: gleiche Eingabe, gleiche
 * Ausgabe. Das macht ihn testbar und hält die Startseite frei von
 * Logik.
 * ============================================================ */

export interface InsightEvent {
  title: string;
  /** ISO-Zeitstempel des Beginns. */
  startsAt: string;
  endsAt?: string;
  allDay: boolean;
}

export interface InsightTask {
  title: string;
  priority: "high" | "medium" | "low";
  dueAt?: string;
}

export interface InsightInput {
  now: Date;
  events: readonly InsightEvent[];
  tasks: readonly InsightTask[];
  /** Schlafdauer der letzten Nacht in Stunden, null wenn unbekannt. */
  sleepHours: number | null;
  waterMl: number;
  waterGoalMl: number;
}

export interface InsightAction {
  label: string;
  tab: TabId;
}

export interface Insight {
  id: string;
  headline: string;
  detail: string;
  action?: InsightAction;
  tone: "ruhig" | "achtung";
}

/** Freies Zeitfenster in Minuten, ab dem ein Lern-/Fokusblock lohnt. */
const MIN_FENSTER_MIN = 35;
const TAGESENDE_STUNDE = 22;

function minuten(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function uhrzeit(minutenAmTag: number): string {
  const stunde = Math.floor(minutenAmTag / 60);
  const minute = Math.round(minutenAmTag % 60);
  return `${String(stunde).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Termine des Tages als Zeitfenster in Minuten; ganztägige zählen nicht. */
function belegteFenster(events: readonly InsightEvent[]): { von: number; bis: number }[] {
  return events
    .filter((event) => !event.allDay)
    .map((event) => {
      const start = new Date(event.startsAt);
      const ende = event.endsAt ? new Date(event.endsAt) : new Date(start.getTime() + 60 * 60 * 1_000);
      return { von: minuten(start), bis: Math.max(minuten(start) + 15, minuten(ende)) };
    })
    .sort((a, b) => a.von - b.von);
}

/** Erstes freies Fenster ab jetzt, das lang genug für einen Block ist. */
export function naechstesFreiesFenster(input: InsightInput): { von: number; bis: number } | null {
  const jetzt = minuten(input.now);
  const ende = TAGESENDE_STUNDE * 60;
  let cursor = Math.max(jetzt, 0);
  for (const fenster of belegteFenster(input.events)) {
    if (fenster.bis <= cursor) continue;
    if (fenster.von - cursor >= MIN_FENSTER_MIN) return { von: cursor, bis: fenster.von };
    cursor = Math.max(cursor, fenster.bis);
  }
  return ende - cursor >= MIN_FENSTER_MIN ? { von: cursor, bis: ende } : null;
}

function ueberfaellig(input: InsightInput): InsightTask[] {
  const heute = input.now.toISOString().slice(0, 10);
  return input.tasks.filter((task) => !!task.dueAt && task.dueAt.slice(0, 10) < heute);
}

function naechsterTermin(input: InsightInput): { event: InsightEvent; inMinuten: number } | null {
  const jetzt = minuten(input.now);
  const kommend = input.events
    .filter((event) => !event.allDay)
    .map((event) => ({ event, start: minuten(new Date(event.startsAt)) }))
    .filter((eintrag) => eintrag.start >= jetzt)
    .sort((a, b) => a.start - b.start)[0];
  return kommend ? { event: kommend.event, inMinuten: kommend.start - jetzt } : null;
}

/**
 * Wählt den Hinweis mit der höchsten Dringlichkeit. Die Reihenfolge ist
 * bewusst fest: Verpasstes vor Anstehendem vor Gelegenheit vor Erholung.
 */
export function redInsight(input: InsightInput): Insight {
  const verspaetet = ueberfaellig(input);
  if (verspaetet.length > 0) {
    return {
      id: "ueberfaellig",
      headline: `${verspaetet.length} ${verspaetet.length === 1 ? "Aufgabe ist" : "Aufgaben sind"} überfällig`,
      detail: `Die älteste ist „${verspaetet[0]!.title}“. Erledige sie zuerst, bevor neue Aufgaben dazukommen.`,
      action: { label: "Aufgaben öffnen", tab: "fokus" },
      tone: "achtung",
    };
  }

  const termin = naechsterTermin(input);
  if (termin && termin.inMinuten <= 90) {
    return {
      id: "naechster-termin",
      headline: termin.inMinuten <= 5 ? `Jetzt: ${termin.event.title}` : `In ${termin.inMinuten} Minuten: ${termin.event.title}`,
      detail: `Beginn um ${uhrzeit(minuten(new Date(termin.event.startsAt)))}. Schliesse vorher ab, was offen ist.`,
      action: { label: "Kalender öffnen", tab: "kalender" },
      tone: "achtung",
    };
  }

  const wichtig = input.tasks.find((task) => task.priority === "high") ?? input.tasks[0];
  const fenster = naechstesFreiesFenster(input);
  if (wichtig && fenster) {
    return {
      id: "fokusfenster",
      headline: `Zwischen ${uhrzeit(fenster.von)} und ${uhrzeit(fenster.bis)} hast du keinen Termin`,
      detail: `Genug Zeit für „${wichtig.title}“. Ein Block von ${MIN_FENSTER_MIN} Minuten bringt dich heute am weitesten.`,
      action: { label: `${MIN_FENSTER_MIN}-Minuten-Block starten`, tab: "fokus" },
      tone: "ruhig",
    };
  }

  if (input.sleepHours !== null && input.sleepHours < 7) {
    return {
      id: "schlaf",
      headline: `Nur ${input.sleepHours.toFixed(1)} Stunden Schlaf`,
      detail: "Halte den Tagesplan heute etwas ruhiger und plane eine bewusste Pause ein.",
      action: { label: "Recovery öffnen", tab: "wohl" },
      tone: "achtung",
    };
  }

  if (input.waterMl < input.waterGoalMl && input.now.getHours() >= 12) {
    const fehlt = input.waterGoalMl - input.waterMl;
    return {
      id: "wasser",
      headline: `Noch ${(fehlt / 1_000).toFixed(1)} Liter bis zum Trinkziel`,
      detail: `Bisher ${(input.waterMl / 1_000).toFixed(1)} von ${(input.waterGoalMl / 1_000).toFixed(1)} Litern. Ein Glas jetzt hält den Rückstand klein.`,
      action: { label: "Wasser eintragen", tab: "gesundheit" },
      tone: "ruhig",
    };
  }

  if (termin) {
    return {
      id: "tagesplan",
      headline: `Nächster Termin um ${uhrzeit(minuten(new Date(termin.event.startsAt)))}`,
      detail: `„${termin.event.title}“ steht noch an. Bis dahin ist der Tag frei.`,
      action: { label: "Kalender öffnen", tab: "kalender" },
      tone: "ruhig",
    };
  }

  return {
    id: "frei",
    headline: "Heute ist nichts Dringendes offen",
    detail: "Kein überfälliger Punkt, kein enger Termin. Ein bewusst gesetzter Fokusblock bringt dich jetzt weiter.",
    action: { label: "Fokus öffnen", tab: "fokus" },
    tone: "ruhig",
  };
}
