import type { DB } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import { iso } from "../../../../utils/date";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import { berechneLifeScore } from "../../lifescore/services/LifeScoreService";
import { computeHome, timeline, type TimelineItem } from "../../home/services/HomeService";

export type NexusMissionKind = "learning" | "planning" | "brain" | "system";

export interface NexusMission {
  kind: NexusMissionKind;
  eyebrow: string;
  title: string;
  detail: string;
  action: string;
  tab: TabId;
}

export interface NexusMetrics {
  dueCards: number;
  overdueHomework: number;
  openHomework: number;
  eventsToday: number;
  openTodos: number;
  notes: number;
}

export interface NexusTimelineEntry extends TimelineItem {
  date: string;
}

export interface NexusSnapshot {
  metrics: NexusMetrics;
  mission: NexusMission;
  lifeScore: number | null;
  activeLifeAreas: number;
  totalLifeAreas: number;
  gradeAverage: number | null;
  monthlyBalance: number;
  noteCount: number;
  notesChangedToday: number;
  habitsDone: number;
  habitsTotal: number;
  upcoming: NexusTimelineEntry[];
}

export function chooseNexusMission(metrics: NexusMetrics): NexusMission {
  if (metrics.dueCards > 0) {
    return {
      kind: "learning",
      eyebrow: "Recall bereit",
      title: `${metrics.dueCards} Lernkarte${metrics.dueCards === 1 ? "" : "n"} festigen`,
      detail: "Eine kurze Wiederholung bringt heute den größten Lernhebel.",
      action: "Session starten",
      tab: "recall",
    };
  }

  if (metrics.overdueHomework > 0) {
    return {
      kind: "planning",
      eyebrow: "Priorität heute",
      title: `${metrics.overdueHomework} überfällige Aufgabe${metrics.overdueHomework === 1 ? "" : "n"} klären`,
      detail: "RED führt dich direkt zur Schule, ohne Umweg durch weitere Ansichten.",
      action: "Aufgaben öffnen",
      tab: "schule",
    };
  }

  if (metrics.eventsToday > 0) {
    return {
      kind: "planning",
      eyebrow: "Nächster Takt",
      title: `${metrics.eventsToday} Termin${metrics.eventsToday === 1 ? "" : "e"} heute`,
      detail: "Prüfe den Tagesablauf und schaffe vor dem nächsten Termin klare Zeit.",
      action: "Tag ansehen",
      tab: "kalender",
    };
  }

  if (metrics.openTodos > 0 || metrics.openHomework > 0) {
    const open = metrics.openTodos + metrics.openHomework;
    return {
      kind: "planning",
      eyebrow: "Fokus setzen",
      title: `${open} offene Sache${open === 1 ? "" : "n"} ordnen`,
      detail: "Wähle eine Aufgabe als Tagesfokus; der Rest darf bewusst warten.",
      action: "Planung öffnen",
      tab: "planung",
    };
  }

  if (metrics.notes === 0) {
    return {
      kind: "brain",
      eyebrow: "Brain aufbauen",
      title: "Den ersten Gedanken sichern",
      detail: "Eine verknüpfte Notiz ist der Anfang deines persönlichen Wissensnetzes.",
      action: "Notiz erstellen",
      tab: "wissen",
    };
  }

  return {
    kind: "system",
    eyebrow: "System frei",
    title: "Raum für den wichtigsten Schritt",
    detail: "Es brennt nichts. Nutze die freie Kapazität für Lernen, Brain oder dein wichtigstes Projekt.",
    action: "Kompass öffnen",
    tab: "kompass",
  };
}

export function buildNexusSnapshot(db: DB, now = new Date()): NexusSnapshot {
  const home = computeHome(db);
  const today = iso(now);
  const notes = (db.redOs?.notizen ?? []).filter((note) => !note.vorlage);
  const metrics: NexusMetrics = {
    dueCards: fsrsFaellige(db.flashcards ?? []).length,
    overdueHomework: home.hausaufgaben.filter((item) => item.ueberfaellig).length,
    openHomework: home.hausaufgaben.length,
    eventsToday: home.upcoming.filter((item) => item.date === today).length,
    openTodos: home.offeneTodos,
    notes: notes.length,
  };
  const life = berechneLifeScore(db, now);
  const upcoming = timeline(db, 7)
    .flatMap((day) => day.items.map((item) => ({ ...item, date: day.date })))
    .slice(0, 5);

  return {
    metrics,
    mission: chooseNexusMission(metrics),
    lifeScore: life.score,
    activeLifeAreas: life.aktiv,
    totalLifeAreas: life.gesamt,
    gradeAverage: home.avgNote || null,
    monthlyBalance: home.monat.bilanz,
    noteCount: notes.length,
    notesChangedToday: notes.filter((note) => {
      const changed = new Date(note.geaendert);
      return !Number.isNaN(changed.getTime()) && iso(changed) === today;
    }).length,
    habitsDone: home.habitsDone,
    habitsTotal: home.habitsTotal,
    upcoming,
  };
}
