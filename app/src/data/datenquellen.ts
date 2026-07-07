/* 📜 Datenquellen-/Lizenz-Registry (ARCH-license-registry aus RED-Max-PDF).
 *
 * Jede genutzte Fremddaten-Quelle mit Lizenz + Attribution + Quelle — ehrlich
 * und statisch. Wird im RED Datenschutz-Center angezeigt. Rein informativ. */

export interface Datenquelle {
  name: string;
  quelle: string;      // Herkunft/Anbieter
  lizenz: string;      // Lizenzkürzel
  attribution: string; // wie sie genannt werden muss
  verwendetIn: string; // wo in BABAT RED
  url?: string;
}

export const DATENQUELLEN: Datenquelle[] = [
  {
    name: "Kurmancî-/Deutsch-Basislexikon",
    quelle: "FreeDict / Ferheng",
    lizenz: "GPL",
    attribution: "FreeDict-Projekt · Ferheng",
    verwendetIn: "RED Lexis (Basis-Wörterbuch, ~11k Einträge)",
    url: "https://freedict.org",
  },
  {
    name: "Beispielsätze",
    quelle: "Tatoeba",
    lizenz: "CC-BY 2.0 FR",
    attribution: "Tatoeba.org (CC-BY 2.0 FR)",
    verwendetIn: "RED Lexis (Wortseiten, Beispielsätze)",
    url: "https://tatoeba.org",
  },
  {
    name: "Wetterdaten",
    quelle: "Open-Meteo",
    lizenz: "CC-BY 4.0",
    attribution: "Open-Meteo.com",
    verwendetIn: "Dashboard-Wetter-Widget · RED Atlas",
    url: "https://open-meteo.com",
  },
  {
    name: "Karten & Geodaten",
    quelle: "OpenStreetMap / MapLibre",
    lizenz: "ODbL",
    attribution: "© OpenStreetMap-Mitwirkende",
    verwendetIn: "RED Atlas (Karte, ÖV, Orte)",
    url: "https://www.openstreetmap.org/copyright",
  },
  {
    name: "Schweiz/Kantone-Geometrien",
    quelle: "Öffentliche Geodaten (swisstopo/OSM-abgeleitet)",
    lizenz: "offen / ODbL",
    attribution: "Öffentliche Quellen",
    verwendetIn: "RED Atlas (Kantons-Layer)",
  },
];
