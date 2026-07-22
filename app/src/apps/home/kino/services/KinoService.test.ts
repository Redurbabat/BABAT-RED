import { describe, expect, it } from "vitest";
import {
  fuegeHinzu, entferne, setzeBewertung, setzeStatus, aktualisiere,
  filter, sortiere, genresAus, statistik, schonInSammlung, zufallsVorschlag,
  exportiere, importiere, type Film,
} from "./KinoService";
import { FILM_KATALOG, katalogNachRegisseur } from "../data/filmKatalog";

const mk = (id: string, p: Partial<Film> = {}): Film => ({
  id, titel: p.titel ?? `T${id}`, jahr: p.jahr ?? 2000, typ: p.typ ?? "film",
  genre: p.genre ?? "Drama", regie: p.regie ?? "", bewertung: p.bewertung ?? 0, status: p.status ?? "gesehen",
  notiz: p.notiz ?? "", gesehenAm: p.gesehenAm ?? "",
});

describe("KinoService", () => {
  it("fuegeHinzu setzt Defaults, klemmt Bewertung, neueste zuerst", () => {
    const l = fuegeHinzu([], { titel: "  Dune  ", jahr: 2021, typ: "film", bewertung: 15 }, "1");
    expect(l[0].titel).toBe("Dune");
    expect(l[0].bewertung).toBe(10);
    expect(fuegeHinzu([], { titel: "   " }, "x")).toHaveLength(0);
    const l2 = fuegeHinzu(l, { titel: "Zweiter" }, "2");
    expect(l2[0].id).toBe("2"); // neueste zuerst
  });

  it("entferne/setzeBewertung/setzeStatus/aktualisiere sind rein", () => {
    const l = [mk("a"), mk("b")];
    expect(entferne(l, "a")).toHaveLength(1);
    expect(setzeBewertung(l, "a", 8)[0].bewertung).toBe(8);
    expect(setzeBewertung(l, "a", 99)[0].bewertung).toBe(10);
    expect(setzeStatus(l, "a", "geplant")[0].status).toBe("geplant");
    expect(aktualisiere(l, "a", { genre: "Krimi" })[0].genre).toBe("Krimi");
    expect(l[0].bewertung).toBe(0); // Original unverändert
  });

  it("filter nach typ/status/genre/suche", () => {
    const l = [mk("a", { typ: "serie", genre: "Krimi", titel: "Breaking Bad" }), mk("b", { typ: "film", genre: "Drama", status: "geplant" })];
    expect(filter(l, { typ: "serie" })).toHaveLength(1);
    expect(filter(l, { status: "geplant" })).toHaveLength(1);
    expect(filter(l, { genre: "krimi" })).toHaveLength(1);
    expect(filter(l, { suche: "breaking" })).toHaveLength(1);
  });

  it("sortiere nach Bewertung und Jahr", () => {
    const l = [mk("a", { bewertung: 5, jahr: 1990 }), mk("b", { bewertung: 9, jahr: 2020 }), mk("c", { bewertung: 7, jahr: 2000 })];
    expect(sortiere(l, "bewertung").map((f) => f.id)).toEqual(["b", "c", "a"]);
    expect(sortiere(l, "jahr").map((f) => f.id)).toEqual(["b", "c", "a"]);
  });

  it("statistik: Schnitt, Zähler, Top-Genre, beste Filme", () => {
    const l = [
      mk("a", { bewertung: 10, genre: "Sci-Fi", typ: "film" }),
      mk("b", { bewertung: 8, genre: "Sci-Fi", typ: "serie" }),
      mk("c", { bewertung: 0, genre: "Drama", status: "geplant" }),
    ];
    const s = statistik(l);
    expect(s.gesamt).toBe(3);
    expect(s.geplant).toBe(1);
    expect(s.filme).toBe(2);
    expect(s.serien).toBe(1);
    expect(s.schnittBewertung).toBe(9); // (10+8)/2
    expect(s.topGenre).toBe("Sci-Fi");
    expect(s.besteFilme[0].id).toBe("a");
  });

  it("statistik.topRegie + sortiere/filter nach Regie", () => {
    const l = [
      mk("a", { regie: "Nolan", titel: "Inception" }),
      mk("b", { regie: "Nolan", titel: "Tenet" }),
      mk("c", { regie: "Villeneuve", titel: "Dune" }),
    ];
    expect(statistik(l).topRegie).toBe("Nolan");
    expect(sortiere(l, "regie").map((f) => f.id)).toEqual(["a", "b", "c"]); // Nolan<Villeneuve, dann Titel
    expect(filter(l, { suche: "villeneuve" })).toHaveLength(1);
  });

  it("zufallsVorschlag: nur geplante, rng deterministisch", () => {
    const l = [mk("a", { status: "gesehen" }), mk("b", { status: "geplant" }), mk("c", { status: "geplant" })];
    expect(zufallsVorschlag(l, () => 0)!.id).toBe("b");
    expect(zufallsVorschlag(l, () => 0.99)!.id).toBe("c");
    expect(zufallsVorschlag([mk("a", { status: "gesehen" })], () => 0)).toBeNull();
  });

  it("exportiere/importiere: Roundtrip, Dubletten übersprungen, robust", () => {
    const l = [mk("a", { titel: "Dune", jahr: 2021 }), mk("b", { titel: "Tenet", jahr: 2020 })];
    const dump = exportiere(l);
    expect(dump.typ).toBe("red-kino");
    // Import in leere Liste → beide neu
    const r1 = importiere([], dump, (i) => `n${i}`);
    expect(r1.neu).toBe(2);
    expect(r1.liste).toHaveLength(2);
    // Re-Import in bestehende → Dubletten übersprungen
    const r2 = importiere(l, dump, (i) => `x${i}`);
    expect(r2.neu).toBe(0);
    // blankes Array + Müll-Einträge robust
    const r3 = importiere([], [{ titel: "Fargo", jahr: 1996 }, {}, null, { jahr: 2000 }], (i) => `m${i}`);
    expect(r3.neu).toBe(1);
  });

  it("genresAus + schonInSammlung", () => {
    const l = [mk("a", { genre: "Krimi", titel: "Fargo", jahr: 1996 }), mk("b", { genre: "Drama" })];
    expect(genresAus(l)).toEqual(["Drama", "Krimi"]);
    expect(schonInSammlung(l, "fargo", 1996)).toBe(true);
    expect(schonInSammlung(l, "Dune", 2021)).toBe(false);
  });
});

