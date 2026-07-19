/* ============================================================
 * ⚡ RED Schalt-Sim — generische Simulations-Engine (Team VOLT).
 * Eine Schaltung ist reine DATEN (Bauteile + Drähte); die Engine
 * berechnet daraus deterministisch, wo Strom fliesst:
 *   1. Potenzial-Ausbreitung (L1/L2/L3/N/PE + Trafo-Sekundär) über
 *      Drähte und GESCHLOSSENE Kontakte (0-Ohm-Kanten).
 *   2. Lasten (Lampe, Motor, Heizung …) sind Kanten mit Widerstand:
 *      eine Kante „führt Strom", wenn sie auf mindestens einem
 *      einfachen Pfad zwischen zwei VERSCHIEDENEN Potenzialen liegt.
 *   3. Kurzschluss = 0-Ohm-Pfad zwischen verschiedenen Potenzialen
 *      → LS/Sicherung löst aus. Erdschluss-Strom → FI löst aus.
 *   4. tick() bewegt Zeit: Treppenlicht-Relais, Nachlauf, Storen-
 *      Position, Boilertemperatur (rein simulierte Grössen).
 * Kein three.js, keine Dependencies — Muster Realm/Universum.
 * ============================================================ */

export type BauteilTyp =
  | "quelle"        // Einspeisung: label bestimmt Potenzial (L, N, PE, L1, L2, L3)
  | "lampe"         // Leuchte (Last)
  | "steckdose"     // Steckdose; zustand.watt simuliert eingesteckten Verbraucher
  | "klingel"       // Sonnerie (Last, Kleinspannung)
  | "heizung"       // Heizelement (Last, z. B. Boiler)
  | "motor"         // einphasiger Motor (Last), z. B. Ventilator
  | "storenmotor"   // Motor mit 2 Wicklungen auf/ab + position 0..100
  | "drehstrommotor"// M3~: Pins u/v/w, läuft bei ≥2 Phasen, richtung aus Phasenlage
  | "schalter"      // Ausschalter (Schema 0)
  | "serienschalter"// Serienschalter (Schema 1): 2 unabhängige Kontakte
  | "taster"        // Schliesser, federnd
  | "oeffner"       // Öffner-Taster (NC)
  | "wechsler"      // Wechselschalter (Schema 3): com → a | b
  | "kreuz"         // Kreuzschalter (Schema 6): gerade | gekreuzt
  | "stromstoss"    // Stromstossrelais: Spule a1/a2, Kontakt k1/k2 (toggelt)
  | "treppenlicht"  // Treppenhaus-Zeitrelais: Spulen-Puls schliesst für restzeit
  | "nachlauf"      // Nachlauf-Relais: Kontakt zu solange Spule an ODER restzeit
  | "schuetz"       // Schütz: Spule a1/a2; Haupt 1-2/3-4/5-6 (NO), Hilfs 13-14 (NO), 21-22 (NC)
  | "fi"            // FI/RCD 2-polig: l1-l2, n1-n2; löst bei Erdschluss-Strom aus
  | "ls"            // Leitungsschutzschalter: p1-p2; löst bei Kurzschluss/Überlast aus
  | "sicherung"     // Schmelzsicherung: p1-p2; löst bei Kurzschluss aus (zerstört)
  | "motorschutz"   // Motorschutzschalter: 3-polig, thermisch (Überlast simulierbar)
  | "trafo"         // Klingeltrafo: primär p1/p2 (Last) → sekundär s1/s2 (Quelle TL/TN)
  | "pir"           // Bewegungsmelder: Kontakt zu solange bewegung-restzeit läuft
  | "dimmer"        // Dimmer: stufe 0..100; >0 = Kontakt zu, Lampe gedimmt
  | "zeitschaltuhr" // Kontakt zu, wenn stunde in [einAb, ausAb)
  | "daemmerung"    // Dämmerungsschalter: Kontakt zu, wenn helligkeit < schwelle
  | "thermostat"    // Öffnet, wenn temp >= soll (koppelAn: Heizung liefert temp)
  | "endschalter"   // Öffner; öffnet wenn gekoppelte Storen-position am Anschlag
  | "zeitrelais"    // Stern-Dreieck-Umschalter: nach restzeit wechselt Kontakt k1→k2
  | "erdschluss"    // Fehlerstelle: aktiv = Last von Pin p zur Erde (PE)
  | "klemme";       // Abzweigdose/Verteilpunkt: alle Pins verbunden (p1..p4)

