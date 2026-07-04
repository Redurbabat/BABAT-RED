/* ============================================================
 * RED Atlas — Typen (Phase 1).
 * Bewusst API-neutral gehalten: dieselben Formen sollen später von
 * echten Quellen (opentransportdata.swiss / GTFS, MeteoSwiss,
 * MapLibre-Geodaten) befüllt werden, ohne dass die UI sich ändert.
 * ============================================================ */

export type LinienTyp = "tram" | "bus" | "zug" | "sbahn";
export type VerkehrsMittel = "fuss" | "velo" | "auto" | "oev" | "zug" | "tram" | "bus";

export interface AtlasLinie {
  id: string;
  name: string; // "8", "10", "IC 3", "S1"
  typ: LinienTyp;
  farbe: string;
  von: string;
  nach: string;
  taktMin: number; // Grundtakt in Minuten (Mock)
  stationen: string[]; // Stations-IDs entlang der Linie
}

export interface AtlasStation {
  id: string;
  name: string;
  stadt: string;
  typ: "bahnhof" | "tram" | "bus";
  gleise?: number;
  linien: string[]; // Linien-IDs
  services?: string[]; // Shops/WC/Velostation … (UI, Phase 1)
}

export type AbfahrtStatus = "puenktlich" | "verspaetet" | "ausfall";

export interface AtlasAbfahrt {
  linieId: string;
  linieName: string;
  typ: LinienTyp;
  farbe: string;
  ziel: string;
  inMin: number;
  gleis?: string;
  status: AbfahrtStatus;
  verspaetungMin: number;
}

export interface AtlasWetter {
  ort: string;
  tempC: number;
  zustand: string;
  ico: string;
  windKmh: number;
  regenProzent: number;
}

export type OrtTyp = "zuhause" | "schule" | "arbeit" | "fitness" | "eigener";

export interface AtlasOrt {
  id: string;
  name: string;
  ico: string;
  typ: OrtTyp;
  adresse: string;
  notiz: string; // Notizen pro Ort (Phase 1 vorbereitet)
}

export interface RoutenSchritt {
  ico: string;
  text: string;
  dauerMin: number;
}

export interface RoutenVorschlag {
  mittel: VerkehrsMittel;
  label: string;
  ico: string;
  dauerMin: number;
  schritte: RoutenSchritt[];
  hinweis?: string;
}

export interface CeoEmpfehlung {
  ico: string;
  text: string;
  dringlich: boolean;
}

/* ===== Läden (Phase „Switzerland", Mock → später echte Quellen) ===== */
export type LadenKette = "migros" | "coop" | "denner" | "aldi" | "lidl";

/** Öffnungsfenster in Minuten seit Mitternacht (z. B. 8:00 = 480). */
export interface OeffnungsFenster {
  vonMin: number;
  bisMin: number;
}

export interface AtlasLaden {
  id: string;
  kette: LadenKette;
  name: string; // "Migros Claramarkt"
  adresse: string;
  /** [lon, lat] — gleiches Format wie healthRouten/MapLibre. */
  koordinaten: [number, number];
  /** Öffnungszeiten pro Wochentag, Index 0 = Sonntag … 6 = Samstag (wie Date.getDay()). */
  zeiten: (OeffnungsFenster | null)[];
  /** Nächste ÖV-Station (Stations-ID aus atlasData) für „hinfahren". */
  stationId?: string;
  hinweis?: string;
}

/** Kanton-Fakten (statisch, echte Zahlen; Geometrie liegt in data/geo/kantone.json). */
export interface KantonInfo {
  id: string; // Kürzel "BS", "ZH" …
  name: string;
  hauptort: string;
  einwohner: number; // gerundet
  flaecheKm2: number;
  sprachen: string[];
}

/** Karten-Layer (Mock-Map, Phase 1). */
export type AtlasLayer =
  | "schweiz"
  | "basel"
  | "oev"
  | "tram"
  | "bus"
  | "zug"
  | "wetter"
  | "orte"
  | "health"
  | "laeden";
