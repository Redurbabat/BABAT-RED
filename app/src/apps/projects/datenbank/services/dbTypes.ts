import type { DB } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🗃 RED Datenbank — Typen des wiederverwendbaren Notion-artigen
 * DB-View-Toolkits (Team Alltagswerk).
 *
 * Eine Datei = eine Aufgabe (REGEL 10): NUR Typen + Palette-Konstanten,
 * keine Logik (die liegt in dbEngine.ts) und kein JSX. Die View-Ebene
 * (dbEngine + components) kennt KEINE konkrete DB — sie arbeitet auf
 * generischen Zeilen + Spalten-Deskriptoren. Erst die Sammlungs-Ebene
 * (collections.ts) bindet die echten DB-Arrays an.
 * ============================================================ */

/** Die vier Datenbank-Ansichten (Notion-artig). */
export type DbAnsichtTyp = "tabelle" | "board" | "galerie" | "kalender";

/** Eigenschaftstyp einer Spalte — steuert Format, Sortierung, Filter, Edit. */
export type DbSpaltenTyp =
  | "text"
  | "zahl"
  | "geld"
  | "datum"
  | "select"
  | "status"
  | "checkbox"
  | "tags"
  | "fortschritt" // 0–100, als Balken
  | "rating"; // 0–5, als Sterne

/** Eine Auswahl-Option (für select/status). Farbe optional (Statuspunkt). */
export interface DbOption {
  wert: string;
  label: string;
  farbe?: string;
}

/** Wie ein Feld im Schnell-Editor bearbeitet wird. */
export type DbEditTyp = "text" | "textarea" | "zahl" | "datum" | "select" | "checkbox";

/**
 * Eine Spalte/Eigenschaft. Generisch über den Zeilentyp T.
 * `wert` erlaubt abgeleitete Spalten (Notion-„Formula": z. B. Pipeline-Summe,
 * Garantie-Status) — Standard ist der gleichnamige Objekt-Schlüssel.
 */
export interface DbSpalte<T> {
  key: string;
  label: string;
  typ: DbSpaltenTyp;
  /** Rohwert der Zelle. Standard: (row as Record)[key]. */
  wert?: (row: T) => unknown;
  /** Auswahl-Optionen (select/status). */
  optionen?: DbOption[];
  align?: "left" | "right" | "center";
  /** Als Spalte in der Tabelle/CSV zeigen (Standard true). */
  tabelle?: boolean;
  /** Objekt-Schlüssel für den Schnell-Edit (nur wenn die Sammlung patchen kann). */
  editKey?: string;
  /** Wie editiert wird (Standard aus typ abgeleitet). */
  editTyp?: DbEditTyp;
  /** Kurzer Zusatz (Einheit/Hinweis), z. B. „CHF". */
  suffix?: string;
}

/** Aktiver Filter je Spalte („" = alle). */
export interface DbFilter {
  spalte: string;
  wert: string;
}

/** Sortierung nach einer Spalte. */
export interface DbSort {
  spalte: string;
  richtung: "asc" | "desc";
}

/** Persistierter Zustand einer Ansicht (localStorage je Sammlung). */
export interface DbAnsichtState {
  typ: DbAnsichtTyp;
  suche: string;
  filter: DbFilter[];
  sort: DbSort | null;
  /** Gruppieren nach Spalten-key („" = keine Gruppierung). */
  gruppe: string;
  /** Board-Statusspalte (key einer status/select-Spalte). */
  boardSpalte: string;
  /** Kalender-Datumsspalte (key einer datum-Spalte). */
  datumSpalte: string;
}

/** Ergebnis-Gruppe (Notion „Group by"). */
export interface DbGruppe<T> {
  key: string;
  label: string;
  farbe?: string;
  zeilen: T[];
}

/**
 * Eine Sammlung = ein Alltag-Datentyp als Datenbank. Bindet die echten
 * DB-Arrays über die bestehenden Services an (REGEL 6 — keine Duplikate).
 * Schreib-Operationen sind optional: fehlt `patch`, ist die Sammlung
 * read-only editierbar (Filter/Sortierung/CSV bleiben immer verfügbar).
 */
export interface DbSammlung<T> {
  id: string;
  label: string;
  icon: string;
  /** Objekt-Schlüssel mit der stabilen Zeilen-ID. */
  idKey: string;
  /** Spalte, die den Kartentitel liefert (Board/Galerie). */
  titelKey: string;
  spalten: DbSpalte<T>[];
  rows: (db: DB) => T[];
  /** Standard-Statusspalte fürs Board. */
  statusKey?: string;
  /** Standard-Datumsspalte für den Kalender. */
  datumKey?: string;
  /** Zielmodul für „Im Modul öffnen". */
  modulTab?: TabId;
  /** Kurzer Hilfetext (Leerzustand + Kopf). */
  hinweis?: string;
  /** Neue Zeile aus einem Titel anlegen. */
  neu?: (titel: string) => (db: DB) => void;
  /** Felder einer Zeile setzen (Schnell-Edit + Board-Verschieben + Toggle). */
  patch?: (id: string, patch: Record<string, unknown>) => (db: DB) => void;
  /** Zeile löschen. */
  loeschen?: (id: string) => (db: DB) => void;
}

/* — Palette (Graphit/Gold-Standard, RED Visual Standard §3). Semantische
 * Statusfarben behalten Rot/Amber/Grün; Gold markiert Priorität/Auswahl. — */
export const DB_GOLD = "#e0404d";
export const DB_STAHL = "#8fa5ae";
export const DB_GRUEN = "#3fb950";
export const DB_AMBER = "#d9a441";
export const DB_ROT = "#b5675f";
