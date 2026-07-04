/* ============================================================
 * RED Atlas Phase 2 — echte WGS84-Koordinaten (lon/lat) für die
 * MapLibre-Karte: Stationen, Städte, ÖV-Korridore, Health-Route.
 * Quellen: öffentlich bekannte Bahnhofs-/Haltestellen-Lagen
 * (auf ~50 m gerundet — für die Übersichtskarte ausreichend;
 * Phase 3 ersetzt das durch GTFS-Stops von opentransportdata.swiss).
 * ============================================================ */

/** Stations-ID → [lon, lat] (passend zu ATLAS_STATIONEN). */
export const STATION_KOORD: Record<string, [number, number]> = {
  bs_bahnhofsbb: [7.5896, 47.5476],
  bs_badischer: [7.6078, 47.5673],
  bs_barfuesser: [7.59, 47.5541],
  bs_marktplatz: [7.5876, 47.5577],
  bs_claraplatz: [7.5917, 47.5636],
  bs_kleinhueningen: [7.592, 47.5837],
  bs_weil: [7.6212, 47.5893],
  bs_heuwaage: [7.5867, 47.5513],
  bs_neuweiler: [7.5658, 47.5474],
  bs_kannenfeld: [7.5713, 47.5567],
  bs_rodersdorf: [7.4576, 47.4813],
  bs_muenchenstein: [7.6091, 47.5183],
  bs_dornach: [7.6153, 47.4809],
  muttenz: [7.6449, 47.5334],
  pratteln: [7.6932, 47.5219],
  liestal: [7.734, 47.4842],
  rheinfelden: [7.7929, 47.5546],
  frick: [8.0227, 47.5057],
  aarau: [8.051, 47.3917],
  olten: [7.9077, 47.352],
  zuerich_hb: [8.5402, 47.3782],
};

/** Städte für Labels/Wetter auf der Live-Karte. */
export const STADT_KOORD: { name: string; lon: number; lat: number; gross?: boolean }[] = [
  { name: "Basel", lon: 7.59, lat: 47.56, gross: true },
  { name: "Zürich", lon: 8.54, lat: 47.38, gross: true },
  { name: "Bern", lon: 7.45, lat: 46.95, gross: true },
  { name: "Genf", lon: 6.15, lat: 46.2, gross: true },
  { name: "Lausanne", lon: 6.63, lat: 46.52 },
  { name: "Luzern", lon: 8.31, lat: 47.05 },
  { name: "Lugano", lon: 8.95, lat: 46.0 },
  { name: "St. Gallen", lon: 9.38, lat: 47.42 },
  { name: "Chur", lon: 9.53, lat: 46.85 },
  { name: "Sion", lon: 7.36, lat: 46.23 },
];

/** Linien-ID → geografischer Verlauf (Wegpunkte, vereinfacht). */
export const LINIEN_VERLAUF: Record<string, [number, number][]> = {
  tram8: [
    STATION_KOORD.bs_neuweiler, [7.578, 47.551], STATION_KOORD.bs_barfuesser,
    STATION_KOORD.bs_marktplatz, STATION_KOORD.bs_claraplatz, STATION_KOORD.bs_kleinhueningen,
    STATION_KOORD.bs_weil,
  ],
  tram10: [
    STATION_KOORD.bs_rodersdorf, [7.52, 47.51], STATION_KOORD.bs_heuwaage, STATION_KOORD.bs_barfuesser,
    STATION_KOORD.bs_bahnhofsbb, STATION_KOORD.bs_muenchenstein, STATION_KOORD.bs_dornach,
  ],
  bus30: [
    STATION_KOORD.bs_bahnhofsbb, [7.578, 47.552], STATION_KOORD.bs_kannenfeld, [7.585, 47.564],
    STATION_KOORD.bs_badischer,
  ],
  ic3: [
    STATION_KOORD.bs_bahnhofsbb, STATION_KOORD.muttenz, STATION_KOORD.liestal, [7.85, 47.45],
    [7.95, 47.42], STATION_KOORD.aarau, [8.25, 47.39], [8.44, 47.4], STATION_KOORD.zuerich_hb,
  ],
  s1: [
    STATION_KOORD.bs_bahnhofsbb, STATION_KOORD.muttenz, STATION_KOORD.pratteln,
    STATION_KOORD.rheinfelden, [7.9, 47.55], STATION_KOORD.frick,
  ],
  s3: [
    STATION_KOORD.bs_bahnhofsbb, STATION_KOORD.muttenz, STATION_KOORD.liestal, [7.8, 47.42],
    STATION_KOORD.olten,
  ],
};

/** Health-Route (Mock): Lauf-Loop am Rheinufer Basel. */
export const HEALTH_ROUTE_KOORD: [number, number][] = [
  [7.5896, 47.5476], [7.5915, 47.5525], [7.5945, 47.5565], [7.6005, 47.5605],
  [7.6078, 47.5645], [7.6078, 47.5673], [7.6, 47.5665], [7.593, 47.5625],
  [7.589, 47.5585], [7.5876, 47.5577],
];

/** Kartenausschnitte für die Fokus-Chips. */
export const FOKUS = {
  schweiz: { center: [8.23, 46.8] as [number, number], zoom: 6.6 },
  basel: { center: [7.59, 47.556] as [number, number], zoom: 12.2 },
};
