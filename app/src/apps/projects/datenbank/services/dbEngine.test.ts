import { describe, expect, it } from "vitest";
import {
  csvKopf,
  csvZeilen,
  gruppiere,
  passtFilter,
  passtSuche,
  sortWert,
  wendeAn,
  werteVon,
  zellText,
} from "./dbEngine";
import type { DbAnsichtState, DbSpalte } from "./dbTypes";

interface Zeile {
  id: string;
  name: string;
  wert: number;
  frist: string;
  kat: string;
  status: string;
  fertig: boolean;
  tags: string[];
}

const SP: DbSpalte<Zeile>[] = [
  { key: "name", label: "Name", typ: "text" },
  { key: "wert", label: "Wert", typ: "geld" },
  { key: "frist", label: "Frist", typ: "datum" },
  { key: "kat", label: "Kategorie", typ: "select", optionen: [
    { wert: "a", label: "Alpha" }, { wert: "b", label: "Beta" },
  ] },
  { key: "status", label: "Status", typ: "status", optionen: [
    { wert: "offen", label: "Offen", farbe: "#111" },
    { wert: "fertig", label: "Fertig", farbe: "#222" },
  ] },
  { key: "fertig", label: "Erledigt", typ: "checkbox" },
  { key: "tags", label: "Tags", typ: "tags" },
];

const ROWS: Zeile[] = [
  { id: "1", name: "Bohrer", wert: 120, frist: "2026-08-01", kat: "a", status: "offen", fertig: false, tags: ["werkzeug"] },
  { id: "2", name: "Akku", wert: 40, frist: "", kat: "b", status: "fertig", fertig: true, tags: ["werkzeug", "strom"] },
  { id: "3", name: "Lampe", wert: 15, frist: "2026-07-20", kat: "a", status: "offen", fertig: false, tags: [] },
];

const LEER: DbAnsichtState = { typ: "tabelle", suche: "", filter: [], sort: null, gruppe: "", boardSpalte: "", datumSpalte: "" };

describe("zellText", () => {
  it("formatiert Geld, Datum, Checkbox, Status, Tags", () => {
    expect(zellText(ROWS[0], SP[1])).toBe("120 CHF");
    expect(zellText(ROWS[0], SP[2])).toBe("01.08.2026");
    expect(zellText(ROWS[1], SP[5])).toBe("Ja");
    expect(zellText(ROWS[0], SP[5])).toBe("Nein");
    expect(zellText(ROWS[1], SP[4])).toBe("Fertig");
    expect(zellText(ROWS[1], SP[6])).toBe("werkzeug, strom");
  });
  it("liefert leeren String für leere Werte", () => {
    expect(zellText(ROWS[1], SP[2])).toBe(""); // leere Frist
    expect(zellText(ROWS[2], SP[6])).toBe(""); // keine Tags
  });
});

describe("passtSuche", () => {
  it("findet über sichtbare Spalten (case-insensitive)", () => {
    expect(passtSuche(ROWS[0], SP, "bohr")).toBe(true);
    expect(passtSuche(ROWS[0], SP, "werkzeug")).toBe(true);
    expect(passtSuche(ROWS[0], SP, "xyz")).toBe(false);
  });
  it("leere Suche trifft alles", () => {
    expect(passtSuche(ROWS[2], SP, "  ")).toBe(true);
  });
});