export interface BauteilZustand {
  an?: boolean;          // schalter/serienschalter (kontakt2), dimmer intern
  an2?: boolean;         // serienschalter Kontakt 2
  gedrueckt?: boolean;   // taster/oeffner
  stellung?: 0 | 1;      // wechsler/kreuz
  kontakt?: boolean;     // stromstoss/treppenlicht/nachlauf/zeitrelais-Ausgang
  ausgeloest?: boolean;  // fi/ls/sicherung/motorschutz
  restzeit?: number;     // Sekunden (treppenlicht/nachlauf/pir/zeitrelais)
  spuleVorher?: boolean; // Flankenerkennung Stromstoss/Treppenlicht/Nachlauf
  position?: number;     // storenmotor 0 (unten) .. 100 (oben)
  temp?: number;         // heizung (Boiler) °C
  soll?: number;         // thermostat Solltemperatur
  stufe?: number;        // dimmer 0..100
  stunde?: number;       // zeitschaltuhr simulierte Uhrzeit 0..23.99
  helligkeit?: number;   // daemmerung Umgebungslicht 0..100
  bewegung?: boolean;    // pir: Bewegung im Erfassungsfeld
  watt?: number;         // steckdose: eingesteckte Last in Watt (0 = leer)
  aktiv?: boolean;       // erdschluss ein/aus
  /** Fehlersuche: defektes Bauteil leitet nicht (Kontakt UND Last tot) —
   * im Schaltbild sieht es normal aus, genau wie in der echten Anlage. */
  defekt?: boolean;
}

export interface BauteilDef {
  id: string;
  typ: BauteilTyp;
  x: number;             // Rasterspalte (Zeichnung)
  y: number;             // Rasterzeile
  label?: string;        // Anzeige; bei quelle = Potenzial (L, N, PE, L1…)
  ampere?: number;       // Laststrom (Überlast-Rechnung); LS/Sicherung: Nennstrom
  koppelAn?: string;     // endschalter→storenmotor, thermostat→heizung
  endeBei?: "oben" | "unten"; // endschalter: welcher Anschlag öffnet
  kippen?: boolean;      // vertikal gespiegelt (z. B. 2. Wechselschalter)
  zeit?: number;         // treppenlicht/nachlauf/pir/zeitrelais: Laufzeit s
  einAb?: number;        // zeitschaltuhr: Einschaltstunde
  ausAb?: number;        // zeitschaltuhr: Ausschaltstunde
  schwelle?: number;     // daemmerung: Lux-Schwelle 0..100
  init?: BauteilZustand;
}

export interface DrahtDef {
  von: string;           // "bauteilId.pin"
  nach: string;
  via?: [number, number][]; // optionale Zwischenpunkte (Raster) fürs Zeichnen
  farbe?: "L" | "N" | "PE" | "sw"; // Aderfarbe (braun/blau/grüngelb/schwarz)
}

/** Pins je Bauteiltyp — Topologie (Engine) und Zeichnung nutzen dieselbe Liste. */
export const PINS: Record<BauteilTyp, string[]> = {
  quelle: ["p"],
  lampe: ["p1", "p2"],
  steckdose: ["p1", "p2"],
  klingel: ["p1", "p2"],
  heizung: ["p1", "p2"],
  motor: ["p1", "p2"],
  storenmotor: ["auf", "ab", "n"],
  drehstrommotor: ["u", "v", "w"],
  schalter: ["p1", "p2"],
  serienschalter: ["p", "a", "b"],
  taster: ["p1", "p2"],
  oeffner: ["p1", "p2"],
  wechsler: ["com", "a", "b"],
  kreuz: ["a1", "a2", "b1", "b2"],
  stromstoss: ["a1", "a2", "k1", "k2"],
  treppenlicht: ["a1", "a2", "k1", "k2"],
  nachlauf: ["a1", "a2", "k1", "k2"],
  schuetz: ["a1", "a2", "h1", "h2", "h3", "h4", "h5", "h6", "no1", "no2", "nc1", "nc2"],
  fi: ["l1", "l2", "n1", "n2"],
  ls: ["p1", "p2"],
  sicherung: ["p1", "p2"],
  motorschutz: ["p1", "p2", "p3", "p4", "p5", "p6"],
  trafo: ["p1", "p2", "s1", "s2"],
  pir: ["p1", "p2"],
  dimmer: ["p1", "p2"],
  zeitschaltuhr: ["p1", "p2"],
  daemmerung: ["p1", "p2"],
  thermostat: ["p1", "p2"],
  endschalter: ["p1", "p2"],
  zeitrelais: ["a1", "a2", "k1", "k2", "d1", "d2"],
  erdschluss: ["p"],
  klemme: ["p1", "p2", "p3", "p4"],
};

