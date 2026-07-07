import type { AtlasLinie, AtlasStation, AtlasWetter } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — Mockdaten (Phase 1).
 * Alles hier ist bewusst statisch und wird NUR über AtlasService
 * gelesen — echte Quellen (GTFS/opentransportdata.swiss, MeteoSwiss)
 * ersetzen später diese Datei, nicht die UI. Siehe docs/RED_ATLAS.md.
 * ============================================================ */

/* ===== ÖV-Linien (Basel-Fokus + Fernverkehr) ===== */
/* ===== ÖV-Linien =====
 * Echtes BVB/BLT-Kernnetz (Fahrplan ab 14.12.2025, Liniennetzplan Basel).
 * Liniennummern und Endstationen sind real; die Farben sind RED-Atlas-
 * Zuordnungen (nicht die offiziellen BVB-Liniensignete), und die
 * Stationsfolgen/Koordinaten sind vereinfacht — die vollständige,
 * authoritative Fassung kommt mit dem GTFS-Import (Phase 6). */
export const ATLAS_LINIEN: AtlasLinie[] = [
  { id: "tram1", name: "1", typ: "tram", farbe: "#e8590c", von: "Bad. Bahnhof", nach: "Dreirosenbrücke",
    taktMin: 12, stationen: ["bs_badischer", "bs_messeplatz", "bs_claraplatz", "bs_dreirosen"] },
  { id: "tram2", name: "2", typ: "tram", farbe: "#c2255c", von: "Eglisee", nach: "Binningen Kronenplatz",
    taktMin: 7, stationen: ["bs_eglisee", "bs_wettstein", "bs_bankverein", "bs_aeschenplatz", "bs_bahnhofsbb", "bs_binningen_kron"] },
  { id: "tram3", name: "3", typ: "tram", farbe: "#1971c2", von: "Birsfelden Hard", nach: "Saint-Louis Grenze (F)",
    taktMin: 7, stationen: ["bs_birsfelden", "bs_aeschenplatz", "bs_barfuesser", "bs_bahnhofsbb", "bs_stjohann", "bs_stlouis"] },
  { id: "tram6", name: "6", typ: "tram", farbe: "#2f9e44", von: "Allschwil Dorf", nach: "Riehen Grenze",
    taktMin: 7, stationen: ["bs_allschwil", "bs_barfuesser", "bs_marktplatz", "bs_claraplatz", "bs_messeplatz", "bs_riehen_grenze"] },
  { id: "tram8", name: "8", typ: "tram", farbe: "#f59f00", von: "Neuweilerstrasse", nach: "Weil am Rhein (D)",
    taktMin: 7, stationen: ["bs_neuweiler", "bs_barfuesser", "bs_marktplatz", "bs_claraplatz", "bs_kleinhueningen", "bs_weil"] },
  { id: "tram10", name: "10", typ: "tram", farbe: "#087f5b", von: "Rodersdorf", nach: "Dornach Bahnhof",
    taktMin: 10, stationen: ["bs_rodersdorf", "bs_heuwaage", "bs_barfuesser", "bs_bahnhofsbb", "bs_muenchenstein", "bs_dornach"] },
  { id: "tram11", name: "11", typ: "tram", farbe: "#5f3dc4", von: "Aesch", nach: "Saint-Louis Grenze (F)",
    taktMin: 10, stationen: ["bs_aesch", "bs_muenchenstein", "bs_bahnhofsbb", "bs_barfuesser", "bs_stjohann", "bs_stlouis"] },
  { id: "tram14", name: "14", typ: "tram", farbe: "#0c8599", von: "Pratteln", nach: "Dreirosenbrücke",
    taktMin: 7, stationen: ["pratteln", "muttenz", "bs_aeschenplatz", "bs_barfuesser", "bs_marktplatz", "bs_dreirosen"] },
  { id: "bus30", name: "30", typ: "bus", farbe: "#495057", von: "Bahnhof SBB", nach: "Badischer Bahnhof",
    taktMin: 8, stationen: ["bs_bahnhofsbb", "bs_kannenfeld", "bs_badischer"] },
  { id: "bus33", name: "33", typ: "bus", farbe: "#868e96", von: "Schifflände", nach: "Schönenbuch Dorf",
    taktMin: 12, stationen: ["bs_schifflaende", "bs_barfuesser", "bs_allschwil", "bs_schoenenbuch"] },
  { id: "bus34", name: "34", typ: "bus", farbe: "#adb5bd", von: "Bottmingen Schloss", nach: "Claragraben",
    taktMin: 10, stationen: ["bs_bottmingen_schloss", "bs_bahnhofsbb", "bs_aeschenplatz", "bs_claragraben"] },
  { id: "bus36", name: "36", typ: "bus", farbe: "#748ffc", von: "Kleinhüningen", nach: "Bruderholz",
    taktMin: 8, stationen: ["bs_kleinhueningen", "bs_claraplatz", "bs_schifflaende", "bs_aeschenplatz", "bs_bruderholz"] },
  { id: "bus38", name: "38", typ: "bus", farbe: "#d6336c", von: "Wiesenplatz", nach: "Weil am Rhein (D)",
    taktMin: 15, stationen: ["bs_wiesenplatz", "bs_kleinhueningen", "bs_weil"] },
  { id: "bus48", name: "48", typ: "bus", farbe: "#9c36b5", von: "Bachgrabenweg", nach: "Bahnhof SBB",
    taktMin: 12, stationen: ["bs_bachgraben", "bs_allschwil", "bs_barfuesser", "bs_bahnhofsbb"] },
  { id: "bus50", name: "50", typ: "bus", farbe: "#1098ad", von: "Bahnhof SBB", nach: "EuroAirport",
    taktMin: 8, stationen: ["bs_bahnhofsbb", "bs_kannenfeld", "bs_euroairport"] },
  { id: "ic3", name: "IC 3", typ: "zug", farbe: "#c92a2a", von: "Basel SBB", nach: "Zürich HB",
    taktMin: 30, stationen: ["bs_bahnhofsbb", "liestal", "aarau", "zuerich_hb"] },
  { id: "s1", name: "S1", typ: "sbahn", farbe: "#1864ab", von: "Basel SBB", nach: "Frick",
    taktMin: 15, stationen: ["bs_bahnhofsbb", "muttenz", "pratteln", "rheinfelden", "frick"] },
  { id: "s3", name: "S3", typ: "sbahn", farbe: "#0b7285", von: "Basel SBB", nach: "Olten",
    taktMin: 20, stationen: ["bs_bahnhofsbb", "muttenz", "liestal", "olten"] },
];

