import { describe, it, expect } from "vitest";
import type { DB, LexisZiel } from "../../../../database/schema";
import { createDefaultDB } from "../../../../database/schema";
import { addEigenesWort, lex } from "./LexisService";
import {
  erstelleZiel,
  loescheZiel,
  leseZiele,
  zielFortschritt,
  pruefeZieleAb,
  vorschlagZielWoerter,
} from "./ZieleService";

/** Fuegt `anzahl` eigene, als gelernt markierte Woerter zu einer Sprache hinzu
 * (srsWdh gesetzt => zaehlt in lexisStats.gelernt). Eindeutige Namen ueber die
 * aktuelle Wortzahl, damit wiederholte Aufrufe additiv gelernt erhoehen. */
function addGelernte(db: DB, anzahl: number, code = "kurmanci") {
  const start = lex(db).sprachen[code]?.woerter.length ?? 0;
  for (let i = 0; i < anzahl; i++) {
    const wort = `${code}-w-${start + i}`;
    addEigenesWort({ wort, uebers: `u-${start + i}`, art: "substantiv", niveau: "A1", thema: "Test" }, code)(db);
    const w = lex(db).sprachen[code].woerter.find((x) => x.wort === wort);
    if (w) w.srsWdh = 3;
  }
}

describe("vorschlagZielWoerter", () => {
  it("berechnet Wochen-/Monats-/Jahresvorschlaege aus dem Tagesziel", () => {
    expect(vorschlagZielWoerter("woche", 10)).toBe(70); // 10*7
    expect(vorschlagZielWoerter("monat", 10)).toBe(300); // 10*30
    expect(vorschlagZielWoerter("jahr", 10)).toBe(3650); // 10*365
  });

  it("rundet auf das Stufenraster (Woche 5, Monat 10, Jahr 50)", () => {
    expect(vorschlagZielWoerter("woche", 1)).toBe(5); // 7 -> round(1.4)*5
    expect(vorschlagZielWoerter("monat", 1)).toBe(30); // 30 -> round(3)*10
    expect(vorschlagZielWoerter("jahr", 1)).toBe(350); // 365 -> round(7.3)*50
  });

  it("faellt nie unter eine volle Stufe", () => {
    expect(vorschlagZielWoerter("woche", 0)).toBe(5);
    expect(vorschlagZielWoerter("monat", 0)).toBe(10);
    expect(vorschlagZielWoerter("jahr", 0)).toBe(50);
  });
});

describe("erstelleZiel und leseZiele", () => {
  it("legt ein Ziel mit Start-Snapshot und Zieldatum an", () => {
    const db = createDefaultDB();
    addGelernte(db, 3); // lexisStats.gelernt = 3
    erstelleZiel("woche", 30)(db);

    const ziele = leseZiele(db);
    expect(ziele).toHaveLength(1);
    const z = ziele[0];
    expect(z.typ).toBe("woche");
    expect(z.zielWoerter).toBe(30);
    expect(z.startGelernt).toBe(3);
    expect(z.sprache).toBe("kurmanci");
    expect(z.erreicht).toBeUndefined();
    // Zieldatum liegt genau 7 Tage nach dem Startdatum (beide UTC-basiert).
    const tage = (Date.parse(z.zielDatum) - Date.parse(z.startDatum)) / 86400000;
    expect(tage).toBe(7);
  });

  it("rundet und klemmt die Zielwortzahl auf mindestens 1", () => {
    const db = createDefaultDB();
    erstelleZiel("monat", 0.4)(db); // round(0.4)=0 -> max(1,0)=1
    erstelleZiel("jahr", 2.6)(db); // round(2.6)=3
    const ziele = leseZiele(db);
    expect(ziele[0].zielWoerter).toBe(1);
    expect(ziele[1].zielWoerter).toBe(3);
  });

  it("snapshotet je Sprache getrennt und filtert leseZiele nach Sprache", () => {
    const db = createDefaultDB();
    addGelernte(db, 2, "kurmanci");
    addGelernte(db, 5, "deutsch");
    erstelleZiel("woche", 20, "kurmanci")(db);
    erstelleZiel("woche", 40, "deutsch")(db);

    expect(leseZiele(db)).toHaveLength(2);
    const ku = leseZiele(db, "kurmanci");
    const de = leseZiele(db, "deutsch");
    expect(ku).toHaveLength(1);
    expect(ku[0].startGelernt).toBe(2);
    expect(de).toHaveLength(1);
    expect(de[0].startGelernt).toBe(5);
    expect(de[0].zielWoerter).toBe(40);
  });

  it("liefert ein leeres Array, wenn keine Ziele existieren", () => {
    expect(leseZiele(createDefaultDB())).toEqual([]);
  });
});