/** Lasten (Widerstands-Kanten) je Typ. Relais-SPULEN sind ebenfalls Lasten —
 * so führt der Steuerstromkreis sichtbar Strom und `spuleAn` ist trivial. */
const LASTEN: Partial<Record<BauteilTyp, [string, string][]>> = {
  lampe: [["p1", "p2"]],
  klingel: [["p1", "p2"]],
  heizung: [["p1", "p2"]],
  motor: [["p1", "p2"]],
  storenmotor: [["auf", "n"], ["ab", "n"]],
  drehstrommotor: [["u", "v"], ["v", "w"], ["u", "w"]],
  trafo: [["p1", "p2"]],
  stromstoss: [["a1", "a2"]],
  treppenlicht: [["a1", "a2"]],
  nachlauf: [["a1", "a2"]],
  schuetz: [["a1", "a2"]],
  zeitrelais: [["a1", "a2"]],
};

/** Typischer Laststrom (A) je Typ für die Überlast-Rechnung. */
const AMPERE_STANDARD: Partial<Record<BauteilTyp, number>> = {
  lampe: 0.3, klingel: 0.1, heizung: 8, motor: 3, storenmotor: 1.5,
  drehstrommotor: 6, stromstoss: 0.05, treppenlicht: 0.05, nachlauf: 0.05,
  schuetz: 0.05, zeitrelais: 0.05, trafo: 0.1,
};

export type Potenzial = string; // "L", "N", "PE", "L1".., "TL", "TN"

export interface SimErgebnis {
  /** Draht-Index → führt Strom (Animation). */
  stromDraehte: Set<number>;
  /** Pin ("id.pin") → erreichte Potenziale über 0-Ohm-Wege. */
  potenziale: Map<string, Set<Potenzial>>;
  /** Last-Kanten, die Strom führen: "id" → an. Dimmer-Lampen: 0..1. */
  lastAn: Map<string, number>;
  kurzschluss: boolean;
  erdschlussStrom: boolean;
  /** Drehstrommotor-Richtung je Bauteil-ID: 1 = rechts, -1 = links, 0 = steht. */
  motorRichtung: Map<string, number>;
  /** Summierter Laststrom (A) für Überlast-Prüfung. */
  summeAmpere: number;
  meldungen: string[];
}

export type Zustaende = Record<string, BauteilZustand>;

export function erzeugeZustaende(bauteile: BauteilDef[]): Zustaende {
  const z: Zustaende = {};
  for (const b of bauteile) {
    z[b.id] = {
      temp: b.typ === "heizung" ? 45 : undefined,
      soll: b.typ === "thermostat" ? 60 : undefined,
      stufe: b.typ === "dimmer" ? 0 : undefined,
      stunde: b.typ === "zeitschaltuhr" ? 12 : undefined,
      helligkeit: b.typ === "daemmerung" ? 80 : undefined,
      position: b.typ === "storenmotor" ? 50 : undefined,
      watt: b.typ === "steckdose" ? 0 : undefined,
      ...(b.init || {}),
    };
  }
  return z;
}

