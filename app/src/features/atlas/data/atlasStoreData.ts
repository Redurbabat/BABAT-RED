import type { AtlasLaden, LadenKette } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — Läden-Mockdaten (Phase „Switzerland", Stufe 1).
 * Echte Basler Filial-Standorte (Adressen/Koordinaten ~genau),
 * Öffnungszeiten sind typische Basler Zeiten (Mock!) — die
 * authoritative Fassung kommt später aus einer echten Quelle
 * (z. B. Overpass/OSM `shop=supermarket` oder Ketten-APIs).
 * Diese Datei wird NUR über AtlasService gelesen — Quelle
 * austauschen heisst: diese Datei ersetzen, nicht die UI.
 * Doku: docs/RED_ATLAS_SWITZERLAND.md
 * ============================================================ */

/** Marken-Farben & Labels der Ketten (RED-Atlas-Zuordnung). */
export const LADEN_KETTEN: Record<LadenKette, { label: string; farbe: string; ico: string }> = {
  migros: { label: "Migros", farbe: "#ff7900", ico: "🟠" },
  coop: { label: "Coop", farbe: "#e30613", ico: "🔴" },
  denner: { label: "Denner", farbe: "#c8102e", ico: "🍷" },
  aldi: { label: "Aldi", farbe: "#00457c", ico: "🔵" },
  lidl: { label: "Lidl", farbe: "#0050aa", ico: "🟡" },
};

/* Kurzschreibweise für typische Zeiten (Minuten seit Mitternacht).
 * Index 0 = Sonntag … 6 = Samstag (wie Date.getDay()). */
const h = (von: number, bis: number) => ({ vonMin: von * 60, bisMin: bis * 60 });
const MO_SA_8_20 = [null, h(8, 20), h(8, 20), h(8, 20), h(8, 20), h(8, 20), h(8, 18)];
const MO_SA_7_21 = [null, h(7, 21), h(7, 21), h(7, 21), h(7, 21), h(7, 21), h(7, 20)];
const MO_SA_8_1830 = [null, h(8, 18.5), h(8, 18.5), h(8, 18.5), h(8, 18.5), h(8, 20), h(8, 18)];
/** Bahnhof-Filialen: auch sonntags offen. */
const TAEGLICH_6_22 = [h(7, 22), h(6, 22), h(6, 22), h(6, 22), h(6, 22), h(6, 22), h(6, 22)];

export const ATLAS_LAEDEN: AtlasLaden[] = [
  /* ===== Migros ===== */
  { id: "migros_claramarkt", kette: "migros", name: "Migros Claramarkt", adresse: "Greifengasse 32, 4058 Basel",
    koordinaten: [7.5917, 47.5609], zeiten: MO_SA_8_20, stationId: "bs_claraplatz" },
  { id: "migros_gundeli", kette: "migros", name: "Migros Gundeli", adresse: "Güterstrasse 190, 4053 Basel",
    koordinaten: [7.5893, 47.5443], zeiten: MO_SA_8_20, stationId: "bs_bahnhofsbb" },
  { id: "migros_drachencenter", kette: "migros", name: "Migros Drachen-Center", adresse: "Aeschenvorstadt 24, 4051 Basel",
    koordinaten: [7.5936, 47.5519], zeiten: MO_SA_8_20, stationId: "bs_aeschenplatz" },
  { id: "migros_kleinhueningen", kette: "migros", name: "Migros Kleinhüningen", adresse: "Kleinhüningerstrasse 205, 4057 Basel",
    koordinaten: [7.5947, 47.5794], zeiten: MO_SA_8_1830, stationId: "bs_kleinhueningen" },

  /* ===== Coop ===== */
  { id: "coop_bahnhofsbb", kette: "coop", name: "Coop Basel Bahnhof SBB", adresse: "Passerelle, Bahnhof SBB, 4053 Basel",
    koordinaten: [7.5896, 47.5476], zeiten: TAEGLICH_6_22, stationId: "bs_bahnhofsbb",
    hinweis: "Bahnhof-Filiale — auch sonntags offen." },
  { id: "coop_stadthaus", kette: "coop", name: "Coop City St. Jakob / Pfauen", adresse: "Freie Strasse 75, 4051 Basel",
    koordinaten: [7.5895, 47.5545], zeiten: MO_SA_8_20, stationId: "bs_barfuesser" },
  { id: "coop_europe", kette: "coop", name: "Coop Europe", adresse: "Clarastrasse 43, 4058 Basel",
    koordinaten: [7.5936, 47.5638], zeiten: MO_SA_8_20, stationId: "bs_messeplatz" },
  { id: "coop_badischer", kette: "coop", name: "Coop Badischer Bahnhof", adresse: "Schwarzwaldallee 200, 4058 Basel",
    koordinaten: [7.6078, 47.5674], zeiten: TAEGLICH_6_22, stationId: "bs_badischer",
    hinweis: "Bahnhof-Filiale — auch sonntags offen." },

  /* ===== Denner ===== */
  { id: "denner_claraplatz", kette: "denner", name: "Denner Claraplatz", adresse: "Untere Rebgasse 8, 4058 Basel",
    koordinaten: [7.5925, 47.5615], zeiten: MO_SA_8_1830, stationId: "bs_claraplatz" },
  { id: "denner_gundeli", kette: "denner", name: "Denner Gundeli", adresse: "Tellstrasse 24, 4053 Basel",
    koordinaten: [7.5947, 47.5421], zeiten: MO_SA_8_1830, stationId: "bs_bahnhofsbb" },

  /* ===== Aldi ===== */
  { id: "aldi_clarastrasse", kette: "aldi", name: "Aldi Suisse Clarastrasse", adresse: "Clarastrasse 51, 4058 Basel",
    koordinaten: [7.5941, 47.5643], zeiten: MO_SA_8_20, stationId: "bs_messeplatz" },
  { id: "aldi_dreispitz", kette: "aldi", name: "Aldi Suisse Dreispitz", adresse: "Münchensteinerstrasse 274, 4053 Basel",
    koordinaten: [7.6013, 47.5359], zeiten: MO_SA_8_20, stationId: "bs_aeschenplatz" },

  /* ===== Lidl ===== */
  { id: "lidl_kleinbasel", kette: "lidl", name: "Lidl Basel Kleinbasel", adresse: "Rebgasse 20, 4058 Basel",
    koordinaten: [7.5931, 47.5620], zeiten: MO_SA_7_21, stationId: "bs_claraplatz" },
  { id: "lidl_gueterstrasse", kette: "lidl", name: "Lidl Basel Güterstrasse", adresse: "Güterstrasse 115, 4053 Basel",
    koordinaten: [7.5919, 47.5449], zeiten: MO_SA_7_21, stationId: "bs_bahnhofsbb" },
];
