import type { AtlasState, DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { ATLAS_LINIEN, ATLAS_STATIONEN, ATLAS_WETTER_BASIS } from "../data/atlasData";
import { ATLAS_LAEDEN, LADEN_KETTEN } from "../data/atlasStoreData";
import { KANTONE, SCHWEIZ_GESAMT } from "../data/atlasSwissData";
import { HEALTH_ROUTEN } from "../data/healthRouten";
import type {
  AtlasAbfahrt,
  AtlasLaden,
  AtlasLinie,
  AtlasOrt,
  AtlasStation,
  AtlasWetter,
  CeoEmpfehlung,
  KantonInfo,
  LadenKette,
  OrtTyp,
  RoutenVorschlag,
  VerkehrsMittel,
} from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — Service (Phase 1).
 * EINZIGE Stelle mit "Datenquellen-Wissen": heute Mockdaten aus
 * data/atlasData.ts, später echte APIs (GTFS/opentransportdata.swiss,
 * MeteoSwiss). Die Signaturen bleiben dabei stabil (Muster wie
 * OllamaService). Abfahrten sind deterministisch aus der Uhrzeit
 * abgeleitet — testbar, kein Math.random im Fahrplan.
 * ============================================================ */

/* ===== Zustand (DB.atlas, selbstheilend wie elDB/ros) ===== */
const STANDARD_ORTE: AtlasOrt[] = [
  { id: "ort_zuhause", name: "Zuhause", ico: "🏠", typ: "zuhause", adresse: "Basel", notiz: "" },
  { id: "ort_schule", name: "Schule", ico: "🎓", typ: "schule", adresse: "Basel", notiz: "" },
  { id: "ort_arbeit", name: "Arbeit / Baustelle", ico: "🏗️", typ: "arbeit", adresse: "Region Basel", notiz: "" },
  { id: "ort_fitness", name: "Fitness", ico: "💪", typ: "fitness", adresse: "Basel", notiz: "" },
];

export function atlasDB(db: DB): AtlasState {
  if (!db.atlas) db.atlas = { orte: STANDARD_ORTE.map((o) => ({ ...o })), favoriten: ["bs_bahnhofsbb", "tram8"], liveDaten: true };
  if (!db.atlas.orte) db.atlas.orte = [];
  if (!db.atlas.favoriten) db.atlas.favoriten = [];
  if (db.atlas.liveDaten === undefined) db.atlas.liveDaten = true;
  return db.atlas;
}

/** Lesen ohne DB-Mutation (für Komponenten ausserhalb von update()).
 * Nur die ÖV-Basisfelder; die Welt-Atlas-Felder liest WeltService.leseWelt(). */
export function leseAtlas(db: DB): Pick<AtlasState, "orte" | "favoriten"> & { liveDaten: boolean } {
  if (!db.atlas) return { orte: STANDARD_ORTE.map((o) => ({ ...o })), favoriten: ["bs_bahnhofsbb", "tram8"], liveDaten: true };
  return { orte: db.atlas.orte ?? [], favoriten: db.atlas.favoriten ?? [], liveDaten: db.atlas.liveDaten ?? true };
}

export function setLiveDaten(wert: boolean) {
  return (db: DB) => {
    atlasDB(db).liveDaten = wert;
  };
}

export function toggleFavorit(id: string) {
  return (db: DB) => {
    const a = atlasDB(db);
    a.favoriten = a.favoriten.includes(id) ? a.favoriten.filter((f) => f !== id) : [...a.favoriten, id];
  };
}

/** Lieblings-Haltestellen (Stationsnamen) für „In der Nähe". */
export function leseFavStations(db: DB): string[] {
  return db.atlas?.favStations ?? [];
}
export function toggleFavStation(name: string) {
  return (db: DB) => {
    const a = atlasDB(db);
    a.favStations ??= [];
    a.favStations = a.favStations.includes(name) ? a.favStations.filter((n) => n !== name) : [...a.favStations, name];
  };
}

export function addOrt(name: string, adresse: string, ico: string, typ: OrtTyp = "eigener") {
  return (db: DB) => {
    const a = atlasDB(db);
    a.orte = [...a.orte, { id: uid(), name, ico, typ, adresse, notiz: "" }];
  };
}

export function setOrtNotiz(id: string, notiz: string) {
  return (db: DB) => {
    const a = atlasDB(db);
    a.orte = a.orte.map((o) => (o.id === id ? { ...o, notiz } : o));
  };
}

export function entferneOrt(id: string) {
  return (db: DB) => {
    const a = atlasDB(db);
    a.orte = a.orte.filter((o) => o.id !== id);
  };
}

/* ===== Nachschlagen ===== */
export function findeStation(id: string): AtlasStation | undefined {
  return ATLAS_STATIONEN.find((s) => s.id === id);
}

export function findeLinie(id: string): AtlasLinie | undefined {
  return ATLAS_LINIEN.find((l) => l.id === id);
}

export function stationenVon(linie: AtlasLinie): AtlasStation[] {
  return linie.stationen.map(findeStation).filter((s): s is AtlasStation => !!s);
}

/* ===== Abfahrten (deterministisch aus der Uhrzeit) ===== */
function tagesMinute(jetzt: Date): number {
  return jetzt.getHours() * 60 + jetzt.getMinutes();
}

/** Mock-Verspätung: stabil pro Linie+Stunde, damit die UI ruhig bleibt. */
function mockVerspaetung(linie: AtlasLinie, jetzt: Date): number {
  const h = jetzt.getHours();
  const kennzahl = (linie.id.length * 7 + h * 13) % 10;
  if (linie.typ === "zug" && kennzahl >= 8) return 3;
  if (linie.typ === "sbahn" && kennzahl === 7) return 2;
  return 0;
}

export function abfahrten(stationId: string, jetzt = new Date(), proLinie = 2): AtlasAbfahrt[] {
  const minute = tagesMinute(jetzt);
  const out: AtlasAbfahrt[] = [];
  for (const linie of ATLAS_LINIEN) {
    const pos = linie.stationen.indexOf(stationId);
    if (pos < 0) continue;
    const versatz = pos * 2; // spätere Station = späterer Takt-Versatz
    const delay = mockVerspaetung(linie, jetzt);
    for (let n = 0; n < proLinie; n++) {
      const naechste = linie.taktMin - ((minute + versatz) % linie.taktMin) + n * linie.taktMin;
      const richtungHin = n % 2 === 0;
      out.push({
        linieId: linie.id,
        linieName: linie.name,
        typ: linie.typ,
        farbe: linie.farbe,
        ziel: richtungHin ? linie.nach : linie.von,
        inMin: naechste + delay,
        gleis: linie.typ === "zug" || linie.typ === "sbahn" ? String(4 + ((pos + n * 3) % 12)) : undefined,
        status: delay > 0 ? "verspaetet" : "puenktlich",
        verspaetungMin: delay,
      });
    }
  }
  return out.sort((a, b) => a.inMin - b.inMin);
}

/* ===== Wetter (Mock, variiert stabil über den Tag des Jahres) ===== */
export function wetterHeute(jetzt = new Date()): AtlasWetter[] {
  const start = new Date(jetzt.getFullYear(), 0, 0);
  const tag = Math.floor((jetzt.getTime() - start.getTime()) / 86400000);
  return ATLAS_WETTER_BASIS.map((w, i) => ({ ...w, tempC: w.tempC + ((tag + i) % 5) - 2 }));
}

export function wetterFuer(ort: string, jetzt = new Date()): AtlasWetter {
  return wetterHeute(jetzt).find((w) => w.ort === ort) ?? wetterHeute(jetzt)[0];
}

/* ===== ÖV-Status (Mock-Netzlage) ===== */
export interface NetzStatus {
  linie: AtlasLinie;
  status: "puenktlich" | "verspaetet";
  text: string;
}

export function netzStatus(jetzt = new Date()): NetzStatus[] {
  return ATLAS_LINIEN.map((l) => {
    const delay = mockVerspaetung(l, jetzt);
    return {
      linie: l,
      status: delay > 0 ? "verspaetet" as const : "puenktlich" as const,
      text: delay > 0 ? `+${delay} min — ${l.von} → ${l.nach}` : `Pünktlich — ${l.von} → ${l.nach}`,
    };
  });
}

/* ===== Routen-Planer (Mock, plausibel & deterministisch) ===== */
function pseudoKm(von: string, nach: string): number {
  let h = 0;
  for (const c of (von + "→" + nach).toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 997;
  return 1.5 + (h % 65) / 10; // 1.5–8 km innerhalb der Region
}

export function planeRoute(von: string, nach: string, mittel: VerkehrsMittel): RoutenVorschlag {
  const km = pseudoKm(von, nach);
  const kmText = km.toFixed(1);
  const rund = (min: number) => Math.max(2, Math.round(min));
  switch (mittel) {
    case "fuss":
      return { mittel, label: "Zu Fuss", ico: "🚶", dauerMin: rund(km * 12), schritte: [
        { ico: "🚶", text: `${kmText} km zu Fuss von ${von} nach ${nach}`, dauerMin: rund(km * 12) },
      ], hinweis: "Gesündeste Option — zählt auf dein Bewegungsziel." };
    case "velo":
      return { mittel, label: "Fahrrad", ico: "🚴", dauerMin: rund(km * 4), schritte: [
        { ico: "🚴", text: `${kmText} km mit dem Velo (Rheinroute bevorzugt)`, dauerMin: rund(km * 4) },
      ], hinweis: "Velostation Basel SBB: Abstellplätze frei (Mock)." };
    case "auto":
      return { mittel, label: "Auto", ico: "🚗", dauerMin: rund(km * 2.2 + 6), schritte: [
        { ico: "🚗", text: `${kmText} km Fahrt`, dauerMin: rund(km * 2.2) },
        { ico: "🅿️", text: "Parkplatz suchen (Innenstadt-Zuschlag)", dauerMin: 6 },
      ], hinweis: "In der Basler Innenstadt meist langsamer als das Tram." };
    case "tram":
      return { mittel, label: "Tram", ico: "🚊", dauerMin: rund(4 + km * 3), schritte: [
        { ico: "🚶", text: `Zur Haltestelle (${von})`, dauerMin: 4 },
        { ico: "🚊", text: `Linie 8 Richtung ${nach}`, dauerMin: rund(km * 3) },
      ] };
    case "bus":
      return { mittel, label: "Bus", ico: "🚌", dauerMin: rund(5 + km * 3.4), schritte: [
        { ico: "🚶", text: `Zur Bushaltestelle (${von})`, dauerMin: 5 },
        { ico: "🚌", text: `Bus 30 Richtung ${nach}`, dauerMin: rund(km * 3.4) },
      ] };
    case "zug":
      return { mittel, label: "Zug", ico: "🚆", dauerMin: rund(8 + km * 1.6), schritte: [
        { ico: "🚶", text: `Zum Bahnhof (${von})`, dauerMin: 6 },
        { ico: "🚆", text: `IC/S-Bahn Richtung ${nach}, Gleis 7 (Mock)`, dauerMin: rund(km * 1.6) },
        { ico: "🚶", text: "Vom Bahnhof ans Ziel", dauerMin: 2 },
      ] };
    default: // oev: beste Kombi
      return { mittel: "oev", label: "ÖV (beste Kombi)", ico: "🚉", dauerMin: rund(6 + km * 2.8), schritte: [
        { ico: "🚶", text: `Zur Haltestelle (${von})`, dauerMin: 4 },
        { ico: "🚊", text: "Tram 10 bis Basel SBB", dauerMin: rund(km * 1.6) },
        { ico: "🚆", text: `S-Bahn Richtung ${nach}`, dauerMin: rund(km * 1.2) },
      ], hinweis: "Umstieg Basel SBB: 4 min (Passerelle)." };
  }
}

export function alleRouten(von: string, nach: string): RoutenVorschlag[] {
  const mittel: VerkehrsMittel[] = ["oev", "zug", "tram", "bus", "velo", "fuss", "auto"];
  return mittel.map((m) => planeRoute(von, nach, m)).sort((a, b) => a.dauerMin - b.dauerMin);
}

/* ===== Health-Routen (Phase 5) ===== */

/** Haversine-Distanz einer Route in km (aus echten Koordinaten). */
export function routenDistanzKm(koordinaten: [number, number][]): number {
  let km = 0;
  for (let i = 1; i < koordinaten.length; i++) {
    const [lon1, lat1] = koordinaten[i - 1];
    const [lon2, lat2] = koordinaten[i];
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    km += 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  return Math.round(km * 100) / 100;
}

/** Geschätzte Dauer: Lauf ~6.5 min/km, Velo ~3 min/km. */
export function routenDauerMin(distanzKm: number, typ: "lauf" | "velo"): number {
  return Math.round(distanzKm * (typ === "lauf" ? 6.5 : 3));
}

/* ===== Läden (Phase „Switzerland": Mock aus atlasStoreData) ===== */

export interface LadenMitStatus {
  laden: AtlasLaden;
  kette: { label: string; farbe: string; ico: string };
  offen: boolean;
  /** "bis 20:00" | "ab 08:00" | "heute geschlossen" */
  statusText: string;
  /** Offen, aber es schliesst in ≤ 45 min. */
  schliesstBald: boolean;
  station?: AtlasStation;
}

function minutenText(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Offen-Status eines Ladens — deterministisch aus der Uhrzeit. */
export function ladenStatus(laden: AtlasLaden, jetzt = new Date()): LadenMitStatus {
  const fenster = laden.zeiten[jetzt.getDay()];
  const minute = tagesMinute(jetzt);
  const kette = LADEN_KETTEN[laden.kette];
  const station = laden.stationId ? findeStation(laden.stationId) : undefined;
  if (!fenster) {
    return { laden, kette, offen: false, statusText: "heute geschlossen", schliesstBald: false, station };
  }
  if (minute < fenster.vonMin) {
    return { laden, kette, offen: false, statusText: `öffnet ${minutenText(fenster.vonMin)}`, schliesstBald: false, station };
  }
  if (minute >= fenster.bisMin) {
    return { laden, kette, offen: false, statusText: "geschlossen", schliesstBald: false, station };
  }
  return {
    laden,
    kette,
    offen: true,
    statusText: `offen bis ${minutenText(fenster.bisMin)}`,
    schliesstBald: fenster.bisMin - minute <= 45,
    station,
  };
}

/** Alle Läden mit Status; offene zuerst, dann alphabetisch. */
export function laedenMitStatus(kette?: LadenKette | "alle", jetzt = new Date()): LadenMitStatus[] {
  return ATLAS_LAEDEN
    .filter((l) => !kette || kette === "alle" || l.kette === kette)
    .map((l) => ladenStatus(l, jetzt))
    .sort((a, b) => Number(b.offen) - Number(a.offen) || a.laden.name.localeCompare(b.laden.name, "de"));
}

export function ladenKetten() {
  return LADEN_KETTEN;
}

/* ===== Schweiz-Fakten (statisch aus atlasSwissData) ===== */

export function alleKantone(suche = ""): KantonInfo[] {
  const q = suche.trim().toLowerCase();
  const liste = q
    ? KANTONE.filter((k) =>
        k.name.toLowerCase().includes(q) || k.id.toLowerCase().includes(q) || k.hauptort.toLowerCase().includes(q))
    : KANTONE;
  return [...liste].sort((a, b) => b.einwohner - a.einwohner);
}

export function schweizGesamt() {
  return SCHWEIZ_GESAMT;
}

/* ===== RED-CEO-Empfehlungen (Mock, aber echte App-Daten) =====
 * Architektur wie CoreSnapshot: deterministisch regelbasiert; eine
 * spätere KI VERBESSERT nur die Formulierung. Kalender-Anbindung ist
 * bereits echt (liest db.kalender über dieselbe Datumslogik). */
export function ceoEmpfehlungen(db: DB, jetzt = new Date(), wetterBasel?: AtlasWetter): CeoEmpfehlung[] {
  const out: CeoEmpfehlung[] = [];
  // Phase 4: echtes Wetter (open-meteo) kommt als Override aus dem AiPanel.
  const wetter = wetterBasel ?? wetterFuer("Basel", jetzt);
  const status = netzStatus(jetzt);
  const linie8 = status.find((s) => s.linie.id === "tram8");
  const sbb = abfahrten("bs_bahnhofsbb", jetzt, 1);

  if (linie8) {
    out.push({
      ico: "🚊",
      dringlich: linie8.status === "verspaetet",
      text: linie8.status === "puenktlich" ? "Linie 8 ist pünktlich." : `Linie 8 hat Verspätung (${linie8.text}).`,
    });
  }

  const heute = iso(jetzt);
  const zeitJetzt = `${String(jetzt.getHours()).padStart(2, "0")}:${String(jetzt.getMinutes()).padStart(2, "0")}`;
  const naechsterTermin = (db.kalender || [])
    .filter((e) => e.date === heute && e.time && e.time > zeitJetzt)
    .sort((a, b) => a.time.localeCompare(b.time))[0];
  const zug = sbb.find((a) => a.typ === "zug" || a.typ === "sbahn");
  if (naechsterTermin && zug) {
    out.push({
      ico: "🕐",
      dringlich: false,
      text: `Nächster Termin „${naechsterTermin.title}" um ${naechsterTermin.time}. Wenn du jetzt losgehst, erreichst du Basel SBB rechtzeitig (${zug.linieName} in ${zug.inMin} min, Gleis ${zug.gleis ?? "—"}).`,
    });
  } else if (zug) {
    out.push({
      ico: "🚆",
      dringlich: false,
      text: `Nächster Zug ab Basel SBB: ${zug.linieName} Richtung ${zug.ziel} in ${zug.inMin} min (Gleis ${zug.gleis ?? "—"}).`,
    });
  }

  out.push(
    wetter.regenProzent <= 30
      ? { ico: "🚴", dringlich: false, text: `Heute wäre das Fahrrad gut: ${wetter.ico} ${wetter.zustand}, ${wetter.tempC} °C, nur ${wetter.regenProzent} % Regenrisiko.` }
      : { ico: "☔", dringlich: false, text: `${wetter.regenProzent} % Regenrisiko (${wetter.zustand}) — heute lieber Tram/Zug statt Velo.` }
  );

  // Phase 5: bei gutem Wetter eine Health-Route vorschlagen (deterministisch).
  if (wetter.regenProzent <= 30) {
    const route = HEALTH_ROUTEN[tagesMinute(jetzt) >= 17 * 60 ? 1 : 0];
    const km = routenDistanzKm(route.koordinaten);
    out.push({
      ico: "❤️",
      dringlich: false,
      text: `Gutes Wetter für Bewegung: ${route.name} (${km} km, ~${routenDauerMin(km, route.typ)} min) — im Atlas unter Routen.`,
    });
  }

  return out;
}