describe("passtFilter", () => {
  it("select/status exakt, checkbox als bool, tags als Enthaltensein", () => {
    expect(passtFilter(ROWS[0], SP, [{ spalte: "kat", wert: "a" }])).toBe(true);
    expect(passtFilter(ROWS[0], SP, [{ spalte: "kat", wert: "b" }])).toBe(false);
    expect(passtFilter(ROWS[1], SP, [{ spalte: "fertig", wert: "true" }])).toBe(true);
    expect(passtFilter(ROWS[0], SP, [{ spalte: "fertig", wert: "true" }])).toBe(false);
    expect(passtFilter(ROWS[1], SP, [{ spalte: "tags", wert: "strom" }])).toBe(true);
    expect(passtFilter(ROWS[0], SP, [{ spalte: "tags", wert: "strom" }])).toBe(false);
  });
  it("mehrere Filter sind UND-verknüpft; leerer Wert ignoriert", () => {
    expect(passtFilter(ROWS[0], SP, [{ spalte: "kat", wert: "a" }, { spalte: "status", wert: "offen" }])).toBe(true);
    expect(passtFilter(ROWS[0], SP, [{ spalte: "kat", wert: "a" }, { spalte: "status", wert: "fertig" }])).toBe(false);
    expect(passtFilter(ROWS[0], SP, [{ spalte: "kat", wert: "" }])).toBe(true);
  });
});

describe("sortWert / wendeAn", () => {
  it("sortiert Zahlen numerisch aufsteigend", () => {
    const r = wendeAn(ROWS, SP, { ...LEER, sort: { spalte: "wert", richtung: "asc" } });
    expect(r.map((x) => x.id)).toEqual(["3", "2", "1"]);
  });
  it("sortiert Datum, leere Frist ans Ende (asc)", () => {
    const r = wendeAn(ROWS, SP, { ...LEER, sort: { spalte: "frist", richtung: "asc" } });
    expect(r.map((x) => x.id)).toEqual(["3", "1", "2"]);
  });
  it("richtung desc dreht um", () => {
    const r = wendeAn(ROWS, SP, { ...LEER, sort: { spalte: "wert", richtung: "desc" } });
    expect(r.map((x) => x.id)).toEqual(["1", "2", "3"]);
  });
  it("status sortiert nach Options-Reihenfolge, nicht alphabetisch", () => {
    expect(sortWert(ROWS[0], SP[4])).toBe(0); // offen = idx 0
    expect(sortWert(ROWS[1], SP[4])).toBe(1); // fertig = idx 1
  });
  it("kombiniert Filter + Suche + Sort", () => {
    const r = wendeAn(ROWS, SP, { ...LEER, filter: [{ spalte: "kat", wert: "a" }], sort: { spalte: "wert", richtung: "asc" } });
    expect(r.map((x) => x.id)).toEqual(["3", "1"]);
  });
});

describe("gruppiere", () => {
  it("gruppiert nach select und ordnet nach Options-Reihenfolge", () => {
    const g = gruppiere(ROWS, SP[3]);
    expect(g?.map((x) => x.label)).toEqual(["Alpha", "Beta"]);
    expect(g?.[0].zeilen.map((z) => z.id)).toEqual(["1", "3"]);
  });
  it("gruppiert nach Tags (Zeile in mehreren Gruppen), leere Tags = — Ohne", () => {
    const g = gruppiere(ROWS, SP[6]);
    const werkzeug = g?.find((x) => x.key === "werkzeug");
    expect(werkzeug?.zeilen.map((z) => z.id)).toEqual(["1", "2"]);
    expect(g?.some((x) => x.label === "— Ohne")).toBe(true);
  });
  it("ohne Spalte = null", () => {
    expect(gruppiere(ROWS, undefined)).toBeNull();
  });
});

describe("csv + werteVon", () => {
  it("csvKopf enthält alle sichtbaren Spalten", () => {
    expect(csvKopf(SP)).toContain("Name");
    expect(csvKopf(SP)).toContain("Wert");
  });
  it("csvZeilen formatiert wie zellText", () => {
    const z = csvZeilen([ROWS[0]], SP)[0];
    expect(z).toContain("120 CHF");
    expect(z).toContain("Bohrer");
  });
  it("werteVon sammelt eindeutige, sortierte Werte (Tags entfaltet)", () => {
    expect(werteVon(ROWS, SP[6])).toEqual(["strom", "werkzeug"]);
    expect(werteVon(ROWS, SP[3])).toEqual(["a", "b"]);
  });
});