/* ===== Stationen ===== */
export const ATLAS_STATIONEN: AtlasStation[] = [
  { id: "bs_bahnhofsbb", name: "Basel SBB", stadt: "Basel", typ: "bahnhof", gleise: 17,
    linien: ["tram2", "tram3", "tram10", "tram11", "bus30", "bus34", "bus48", "bus50", "ic3", "s1", "s3"],
    services: ["🛍️ Shops (Passerelle)", "🚻 WC", "🚲 Velostation Süd/Nord", "🧳 Gepäckaufbewahrung", "ℹ️ SBB Reisezentrum", "☕ Cafés & Take-away"] },
  { id: "bs_badischer", name: "Badischer Bahnhof", stadt: "Basel", typ: "bahnhof", gleise: 11,
    linien: ["tram1", "bus30"],
    services: ["🚻 WC", "🛍️ Kiosk", "🚲 Veloparking"] },
  { id: "bs_barfuesser", name: "Barfüsserplatz", stadt: "Basel", typ: "tram", linien: ["tram3", "tram6", "tram8", "tram10", "tram11", "tram14", "bus33", "bus48"] },
  { id: "bs_marktplatz", name: "Marktplatz", stadt: "Basel", typ: "tram", linien: ["tram6", "tram8", "tram14"] },
  { id: "bs_claraplatz", name: "Claraplatz", stadt: "Basel", typ: "tram", linien: ["tram1", "tram6", "tram8", "bus36"] },
  { id: "bs_messeplatz", name: "Messeplatz", stadt: "Basel", typ: "tram", linien: ["tram1", "tram6"] },
  { id: "bs_dreirosen", name: "Dreirosenbrücke", stadt: "Basel", typ: "tram", linien: ["tram1", "tram14"] },
  { id: "bs_kleinhueningen", name: "Kleinhüningen", stadt: "Basel", typ: "tram", linien: ["tram8", "bus36", "bus38"] },
  { id: "bs_weil", name: "Weil am Rhein", stadt: "Weil (D)", typ: "tram", linien: ["tram8", "bus38"] },
  { id: "bs_heuwaage", name: "Heuwaage", stadt: "Basel", typ: "tram", linien: ["tram10"] },
  { id: "bs_neuweiler", name: "Neuweilerstrasse", stadt: "Basel", typ: "tram", linien: ["tram8"] },
  { id: "bs_aeschenplatz", name: "Aeschenplatz", stadt: "Basel", typ: "tram", linien: ["tram2", "tram3", "tram14", "bus34", "bus36"] },
  { id: "bs_bankverein", name: "Bankverein", stadt: "Basel", typ: "tram", linien: ["tram2"] },
  { id: "bs_wettstein", name: "Wettsteinplatz", stadt: "Basel", typ: "tram", linien: ["tram2"] },
  { id: "bs_stjohann", name: "St. Johann", stadt: "Basel", typ: "tram", linien: ["tram3", "tram11"] },
  { id: "bs_stlouis", name: "Saint-Louis Grenze", stadt: "Saint-Louis (F)", typ: "tram", linien: ["tram3", "tram11"] },
  { id: "bs_allschwil", name: "Allschwil Dorf", stadt: "Baselland", typ: "tram", linien: ["tram6", "bus33", "bus48"] },
  { id: "bs_schifflaende", name: "Schifflände", stadt: "Basel", typ: "bus", linien: ["bus33", "bus36"] },
  { id: "bs_schoenenbuch", name: "Schönenbuch Dorf", stadt: "Baselland", typ: "bus", linien: ["bus33"] },
  { id: "bs_bottmingen_schloss", name: "Bottmingen Schloss", stadt: "Baselland", typ: "bus", linien: ["bus34"] },
  { id: "bs_claragraben", name: "Claragraben", stadt: "Basel", typ: "bus", linien: ["bus34"] },
  { id: "bs_bruderholz", name: "Bruderholz", stadt: "Basel", typ: "bus", linien: ["bus36"] },
  { id: "bs_wiesenplatz", name: "Wiesenplatz", stadt: "Basel", typ: "bus", linien: ["bus38"] },
  { id: "bs_bachgraben", name: "Bachgrabenweg", stadt: "Basel", typ: "bus", linien: ["bus48"] },
  { id: "bs_euroairport", name: "EuroAirport", stadt: "Saint-Louis (F)", typ: "bus", linien: ["bus50"] },
  { id: "bs_riehen_grenze", name: "Riehen Grenze", stadt: "Basel", typ: "tram", linien: ["tram6"] },
  { id: "bs_eglisee", name: "Eglisee", stadt: "Basel", typ: "tram", linien: ["tram2"] },
  { id: "bs_binningen_kron", name: "Binningen Kronenplatz", stadt: "Baselland", typ: "tram", linien: ["tram2"] },
  { id: "bs_birsfelden", name: "Birsfelden Hard", stadt: "Baselland", typ: "tram", linien: ["tram3"] },
  { id: "bs_aesch", name: "Aesch", stadt: "Baselland", typ: "tram", linien: ["tram11"] },
  { id: "bs_rodersdorf", name: "Rodersdorf", stadt: "Solothurn", typ: "tram", linien: ["tram10"] },
  { id: "bs_muenchenstein", name: "Münchenstein", stadt: "Baselland", typ: "tram", linien: ["tram10", "tram11"] },
  { id: "bs_dornach", name: "Dornach Bahnhof", stadt: "Solothurn", typ: "tram", linien: ["tram10"] },
  { id: "bs_kannenfeld", name: "Kannenfeldplatz", stadt: "Basel", typ: "bus", linien: ["bus30", "bus50"] },
  { id: "muttenz", name: "Muttenz", stadt: "Baselland", typ: "bahnhof", gleise: 4, linien: ["tram14", "s1", "s3"] },
  { id: "pratteln", name: "Pratteln", stadt: "Baselland", typ: "bahnhof", gleise: 4, linien: ["tram14", "s1"] },
  { id: "liestal", name: "Liestal", stadt: "Baselland", typ: "bahnhof", gleise: 4, linien: ["ic3", "s3"] },
  { id: "rheinfelden", name: "Rheinfelden", stadt: "Aargau", typ: "bahnhof", gleise: 3, linien: ["s1"] },
  { id: "frick", name: "Frick", stadt: "Aargau", typ: "bahnhof", gleise: 3, linien: ["s1"] },
  { id: "aarau", name: "Aarau", stadt: "Aargau", typ: "bahnhof", gleise: 8, linien: ["ic3"] },
  { id: "olten", name: "Olten", stadt: "Solothurn", typ: "bahnhof", gleise: 12, linien: ["s3"] },
  { id: "zuerich_hb", name: "Zürich HB", stadt: "Zürich", typ: "bahnhof", gleise: 44, linien: ["ic3"] },
];

