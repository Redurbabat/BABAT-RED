import { describe, it, expect } from "vitest";
import {
  rechne,
  tick,
  bediene,
  bedienSchritt,
  erzeugeZustaende,
  type BauteilDef,
  type DrahtDef,
  type Zustaende,
} from "./SchaltSimEngine";
import { B, D, type SchaltungDef } from "../data/typen";
import { SCHALTUNGEN_BASIS } from "../data/schaltungenBasis";
import { SCHALTUNGEN_HAUS } from "../data/schaltungenHaus";
import { SCHALTUNGEN_GEWERBE } from "../data/schaltungenGewerbe";

/* ============================================================
 * ⚡ Unit-Tests für die deterministische Schalt-Sim-Engine.
 * Getestet werden ausschliesslich die exportierten reinen Funktionen
 * (rechne / tick / bediene / bedienSchritt / erzeugeZustaende) mit den
 * MITGELIEFERTEN Schaltungs-Definitionen als Eingabe. Die Engine hat
 * keine externen Abhängigkeiten, ist vollständig deterministisch und
 * lässt sich so ohne UI end-to-end nachrechnen.
 * ============================================================ */

function findeSchaltung(liste: SchaltungDef[], id: string): SchaltungDef {
  const s = liste.find((x) => x.id === id);
  if (!s) throw new Error(`Schaltung nicht gefunden: ${id}`);
  return s;
}

function bt(bauteile: BauteilDef[], id: string): BauteilDef {
  const b = bauteile.find((x) => x.id === id);
  if (!b) throw new Error(`Bauteil nicht gefunden: ${id}`);
  return b;
}

describe("Basis-Schaltung: Ausschaltung (Schema 0)", () => {
  it("leitet NICHT, solange der Schalter offen ist, und führt Strom, sobald er geschlossen wird", () => {
    const s = findeSchaltung(SCHALTUNGEN_BASIS, "ausschaltung");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Schalter offen (Ausgangszustand): kein geschlossener Pfad L→Lampe→N.
    const offen = rechne(s.bauteile, s.draehte, z);
    expect(offen.lastAn.has("e1")).toBe(false);
    expect(offen.lastAn.size).toBe(0);
    expect(offen.kurzschluss).toBe(false);
    expect(offen.erdschlussStrom).toBe(false);

    // Schalter schliessen -> Lampe muss Strom führen (voller Wert 1, kein Dimmer).
    const geaendert = bediene(bt(s.bauteile, "s1"), z["s1"], "klick");
    expect(geaendert).toBe(true);
    expect(z["s1"].an).toBe(true);

    const zu = rechne(s.bauteile, s.draehte, z);
    expect(zu.lastAn.has("e1")).toBe(true);
    expect(zu.lastAn.get("e1")).toBe(1);
    expect(zu.kurzschluss).toBe(false);
  });

  it("leitet NICHT, wenn die Lampe als defekt markiert ist — obwohl der Schalter geschlossen ist", () => {
    const s = findeSchaltung(SCHALTUNGEN_BASIS, "ausschaltung");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    bediene(bt(s.bauteile, "s1"), z["s1"], "klick"); // Schalter zu
    z["e1"].defekt = true; // Bauteil defekt -> Last tot (sieht im Schema normal aus)

    const erg = rechne(s.bauteile, s.draehte, z);
    expect(erg.lastAn.has("e1")).toBe(false);
    expect(erg.lastAn.size).toBe(0);
  });

  it("leitet NICHT, wenn der Schalter selbst defekt ist (Kontakt tot trotz an=true)", () => {
    const s = findeSchaltung(SCHALTUNGEN_BASIS, "ausschaltung");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    bediene(bt(s.bauteile, "s1"), z["s1"], "klick"); // an=true
    z["s1"].defekt = true; // defekter Schalter schliesst keinen Kontakt

    const erg = rechne(s.bauteile, s.draehte, z);
    expect(erg.lastAn.has("e1")).toBe(false);
  });
});

describe("Wechselschaltung (Schema 3): eine Leuchte von zwei Stellen", () => {
  it("jeder der beiden Wechselschalter kippt den Lampenzustand unabhängig", () => {
    const s = findeSchaltung(SCHALTUNGEN_BASIS, "wechsel");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Startstellung beider Wechsler auf 'a' (korrespondierend) -> Lampe an.
    const start = rechne(s.bauteile, s.draehte, z);
    expect(start.lastAn.has("e1")).toBe(true);

    // Oberen Schalter umlegen -> Pfad läuft auseinander -> Lampe aus.
    bediene(bt(s.bauteile, "s3a"), z["s3a"], "klick");
    const nachOben = rechne(s.bauteile, s.draehte, z);
    expect(nachOben.lastAn.has("e1")).toBe(false);

    // Unteren Schalter ebenfalls umlegen -> beide wieder korrespondierend -> Lampe an.
    bediene(bt(s.bauteile, "s3b"), z["s3b"], "klick");
    const nachUnten = rechne(s.bauteile, s.draehte, z);
    expect(nachUnten.lastAn.has("e1")).toBe(true);
  });
});

