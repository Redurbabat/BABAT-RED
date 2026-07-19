import { describe, it, expect } from "vitest";
import { rechne, bediene, bedienSchritt, erzeugeZustaende, PINS, type BauteilDef, type Zustaende } from "../services/SchaltSimEngine";
import { SCHALTUNGEN_W14 } from "./schaltungenWelle14";

/* ============================================================
 * ⚡ Tests der Welle-L14-Schaltungen — gleiche Muster wie
 * SchaltSimEngine.test.ts: die Engine rechnet die mitgelieferten
 * Definitionen deterministisch ohne UI durch.
 * ============================================================ */

function schaltung(id: string) {
  const s = SCHALTUNGEN_W14.find((x) => x.id === id);
  if (!s) throw new Error(`Schaltung nicht gefunden: ${id}`);
  return s;
}

function bt(bauteile: BauteilDef[], id: string): BauteilDef {
  const b = bauteile.find((x) => x.id === id);
  if (!b) throw new Error(`Bauteil nicht gefunden: ${id}`);
  return b;
}

describe("W14 — strukturelle Integrität", () => {
  it("jeder Draht endet an einem existierenden Bauteil-Pin", () => {
    for (const s of SCHALTUNGEN_W14) {
      const proId = new Map(s.bauteile.map((b) => [b.id, b]));
      for (const d of s.draehte) {
        for (const ende of [d.von, d.nach]) {
          const [bid, pin] = ende.split(".");
          const b = proId.get(bid);
          expect(b, `${s.id}: unbekanntes Bauteil in ${ende}`).toBeDefined();
          expect(PINS[b!.typ], `${s.id}: Typ ohne Pins in ${ende}`).toContain(pin);
        }
      }
      expect(s.lektion.merksatz.length).toBeGreaterThan(10);
      expect(s.infobox.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("W14 — Selbsthaltung (Schütz-Grundschaltung)", () => {
  it("EIN tastet an, Hilfskontakt hält, AUS lässt abfallen — Motor folgt", () => {
    const s = schaltung("selbsthaltung");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Ruhe: Schütz stromlos, Motor steht.
    const ruhe = rechne(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBeFalsy();
    expect(ruhe.motorRichtung.get("m1") ?? 0).toBe(0);

    // EIN drücken -> Schütz zieht an, Motor läuft (Rechtsdrehfeld).
    bediene(bt(s.bauteile, "ein"), z["ein"], "runter");
    const an = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(true);
    expect(an.motorRichtung.get("m1")).toBe(1);

    // EIN loslassen -> Selbsthaltung über no1/no2 hält.
    bediene(bt(s.bauteile, "ein"), z["ein"], "hoch");
    const haelt = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(true);
    expect(haelt.motorRichtung.get("m1")).toBe(1);

    // AUS (Öffner) -> Schütz fällt ab, Motor steht.
    bediene(bt(s.bauteile, "aus"), z["aus"], "runter");
    const aus = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(false);
    expect(aus.motorRichtung.get("m1") ?? 0).toBe(0);

    // AUS loslassen -> bleibt aus (Wiederanlaufschutz: EIN müsste neu tasten).
    bediene(bt(s.bauteile, "aus"), z["aus"], "hoch");
    const bleibtAus = bedienSchritt(s.bauteile, s.draehte, z);
    expect(z["k1"].kontakt).toBe(false);
    expect(bleibtAus.motorRichtung.get("m1") ?? 0).toBe(0);
  });
});

describe("W14 — Etagen-Sonnerie (Taster parallel = ODER)", () => {
  it("jeder der beiden Taster läutet dieselbe Sonnerie", () => {
    const s = schaltung("etagensonnerie");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("kl1")).toBe(false);

    bediene(bt(s.bauteile, "t1"), z["t1"], "runter");
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("kl1")).toBe(true);
    bediene(bt(s.bauteile, "t1"), z["t1"], "hoch");
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("kl1")).toBe(false);

    bediene(bt(s.bauteile, "t2"), z["t2"], "runter");
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("kl1")).toBe(true);
  });
});

describe("W14 — Aussenlicht (Uhr UND Dämmerung in Serie)", () => {
  it("die Leuchte brennt nur, wenn Zeitfenster UND Dunkelheit stimmen", () => {
    const s = schaltung("aussenlicht");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // 20 Uhr, aber hell (80 %) -> aus.
    z["u1"].stunde = 20;
    z["dm"].helligkeit = 80;
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("e1")).toBe(false);

    // 20 Uhr UND dunkel (10 %) -> an.
    z["dm"].helligkeit = 10;
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("e1")).toBe(true);

    // 2 Uhr nachts (ausserhalb 16–23), dunkel -> aus.
    z["u1"].stunde = 2;
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("e1")).toBe(false);
  });
});

describe("W14 — Wechselschaltung + Dauer-Steckdose", () => {
  it("die Steckdose hat Dauerstrom unabhängig von den Wechselschaltern", () => {
    const s = schaltung("wechselsteckdose");
    const z: Zustaende = erzeugeZustaende(s.bauteile);

    // Startstellung (beide auf a): Lampe an, Steckdose leer -> keine Last.
    const start = rechne(s.bauteile, s.draehte, z);
    expect(start.lastAn.has("e1")).toBe(true);
    expect(start.lastAn.has("sd1")).toBe(false);

    // Schalter kippen -> Lampe aus.
    bediene(bt(s.bauteile, "s3a"), z["s3a"], "klick");
    expect(rechne(s.bauteile, s.draehte, z).lastAn.has("e1")).toBe(false);

    // Verbraucher einstecken -> Steckdose führt Strom, OBWOHL das Licht aus ist.
    z["sd1"].watt = 500;
    const mitLast = rechne(s.bauteile, s.draehte, z);
    expect(mitLast.lastAn.has("sd1")).toBe(true);
    expect(mitLast.lastAn.has("e1")).toBe(false);

    // Zweiter Schalter kippt das Licht zurück — Steckdose bleibt an.
    bediene(bt(s.bauteile, "s3b"), z["s3b"], "klick");
    const beide = rechne(s.bauteile, s.draehte, z);
    expect(beide.lastAn.has("e1")).toBe(true);
    expect(beide.lastAn.has("sd1")).toBe(true);
  });
});