describe("loescheZiel", () => {
  it("entfernt nur das Ziel mit passender id", () => {
    const db = createDefaultDB();
    erstelleZiel("woche", 10)(db);
    erstelleZiel("monat", 20)(db);
    const [z1, z2] = leseZiele(db);

    loescheZiel(z1.id)(db);
    const rest = leseZiele(db);
    expect(rest).toHaveLength(1);
    expect(rest[0].id).toBe(z2.id);
  });

  it("ist unschaedlich bei unbekannter id", () => {
    const db = createDefaultDB();
    erstelleZiel("woche", 10)(db);
    loescheZiel("gibt-es-nicht")(db);
    expect(leseZiele(db)).toHaveLength(1);
  });
});

describe("zielFortschritt", () => {
  it("berechnet den Fortschritt gegen den Start-Snapshot", () => {
    const db = createDefaultDB();
    addGelernte(db, 2); // gelernt = 2
    erstelleZiel("monat", 5)(db); // startGelernt = 2
    addGelernte(db, 3); // gelernt = 5

    const f = zielFortschritt(db, leseZiele(db)[0]);
    expect(f.gelernt).toBe(3); // 5 - 2
    expect(f.prozent).toBe(60); // round(3/5*100)
    expect(f.erreicht).toBe(false);
    expect(f.tageVerbleibend).toBeGreaterThan(0);
    expect(f.tageVerbleibend).toBeLessThanOrEqual(31);
  });

  it("klemmt den Prozentwert bei Uebererfuellung auf 100 und meldet erreicht", () => {
    const db = createDefaultDB();
    erstelleZiel("woche", 3)(db); // startGelernt = 0
    addGelernte(db, 5); // gelernt = 5

    const f = zielFortschritt(db, leseZiele(db)[0]);
    expect(f.gelernt).toBe(5);
    expect(f.prozent).toBe(100); // min(100, round(5/3*100))
    expect(f.erreicht).toBe(true);
  });

  it("wird nie negativ, wenn der Ist-Stand unter dem Snapshot liegt", () => {
    const db = createDefaultDB();
    addGelernte(db, 5); // gelernt = 5
    const ziel: LexisZiel = {
      id: "z1",
      typ: "woche",
      zielWoerter: 10,
      startGelernt: 100, // kuenstlich hoeher als der Ist-Stand
      startDatum: "2026-01-01",
      zielDatum: "2026-01-08",
      sprache: "kurmanci",
    };
    const f = zielFortschritt(db, ziel);
    expect(f.gelernt).toBe(0);
    expect(f.prozent).toBe(0);
    expect(f.erreicht).toBe(false);
    expect(f.tageVerbleibend).toBeLessThan(0); // Zieldatum liegt in der Vergangenheit
  });
});

describe("pruefeZieleAb", () => {
  it("markiert nur erreichte Ziele als erreicht und ist idempotent", () => {
    const db = createDefaultDB();
    erstelleZiel("woche", 2)(db); // erreicht sobald gelernt >= 2
    erstelleZiel("woche", 100)(db); // bleibt offen
    addGelernte(db, 3); // gelernt = 3

    pruefeZieleAb()(db);
    let ziele = leseZiele(db);
    expect(ziele[0].erreicht).toBe(true);
    expect(ziele[1].erreicht).toBeUndefined();

    // Erneuter Lauf aendert nichts.
    pruefeZieleAb()(db);
    ziele = leseZiele(db);
    expect(ziele[0].erreicht).toBe(true);
    expect(ziele[1].erreicht).toBeUndefined();
  });
});
