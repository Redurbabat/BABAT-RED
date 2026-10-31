export interface Gewohnheit {
  id: string;
  name: string;
  ico: string;
  checks: string[];
  /* 📅 Aktive Wochentage (500er #352, additiv): getDay()-Werte 0=So…6=Sa.
   * Leer/undefined = täglich. Inaktive Tage brechen die Streak NICHT. */
  tage?: number[];
  /* ⏭ 500er #354: bewusst übersprungene Tage (krank/Reise …) — Streak-fair,
   * zählen weder als Erfolg noch als Riss. */
  skips?: { datum: string; grund: string }[];
}

export interface Milestone {
  txt: string;
  done: boolean;
}

export interface Ziel {
  id: string;
  txt: string;
  kat: string;
  frist: string | null;
  pct: number;
  milestones: Milestone[];
  done: boolean;
  date: string;
  /** 500er #357 — „Warum will ich das?" (Motivation bei Durchhängern, additiv). */
  warum?: string;
  /* 🗄 500er #375: archiviert mit Abschluss-Notiz (Learnings) — statt löschen. */
  archiviert?: boolean;
  abschlussNotiz?: string;
}

export interface Buch {
  id: string;
  titel: string;
  autor: string;
  status: "liste" | "lesen" | "gelesen";
  seiten: number;
  bew: number;
  notiz: string;
  date: string;
}

export interface EinkaufItem {
  id: string;
  name: string;
  menge: string;
  kat: string;
  done: boolean;
}

export interface Kontakt {
  id: string;
  name: string;
  ico: string;
  tel: string;
  email: string;
  geb: string;
  gruppe: string;
  notiz: string;
  /** 500er #338: wann zuletzt gemeldet (ISO-Datum, additiv). */
  zuletztGemeldet?: string;
}

export interface NotfallKontakt {
  id: string;
  name: string;
  tel: string;
  rel: string;
  note: string;
}

export interface TagebuchEintrag {
  id: string;
  date: string;
  mood: string;
  text: string;
  dank: string;
}

export interface Rezept {
  id: string;
  name: string;
  kat: string;
  port: string;
  zeit: string;
  zutaten: string;
  anleitung: string;
}

/** 🗂 500er #337 (team/apps): Kanban-Karte für das RED Projekte-Board. */
export interface BoardKarte {
  id: string;
  titel: string;
  spalte: "idee" | "laufend" | "wartet" | "fertig";
  notiz?: string;
}

/** 🚗 Eine Fahrt im Fahrtenbuch (Blueprint SPC-010, ohne KI). */
export interface Fahrt {
  id: string;
  datum: string;   // ISO
  km: number;      // gefahrene km
  zweck: string;   // z. B. Baustelle Basel
  privat: boolean; // privat vs. geschäftlich
}

/** 🎥 Eine Content-Idee/geplanter Beitrag (Blueprint SPC-014, ohne KI). */
export interface ContentIdee {
  id: string;
  titel: string;
  plattform: string;   // YouTube/TikTok/Instagram/Blog …
  status: "idee" | "geplant" | "produziert" | "veroeffentlicht";
  datum: string;       // geplantes ISO-Datum oder ""
  notiz: string;
}

/** 💼 Ein Kunde/Lead im CRM (Blueprint SPC-013, ohne KI). */
export interface Kunde {
  id: string;
  name: string;
  firma: string;
  email: string;
  tel: string;
  status: "lead" | "aktiv" | "inaktiv";
  notiz: string;
  angebote: { id: string; titel: string; betrag: number; status: "offen" | "angenommen" | "abgelehnt" }[];
}

/** ✈️ Eine Reise (Blueprint SPC-016, ohne KI). */
export interface Reise {
  id: string;
  titel: string;
  ziel: string;          // Ort/Land
  von: string;           // ISO-Datum oder ""
  bis: string;           // ISO-Datum oder ""
  budget: number;        // CHF, 0 = kein Budget
  ausgaben: { id: string; label: string; betrag: number }[];
  checkliste: { txt: string; done: boolean }[];
  journal: { datum: string; text: string }[];
}

/** 📦 Ein Gegenstand im Haushaltsinventar (Blueprint SPC-009). */
export interface InventarItem {
  id: string;
  name: string;
  kategorie: string;      // z. B. Elektronik, Werkzeug, Möbel
  ort: string;            // Lagerort/Raum
  wert: number;           // CHF
  gekauft: string;        // ISO-Datum oder ""
  garantieBis: string;    // ISO-Datum oder ""
  seriennummer: string;
  notiz: string;
  /** 500er #326: Foto als reiner Link (kein Upload — Datenschutz/Speicher). */
  fotoUrl?: string;
}

export interface AutoEintrag {
  id: string;
  typ: "tanken" | "service" | "versicherung" | "sonstiges";
  datum: string;
  kmStand: number;
  kosten: number;
  liter: number;
  notiz: string;
}

export interface Erinnerung {
  id: string;
  text: string;
  zeit: number;
  repeat: "einmal" | "taeglich" | "woechentlich";
  erledigt: boolean;
}

export interface KalenderEvent {
  id: string;
  title: string;
  date: string;
  endDate: string;
  time: string;
  endTime: string;
  ort: string;
  catId: string;
  recur: "none" | "daily" | "weekly" | "monthly" | "yearly";
  recurUntil: string;
  note: string;
  prio?: "hoch" | "mittel" | "niedrig" | ""; // Notion-Select-Eigenschaft (optional, additiv)
  erledigt?: boolean; // Notion-Checkbox-Eigenschaft (optional, additiv)
  checklist?: { id: string; text: string; done: boolean }[]; // Notion-Subtasks (optional, additiv)
  farbe?: string;
  status?: "erledigt" | "verpasst";
  ausnahmen?: string[]; // ausgelassene lokale Vorkommen, Serie bleibt erhalten
  url?: string;
}

export interface BaustelleEintrag {
  id: string;
  typ: "arbeit" | "krank" | "urlaub" | "feiertag";
  datum: string;
  start: string;
  ende: string;
  pause: number;
  baustelleId: string;
  km: number;
  spesen: number;
  wetter: string;
  taetigkeit: string;
}

/** 🧱 500er #343 (team/apps): Material-Posten je Baustelle. */
export interface MaterialPosten {
  id: string;
  baustelleId: string;
  name: string;
  menge: string; // frei, z. B. "25 m" oder "3 Stk"
  erledigt: boolean;
}

export interface TodoEintrag {
  id: string;
  text: string;
  done: boolean;
  prio: "hoch" | "mittel" | "niedrig";
}

export interface UrlaubsTage {
  gesamt: number;
  genommen: number;
}

export interface AutoTrackingFahrzeug {
  name: string;
  kennzeichen: string;
  km: number;
}

export interface AutoTracking {
  eintraege: AutoEintrag[];
  fahrzeug: AutoTrackingFahrzeug;
}

export interface GlobalTimer {
  aktiv: boolean;
  sek: number;
  label: string;
}
