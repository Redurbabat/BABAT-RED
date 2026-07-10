import type { BauteilDef, BauteilZustand, DrahtDef } from "../services/SchaltSimEngine";

/* ============================================================
 * ⚡ Schalt-Sim — Datentypen für Schaltungs-Definitionen.
 * Eine Schaltung = Bauteile + Drähte + Steuerungen + Lerninhalt.
 * ============================================================ */

export interface SchaltSteuerung {
  art: "regler" | "taste";
  label: string;
  ziel: string;                    // Bauteil-ID
  feld: keyof BauteilZustand;
  min?: number;
  max?: number;
  schritt?: number;
  einheit?: string;
  wert?: number | boolean;         // taste: setzt feld auf diesen Wert
}

/** Geführte Tutor-Lektion (Block 6): Was? Alltag? Prüfung? Merksatz. */
export interface SchaltLektion {
  was: string;
  alltag: string;
  pruefung: string;
  merksatz: string;
}

export interface SchaltungDef {
  id: string;
  titel: string;
  icon: string;
  gruppe: "basis" | "haus" | "gewerbe";
  schwierigkeit: 1 | 2 | 3;
  kurz: string;                    // Ein-Zeiler für die Liste
  ziel: string;                    // Aufgabe an den Azubi
  bauteile: BauteilDef[];
  draehte: DrahtDef[];
  breite: number;
  hoehe: number;
  steuerungen?: SchaltSteuerung[];
  lektion: SchaltLektion;
  infobox: string[];               // Prüfungs-Infobox (NIN/CH, 230/400 V, 50 Hz)
}

/** Kurzform-Helfer fürs Autorenformat (halten die Daten-Dateien lesbar). */
export const B = (id: string, typ: BauteilDef["typ"], x: number, y: number, extra: Partial<BauteilDef> = {}): BauteilDef =>
  ({ id, typ, x, y, ...extra });

export const D = (von: string, nach: string, farbe?: DrahtDef["farbe"], via?: [number, number][]): DrahtDef =>
  ({ von, nach, farbe, via });