describe("FI-Schutzschalter: Erdschluss löst aus", () => {
  it("erkennt den Fehlerstrom gegen PE und der FI löst im tick() aus, wodurch der Fehler isoliert wird", () => {
    const s = findeSchaltung(SCHALTUNGEN_BASIS, "fi");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Ohne aktivierte Fehlerstelle fliesst kein Fehlerstrom.
    const gesund = rechne(s.bauteile, s.draehte, z);
    expect(gesund.erdschlussStrom).toBe(false);
    expect(z["fi1"].ausgeloest).toBeFalsy();

    // Fehlerstelle einschalten -> Ableitung L gegen PE.
    bediene(bt(s.bauteile, "f1"), z["f1"], "klick");
    expect(z["f1"].aktiv).toBe(true);

    const fehler = rechne(s.bauteile, s.draehte, z);
    expect(fehler.erdschlussStrom).toBe(true);

    // tick() lässt den FI auslösen (Zeitschritt beliebig, hier 0.02 s).
    const geaendert = tick(s.bauteile, z, fehler, 0.02);
    expect(geaendert).toBe(true);
    expect(z["fi1"].ausgeloest).toBe(true);

    // Nach dem Auslösen ist der Stromkreis allpolig getrennt -> kein Fehlerstrom mehr.
    const danach = rechne(s.bauteile, s.draehte, z);
    expect(danach.erdschlussStrom).toBe(false);
  });
});

describe("Kurzschluss und Leitungsschutz (LS)", () => {
  it("erkennt einen 0-Ohm-Kurzschluss L↔N und der LS löst im tick() aus (Minimalschaltung)", () => {
    // Minimaler Prüfaufbau: L → LS → direkt auf N. Kein mitgeliefertes
    // Schema kombiniert einen echten Kurzschluss mit einem LS im selben
    // Pfad, daher hier eine kleine, mit denselben Typen gebaute Schaltung.
    const bauteile: BauteilDef[] = [
      B("qL", "quelle", 0, 0, { label: "L" }),
      B("ls1", "ls", 0, 1, { label: "B13", ampere: 13 }),
      B("qN", "quelle", 0, 2, { label: "N" }),
    ];
    const draehte: DrahtDef[] = [D("qL.p", "ls1.p1"), D("ls1.p2", "qN.p")];
    const z: Zustaende = erzeugeZustaende(bauteile);

    const kurz = rechne(bauteile, draehte, z);
    expect(kurz.kurzschluss).toBe(true);

    const geaendert = tick(bauteile, z, kurz, 0.02);
    expect(geaendert).toBe(true);
    expect(z["ls1"].ausgeloest).toBe(true);

    // Nach dem Auslösen ist der Kurzschluss weg (Kontakt offen).
    const danach = rechne(bauteile, draehte, z);
    expect(danach.kurzschluss).toBe(false);
  });

  it("Wende-Schützschaltung: ziehen beide Schütze an (Verriegelung ausgehebelt), entsteht ein Kurzschluss L1↔L3", () => {
    const s = findeSchaltung(SCHALTUNGEN_GEWERBE, "wende");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Beide Hauptschütze geschlossen: L1 (über K1) und L3 (über K2) treffen
    // sich am Motoranschluss U -> zwei harte Potenziale an einem Knoten.
    z["k1"].kontakt = true;
    z["k2"].kontakt = true;

    const erg = rechne(s.bauteile, s.draehte, z);
    expect(erg.kurzschluss).toBe(true);
  });
});

describe("Überlast: Steckdosenkreis mit LS B13", () => {
  it("übersteigt die Summenlast den LS-Nennstrom, löst der LS thermisch aus", () => {
    const s = findeSchaltung(SCHALTUNGEN_HAUS, "steckdosenkreis");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Zwei Verbraucher à 2000 W -> 4000 W / 230 V ≈ 17.4 A > 13 A.
    z["x1"].watt = 2000;
    z["x2"].watt = 2000;

    const erg = rechne(s.bauteile, s.draehte, z);
    expect(erg.lastAn.has("x1")).toBe(true);
    expect(erg.lastAn.has("x2")).toBe(true);
    expect(erg.kurzschluss).toBe(false);
    expect(erg.summeAmpere).toBeGreaterThan(13);

    // tick() erkennt die Überlast am LS (b.ampere = 13).
    const geaendert = tick(s.bauteile, z, erg, 0.1);
    expect(geaendert).toBe(true);
    expect(z["ls1"].ausgeloest).toBe(true);

    // Der FI (kein Fehlerstrom) bleibt drin.
    expect(z["fi1"].ausgeloest).toBeFalsy();

    // Nach dem Auslösen führen die Steckdosen keinen Strom mehr.
    const danach = rechne(s.bauteile, s.draehte, z);
    expect(danach.lastAn.has("x1")).toBe(false);
  });
});