/** Geschlossene 0-Ohm-Kontakte eines Bauteils im aktuellen Zustand. */
function kontakte(b: BauteilDef, z: BauteilZustand, alle: Zustaende, defs: Map<string, BauteilDef>): [string, string][] {
  if (z.defekt) return [];
  switch (b.typ) {
    case "schalter": return z.an ? [["p1", "p2"]] : [];
    case "serienschalter": {
      const k: [string, string][] = [];
      if (z.an) k.push(["p", "a"]);
      if (z.an2) k.push(["p", "b"]);
      return k;
    }
    case "taster": return z.gedrueckt ? [["p1", "p2"]] : [];
    case "oeffner": return z.gedrueckt ? [] : [["p1", "p2"]];
    case "wechsler": return z.stellung ? [["com", "b"]] : [["com", "a"]];
    case "kreuz": return z.stellung ? [["a1", "b2"], ["a2", "b1"]] : [["a1", "b1"], ["a2", "b2"]];
    case "stromstoss":
    case "treppenlicht":
    case "nachlauf": return z.kontakt ? [["k1", "k2"]] : [];
    case "zeitrelais": return z.kontakt ? [["d1", "d2"]] : [["k1", "k2"]];
    case "schuetz": return z.kontakt
      ? [["h1", "h2"], ["h3", "h4"], ["h5", "h6"], ["no1", "no2"]]
      : [["nc1", "nc2"]];
    case "fi": return z.ausgeloest ? [] : [["l1", "l2"], ["n1", "n2"]];
    case "ls":
    case "sicherung": return z.ausgeloest ? [] : [["p1", "p2"]];
    case "motorschutz": return z.ausgeloest ? [] : [["p1", "p2"], ["p3", "p4"], ["p5", "p6"]];
    case "pir": return z.kontakt ? [["p1", "p2"]] : [];
    case "dimmer": return (z.stufe || 0) > 0 ? [["p1", "p2"]] : [];
    case "zeitschaltuhr": {
      const h = z.stunde ?? 12, ein = b.einAb ?? 18, aus = b.ausAb ?? 23;
      const anJetzt = ein <= aus ? h >= ein && h < aus : h >= ein || h < aus;
      return anJetzt ? [["p1", "p2"]] : [];
    }
    case "daemmerung": return (z.helligkeit ?? 100) < (b.schwelle ?? 30) ? [["p1", "p2"]] : [];
    case "thermostat": {
      const heizung = b.koppelAn ? alle[b.koppelAn] : undefined;
      const temp = heizung?.temp ?? 20;
      return temp < (z.soll ?? 60) ? [["p1", "p2"]] : [];
    }
    case "endschalter": {
      const motor = b.koppelAn ? alle[b.koppelAn] : undefined;
      const pos = motor?.position ?? 50;
      const amEnde = b.endeBei === "oben" ? pos >= 100 : pos <= 0;
      void defs;
      return amEnde ? [] : [["p1", "p2"]];
    }
    case "klemme": return [["p1", "p2"], ["p1", "p3"], ["p1", "p4"]];
    default: return [];
  }
}

/** Aktive Last-Kanten (mit Kennung) je Bauteil im aktuellen Zustand. */
function aktiveLasten(b: BauteilDef, z: BauteilZustand): { pins: [string, string]; key: string }[] {
  if (z.defekt) return [];
  if (b.typ === "steckdose") {
    return (z.watt || 0) > 0 ? [{ pins: ["p1", "p2"], key: b.id }] : [];
  }
  if (b.typ === "erdschluss") {
    return z.aktiv ? [{ pins: ["p", "__PE__"], key: b.id }] : [];
  }
  const l = LASTEN[b.typ] || [];
  return l.map((pins, i) => ({ pins: [pins[0], pins[1]], key: l.length > 1 ? `${b.id}#${i}` : b.id }));
}

interface Graph {
  /** Adjazenz: Knoten → [nachbar, kante]. Knoten = "id.pin" oder Sammelknoten. */
  adj: Map<string, { zu: string; kante: string; last: boolean }[]>;
}

function verbinde(g: Graph, a: string, bKn: string, kante: string, last: boolean) {
  if (!g.adj.has(a)) g.adj.set(a, []);
  if (!g.adj.has(bKn)) g.adj.set(bKn, []);
  g.adj.get(a)!.push({ zu: bKn, kante, last });
  g.adj.get(bKn)!.push({ zu: a, kante, last });
}

/** BFS über 0-Ohm-Kanten: alle von `start` erreichbaren Knoten. */
function nullOhmErreichbar(g: Graph, start: string): Set<string> {
  const gesehen = new Set<string>([start]);
  const queue = [start];
  while (queue.length) {
    const k = queue.pop()!;
    for (const n of g.adj.get(k) || []) {
      if (!n.last && !gesehen.has(n.zu)) { gesehen.add(n.zu); queue.push(n.zu); }
    }
  }
  return gesehen;
}

/** Gibt es einen Pfad start→ziele, der `ohneKante` meidet? (alle Kanten erlaubt) */
function pfadOhne(g: Graph, start: string, ziele: Set<string>, ohneKante: string): boolean {
  const gesehen = new Set<string>([start]);
  const queue = [start];
  while (queue.length) {
    const k = queue.pop()!;
    if (ziele.has(k)) return true;
    for (const n of g.adj.get(k) || []) {
      if (n.kante !== ohneKante && !gesehen.has(n.zu)) { gesehen.add(n.zu); queue.push(n.zu); }
    }
  }
  return false;
}

