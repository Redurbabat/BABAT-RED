import { describe, it, expect, beforeEach } from "vitest";
import {
  pruefungMoeglich,
  generierePruefung,
  antwortRichtig,
  speicherePruefungsErgebnis,
  pruefungsVerlauf,
  type PruefungsFrage,
} from "./PruefungService";
import { createDefaultDB } from "../../../../database/schema";
import type { LexisWort, LexisNiveau } from "../../../../database/schema";

/* RED Lexis Pruefungssimulation - Unit-Tests der deterministischen
 * Funktionen. Zufall (shuffle) wird ueber INVARIANTEN geprueft: Anzahl,
 * genau eine richtige Option, gueltiger Index. Mutator/Leser laufen gegen
 * eine frische createDefaultDB() (redOs.lexis self-heal via lex()). */

function mkWort(over: Partial<LexisWort> = {}): LexisWort {
  return {
    id: "w",
    wort: "wort",
    uebers: "uebersetzung",
    art: "substantiv",
    niveau: "A1",
    thema: "Test",
    bsp: "",
    bspUebers: "",
    favorit: false,
    notiz: "",
    quelle: "eigen",
    ...over,
  };
}

/** n Woerter eines Niveaus OHNE Beispielsatz -> ergeben Multiple-Choice.
 * uebers/id/wort sind je (prefix, i) eindeutig (wichtig fuer die
 * "genau 1 richtige Option"-Invariante). */
function wahlWoerter(n: number, niveau: LexisNiveau, prefix = "a"): LexisWort[] {
  return Array.from({ length: n }, (_, i) =>
    mkWort({ id: `${prefix}${i}`, wort: `${prefix}wort${i}`, uebers: `${prefix}uebers${i}`, niveau, bsp: "" }));
}

beforeEach(() => localStorage.clear());

describe("pruefungMoeglich", () => {
  it("false bei weniger als 8 Woertern im Niveau", () => {
    expect(pruefungMoeglich(wahlWoerter(7, "A1"), "A1")).toBe(false);
  });

  it("true ab genau 8 Woertern im Niveau", () => {
    expect(pruefungMoeglich(wahlWoerter(8, "A1"), "A1")).toBe(true);
  });

  it("zaehlt nur das gefragte Niveau", () => {
    const woerter = [...wahlWoerter(5, "A1", "a"), ...wahlWoerter(8, "B1", "b")];
    expect(pruefungMoeglich(woerter, "A1")).toBe(false);
    expect(pruefungMoeglich(woerter, "B1")).toBe(true);
  });

  it("leeres Woerterbuch -> false", () => {
    expect(pruefungMoeglich([], "A1")).toBe(false);
  });
});

describe("generierePruefung", () => {
  it("Invarianten ueber viele Zufallslaeufe (Anzahl, 1 richtige Option, gueltiger Index)", () => {
    const woerter = wahlWoerter(10, "A1");
    for (let run = 0; run < 25; run++) {
      const p = generierePruefung(woerter, "A1");
      expect(p).toHaveLength(10);
      for (const f of p) {
        expect(f.wort.niveau).toBe("A1");
        expect(f.typ).toBe("wahl");
        if (f.typ === "wahl") {
          // genau eine Option ist die korrekte
          expect(f.optionen.filter((o) => o === f.korrekt)).toHaveLength(1);
          // korrekt liegt im Optionsfeld -> gueltiger Index
          const idx = f.optionen.indexOf(f.korrekt);
          expect(idx).toBeGreaterThanOrEqual(0);
          expect(idx).toBeLessThan(f.optionen.length);
          // 1 richtige + 3 Distraktoren
          expect(f.optionen).toHaveLength(4);
          // korrekt ist die Uebersetzung des Wortes
          expect(f.korrekt).toBe(f.wort.uebers);
        }
      }
    }
  });

  it("Anzahl = min(anzahl, Woerter im Niveau)", () => {
    const woerter = [...wahlWoerter(10, "A1", "a"), ...wahlWoerter(3, "B1", "b")];
    expect(generierePruefung(woerter, "A1")).toHaveLength(10); // Default 15 > 10
    expect(generierePruefung(woerter, "A1", 4)).toHaveLength(4);
    expect(generierePruefung(woerter, "A1", 100)).toHaveLength(10);
  });

  it("kein Wort im Niveau -> leere Pruefung", () => {
    expect(generierePruefung(wahlWoerter(10, "A1"), "C1")).toHaveLength(0);
  });

  it("erzeugt Lueckentext, wenn der Beispielsatz das Wort enthaelt", () => {
    const w = mkWort({ id: "av", wort: "av", uebers: "Wasser", niveau: "A1", bsp: "Av sar e.", bspUebers: "Wasser ist kalt." });
    const [f] = generierePruefung([w], "A1");
    expect(f.typ).toBe("luecke");
    if (f.typ === "luecke") {
      expect(f.korrekt).toBe("av");
      // erstes Vorkommen (case-insensitive) wird ersetzt, Rest bleibt
      expect(f.satz).toBe("____ sar e.");
      expect(f.satz).toContain("____");
      expect(f.wort.id).toBe("av");
    }
  });

  it("erzeugt Multiple-Choice mit der Uebersetzung als korrekter Antwort", () => {
    const p = generierePruefung(wahlWoerter(6, "A1"), "A1");
    expect(p).toHaveLength(6);
    for (const f of p) {
      expect(f.typ).toBe("wahl");
      if (f.typ === "wahl") {
        expect(f.korrekt).toBe(f.wort.uebers);
        expect(f.optionen).toContain(f.korrekt);
      }
    }
  });
});