/* ===== Wetter (Mock, tagesstabil variiert über Tag-des-Jahres) ===== */
export const ATLAS_WETTER_BASIS: AtlasWetter[] = [
  { ort: "Basel", tempC: 19, zustand: "Teils sonnig", ico: "⛅", windKmh: 12, regenProzent: 20 },
  { ort: "Zürich", tempC: 17, zustand: "Bewölkt", ico: "☁️", windKmh: 15, regenProzent: 40 },
  { ort: "Bern", tempC: 16, zustand: "Leichter Regen", ico: "🌦️", windKmh: 18, regenProzent: 60 },
  { ort: "Genf", tempC: 21, zustand: "Sonnig", ico: "☀️", windKmh: 8, regenProzent: 5 },
  { ort: "Lugano", tempC: 24, zustand: "Sonnig", ico: "☀️", windKmh: 6, regenProzent: 10 },
  { ort: "St. Gallen", tempC: 14, zustand: "Bewölkt", ico: "☁️", windKmh: 20, regenProzent: 45 },
];

/* ===== Karten-Geometrie (Mock-Map) =====
 * Projektion: x = (lon − 5.8) · 60 · 0.72, y = (47.95 − lat) · 60
 * (grobe Plattkarte mit Breitengrad-Korrektur — bewusst nur fürs
 * stilisierte Schweiz-Panel; echte Geodaten kommen in Phase 2). */