/**
 * Kernrechnung: Potenziale ausbreiten, stromführende Kanten bestimmen.
 * Trafo-Sekundär braucht 2 Iterationen (erst wenn primär Strom führt,
 * werden s1/s2 zu Quellen) — deshalb der Fixpunkt-Loop (max. 3).
 */
export function rechne(bauteile: BauteilDef[], draehte: DrahtDef[], zustaende: Zustaende): SimErgebnis {
  const defs = new Map(bauteile.map((b) => [b.id, b]));
  let trafoAktiv = new Set<string>();

  for (let runde = 0; runde < 3; runde++) {
    const g: Graph = { adj: new Map() };

    // Drähte = 0-Ohm-Kanten (Kanten-ID = "d<i>")
    draehte.forEach((d, i) => verbinde(g, d.von, d.nach, `d${i}`, false));
    // Bauteil-Kontakte = 0-Ohm, Lasten = Widerstands-Kanten
    const lastKanten: { kante: string; key: string; a: string; b: string; def: BauteilDef }[] = [];
    for (const b of bauteile) {
      const z = zustaende[b.id] || {};
      for (const [p1, p2] of kontakte(b, z, zustaende, defs)) {
        verbinde(g, `${b.id}.${p1}`, `${b.id}.${p2}`, `k:${b.id}:${p1}${p2}`, false);
      }
      for (const l of aktiveLasten(b, z)) {
        const a = `${b.id}.${l.pins[0]}`;
        const bKn = l.pins[1] === "__PE__" ? "__PE__" : `${b.id}.${l.pins[1]}`;
        const kante = `l:${l.key}`;
        verbinde(g, a, bKn, kante, true);
        lastKanten.push({ kante, key: l.key, a, b: bKn, def: b });
      }
    }

    // Quellen: Einspeisungen + aktive Trafo-Sekundärseiten + virtuelle Erde
    const quellen: { knoten: string; pot: Potenzial }[] = [];
    for (const b of bauteile) {
      if (b.typ === "quelle") quellen.push({ knoten: `${b.id}.p`, pot: b.label || "L" });
      if (b.typ === "trafo" && trafoAktiv.has(b.id)) {
        quellen.push({ knoten: `${b.id}.s1`, pot: "TL" });
        quellen.push({ knoten: `${b.id}.s2`, pot: "TN" });
      }
      if (b.typ === "erdschluss") quellen.push({ knoten: "__PE__", pot: "PE" });
    }
    const peQuellen = bauteile.filter((b) => b.typ === "quelle" && b.label === "PE");
    if (peQuellen.length && g.adj.has("__PE__")) {
      // Erdschluss-Sammelknoten mit echter PE-Schiene verbinden
      for (const q of peQuellen) verbinde(g, "__PE__", `${q.id}.p`, "pe-schiene", false);
    }

    // Potenzial-Ausbreitung (nur 0 Ohm)
    const potenziale = new Map<string, Set<Potenzial>>();
    const erreichtVon = new Map<Potenzial, Set<string>>();
    for (const q of quellen) {
      if (!g.adj.has(q.knoten)) g.adj.set(q.knoten, []);
      const menge = erreichtVon.get(q.pot) || new Set<string>();
      for (const kn of nullOhmErreichbar(g, q.knoten)) {
        menge.add(kn);
        if (!potenziale.has(kn)) potenziale.set(kn, new Set());
        potenziale.get(kn)!.add(q.pot);
      }
      erreichtVon.set(q.pot, menge);
    }

    // Kurzschluss: ein Knoten trägt zwei "harte" Netz-Potenziale
    const hart = ["L", "N", "L1", "L2", "L3"];
    let kurzschluss = false;
    for (const pots of potenziale.values()) {
      const h = hart.filter((p) => pots.has(p));
      if (h.length >= 2) { kurzschluss = true; break; }
      if (pots.has("TL") && pots.has("TN")) { kurzschluss = true; break; }
    }

    // Stromführende Last-Kanten: Kante liegt auf einem Pfad zwischen zwei
    // Quellknoten unterschiedlichen Potenzials (Paar-Kombinationen prüfen).
    const paare: [Potenzial, Potenzial][] = [
      ["L", "N"], ["L1", "N"], ["L2", "N"], ["L3", "N"],
      ["L1", "L2"], ["L2", "L3"], ["L1", "L3"], ["TL", "TN"],
      ["L", "PE"], ["L1", "PE"], ["L2", "PE"], ["L3", "PE"],
    ];
    const lastAn = new Map<string, number>();
    let erdschlussStrom = false;
    for (const lk of lastKanten) {
      let fuehrt = false;
      for (const [pa, pb] of paare) {
        const vonA = erreichtVon.get(pa), vonB = erreichtVon.get(pb);
        if (!vonA || !vonB) continue;
        const aInA = vonA.has(lk.a), bInB = vonB.has(lk.b);
        const aInB = vonB.has(lk.a), bInA = vonA.has(lk.b);
        if ((aInA && bInB) || (aInB && bInA)) {
          fuehrt = true;
          if (pb === "PE" || pa === "PE") erdschlussStrom = true;
          break;
        }
      }
      if (fuehrt) {
        // Dimmer in Reihe? → Helligkeit übernehmen
        let wert = 1;
        for (const b of bauteile) {
          if (b.typ === "dimmer" && (zustaende[b.id]?.stufe || 0) > 0) wert = (zustaende[b.id].stufe || 0) / 100;
        }
        lastAn.set(lk.key, lk.def.typ === "lampe" ? wert : 1);
        if (lk.key === lk.def.id && lk.def.typ === "erdschluss") erdschlussStrom = true;
      }
    }

    // Trafo-Fixpunkt: primär bestromt → nächste Runde mit Sekundärquelle
    const neuTrafo = new Set<string>();
    for (const b of bauteile) if (b.typ === "trafo" && lastAn.has(b.id)) neuTrafo.add(b.id);
    const stabil = neuTrafo.size === trafoAktiv.size && [...neuTrafo].every((t) => trafoAktiv.has(t));
    trafoAktiv = neuTrafo;
    if (!stabil && runde < 2) continue;

    // Stromführende Drähte (Animation): Draht-Kante liegt auf aktivem Pfad —
    // beide Enden im selben Potenzialgebiet UND das Gebiet speist eine aktive Last.
    const stromDraehte = new Set<number>();
    if (lastAn.size > 0 || kurzschluss) {
      const aktiveKnoten = new Set<string>();
      for (const lk of lastKanten) {
        if (!lastAn.has(lk.key)) continue;
        // alle 0-Ohm-erreichbaren Knoten beider Lastenden führen den Betriebsstrom
        for (const kn of nullOhmErreichbar(g, lk.a)) aktiveKnoten.add(kn);
        for (const kn of nullOhmErreichbar(g, lk.b)) aktiveKnoten.add(kn);
      }
      // Draht animieren, wenn beide Enden im aktiven Gebiet liegen UND beide
      // Enden OHNE diesen Draht eine Quelle erreichen (schliesst Stichleitungen
      // aus — deren totes Ende erreicht nichts, sobald der Draht wegfällt).
      const ziele = new Set<string>();
      for (const q of quellen) ziele.add(q.knoten);
      draehte.forEach((d, i) => {
        if (aktiveKnoten.has(d.von) && aktiveKnoten.has(d.nach)) {
          if (pfadOhne(g, d.von, ziele, `d${i}`) && pfadOhne(g, d.nach, ziele, `d${i}`)) stromDraehte.add(i);
        }
      });
    }

    // Drehstrommotor-Richtung: Phasen an u/v/w ablesen
    const motorRichtung = new Map<string, number>();
    for (const b of bauteile) {
      if (b.typ !== "drehstrommotor") continue;
      const phase = (pin: string): number => {
        const pots = potenziale.get(`${b.id}.${pin}`) || new Set();
        if (pots.has("L1")) return 1;
        if (pots.has("L2")) return 2;
        if (pots.has("L3")) return 3;
        return 0;
      };
      const u = phase("u"), v = phase("v"), w = phase("w");
      const belegt = [u, v, w].filter((p) => p > 0);
      if (new Set(belegt).size < 2) { motorRichtung.set(b.id, 0); continue; }
      // Rechtslauf, wenn Phasenfolge zyklisch aufsteigend (L1→L2→L3 an u→v→w)
      const rechts = (u === 1 && v === 2) || (v === 2 && w === 3) || (u === 1 && w === 3 && v !== 2);
      motorRichtung.set(b.id, rechts ? 1 : -1);
    }

    // Überlast: Summe der Ampere aller aktiven Lasten
    let summeAmpere = 0;
    for (const b of bauteile) {
      const z = zustaende[b.id] || {};
      if (b.typ === "steckdose" && lastAn.has(b.id)) summeAmpere += (z.watt || 0) / 230;
      else {
        for (const l of aktiveLasten(b, z)) {
          if (lastAn.has(l.key) && b.typ !== "erdschluss") summeAmpere += b.ampere ?? AMPERE_STANDARD[b.typ] ?? 0.5;
        }
      }
    }

    const meldungen: string[] = [];
    if (kurzschluss) meldungen.push("💥 Kurzschluss! 0-Ohm-Verbindung zwischen zwei Potenzialen.");
    if (erdschlussStrom) meldungen.push("⚠️ Fehlerstrom gegen Erde (PE) — der FI muss auslösen.");

    return { stromDraehte, potenziale, lastAn, kurzschluss, erdschlussStrom, motorRichtung, summeAmpere, meldungen };
  }
  // unerreichbar (Loop returned) — TypeScript-Beruhigung
  return { stromDraehte: new Set(), potenziale: new Map(), lastAn: new Map(), kurzschluss: false, erdschlussStrom: false, motorRichtung: new Map(), summeAmpere: 0, meldungen: [] };
}

