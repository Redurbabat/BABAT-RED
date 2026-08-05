import { describe, it, expect, beforeEach } from "vitest";
import {
  fehlersucheProGruppe,
  reifeStufe,
  vollstaendigkeit,
  naechsteEmpfehlung,
  auswertungDb,
  GEWICHT_ERKUNDET,
} from "./SchaltAuswertung";
import { ALLE_SCHALTUNGEN } from "./SchaltSimService";
import { FEHLERSUCHE_AUFGABEN } from "../data/fehlersuche";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, SchaltSimState } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* ⚡ Schalt-Sim — Unit-Tests der Prüfungs-/Fortschritts-Auswertung.
 * Erwartete Werte sorgfaeltig aus den Daten abgeleitet:
 *   Katalog: basis 8, haus 11, gewerbe 5 -> gesamt 24 (Welle L14).
 *   Fehlersuche-Aufgaben nach Schaltungs-Gruppe: basis 10, haus 5,
 *   gewerbe 1 -> gesamt 16 (== FEHLERSUCHE_AUFGABEN.length).
 *   Stufe-1-Schaltungen (10): ausschaltung, wechsel, pir, sonnerie,
 *   serie, dimmer, zeitschaltuhr, daemmerung, etagensonnerie,
 *   wechselsteckdose. */

const ALLE_IDS = ALLE_SCHALTUNGEN.map((s) => s.id);
const alleErkundet = (): Record<string, string> =>
  Object.fromEntries(ALLE_IDS.map((id) => [id, "2026-07-18"]));
const alleFehler = (): string[] => FEHLERSUCHE_AUFGABEN.map((a) => a.id);
const stufe1Ids = ALLE_SCHALTUNGEN.filter((s) => s.schwierigkeit === 1).map((s) => s.id);

function dbMit(state: Partial<SchaltSimState>): DB {
  const db = createDefaultDB();
  ros(db).schaltsim = { eigene: [], erkundet: {}, fehlerGeloest: [], ...state };
  return db;
}

beforeEach(() => localStorage.clear());

describe("fehlersucheProGruppe", () => {
  it("liefert die Gruppen in stabiler Reihenfolge basis->haus->gewerbe", () => {
    expect(fehlersucheProGruppe().map((g) => g.gruppe)).toEqual(["basis", "haus", "gewerbe"]);
  });

  it("kennt die Aufgaben-Gesamtzahlen je Gruppe (10 / 5 / 1, seit L14)", () => {
    const g = fehlersucheProGruppe([]);
    expect(g.map((x) => x.gesamt)).toEqual([10, 5, 1]);
    // Summe der Gruppen-Gesamtzahlen == Anzahl aller Aufgaben
    expect(g.reduce((a, x) => a + x.gesamt, 0)).toBe(FEHLERSUCHE_AUFGABEN.length);
    // ohne geloeste Aufgaben ueberall 0 %
    expect(g.every((x) => x.geloest === 0 && x.prozent === 0)).toBe(true);
  });

  it("zaehlt geloeste Aufgaben der richtigen Gruppe und rundet den Prozentwert", () => {
    // f1 + f11 sind basis (Schaltungen ausschaltung/wechsel), f8 ist haus (boiler)
    const g = fehlersucheProGruppe(["f1", "f11", "f8"]);
    const basis = g.find((x) => x.gruppe === "basis")!;
    const haus = g.find((x) => x.gruppe === "haus")!;
    const gewerbe = g.find((x) => x.gruppe === "gewerbe")!;
    expect(basis.geloest).toBe(2);
    expect(basis.prozent).toBe(20); // 2/10
    expect(haus.geloest).toBe(1);
    expect(haus.prozent).toBe(20); // round(1/5) — seit L14 hat haus 5 Aufgaben
    expect(gewerbe.geloest).toBe(0);
    expect(gewerbe.prozent).toBe(0); // 0/0 -> 0 (kein NaN)
  });

  it("ignoriert unbekannte Aufgaben-IDs", () => {
    const g = fehlersucheProGruppe(["gibt-es-nicht"]);
    expect(g.every((x) => x.geloest === 0)).toBe(true);
  });
});

describe("reifeStufe", () => {
  it("wendet die Schwellen 34 und 67 an (Randwerte inklusive)", () => {
    expect(reifeStufe(0)).toBe("anfang");
    expect(reifeStufe(33)).toBe("anfang");
    expect(reifeStufe(34)).toBe("fortgeschritten");
    expect(reifeStufe(66)).toBe("fortgeschritten");
    expect(reifeStufe(67)).toBe("meister");
    expect(reifeStufe(100)).toBe("meister");
  });
});

