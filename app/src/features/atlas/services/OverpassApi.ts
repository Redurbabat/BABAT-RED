import type { LinienTyp } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — echte Streckengeometrie + offizielle Linienfarbe
 * aus OpenStreetMap (Overpass API). Läuft im Browser des Nutzers
 * (CORS-fähig, ohne Key). Damit brauchen wir KEINEN schweren
 * GTFS-Static-Download: OSM hat die BVB/BLT-Routen als
 * `type=route`-Relationen mit `colour`-Tag und Wege-Geometrie.
 * Ergebnisse werden pro Linie gecacht. © OpenStreetMap contributors.
 * ============================================================ */

const ENDPUNKT = "https://overpass-api.de/api/interpreter";
const TIMEOUT_MS = 25000;
// Grosszügige Bounding-Box um Basel (inkl. Grenzregion D/F und BLT-Äste).
const BBOX = "47.40,7.40,47.65,7.75";

export interface OsmStrecke {
  farbe: string | null; // offizielle Linienfarbe (colour-Tag), falls erfasst
  segmente: [number, number][][]; // Wege als [lon,lat]-Ketten
  quelleName: string | null; // OSM-Relationsname (z. B. "Tram 8: …")
}

const overpassTyp: Record<LinienTyp, string> = { tram: "tram", sbahn: "train", zug: "train", bus: "bus" };

interface OsmNode { lat: number; lon: number }
interface OsmMember { type: string; role?: string; geometry?: OsmNode[] }
interface OsmElement { type: string; tags?: Record<string, string>; members?: OsmMember[] }

const cache = new Map<string, OsmStrecke>();

function normFarbe(c: string | undefined): string | null {
  if (!c) return null;
  const t = c.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(t)) return t;
  // Benannte Farben (z. B. "green") an CSS durchreichen, sonst null.
  return /^[a-zA-Z]+$/.test(t) ? t.toLowerCase() : null;
}

/** Wählt die passendste Relation: bevorzugt BVB/BLT/TNW mit colour-Tag. */
function waehleRelation(elemente: OsmElement[]): OsmElement | undefined {
  const rels = elemente.filter((e) => e.type === "relation" && e.members?.length);
  if (!rels.length) return undefined;
  const score = (e: OsmElement) => {
    const t = e.tags || {};
    let s = 0;
    if (normFarbe(t.colour || t.color)) s += 4;
    const netz = `${t.network || ""} ${t.operator || ""}`.toUpperCase();
    if (/BVB|BLT|TNW/.test(netz)) s += 2;
    if (t.from && t.to) s += 1;
    return s;
  };
  return [...rels].sort((a, b) => score(b) - score(a))[0];
}

/** Echte Strecke + Farbe einer Linie aus OSM laden (throws bei Fehler). */
export async function ladeOsmStrecke(typ: LinienTyp, ref: string): Promise<OsmStrecke> {
  const key = `${typ}:${ref}`;
  const gecacht = cache.get(key);
  if (gecacht) return gecacht;

  const route = overpassTyp[typ];
  const query =
    `[out:json][timeout:25];` +
    `relation["type"="route"]["route"="${route}"]["ref"="${ref}"](${BBOX});` +
    `out tags geom;`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPUNKT, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: query,
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`OSM/Overpass: HTTP ${res.status}`);
    const data = (await res.json()) as { elements?: OsmElement[] };
    const rel = waehleRelation(data.elements || []);
    if (!rel) throw new Error(`Linie ${ref} ist in OpenStreetMap (Region Basel) nicht als Route erfasst.`);

    const segmente: [number, number][][] = (rel.members || [])
      .filter((m) => m.type === "way" && m.geometry && m.geometry.length > 1)
      .map((m) => m.geometry!.map((n): [number, number] => [n.lon, n.lat]));
    if (!segmente.length) throw new Error("OSM: Route ohne Geometrie.");

    const strecke: OsmStrecke = {
      farbe: normFarbe(rel.tags?.colour || rel.tags?.color),
      segmente,
      quelleName: rel.tags?.name ?? null,
    };
    cache.set(key, strecke);
    return strecke;
  } finally {
    clearTimeout(timer);
  }
}

/** Alle OSM-Segmente als flache Punktliste (für Bounding-Box/Projektion). */
export function osmPunkte(strecke: OsmStrecke): [number, number][] {
  return strecke.segmente.flat();
}