export function projekt(lon: number, lat: number): [number, number] {
  return [Math.round((lon - 5.8) * 60 * 0.72 * 10) / 10, Math.round((47.95 - lat) * 60 * 10) / 10];
}

/* Vereinfachter Umriss der Schweiz (lon/lat, im Uhrzeigersinn ab Genf). */
export const CH_UMRISS: [number, number][] = [
  [6.15, 46.15], [5.97, 46.27], [6.11, 46.58], [6.44, 46.76], [6.46, 46.98],
  [6.99, 47.29], [7.13, 47.49], [7.38, 47.43], [7.59, 47.6], [8.2, 47.62],
  [8.57, 47.81], [9.0, 47.68], [9.55, 47.55], [9.68, 47.38], [9.53, 47.27],
  [9.88, 47.02], [10.13, 46.85], [10.47, 46.87], [10.49, 46.62], [10.04, 46.45],
  [10.17, 46.26], [9.95, 46.38], [9.29, 46.32], [9.09, 45.9], [8.9, 45.83],
  [8.62, 46.12], [8.44, 46.46], [8.08, 46.26], [7.86, 45.92], [7.1, 45.88],
  [6.8, 46.16], [6.8, 46.43], [6.24, 46.35],
];

export interface KartenPunkt {
  name: string;
  lon: number;
  lat: number;
  typ: "stadt" | "see" | "berg" | "bahnhof";
  gross?: boolean;
}

