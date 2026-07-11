import type { TabId } from "../../../app/redOsSpaces";
import type { SzeneForm } from "./formGeometrie";

/* ============================================================
 * 🧩 RED Explorer-Engine — gemeinsames Szenen-Datenmodell.
 * Jede „3D-Welt" liefert ein SzeneModell; die Engine (Szene3D) rendert es
 * als drehbaren, zoombaren Pseudo-3D-Explorer mit Schichten & Hotspots.
 * Rein schematisch/lehrreich (Canvas 2D, kein three.js).
 * ============================================================ */

export interface SzeneSchicht {
  id: string;
  label: string;
  farbe?: string;
}

export interface SzeneFakt { label: string; wert: string }

export interface SzeneInhalt {
  /** Beschreibungstext (einfaches Markdown-ähnliches Rohtext). */
  text?: string;
  /** Kurze Fakten-Zeilen im Panel. */
  fakten?: SzeneFakt[];
  /** Wenn gesetzt (auch null = alle Fächer): eingebettetes Mini-Quiz aus
   *  den eigenen Karteikarten (baueQuiz). */
  quizFachId?: string | null;
  /** „Öffnen →" springt in einen echten Bereich. */
  sprung?: TabId;
}

export interface SzeneTeil {
  id: string;
  label: string;
  /** Position im Raum, jeweils ca. -1..1. */
  pos: { x: number; y: number; z: number };
  farbe: string;
  schichtId: string;
  /** relative Knotengröße (Default 1) — Fallback-Punktgröße ohne Form. */
  groesse?: number;
  /** Echter 3D-Körper (Box/Zylinder/Kugel) statt schwebendem Punkt. */
  form?: SzeneForm;
  /** Hotspot-Position (0..100 %) auf der Bild-Illustration (Bild-Modus). */
  bild?: { x: number; y: number };
  inhalt?: SzeneInhalt;
}

export interface SzeneModell {
  titel: string;
  akzent?: string;
  schichten: SzeneSchicht[];
  teile: SzeneTeil[];
  /** Optionaler Hinweistext unter dem Canvas. */
  hinweis?: string;
  /** Selbst gezeichnete SVG-Illustration (Bild-Modus). Inhalt OHNE <svg>-Rahmen:
   *  nur die Innen-Elemente; das viewBox liefert bildViewBox (Default 0 0 400 300).
   *  Wenn gesetzt, zeigt der Explorer standardmässig das Bild + antippbare Hotspots. */
  bildSvg?: string;
  bildViewBox?: string;
}