describe("vollstaendigkeit", () => {
  it("frische DB: alles 0, Stufe anfang, korrekte Gesamtzahlen", () => {
    const v = vollstaendigkeit({}, []);
    expect(v.erkundet).toBe(0);
    expect(v.schaltungenGesamt).toBe(ALLE_SCHALTUNGEN.length);
    expect(v.schaltungenProzent).toBe(0);
    expect(v.fehlerGeloest).toBe(0);
    expect(v.fehlerGesamt).toBe(FEHLERSUCHE_AUFGABEN.length);
    expect(v.fehlerProzent).toBe(0);
    expect(v.gesamtProzent).toBe(0);
    expect(v.stufe).toBe("anfang");
  });

  it("alle erkundet + alle Fehler geloest -> 100 %, Stufe meister", () => {
    const v = vollstaendigkeit(alleErkundet(), alleFehler());
    expect(v.erkundet).toBe(24);
    expect(v.schaltungenProzent).toBe(100);
    expect(v.fehlerGeloest).toBe(16);
    expect(v.fehlerProzent).toBe(100);
    expect(v.gesamtProzent).toBe(100);
    expect(v.stufe).toBe("meister");
  });

  it("alle erkundet, keine Fehler geloest -> Gesamt = Gewicht Erkunden (60), Stufe fortgeschritten", () => {
    const v = vollstaendigkeit(alleErkundet(), []);
    expect(v.schaltungenProzent).toBe(100);
    expect(v.fehlerProzent).toBe(0);
    expect(v.gesamtProzent).toBe(Math.round(GEWICHT_ERKUNDET * 100)); // 60
    expect(v.gesamtProzent).toBe(60);
    expect(v.stufe).toBe("fortgeschritten");
  });

  it("ignoriert unbekannte IDs in beiden Quellen (Quote blaeht nicht auf)", () => {
    const v = vollstaendigkeit({ "nicht-im-katalog": "x", ausschaltung: "x" }, ["fa-nope", "f1"]);
    expect(v.erkundet).toBe(1);
    expect(v.schaltungenProzent).toBe(4); // round(1/24 * 100)
    expect(v.fehlerGeloest).toBe(1);
    expect(v.fehlerProzent).toBe(6); // round(1/16 * 100)
    expect(v.gesamtProzent).toBe(5); // round(((1/24)*0.6 + (1/16)*0.4)*100)
    expect(v.stufe).toBe("anfang");
  });
});

describe("naechsteEmpfehlung", () => {
  it("empfiehlt bei leerem Fortschritt die leichteste Schaltung in Katalog-Reihenfolge (ausschaltung)", () => {
    const e = naechsteEmpfehlung({})!;
    expect(e.schaltung.id).toBe("ausschaltung");
    expect(e.schaltung.schwierigkeit).toBe(1);
    expect(e.grund).toContain("Stufe 1");
  });

  it("steigt auf die naechste Stufe, wenn alle Stufe-1-Schaltungen erkundet sind (kreuz)", () => {
    const erkundet = Object.fromEntries(stufe1Ids.map((id) => [id, "x"]));
    const e = naechsteEmpfehlung(erkundet)!;
    expect(e.schaltung.schwierigkeit).toBe(2);
    expect(e.schaltung.id).toBe("kreuz");
    expect(e.grund).toContain("Stufe 2");
  });

  it("liefert null, wenn alles erkundet ist", () => {
    expect(naechsteEmpfehlung(alleErkundet())).toBeNull();
  });
});

describe("auswertungDb", () => {
  it("liest die volle Auswertung aus einer frischen DB (Leerzustand + Empfehlung)", () => {
    const a = auswertungDb(createDefaultDB());
    expect(a.fehler.map((x) => x.gesamt)).toEqual([10, 5, 1]);
    expect(a.voll.gesamtProzent).toBe(0);
    expect(a.voll.stufe).toBe("anfang");
    expect(a.empfehlung?.schaltung.id).toBe("ausschaltung");
  });

  it("spiegelt gesetzten Fortschritt aus redOs.schaltsim wider", () => {
    const db = dbMit({ erkundet: { ausschaltung: "x", wechsel: "x" }, fehlerGeloest: ["f1"] });
    const a = auswertungDb(db);
    expect(a.voll.erkundet).toBe(2);
    expect(a.voll.fehlerGeloest).toBe(1);
    expect(a.fehler.find((x) => x.gruppe === "basis")!.geloest).toBe(1);
    // ausschaltung + wechsel sind erkundet -> naechste leichteste offene bleibt Stufe 1 (pir)
    expect(a.empfehlung?.schaltung.schwierigkeit).toBe(1);
  });
});