/**
 * Bedienung eines Bauteils (Klick / Taster runter/hoch). Mutiert `z`,
 * gibt true zurück, wenn sich etwas geändert hat. UI (View UND Editor)
 * rufen NUR das hier — eine Quelle für die Bedien-Logik.
 */
export function bediene(b: BauteilDef, z: BauteilZustand, art: "klick" | "runter" | "hoch"): boolean {
  switch (b.typ) {
    case "schalter":
      if (art !== "klick") return false;
      z.an = !z.an; return true;
    case "serienschalter":
      // Klick wechselt zyklisch: aus → nur a → nur b → beide → aus
      if (art !== "klick") return false;
      if (!z.an && !z.an2) { z.an = true; }
      else if (z.an && !z.an2) { z.an = false; z.an2 = true; }
      else if (!z.an && z.an2) { z.an = true; }
      else { z.an = false; z.an2 = false; }
      return true;
    case "taster":
    case "oeffner":
      if (art === "runter" && !z.gedrueckt) { z.gedrueckt = true; return true; }
      if (art === "hoch" && z.gedrueckt) { z.gedrueckt = false; return true; }
      return false;
    case "wechsler":
    case "kreuz":
      if (art !== "klick") return false;
      z.stellung = z.stellung ? 0 : 1; return true;
    case "fi":
      if (art !== "klick") return false;
      // Prüftaste T: simulierter Fehlerstrom löst aus; erneuter Klick = Reset
      z.ausgeloest = !z.ausgeloest; return true;
    case "ls":
    case "sicherung":
    case "motorschutz":
      if (art !== "klick" || !z.ausgeloest) return false;
      z.ausgeloest = false; return true; // wieder einschalten
    case "erdschluss":
      if (art !== "klick") return false;
      z.aktiv = !z.aktiv; return true;
    case "pir":
      if (art !== "klick") return false;
      z.bewegung = true; return true; // Bewegung simulieren
    default:
      return false;
  }
}

