import type { AtlasAbfahrt, LinienTyp, RoutenSchritt } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas Phase 3 — echte ÖV-Daten über transport.opendata.ch
 * (offizielle Schweizer OpenData-ÖV-API: kostenlos, ohne Key,
 * CORS-freundlich; gespeist aus den SBB-/GTFS-Daten).
 * Datenschutz: Anfragen enthalten NUR Stations-/Ortsnamen.
 * Abschaltbar über den 📡-Schalter (DB.atlas.liveDaten).
 * Jede Funktion wirft bei Fehlern — die UI fällt dann sichtbar
 * auf die deterministischen Mockdaten aus AtlasService zurück.
 * ============================================================ */

const BASIS = "https://transport.opendata.ch/v1";
const TIMEOUT_MS = 6000;

async function hole(pfad: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASIS}${pfad}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`ÖV-API: HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function typAus(category: string): LinienTyp {
  const c = (category || "").toUpperCase();
  if (c === "T" || c === "TRAM" || c === "NFT") return "tram";
  if (c === "B" || c === "BUS" || c === "NFB") return "bus";
  if (c.startsWith("S")) return "sbahn";
  return "zug";
}

const TYP_FARBE: Record<LinienTyp, string> = { tram: "#2f9e44", bus: "#7048e8", zug: "#c92a2a", sbahn: "#1971c2" };

function minutenBis(isoZeit: string, jetzt: Date): number {
  return Math.max(0, Math.round((new Date(isoZeit).getTime() - jetzt.getTime()) / 60000));
}

interface ApiStationboardEintrag {
  name?: string;
  category?: string;
  number?: string;
  to?: string;
  stop?: { departure?: string; delay?: number | null; platform?: string | null };
}

/** Echte Abfahrtstafel einer Station (per Stationsname). */
export async function liveAbfahrten(stationName: string, limit = 10, jetzt = new Date()): Promise<AtlasAbfahrt[]> {
  const data = (await hole(`/stationboard?station=${encodeURIComponent(stationName)}&limit=${limit}`)) as {
    stationboard?: ApiStationboardEintrag[];
  };
  const brett = data.stationboard;
  if (!Array.isArray(brett) || !brett.length) throw new Error("ÖV-API: keine Abfahrten erhalten");
  return brett
    .filter((e) => e.stop?.departure)
    .map((e) => {
      const typ = typAus(e.category || "");
      const delay = e.stop?.delay ?? 0;
      const nummer = (e.number || "").toString();
      return {
        linieId: `live-${e.category}-${nummer}`,
        linieName: nummer && nummer.length <= 4 ? `${e.category === "T" ? "" : e.category || ""}${nummer}`.trim() : e.name || "?",
        typ,
        farbe: TYP_FARBE[typ],
        ziel: e.to || "—",
        inMin: minutenBis(e.stop!.departure!, jetzt) + (delay || 0),
        gleis: e.stop?.platform || undefined,
        status: delay && delay > 0 ? "verspaetet" as const : "puenktlich" as const,
        verspaetungMin: delay || 0,
      };
    });
}

/* ===== Stations-Suche (Phase 6): jede CH-Haltestelle per /locations =====
 * Authoritative Quelle für ALLE Schweizer Bahnhöfe/Haltestellen (aus den
 * GTFS-/HAFAS-Daten hinter transport.opendata.ch). Gesendet wird nur der
 * Suchbegriff. */
export interface LiveStation {
  id: string;
  name: string;
  lon: number;
  lat: number;
  distanzM?: number; // Luftlinie in Metern (nur bei Nähe-Suche)
}

interface ApiLocation {
  id?: string;
  name?: string;
  distance?: number | null; // Meter (bei x/y-Suche)
  coordinate?: { x?: number | null; y?: number | null }; // x=lat, y=lon
}

/** Haltestellen in der Nähe eines Standorts (wie „in der Nähe" der SBB-App).
 * Sendet die (ungefähren) Koordinaten an transport.opendata.ch, um die
 * nächsten Stationen zu finden — sonst nichts. Sortiert nach Distanz. */
export async function naheStationen(lat: number, lon: number, limit = 12): Promise<LiveStation[]> {
  // API-Konvention: x = Breitengrad (lat), y = Längengrad (lon).
  const data = (await hole(`/locations?x=${lat}&y=${lon}&type=station`)) as { stations?: ApiLocation[] };
  const roh = data.stations;
  if (!Array.isArray(roh)) throw new Error("ÖV-API: Nähe-Suche fehlgeschlagen");
  return roh
    .filter((s) => s.name)
    .map((s) => ({
      id: s.id || s.name!,
      name: s.name!,
      lat: s.coordinate?.x ?? 0,
      lon: s.coordinate?.y ?? 0,
      distanzM: s.distance ?? undefined,
    }))
    .sort((a, b) => (a.distanzM ?? 9e9) - (b.distanzM ?? 9e9))
    .slice(0, limit);
}

export async function sucheStationen(query: string): Promise<LiveStation[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const data = (await hole(`/locations?query=${encodeURIComponent(q)}&type=station`)) as { stations?: ApiLocation[] };
  const roh = data.stations;
  if (!Array.isArray(roh)) throw new Error("ÖV-API: Suche fehlgeschlagen");
  return roh
    .filter((s) => s.name)
    .map((s) => ({
      id: s.id || s.name!,
      name: s.name!,
      lat: s.coordinate?.x ?? 0,
      lon: s.coordinate?.y ?? 0,
    }));
}

export interface LiveVerbindung {
  abfahrt: string; // "08:23"
  ankunft: string;
  gleis?: string;
  dauerMin: number;
  umstiege: number;
  produkte: string[];
  schritte: RoutenSchritt[];
}

function uhrzeit(iso: string | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function dauerMinuten(dauer: string | undefined, abIso?: string, anIso?: string): number {
  // Format "00d00:53:00"
  const m = (dauer || "").match(/(\d+)d(\d+):(\d+)/);
  if (m) return Number(m[1]) * 1440 + Number(m[2]) * 60 + Number(m[3]);
  if (abIso && anIso) return Math.round((new Date(anIso).getTime() - new Date(abIso).getTime()) / 60000);
  return 0;
}

interface ApiSection {
  walk?: unknown;
  journey?: { category?: string; number?: string; to?: string } | null;
  departure?: { station?: { name?: string }; departure?: string; platform?: string | null };
  arrival?: { station?: { name?: string }; arrival?: string };
}

interface ApiConnection {
  from?: { departure?: string; platform?: string | null };
  to?: { arrival?: string };
  duration?: string;
  transfers?: number;
  products?: string[];
  sections?: ApiSection[];
}

/** Echte Verbindungen A→B (max. 4). */
export async function liveVerbindungen(von: string, nach: string): Promise<LiveVerbindung[]> {
  const data = (await hole(`/connections?from=${encodeURIComponent(von)}&to=${encodeURIComponent(nach)}&limit=4`)) as {
    connections?: ApiConnection[];
  };
  const conns = data.connections;
  if (!Array.isArray(conns) || !conns.length) throw new Error("ÖV-API: keine Verbindungen gefunden");
  return conns.map((c) => ({
    abfahrt: uhrzeit(c.from?.departure),
    ankunft: uhrzeit(c.to?.arrival),
    gleis: c.from?.platform || undefined,
    dauerMin: dauerMinuten(c.duration, c.from?.departure, c.to?.arrival),
    umstiege: c.transfers ?? 0,
    produkte: (c.products || []).filter(Boolean),
    schritte: (c.sections || []).map((s): RoutenSchritt => {
      const ab = s.departure?.station?.name || "?";
      const an = s.arrival?.station?.name || "?";
      const min = s.departure?.departure && s.arrival?.arrival
        ? Math.max(1, Math.round((new Date(s.arrival.arrival).getTime() - new Date(s.departure.departure).getTime()) / 60000))
        : 1;
      if (!s.journey) return { ico: "🚶", text: `Fussweg ${ab} → ${an}`, dauerMin: min };
      const linie = `${s.journey.category || ""} ${s.journey.number || ""}`.trim();
      const typ = typAus(s.journey.category || "");
      const ico = typ === "tram" ? "🚊" : typ === "bus" ? "🚌" : "🚆";
      return {
        ico,
        text: `${linie} ab ${ab} (${uhrzeit(s.departure?.departure)}${s.departure?.platform ? `, Gleis ${s.departure.platform}` : ""}) → ${an}`,
        dauerMin: min,
      };
    }),
  }));
}