describe("Selbsthaltung: Schütz im Stern-Dreieck-Steuerkreis", () => {
  it("EIN-Taster antippen zieht das Schütz an, es HÄLT über den Hilfskontakt und FÄLLT erst mit AUS ab", () => {
    const s = findeSchaltung(SCHALTUNGEN_GEWERBE, "sterndreieck");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Ruhezustand: Schütz K1 stromlos.
    const ruhe = rechne(s.bauteile, s.draehte, z);
    expect(ruhe.lastAn.has("k1")).toBe(false);
    expect(z["k1"].kontakt).toBeFalsy();

    // EIN drücken -> Spule bekommt Strom, Schütz zieht an (bedienSchritt verarbeitet die Flanke).
    bediene(bt(s.bauteile, "ein"), z["ein"], "runter");
    const einGedrueckt = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(true);
    expect(einGedrueckt.lastAn.has("k1")).toBe(true);

    // EIN loslassen -> Selbsthaltung über Hilfskontakt K1 hält die Spule bestromt.
    bediene(bt(s.bauteile, "ein"), z["ein"], "hoch");
    const einLos = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(true);
    expect(einLos.lastAn.has("k1")).toBe(true);

    // AUS drücken (Öffner) -> Steuerkreis unterbrochen -> Schütz fällt ab.
    bediene(bt(s.bauteile, "aus"), z["aus"], "runter");
    const ausGedrueckt = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(false);
    expect(ausGedrueckt.lastAn.has("k1")).toBe(false);
  });
});

describe("Drehstrom: Drehfeld und Motorschutz", () => {
  it("erkennt Rechtslauf aus der Phasenfolge L1→L2→L3 und stoppt bei ausgelöstem Motorschutz; Reset lässt ihn wieder laufen", () => {
    const s = findeSchaltung(SCHALTUNGEN_GEWERBE, "motorschutz");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Motorschutz geschlossen: U=L1, V=L2, W=L3 -> Rechtslauf (+1).
    const laufend = rechne(s.bauteile, s.draehte, z);
    expect(laufend.motorRichtung.get("m1")).toBe(1);
    expect(laufend.lastAn.size).toBeGreaterThan(0);

    // Überlast (UI-Taste setzt ausgeloest=true) -> alle Pole offen -> Motor steht.
    z["q1"].ausgeloest = true;
    const ausgeloest = rechne(s.bauteile, s.draehte, z);
    expect(ausgeloest.motorRichtung.get("m1")).toBe(0);

    // Motorschutz wieder einschalten (Klick reset) -> Motor läuft erneut rechts.
    const q1 = bt(s.bauteile, "q1");
    expect(bediene(q1, z["q1"], "klick")).toBe(true);
    expect(z["q1"].ausgeloest).toBe(false);
    const wiederLaeuft = rechne(s.bauteile, s.draehte, z);
    expect(wiederLaeuft.motorRichtung.get("m1")).toBe(1);
  });
});

describe("erzeugeZustaende: deterministische Startwerte", () => {
  it("setzt die typspezifischen Default-Felder (Heizung 45 °C, Thermostat Soll 60 °C, Steckdose 0 W …)", () => {
    const boiler = findeSchaltung(SCHALTUNGEN_HAUS, "boiler");
    const zb = erzeugeZustaende(boiler.bauteile);
    expect(zb["h1"].temp).toBe(45); // heizung
    expect(zb["th"].soll).toBe(60); // thermostat
    expect(zb["ls1"].ausgeloest).toBeUndefined(); // ls: kein Default -> undefined

    const fi = findeSchaltung(SCHALTUNGEN_BASIS, "fi");
    const zf = erzeugeZustaende(fi.bauteile);
    expect(zf["x1"].watt).toBe(0); // steckdose leer

    const daemmerung = findeSchaltung(SCHALTUNGEN_HAUS, "daemmerung");
    const zd = erzeugeZustaende(daemmerung.bauteile);
    expect(zd["dm"].helligkeit).toBe(80); // daemmerung
  });
});
