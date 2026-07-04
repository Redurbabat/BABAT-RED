import { ATLAS_LINIEN } from "./atlasData";
import type { AtlasLinie, LinienTyp } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — vollständiges TNW/BVB/BLT-Linien-Register (2026).
 * Liniennummern stammen aus dem offiziellen Liniennetzplan Basel
 * (Nutzer-Vorlage). Für Linien mit hinterlegter Strecke ist `linie`
 * gesetzt (echte Endstationen/Halte, aus ATLAS_LINIEN); für die
 * übrigen kommen Strecke + Live-Daten über die Live-Anbindung
 * (transport.opendata.ch) bzw. den GTFS-Ausbau. Farben sind
 * RED-Atlas-Zuordnungen (offizielle Farben liefert der GTFS-Import
 * über route_color).
 * ============================================================ */

export interface RosterLinie {
  nr: string;
  typ: LinienTyp | "bahn";
  farbe: string;
  linie?: AtlasLinie; // volle Streckendaten, falls hinterlegt
}

/** Offizielle Liniennummern (Liniennetzplan Basel 2026). */
export const TRAM_NRS = ["1", "2", "3", "6", "8", "10", "11", "14", "15", "16", "17"];
export const BUS_NRS = [
  "21", "30", "31", "32", "33", "34", "35", "36", "37", "38", "42", "45", "46", "47", "48", "49",
  "50", "55", "56", "58", "59", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "77",
  "80", "81", "82", "83", "85",
];
export const BAHN_LINIEN: { nr: string; label: string; farbe: string }[] = [
  { nr: "SBB", label: "SBB / CFF — Schweizer Bahn", farbe: "#c92a2a" },
  { nr: "DB", label: "DB — Deutsche Bahn (Bad. Bahnhof)", farbe: "#e03131" },
  { nr: "SNCF", label: "SNCF — Französische Bahn (Saint-Louis)", farbe: "#1971c2" },
];

/* Distinkte Fallback-Palette für Linien ohne hinterlegte Farbe. */
const TRAM_PALETTE = ["#e8590c", "#c2255c", "#1971c2", "#2f9e44", "#f59f00", "#087f5b", "#5f3dc4", "#0c8599", "#e64980", "#12b886", "#f76707"];
const BUS_PALETTE = ["#495057", "#868e96", "#adb5bd", "#748ffc", "#d6336c", "#9c36b5", "#1098ad", "#4c6ef5", "#ae3ec9", "#0ca678", "#f783ac", "#7048e8"];

function findeVolleLinie(nr: string, typ: LinienTyp): AtlasLinie | undefined {
  return ATLAS_LINIEN.find((l) => l.name === nr && (l.typ === typ || (typ === "bus" && l.typ === "bus") || (typ === "tram" && l.typ === "tram")));
}

function baue(nrs: string[], typ: LinienTyp, palette: string[]): RosterLinie[] {
  return nrs.map((nr, i) => {
    const linie = findeVolleLinie(nr, typ);
    return { nr, typ, farbe: linie?.farbe ?? palette[i % palette.length], linie };
  });
}

export const ROSTER_TRAMS: RosterLinie[] = baue(TRAM_NRS, "tram", TRAM_PALETTE);
export const ROSTER_BUSSE: RosterLinie[] = baue(BUS_NRS, "bus", BUS_PALETTE);

export function findeRosterLinie(nr: string): RosterLinie | undefined {
  return [...ROSTER_TRAMS, ...ROSTER_BUSSE].find((l) => l.nr === nr);
}
