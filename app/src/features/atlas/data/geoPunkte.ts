/* ============================================================
 * RED Atlas Phase 2 — echte WGS84-Koordinaten (lon/lat) für die
 * MapLibre-Karte: Stationen, Städte, ÖV-Korridore, Health-Route.
 * Quellen: öffentlich bekannte Bahnhofs-/Haltestellen-Lagen
 * (auf ~50 m gerundet — für die Übersichtskarte ausreichend;
 * Phase 3 ersetzt das durch GTFS-Stops von opentransportdata.swiss).
 * ============================================================ */

/** Stations-ID → [lon, lat] (passend zu ATLAS_STATIONEN). Koordinaten
 * sind auf ~100 m genau nachgeschlagen — für die Übersichtskarte
 * ausreichend; exakte Geometrie folgt mit GTFS (Phase 6). */
export const STATION_KOORD: Record<string, [number, number]> = {
  bs_bahnhofsbb: [7.5896, 47.5476],
  bs_badischer: [7.6078, 47.5673],
  bs_barfuesser: [7.59, 47.5541],
  bs_marktplatz: [7.5876, 47.5577],
  bs_claraplatz: [7.5917, 47.5636],
  bs_messeplatz: [7.5985, 47.5628],
  bs_dreirosen: [7.586, 47.5708],
  bs_kleinhueningen: [7.592, 47.5837],
  bs_weil: [7.6212, 47.5893],
  bs_heuwaage: [7.5867, 47.5513],
  bs_neuweiler: [7.5658, 47.5474],
  bs_aeschenplatz: [7.5943, 47.5487],
  bs_bankverein: [7.5921, 47.5518],
  bs_wettstein: [7.6001, 47.5589],
  bs_stjohann: [7.5793, 47.5686],
  bs_stlouis: [7.5637, 47.5842],
  bs_allschwil: [7.5352, 47.5518],
  bs_riehen_grenze: [7.6543, 47.5859],
  bs_eglisee: [7.6155, 47.5735],
  bs_binningen_kron: [7.5673, 47.5391],
  bs_birsfelden: [7.6265, 47.5528],
  bs_aesch: [7.5947, 47.4701],
  bs_schifflaende: [7.5877, 47.5601],
  bs_schoenenbuch: [7.5103, 47.5556],
  bs_bottmingen_schloss: [7.5745, 47.5217],
  bs_claragraben: [7.5951, 47.5638],
  bs_bruderholz: [7.585, 47.5325],
  bs_wiesenplatz: [7.585, 47.573],
  bs_bachgraben: [7.5527, 47.5605],
  bs_euroairport: [7.5299, 47.5959],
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

/** Geografischer Verlauf einer Linie: aus ihren Stationskoordinaten
 * abgeleitet (eine Wahrheit — keine doppelte Geometrie). Stationen
 * ohne Koordinate werden übersprungen. */
export function linienVerlauf(stationIds: string[]): [number, number][] {
  return stationIds.map((id) => STATION_KOORD[id]).filter((c): c is [number, number] => !!c);
}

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
