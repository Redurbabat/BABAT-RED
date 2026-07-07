import type { KantonInfo } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — Schweiz-Fakten (Phase „Switzerland", Stufe 1).
 * Alle 26 Kantone mit echten, gerundeten Kennzahlen (Einwohner
 * ~2024, Fläche, Amtssprachen). Statische Fakten — kein API-Ersatz
 * nötig; die Geometrie dazu liegt in data/geo/kantone.json und
 * wird bereits auf der Karte gezeichnet. Gelesen NUR über
 * AtlasService. Doku: docs/RED_ATLAS_SWITZERLAND.md
 * ============================================================ */

export const KANTONE: KantonInfo[] = [
  { id: "ZH", name: "Zürich", hauptort: "Zürich", einwohner: 1_605_000, flaecheKm2: 1729, sprachen: ["Deutsch"] },
  { id: "BE", name: "Bern", hauptort: "Bern", einwohner: 1_063_000, flaecheKm2: 5959, sprachen: ["Deutsch", "Französisch"] },
  { id: "LU", name: "Luzern", hauptort: "Luzern", einwohner: 429_000, flaecheKm2: 1494, sprachen: ["Deutsch"] },
  { id: "UR", name: "Uri", hauptort: "Altdorf", einwohner: 38_000, flaecheKm2: 1077, sprachen: ["Deutsch"] },
  { id: "SZ", name: "Schwyz", hauptort: "Schwyz", einwohner: 165_000, flaecheKm2: 908, sprachen: ["Deutsch"] },
  { id: "OW", name: "Obwalden", hauptort: "Sarnen", einwohner: 39_000, flaecheKm2: 491, sprachen: ["Deutsch"] },
  { id: "NW", name: "Nidwalden", hauptort: "Stans", einwohner: 45_000, flaecheKm2: 276, sprachen: ["Deutsch"] },
  { id: "GL", name: "Glarus", hauptort: "Glarus", einwohner: 42_000, flaecheKm2: 685, sprachen: ["Deutsch"] },
  { id: "ZG", name: "Zug", hauptort: "Zug", einwohner: 133_000, flaecheKm2: 239, sprachen: ["Deutsch"] },
  { id: "FR", name: "Freiburg", hauptort: "Freiburg", einwohner: 340_000, flaecheKm2: 1671, sprachen: ["Französisch", "Deutsch"] },
  { id: "SO", name: "Solothurn", hauptort: "Solothurn", einwohner: 288_000, flaecheKm2: 790, sprachen: ["Deutsch"] },
  { id: "BS", name: "Basel-Stadt", hauptort: "Basel", einwohner: 201_000, flaecheKm2: 37, sprachen: ["Deutsch"] },
  { id: "BL", name: "Basel-Landschaft", hauptort: "Liestal", einwohner: 297_000, flaecheKm2: 518, sprachen: ["Deutsch"] },
  { id: "SH", name: "Schaffhausen", hauptort: "Schaffhausen", einwohner: 85_000, flaecheKm2: 298, sprachen: ["Deutsch"] },
  { id: "AR", name: "Appenzell Ausserrhoden", hauptort: "Herisau", einwohner: 56_000, flaecheKm2: 243, sprachen: ["Deutsch"] },
  { id: "AI", name: "Appenzell Innerrhoden", hauptort: "Appenzell", einwohner: 16_000, flaecheKm2: 172, sprachen: ["Deutsch"] },
  { id: "SG", name: "St. Gallen", hauptort: "St. Gallen", einwohner: 528_000, flaecheKm2: 2026, sprachen: ["Deutsch"] },
  { id: "GR", name: "Graubünden", hauptort: "Chur", einwohner: 202_000, flaecheKm2: 7105, sprachen: ["Deutsch", "Rätoromanisch", "Italienisch"] },
  { id: "AG", name: "Aargau", hauptort: "Aarau", einwohner: 726_000, flaecheKm2: 1404, sprachen: ["Deutsch"] },
  { id: "TG", name: "Thurgau", hauptort: "Frauenfeld", einwohner: 296_000, flaecheKm2: 992, sprachen: ["Deutsch"] },
  { id: "TI", name: "Tessin", hauptort: "Bellinzona", einwohner: 354_000, flaecheKm2: 2812, sprachen: ["Italienisch"] },
  { id: "VD", name: "Waadt", hauptort: "Lausanne", einwohner: 843_000, flaecheKm2: 3212, sprachen: ["Französisch"] },
  { id: "VS", name: "Wallis", hauptort: "Sitten", einwohner: 361_000, flaecheKm2: 5224, sprachen: ["Französisch", "Deutsch"] },
  { id: "NE", name: "Neuenburg", hauptort: "Neuenburg", einwohner: 176_000, flaecheKm2: 802, sprachen: ["Französisch"] },
  { id: "GE", name: "Genf", hauptort: "Genf", einwohner: 520_000, flaecheKm2: 282, sprachen: ["Französisch"] },
  { id: "JU", name: "Jura", hauptort: "Delsberg", einwohner: 74_000, flaecheKm2: 839, sprachen: ["Französisch"] },
];

/** Gesamtwerte für die Übersichts-Kacheln. */
export const SCHWEIZ_GESAMT = {
  einwohner: KANTONE.reduce((s, k) => s + k.einwohner, 0),
  flaecheKm2: KANTONE.reduce((s, k) => s + k.flaecheKm2, 0),
  kantone: KANTONE.length,
};
