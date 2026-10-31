/** 🏋️ RED Gym: EIN geloggter Trainingssatz-Block (Übung × Gewicht × Wdh × Sätze). */
export interface GymLog {
  id: string;
  datum: string;      // ISO-Tag (lokal)
  uebungId: string;   // Referenz auf den Code-Katalog (data/uebungen.ts)
  gewicht: number;    // kg (0 = Körpergewicht)
  wdh: number;
  /** ⚠️ Das Live-Training loggt JEDEN Satz einzeln (saetze = 1); nur der
   * manuelle Verlauf-Tab schreibt Blöcke > 1. Auswertungen multiplizieren
   * gewicht × wdh × saetze — nie zusätzlich mit einer Satz-Annahme. */
  saetze: number;
  /** Geführte Einheit (G1, additiv): gruppiert Sätze einer Session. Alt-Logs haben das Feld nicht. */
  sessionId?: string;
  /** Plan, aus dem die Einheit gestartet wurde (Referenz auf data/trainingsplaene.ts). */
  planId?: string;
}

/** 🏋️ RED Gym — Zustand unter redOs.gym (additiv, selbstheilend im GymService). */
export interface GymState {
  logs: GymLog[];
  /** 🔁 Datumsfreie Trainings-Rotation (G4): Position rückt NUR beim Abschluss
   * einer Einheit vor — nie durch Zeitablauf. Pause ⇒ dieselbe Einheit wartet. */
  rotation?: { reihenfolge: string[]; position: number };
  /** Trainings-Einheiten-Ziel pro Woche (Default 5). */
  wochenZiel?: number;
}

/* ===== ❤️ RED Intima (18+ Bildung — privat) ===== */
export interface IntimaReflexion {
  id: string;
  datum: string;   // ISO
  frage: string;   // Reflexionsfrage/Kontext
  text: string;    // private Antwort des Nutzers
}
export interface IntimaState {
  /** Einmalige Volljährigkeits-Bestätigung (18+). */
  bestaetigt?: boolean;
  /** Gelesene Artikel je Artikel-ID. */
  gelesen?: string[];
  /** Abgeleitete/gesammelte XP im Bereich. */
  xp?: number;
  /** Beste Quiz-Ergebnisse je Thema (Prozent). */
  quiz?: Record<string, number>;
  /** Private Reflexionen (Beziehungskompass) — bleiben lokal, KI-tabu. */
  reflexionen?: IntimaReflexion[];
}

export interface GewichtEintrag {
  id: string;
  date: string;
  kg: number;
}

export interface SchlafEintrag {
  id: string;
  date: string;
  ein: string;
  auf: string;
  einH: number;
  einM: number;
  aufH: number;
  aufM: number;
  qual: number;
}

export interface BlutdruckEintrag {
  id: string;
  date: string;
  sys: number;
  dia: number;
  puls: number;
}

export interface WasserEintrag {
  date: string;
  ml: number;
}

/** 💊 500er #280: Medikament mit Vorrat (Stück) und Tagesbedarf. */
export interface Medikament {
  id: string;
  name: string;
  dosis: string;   // z. B. "1-0-1" oder "400 mg"
  vorrat: number;  // Stück auf Lager
  proTag: number;  // Verbrauch pro Tag (für „reicht bis")
}

/** 🤒 500er #281: Symptom-Tagebuch — Chips pro Tag (1 Eintrag/Tag). */
export interface SymptomEintrag {
  date: string;
  tags: string[];
}

/** 🩺 500er #286: Impf-/Arzttermine-Liste — einfache Vorsorge-Liste. */
export interface ArztTermin {
  id: string;
  datum: string;
  art: string; // z. B. "Zahnarzt", "Impfung Tetanus"
  notiz?: string;
  erledigt?: boolean;
}

export interface Gesundheit {
  gewicht: GewichtEintrag[];
  schlaf: SchlafEintrag[];
  blutdruck: BlutdruckEintrag[];
  wasser: WasserEintrag[];
  /* 💊 500er #280: typisiert (war unknown[]) — Vorrat-Zähler + „reicht bis". */
  medikamente?: Medikament[];
  gewichtZiel?: number | null;
  groesse?: number;
  /* 🚶 Manuell erfasste Schritte je Tag (500er #297, additiv) — Trend
   * reicht, kein Sensor/Bluetooth (bewusst abgelehnt, Web-BT instabil). */
  schritte?: { date: string; n: number }[];
  /* 🤒/🩺 Team-Apps-Integration (500er #281/#286, additiv, selbstheilend). */
  symptome?: SymptomEintrag[];
  arztTermine?: ArztTermin[];
}
