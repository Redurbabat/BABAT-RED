import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { fitnessState } from "./FitnessState";
import { addVorrat } from "./FitnessVorratService";
import { fehltNoch, nurFehlend, fehlendeAufEinkaufsliste, offeneFehlmenge, einkaufInVorrat, fmtMenge } from "./FitnessEinkaufService";
import type { EinkaufPos } from "../../ernaehrung/data/ernaehrungsplan";

const leereDb = () => ({ einkaufsliste: [] }) as unknown as DB;
const TS = "2026-07-25T10:00:00.000Z";
const POS: EinkaufPos[] = [
  { name: "Reis", menge: 1000, einheit: "g", hinweis: "" },
  { name: "Milch", menge: 2000, einheit: "ml", hinweis: "" },
  { name: "Eier", menge: 10, einheit: "Stk", hinweis: "" },
];

describe("FitnessEinkaufService — Das fehlt noch", () => {
  it("ohne Vorrat fehlt der volle Bedarf", () => {
    const f = fitnessState(leereDb());
    const fehl = fehltNoch(f, POS);
    expect(fehl.map((x) => x.fehlt)).toEqual([1000, 2000, 10]);
    expect(nurFehlend(fehl)).toHaveLength(3);
  });

  it("Vorrat wird abgezogen (einheiten-bewusst)", () => {
    const db = leereDb();
    addVorrat({ name: "Reis", menge: 0.6, einheit: "kg" }, TS)(db); // 600 g
    addVorrat({ name: "Eier", menge: 10, einheit: "Stk" }, TS)(db); // genug
    const f = fitnessState(db);
    const fehl = fehltNoch(f, POS);
    expect(fehl[0].fehlt).toBe(400); // 1000 − 600 g
    expect(fehl[0].vorhanden).toBe(600);
    expect(fehl[2].fehlt).toBe(0); // Eier genug
    expect(nurFehlend(fehl).map((x) => x.name)).toEqual(["Reis", "Milch"]);
  });

  it("fehlendeAufEinkaufsliste übernimmt nur Fehlmengen, dedup", () => {
    const db = leereDb();
    addVorrat({ name: "Eier", menge: 10, einheit: "Stk" }, TS)(db);
    fehlendeAufEinkaufsliste(POS)(db);
    expect(db.einkaufsliste.map((e) => e.name)).toEqual(["Reis", "Milch"]); // Eier nicht (genug)
    expect(db.einkaufsliste[0].menge).toBe("1000 g");
    // erneut → dedup, keine Doppel
    fehlendeAufEinkaufsliste(POS)(db);
    expect(db.einkaufsliste).toHaveLength(2);
  });

  it("offeneFehlmenge zählt nur fehlende, noch nicht gelistete", () => {
    const db = leereDb();
    const f = fitnessState(db);
    expect(offeneFehlmenge(db, f, POS)).toBe(3);
    fehlendeAufEinkaufsliste(POS)(db);
    expect(offeneFehlmenge(db, fitnessState(db), POS)).toBe(0);
  });

  it("fraktionale Fehlmenge wird nie als '0' geschrieben (Gleitkomma-Randfall)", () => {
    const db = leereDb();
    addVorrat({ name: "Milch", menge: 1.9997, einheit: "l" }, TS)(db); // 1999.7 ml
    const f = fitnessState(db);
    const fehl = fehltNoch(f, POS); // Milch braucht 2000 ml → fehlt 0.3
    const milch = fehl.find((x) => x.name === "Milch")!;
    expect(milch.fehlt).toBeCloseTo(0.3, 5);
    expect(milch.fehlt).toBeGreaterThan(0);
    fehlendeAufEinkaufsliste(POS)(db);
    const eintrag = db.einkaufsliste.find((e) => e.name === "Milch")!;
    expect(eintrag.menge).toBe("0.3 ml"); // NICHT "0 ml"
    expect(fmtMenge(0.3)).toBe("0.3");
    expect(fmtMenge(400)).toBe("400");
  });

  it("winzige Gleitkomma-Reste (< 0,005) gelten als gedeckt", () => {
    const db = leereDb();
    addVorrat({ name: "Milch", menge: 1999.999, einheit: "ml" }, TS)(db);
    const fehl = fehltNoch(fitnessState(db), POS);
    expect(fehl.find((x) => x.name === "Milch")!.fehlt).toBe(0); // gesnappt → gedeckt
  });

  it("einkaufInVorrat legt alle Positionen als Vorrat an", () => {
    const db = leereDb();
    einkaufInVorrat(POS, TS)(db);
    const f = fitnessState(db);
    expect(f.pantryItems).toHaveLength(3);
    expect(fehltNoch(f, POS).every((x) => x.fehlt === 0)).toBe(true); // jetzt alles gedeckt
  });
});

describe("FitnessEinkaufService — Verpackungsrundung (Welle 8)", () => {
  it("fehltNoch schlägt Packungen vor, wenn der Vorrat eine Packungsgröße kennt", () => {
    const db = leereDb();
    addVorrat({ name: "Reis", menge: 300, einheit: "g", packungsGroesse: 500 }, TS)(db);
    const fehl = fehltNoch(fitnessState(db), POS); // Reis braucht 1000 → fehlt 700 → 2×500er
    const reis = fehl.find((x) => x.name === "Reis")!;
    expect(reis.fehlt).toBe(700);
    expect(reis.packAnzahl).toBe(2);
    expect(reis.packGroesse).toBe(500);
    // Ohne Packungsgröße: kein Vorschlag (Milch)
    expect(fehl.find((x) => x.name === "Milch")!.packAnzahl).toBeUndefined();
    // Gedeckt → kein Vorschlag
    addVorrat({ name: "Reis", menge: 700, einheit: "g" }, TS)(db);
    expect(fehltNoch(fitnessState(db), POS).find((x) => x.name === "Reis")!.packAnzahl).toBeUndefined();
  });
});
