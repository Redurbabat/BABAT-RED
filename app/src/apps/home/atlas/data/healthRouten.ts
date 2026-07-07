/* ============================================================
 * RED Atlas Phase 5 — Health-Routen-Katalog (Basel).
 * Echte, grob nachgezeichnete Wegverläufe (WGS84) entlang
 * bekannter Lauf-/Velostrecken; Distanz wird per Haversine aus
 * den Koordinaten berechnet (AtlasService.routenDistanzKm).
 * Eigene GPS-Aufzeichnungen folgen mit dem Health OS (R4) —
 * dann werden diese Katalog-Routen um persönliche ergänzt.
 * ============================================================ */

export interface HealthRoute {
  id: string;
  name: string;
  typ: "lauf" | "velo";
  farbe: string;
  beschreibung: string;
  start: string;
  koordinaten: [number, number][]; // [lon, lat]
}

export const HEALTH_ROUTEN: HealthRoute[] = [
  {
    id: "rheinuferlauf",
    name: "Rheinuferweg-Lauf",
    typ: "lauf",
    farbe: "#fb7185",
    start: "Wettsteinbrücke",
    beschreibung: "Klassiker am Kleinbasler Ufer: Wettsteinbrücke → Dreirosenbrücke und über Grossbasel zurück. Flach, durchgehend am Wasser.",
    koordinaten: [
      [7.5924, 47.5591], [7.5959, 47.5615], [7.5921, 47.5646], [7.5871, 47.5666],
      [7.5808, 47.5683], [7.5745, 47.5695], [7.5698, 47.5701], [7.5661, 47.5677],
      [7.5735, 47.5645], [7.5809, 47.5620], [7.5866, 47.5595], [7.5901, 47.5574],
      [7.5924, 47.5591],
    ],
  },
  {
    id: "stalban",
    name: "St.-Alban-Runde",
    typ: "lauf",
    farbe: "#f472b6",
    start: "St. Alban-Tor",
    beschreibung: "Kurze Feierabendrunde: St. Alban-Tal, Mühlegraben und Rheinpromenade — ruhig und schattig.",
    koordinaten: [
      [7.6005, 47.5528], [7.6051, 47.5541], [7.6094, 47.5560], [7.6062, 47.5581],
      [7.6013, 47.5567], [7.5975, 47.5551], [7.6005, 47.5528],
    ],
  },
  {
    id: "birs_velo",
    name: "Velorunde Birsköpfli–Muttenz",
    typ: "velo",
    farbe: "#c084fc",
    start: "Birsköpfli",
    beschreibung: "Der Birs entlang bis Muttenz und über die Hard zurück — kaum Verkehr, gut asphaltiert.",
    koordinaten: [
      [7.6079, 47.5487], [7.6151, 47.5432], [7.6220, 47.5389], [7.6304, 47.5352],
      [7.6449, 47.5334], [7.6421, 47.5407], [7.6321, 47.5461], [7.6203, 47.5497],
      [7.6114, 47.5511], [7.6079, 47.5487],
    ],
  },
];

export function findeHealthRoute(id: string): HealthRoute | undefined {
  return HEALTH_ROUTEN.find((r) => r.id === id);
}