describe("antwortRichtig", () => {
  const frage: PruefungsFrage = {
    typ: "luecke",
    wort: mkWort({ wort: "roj" }),
    satz: "____ bas",
    korrekt: "roj",
  };

  it("akzeptiert die exakte Antwort", () => {
    expect(antwortRichtig(frage, "roj")).toBe(true);
  });

  it("ignoriert Gross-/Kleinschreibung", () => {
    expect(antwortRichtig(frage, "ROJ")).toBe(true);
  });

  it("ignoriert umschliessenden Leerraum", () => {
    expect(antwortRichtig(frage, "  roj  ")).toBe(true);
  });

  it("normalisiert Unicode auf NFC (dekomponiert == komponiert)", () => {
    const dekomponiert = "café"; // e + combining acute (Laenge 5)
    const komponiert = "café"; // e-acute als ein Codepoint (Laenge 4)
    expect(dekomponiert).not.toBe(komponiert); // roh verschieden ...
    const f: PruefungsFrage = { typ: "luecke", wort: mkWort(), satz: "____", korrekt: dekomponiert };
    expect(antwortRichtig(f, komponiert)).toBe(true); // ... nach NFC gleich
  });

  it("lehnt eine falsche Antwort ab", () => {
    expect(antwortRichtig(frage, "sev")).toBe(false);
  });
});

describe("speicherePruefungsErgebnis / pruefungsVerlauf", () => {
  it("legt fuer eine frische DB einen vollstaendigen Verlaufseintrag an", () => {
    const db = createDefaultDB();
    speicherePruefungsErgebnis("kurmanci", "A1", 8, 10, 120)(db);
    const v = pruefungsVerlauf(db);
    expect(v).toHaveLength(1);
    expect(v[0].sprache).toBe("kurmanci");
    expect(v[0].niveau).toBe("A1");
    expect(v[0].richtig).toBe(8);
    expect(v[0].gesamt).toBe(10);
    expect(v[0].dauerSek).toBe(120);
    expect(typeof v[0].id).toBe("string");
    expect(v[0].datum).toContain("T"); // ISO-Zeitstempel
  });

  it("bestanden ab 70 % (>= Schwelle)", () => {
    const db = createDefaultDB();
    speicherePruefungsErgebnis("kurmanci", "A1", 7, 10, 60)(db);
    expect(pruefungsVerlauf(db)[0].bestanden).toBe(true);
  });

  it("nicht bestanden unter 70 %", () => {
    const db = createDefaultDB();
    speicherePruefungsErgebnis("kurmanci", "A1", 6, 10, 60)(db);
    expect(pruefungsVerlauf(db)[0].bestanden).toBe(false);
  });

  it("nicht bestanden bei gesamt 0 (keine Division durch 0)", () => {
    const db = createDefaultDB();
    speicherePruefungsErgebnis("kurmanci", "A1", 0, 0, 60)(db);
    expect(pruefungsVerlauf(db)[0].bestanden).toBe(false);
  });

  it("die neueste Pruefung steht vorne (unshift)", () => {
    const db = createDefaultDB();
    speicherePruefungsErgebnis("kurmanci", "A1", 1, 10, 5)(db);
    speicherePruefungsErgebnis("kurmanci", "A1", 9, 10, 5)(db);
    const v = pruefungsVerlauf(db);
    expect(v).toHaveLength(2);
    expect(v[0].richtig).toBe(9);
    expect(v[1].richtig).toBe(1);
  });

  it("kappt den Verlauf bei 50 Eintraegen (neueste behalten)", () => {
    const db = createDefaultDB();
    for (let i = 0; i < 55; i++) speicherePruefungsErgebnis("kurmanci", "A1", i, 10, 5)(db);
    const v = pruefungsVerlauf(db);
    expect(v).toHaveLength(50);
    expect(v[0].richtig).toBe(54); // zuletzt gespeichert steht vorne
  });

  it("pruefungsVerlauf liefert [] fuer eine frische DB", () => {
    expect(pruefungsVerlauf(createDefaultDB())).toEqual([]);
  });

  it("pruefungsVerlauf filtert nach Sprache", () => {
    const db = createDefaultDB();
    speicherePruefungsErgebnis("kurmanci", "A1", 5, 10, 5)(db);
    speicherePruefungsErgebnis("deutsch", "B1", 8, 10, 5)(db);
    expect(pruefungsVerlauf(db)).toHaveLength(2);
    expect(pruefungsVerlauf(db, "kurmanci")).toHaveLength(1);
    expect(pruefungsVerlauf(db, "kurmanci")[0].sprache).toBe("kurmanci");
    expect(pruefungsVerlauf(db, "deutsch")).toHaveLength(1);
    expect(pruefungsVerlauf(db, "italienisch")).toHaveLength(0);
  });
});