describe("Film-Katalog (Wächter)", () => {
  it("hat genug Einträge und keine Duplikate (Titel+Jahr)", () => {
    expect(FILM_KATALOG.length).toBeGreaterThanOrEqual(150);
    const keys = FILM_KATALOG.map((f) => `${f.titel.toLowerCase()}|${f.jahr}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("jeder Eintrag hat gültige Felder", () => {
    for (const f of FILM_KATALOG) {
      expect(f.titel.trim().length, `leerer Titel`).toBeGreaterThan(0);
      expect(f.jahr, `${f.titel}: Jahr`).toBeGreaterThanOrEqual(1900);
      expect(f.jahr).toBeLessThanOrEqual(2035);
      expect(f.typ === "film" || f.typ === "serie", `${f.titel}: typ`).toBe(true);
      expect(f.genre.trim().length, `${f.titel}: genre`).toBeGreaterThan(0);
    }
  });

  it("enthält sowohl Filme als auch Serien", () => {
    expect(FILM_KATALOG.some((f) => f.typ === "film")).toBe(true);
    expect(FILM_KATALOG.filter((f) => f.typ === "serie").length).toBeGreaterThanOrEqual(20);
  });

  it("katalogNachRegisseur gruppiert & sortiert nach Anzahl", () => {
    const g = katalogNachRegisseur();
    expect(g.length).toBeGreaterThanOrEqual(30);
    // nach Anzahl absteigend sortiert
    for (let i = 1; i < g.length; i++) expect(g[i - 1].filme.length).toBeGreaterThanOrEqual(g[i].filme.length);
    // jede Gruppe hat einen Namen + mind. 1 Film, Filme je Gruppe nach Jahr aufsteigend
    for (const gr of g) {
      expect(gr.regie.trim().length).toBeGreaterThan(0);
      expect(gr.filme.length).toBeGreaterThan(0);
      for (let i = 1; i < gr.filme.length; i++) expect(gr.filme[i - 1].jahr).toBeLessThanOrEqual(gr.filme[i].jahr);
    }
    // Top-Regisseur hat mehrere Filme (z. B. Nolan/Spielberg/Kubrick)
    expect(g[0].filme.length).toBeGreaterThanOrEqual(3);
  });

  it("die meisten Titel haben eine Regie-Angabe (nicht leer wenn gesetzt)", () => {
    const mitRegie = FILM_KATALOG.filter((f) => f.regie && f.regie.trim().length > 0);
    expect(mitRegie.length).toBeGreaterThanOrEqual(100);
    for (const f of FILM_KATALOG) {
      if (f.regie !== undefined) expect(f.regie.trim().length, `${f.titel}: leere Regie`).toBeGreaterThan(0);
    }
  });
});