export const CH_PUNKTE: KartenPunkt[] = [
  { name: "Basel", lon: 7.59, lat: 47.56, typ: "stadt", gross: true },
  { name: "Zürich", lon: 8.54, lat: 47.38, typ: "stadt", gross: true },
  { name: "Bern", lon: 7.45, lat: 46.95, typ: "stadt", gross: true },
  { name: "Genf", lon: 6.15, lat: 46.2, typ: "stadt", gross: true },
  { name: "Lausanne", lon: 6.63, lat: 46.52, typ: "stadt" },
  { name: "Luzern", lon: 8.31, lat: 47.05, typ: "stadt" },
  { name: "Lugano", lon: 8.95, lat: 46.0, typ: "stadt" },
  { name: "St. Gallen", lon: 9.38, lat: 47.42, typ: "stadt" },
  { name: "Chur", lon: 9.53, lat: 46.85, typ: "stadt" },
  { name: "Sion", lon: 7.36, lat: 46.23, typ: "stadt" },
  { name: "Genfersee", lon: 6.5, lat: 46.4, typ: "see" },
  { name: "Bodensee", lon: 9.35, lat: 47.62, typ: "see" },
  { name: "Vierwaldstättersee", lon: 8.45, lat: 46.98, typ: "see" },
  { name: "Neuenburgersee", lon: 6.85, lat: 46.88, typ: "see" },
  { name: "Matterhorn", lon: 7.66, lat: 45.98, typ: "berg" },
  { name: "Jungfrau", lon: 7.96, lat: 46.54, typ: "berg" },
  { name: "Säntis", lon: 9.34, lat: 47.25, typ: "berg" },
  { name: "Gotthard", lon: 8.57, lat: 46.56, typ: "berg" },
];

/* IC-Korridor Basel–Zürich für den Zug-Layer (lon/lat-Wegpunkte). */
export const IC_KORRIDOR: [number, number][] = [
  [7.59, 47.55], [7.73, 47.48], [7.99, 47.39], [8.05, 47.39], [8.28, 47.39], [8.54, 47.38],
];

/* ===== Basel-Schema (stilisiertes Netz, eigene Koordinaten 0–100) ===== */
export interface SchemaPunkt {
  id: string;
  name: string;
  x: number;
  y: number;
}

export const BASEL_SCHEMA_PUNKTE: SchemaPunkt[] = [
  { id: "bs_neuweiler", name: "Neuweilerstrasse", x: 12, y: 62 },
  { id: "bs_heuwaage", name: "Heuwaage", x: 34, y: 66 },
  { id: "bs_bahnhofsbb", name: "Basel SBB", x: 46, y: 78 },
  { id: "bs_barfuesser", name: "Barfüsserplatz", x: 44, y: 54 },
  { id: "bs_marktplatz", name: "Marktplatz", x: 48, y: 44 },
  { id: "bs_claraplatz", name: "Claraplatz", x: 58, y: 34 },
  { id: "bs_badischer", name: "Badischer Bf", x: 72, y: 24 },
  { id: "bs_kleinhueningen", name: "Kleinhüningen", x: 66, y: 14 },
  { id: "bs_weil", name: "Weil am Rhein", x: 80, y: 6 },
  { id: "bs_kannenfeld", name: "Kannenfeldplatz", x: 28, y: 40 },
];

/* Rhein als geschwungener Pfad durchs Schema (SVG-Path, 0–100-Raum). */
export const BASEL_RHEIN_PFAD = "M 96 40 C 74 40 66 30 56 38 C 46 46 40 30 30 22 C 22 16 12 18 2 10";

/* Health-Route (Mock): Lauf-Loop am Rhein für den Health-Layer. */
export const BASEL_HEALTH_ROUTE = "M 46 78 C 40 64 44 58 44 54 C 46 46 52 42 56 38 C 62 34 66 28 72 24";