/**
 * Nach einer Bedienung sofort aufrufen: rechnet neu UND verarbeitet
 * Relais-Flanken synchron (dt = 0). Ohne das würde ein schneller
 * Tasterklick (runter+hoch innerhalb eines Sim-Takts) die steigende
 * Flanke am Stromstossrelais verpassen.
 */
export function bedienSchritt(bauteile: BauteilDef[], draehte: DrahtDef[], zustaende: Zustaende): SimErgebnis {
  let erg = rechne(bauteile, draehte, zustaende);
  if (tick(bauteile, zustaende, erg, 0)) erg = rechne(bauteile, draehte, zustaende);
  return erg;
}

/**
 * Zeit-Schritt: Schutzorgane auslösen, Relais-Flanken, Timer, simulierte
 * Physik (Storen-Position, Boiler-Temperatur). Mutiert `zustaende` in place
 * und gibt zurück, ob sich etwas geändert hat (→ neu rechnen).
 */
export function tick(bauteile: BauteilDef[], zustaende: Zustaende, ergebnis: SimErgebnis, dt: number): boolean {
  let geaendert = false;
  // Spulen sind Last-Kanten (LASTEN) — bestromt genau dann, wenn ihre Kante
  // in lastAn auftaucht.
  const spuleAn = (id: string) => ergebnis.lastAn.has(id);

  for (const b of bauteile) {
    const z = zustaende[b.id] || (zustaende[b.id] = {});
    switch (b.typ) {
      case "stromstoss": {
        const jetzt = spuleAn(b.id);
        if (jetzt && !z.spuleVorher) { z.kontakt = !z.kontakt; geaendert = true; }
        if (jetzt !== z.spuleVorher) { z.spuleVorher = jetzt; geaendert = true; }
        break;
      }
      case "treppenlicht": {
        const jetzt = spuleAn(b.id);
        if (jetzt && !z.spuleVorher) { z.kontakt = true; z.restzeit = b.zeit ?? 8; geaendert = true; }
        if (jetzt !== z.spuleVorher) { z.spuleVorher = jetzt; geaendert = true; }
        if (!jetzt && z.kontakt && (z.restzeit ?? 0) > 0) {
          z.restzeit = (z.restzeit ?? 0) - dt;
          if (z.restzeit <= 0) { z.kontakt = false; z.restzeit = 0; geaendert = true; }
        }
        break;
      }
      case "nachlauf": {
        const jetzt = spuleAn(b.id);
        if (jetzt && !z.kontakt) { z.kontakt = true; geaendert = true; }
        if (jetzt) z.restzeit = b.zeit ?? 5;
        if (!jetzt && z.kontakt) {
          z.restzeit = (z.restzeit ?? 0) - dt;
          if ((z.restzeit ?? 0) <= 0) { z.kontakt = false; geaendert = true; }
        }
        if (jetzt !== z.spuleVorher) { z.spuleVorher = jetzt; geaendert = true; }
        break;
      }
      case "schuetz": {
        const jetzt = spuleAn(b.id);
        if (jetzt !== !!z.kontakt) { z.kontakt = jetzt; geaendert = true; }
        break;
      }
      case "zeitrelais": {
        const jetzt = spuleAn(b.id);
        if (jetzt && !z.spuleVorher) { z.restzeit = b.zeit ?? 3; z.kontakt = false; geaendert = true; }
        if (jetzt !== z.spuleVorher) { z.spuleVorher = jetzt; geaendert = true; }
        if (jetzt && !z.kontakt) {
          z.restzeit = (z.restzeit ?? 0) - dt;
          if ((z.restzeit ?? 0) <= 0) { z.kontakt = true; geaendert = true; }
        }
        if (!jetzt && (z.kontakt || (z.restzeit ?? 0) > 0)) { z.kontakt = false; z.restzeit = 0; geaendert = true; }
        break;
      }
      case "pir": {
        if (z.bewegung) { z.kontakt = true; z.restzeit = b.zeit ?? 6; z.bewegung = false; geaendert = true; }
        else if (z.kontakt) {
          z.restzeit = (z.restzeit ?? 0) - dt;
          if ((z.restzeit ?? 0) <= 0) { z.kontakt = false; geaendert = true; }
        }
        break;
      }
      case "storenmotor": {
        const auf = ergebnis.lastAn.has(`${b.id}#0`);
        const ab = ergebnis.lastAn.has(`${b.id}#1`);
        const pos = z.position ?? 50;
        if (auf && !ab && pos < 100) { z.position = Math.min(100, pos + dt * 25); geaendert = true; }
        if (ab && !auf && pos > 0) { z.position = Math.max(0, pos - dt * 25); geaendert = true; }
        break;
      }
      case "heizung": {
        const heizt = ergebnis.lastAn.has(b.id);
        const t = z.temp ?? 45;
        if (heizt && t < 95) { z.temp = Math.min(95, t + dt * 4); geaendert = true; }
        if (!heizt && t > 20) { z.temp = Math.max(20, t - dt * 1.2); geaendert = true; }
        break;
      }
      case "fi": {
        if (ergebnis.erdschlussStrom && !z.ausgeloest) { z.ausgeloest = true; geaendert = true; }
        break;
      }
      case "ls":
      case "sicherung": {
        if (ergebnis.kurzschluss && !z.ausgeloest) { z.ausgeloest = true; geaendert = true; }
        if (!z.ausgeloest && b.ampere && ergebnis.summeAmpere > b.ampere) { z.ausgeloest = true; geaendert = true; }
        break;
      }
      default: break;
    }
  }
  return geaendert;
}
