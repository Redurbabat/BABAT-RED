import { describe, it, expect, beforeEach } from "vitest";
import { merkListe, toggleMerk, istGemerkt, baueQuiz, wortDesTages, zufallWort, sortiere, cefrVerteilung, bestWert, setzeBestWert, schwerSet, toggleSchwer, lernAbdeckung, baueLueckentext, themaFortschritt, tagesZiel, setzeTagesZiel, heuteGelernt, verbucheGelernt, baueSatzPuzzle, schaetzeNiveau, lernStreak, baueStudienblatt, baueMemoryKarten, pruefeTipp, baueClozeSatz, posVerteilung, wortBox, leitnerPromote, leitnerReset, leitnerVerteilung, sortiereLeitner, leitnerBoxen, faelligeAnzahl, eigeneWoerter, addEigenesWort, loescheEigenesWort, verlaufHeatmap, gesamtGelernt, markiereGelernt, gelerntSet } from "./LernwerkzeugService";
import type { PaketWort } from "./SprachpaketeService";

const woerter: PaketWort[] = [
  { w: "su", ue: ["Wasser"] }, { w: "ekmek", ue: ["Brot"] }, { w: "okul", ue: ["Schule"] },
  { w: "kitap", ue: ["Buch"] }, { w: "ev", ue: ["Haus"] }, { w: "yol", ue: ["Weg"] },
];

describe("Merkliste", () => {
  beforeEach(() => localStorage.clear());
  it("togglet an und aus, pro Sprache getrennt", () => {
    expect(merkListe("tr")).toEqual([]);
    toggleMerk("tr", "su");
    expect(istGemerkt("tr", "su")).toBe(true);
    expect(istGemerkt("fr", "su")).toBe(false); // andere Sprache unberührt
    toggleMerk("tr", "su");
    expect(istGemerkt("tr", "su")).toBe(false);
  });
});

describe("baueQuiz", () => {
  it("fremdZuDe: 4 Optionen, richtige = dt. Bedeutung, Fremdwort als sprich", () => {
    const quiz = baueQuiz(woerter, 5, "fremdZuDe");
    expect(quiz.length).toBe(5);
    for (const f of quiz) {
      expect(f.optionen.length).toBe(4);
      expect(new Set(f.optionen).size).toBe(4);
      expect(f.optionen[f.richtig]).toBeTruthy();
      expect(f.sprich).toBe(f.prompt); // Fremdwort
    }
  });
  it("deZuFremd: prompt = dt. Bedeutung, Optionen = Fremdwörter", () => {
    const quiz = baueQuiz(woerter, 4, "deZuFremd");
    const fremd = new Set(woerter.map((w) => w.w));
    for (const f of quiz) {
      expect(f.sprich).toBeUndefined();
      expect(fremd.has(f.optionen[f.richtig])).toBe(true);
    }
  });
  it("liefert nichts bei <4 Wörtern", () => {
    expect(baueQuiz(woerter.slice(0, 3))).toEqual([]);
  });
});

describe("wortDesTages", () => {
  it("ist deterministisch pro Tag, rotiert über Tage", () => {
    const t1 = new Date(2026, 0, 1), t2 = new Date(2026, 0, 2);
    expect(wortDesTages(woerter, t1)).toBe(wortDesTages(woerter, t1));
    expect(wortDesTages(woerter, t1)).not.toBe(wortDesTages(woerter, t2));
  });
  it("leere Liste → null", () => { expect(wortDesTages([])).toBeNull(); });
});

describe("Quiz-Bestwert", () => {
  beforeEach(() => localStorage.clear());
  it("speichert nur höhere Werte, je Sprache getrennt", () => {
    expect(bestWert("tr")).toBe(0);
    setzeBestWert("tr", 5);
    expect(bestWert("tr")).toBe(5);
    setzeBestWert("tr", 3); // niedriger → bleibt 5
    expect(bestWert("tr")).toBe(5);
    setzeBestWert("tr", 8);
    expect(bestWert("tr")).toBe(8);
    expect(bestWert("fr")).toBe(0);
  });
});

describe("cefrVerteilung", () => {
  it("zählt je Stufe, Unbekanntes als ?", () => {
    const v = cefrVerteilung([
      { w: "a", ue: ["a"], cefr: "A1" }, { w: "b", ue: ["b"], cefr: "A1" },
      { w: "c", ue: ["c"], cefr: "B2" }, { w: "d", ue: ["d"] },
    ]);
    expect(v.A1).toBe(2); expect(v.B2).toBe(1); expect(v["?"]).toBe(1); expect(v.C1).toBe(0);
  });
});

describe("sortiere", () => {
  const mix: typeof woerter = [
    { w: "zebra", ue: ["Zebra"], cefr: "C1" }, { w: "apfel", ue: ["Apfel"], cefr: "A1" },
    { w: "mango", ue: ["Mango"], cefr: "B1" },
  ];
  it("alphabetisch", () => { expect(sortiere(mix, "alpha").map((w) => w.w)).toEqual(["apfel", "mango", "zebra"]); });
  it("nach CEFR", () => { expect(sortiere(mix, "cefr").map((w) => w.cefr)).toEqual(["A1", "B1", "C1"]); });
});

describe("schwerSet / toggleSchwer", () => {
  beforeEach(() => localStorage.clear());
  it("togglet schwere Wörter pro Sprache", () => {
    expect(schwerSet("tr").size).toBe(0);
    toggleSchwer("tr", "zor");
    expect(schwerSet("tr").has("zor")).toBe(true);
    expect(schwerSet("de").has("zor")).toBe(false);
    toggleSchwer("tr", "zor");
    expect(schwerSet("tr").has("zor")).toBe(false);
  });
});

describe("lernAbdeckung", () => {
  it("berechnet Prozent gelernt", () => {
    expect(lernAbdeckung(100, 25, 10, 5).prozent).toBe(25);
  });
  it("gesamt 0 → 0 %", () => {
    expect(lernAbdeckung(0, 0, 0, 0).prozent).toBe(0);
  });
});

describe("baueLueckentext", () => {
  it("verdeckt ein inneres Zeichen und liefert die Lösung", () => {
    const r = baueLueckentext("haus");
    expect(r.maske).toContain("_");
    expect(r.maske.length).toBe(4);
    expect(r.loesung.length).toBe(1);
  });
  it("Ein-Zeichen-Wort bleibt unverändert", () => {
    expect(baueLueckentext("a").maske).toBe("a");
  });
});

describe("themaFortschritt", () => {
  it("Anteil gelernter Themen-Wörter", () => {
    const w: PaketWort[] = [{ w: "a", ue: ["A"] }, { w: "b", ue: ["B"] }, { w: "c", ue: ["C"] }, { w: "d", ue: ["D"] }];
    expect(themaFortschritt(w, new Set(["a", "b"]))).toBe(0.5);
    expect(themaFortschritt([], new Set())).toBe(0);
  });
});

describe("Tagesziel & heute gelernt", () => {
  beforeEach(() => localStorage.clear());
  it("Standard-Ziel 10, setzbar und geklemmt", () => {
    expect(tagesZiel()).toBe(10);
    expect(setzeTagesZiel(25)).toBe(25);
    expect(tagesZiel()).toBe(25);
    expect(setzeTagesZiel(999)).toBe(200);
  });
  it("verbucht heute, springt am nächsten Tag auf 0", () => {
    expect(heuteGelernt("2026-07-12")).toBe(0);
    expect(verbucheGelernt("2026-07-12")).toBe(1);
    expect(verbucheGelernt("2026-07-12")).toBe(2);
    expect(heuteGelernt("2026-07-12")).toBe(2);
    expect(heuteGelernt("2026-07-13")).toBe(0); // neuer Tag
  });
});

describe("baueSatzPuzzle", () => {
  it("gemischt ist eine Permutation der Originalwörter", () => {
    const r = baueSatzPuzzle("ich gehe nach Hause");
    expect(r.woerter).toEqual(["ich", "gehe", "nach", "Hause"]);
    expect([...r.gemischt].sort()).toEqual([...r.woerter].sort());
    expect(r.gemischt.length).toBe(4);
  });
  it("normalisiert Mehrfach-Leerzeichen", () => {
    expect(baueSatzPuzzle("  a   b ").woerter).toEqual(["a", "b"]);
  });
});

describe("baueStudienblatt", () => {
  it("erzeugt eine Markdown-Tabelle mit Kopf und Zeilen", () => {
    const md = baueStudienblatt([{ w: "su", ue: ["Wasser"], cefr: "A1" }], "Test");
    expect(md).toContain("# Test");
    expect(md).toContain("| Wort | Bedeutung | Niveau |");
    expect(md).toContain("| su | Wasser | A1 |");
  });
});

describe("Leitner-Boxen", () => {
  beforeEach(() => localStorage.clear());
  it("promotet bis 5, Reset auf 1", () => {
    expect(wortBox("tr", "su")).toBe(0);
    expect(leitnerPromote("tr", "su")).toBe(1);
    expect(leitnerPromote("tr", "su")).toBe(2);
    for (let i = 0; i < 10; i++) leitnerPromote("tr", "su");
    expect(wortBox("tr", "su")).toBe(5); // Deckel
    expect(leitnerReset("tr", "su")).toBe(1);
  });
  it("Verteilung zählt je Box", () => {
    leitnerPromote("tr", "a"); // Box 1
    leitnerPromote("tr", "b"); leitnerPromote("tr", "b"); // Box 2
    const v = leitnerVerteilung("tr");
    expect(v[1]).toBe(1);
    expect(v[2]).toBe(1);
  });
  it("sortiereLeitner: niedrige Box zuerst, Ungesehene in der Mitte", () => {
    const w: PaketWort[] = [{ w: "hoch", ue: ["h"] }, { w: "neu", ue: ["n"] }, { w: "tief", ue: ["t"] }];
    const boxen = { hoch: 5, tief: 1 }; // neu = 0 (ungesehen)
    expect(sortiereLeitner(w, boxen).map((x) => x.w)).toEqual(["tief", "neu", "hoch"]);
  });
  it("leitnerBoxen + faelligeAnzahl (Box 1–2)", () => {
    leitnerPromote("de", "a"); // Box 1 → fällig
    leitnerPromote("de", "b"); leitnerPromote("de", "b"); // Box 2 → fällig
    leitnerPromote("de", "c"); leitnerPromote("de", "c"); leitnerPromote("de", "c"); // Box 3 → nicht fällig
    expect(leitnerBoxen("de").a).toBe(1);
    expect(faelligeAnzahl("de")).toBe(2);
  });
});

describe("verlaufHeatmap", () => {
  it("liefert `tage` Einträge, älteste zuerst, mit Zählern", () => {
    const v = { "2026-07-13": 3, "2026-07-11": 1 };
    const hm = verlaufHeatmap(v, "2026-07-13", 3);
    expect(hm.map((d) => d.datum)).toEqual(["2026-07-11", "2026-07-12", "2026-07-13"]);
    expect(hm[0].anzahl).toBe(1);
    expect(hm[1].anzahl).toBe(0);
    expect(hm[2].anzahl).toBe(3);
  });
});

describe("gesamtGelernt", () => {
  beforeEach(() => localStorage.clear());
  it("summiert gelernte Wörter über Sprachen", () => {
    markiereGelernt("tr", "a"); markiereGelernt("tr", "b");
    markiereGelernt("de", "c");
    expect(gesamtGelernt(["tr", "de"])).toBe(3);
  });
});

describe("eigene Vokabeln", () => {
  beforeEach(() => localStorage.clear());
  it("hinzufügen (neueste zuerst, duplikatsicher) und löschen", () => {
    expect(eigeneWoerter("tr")).toEqual([]);
    addEigenesWort("tr", { w: "kitap", ue: ["Buch"] });
    addEigenesWort("tr", { w: "ev", ue: ["Haus"] });
    expect(eigeneWoerter("tr")[0].w).toBe("ev");
    addEigenesWort("tr", { w: "KITAP", ue: ["Buch neu"] }); // Duplikat (case-insensitiv)
    expect(eigeneWoerter("tr").filter((x) => x.w.toLowerCase() === "kitap").length).toBe(1);
    loescheEigenesWort("tr", "ev");
    expect(eigeneWoerter("tr").some((x) => x.w === "ev")).toBe(false);
  });
  it("setzt Standard-CEFR auf eigen", () => {
    addEigenesWort("de", { w: "test", ue: ["Test"] });
    expect(eigeneWoerter("de")[0].cefr).toBe("eigen");
  });
});

describe("baueClozeSatz", () => {
  it("verdeckt das Wort im eigenen Beispielsatz", () => {
    const r = baueClozeSatz({ w: "av", ue: ["Wasser"], bsp: { t: "Ez av vedixwim", ue: "Ich trinke Wasser" } });
    expect(r?.satz).toBe("Ez ____ vedixwim");
    expect(r?.loesung).toBe("av");
  });
  it("ohne passenden Satz → null", () => {
    expect(baueClozeSatz({ w: "xyz", ue: ["x"], bsp: { t: "kein Treffer hier", ue: "" } })).toBeNull();
    expect(baueClozeSatz({ w: "a", ue: ["a"] })).toBeNull();
  });
});

describe("posVerteilung", () => {
  it("zählt Wortarten", () => {
    const w: PaketWort[] = [
      { w: "a", ue: ["A"], pos: "noun" }, { w: "b", ue: ["B"], pos: "verb" },
      { w: "c", ue: ["C"], pos: "noun" }, { w: "d", ue: ["D"] },
    ];
    const pv = posVerteilung(w);
    expect(pv.noun).toBe(2);
    expect(pv.verb).toBe(1);
    expect(pv.sonstige).toBe(1);
  });
});

describe("baueMemoryKarten", () => {
  const w: PaketWort[] = [
    { w: "su", ue: ["Wasser"] }, { w: "ekmek", ue: ["Brot"] }, { w: "ev", ue: ["Haus"] }, { w: "yol", ue: ["Weg"] },
  ];
  it("erzeugt 2 Karten je Paar mit passender pairId", () => {
    const k = baueMemoryKarten(w, 3);
    expect(k.length).toBe(6);
    for (let id = 0; id < 3; id++) expect(k.filter((x) => x.pairId === id).length).toBe(2);
    expect(k.some((x) => x.typ === "w")).toBe(true);
    expect(k.some((x) => x.typ === "ue")).toBe(true);
  });
});

describe("pruefeTipp", () => {
  it("exakt (nach Normalisierung) → korrekt", () => {
    expect(pruefeTipp("  Wasser ", "wasser").korrekt).toBe(true);
  });
  it("kleiner Tippfehler bei langem Wort → toleriert", () => {
    expect(pruefeTipp("schmetterlnig", "schmetterling").korrekt).toBe(true);
  });
  it("kurzes Wort verlangt exakt", () => {
    expect(pruefeTipp("hst", "haus").korrekt).toBe(false);
  });
  it("leere Eingabe → falsch", () => {
    expect(pruefeTipp("", "haus").korrekt).toBe(false);
  });
});

describe("schaetzeNiveau", () => {
  it("höchstes Niveau mit ≥60 % (≥2 Fragen) gewinnt", () => {
    const a = [
      { cefr: "A1", richtig: true }, { cefr: "A1", richtig: true },
      { cefr: "B1", richtig: true }, { cefr: "B1", richtig: true },
      { cefr: "C1", richtig: false }, { cefr: "C1", richtig: false },
    ];
    expect(schaetzeNiveau(a)).toBe("B1");
  });
  it("keine Daten → A1", () => {
    expect(schaetzeNiveau([])).toBe("A1");
  });
});

describe("lernStreak", () => {
  it("zählt aufeinanderfolgende Tage ab heute", () => {
    const v = { "2026-07-13": 3, "2026-07-12": 1, "2026-07-11": 2, "2026-07-09": 5 };
    expect(lernStreak(v, "2026-07-13")).toBe(3); // 13,12,11 — Lücke am 10.
  });
  it("heute leer → zählt ab gestern", () => {
    const v = { "2026-07-12": 1, "2026-07-11": 1 };
    expect(lernStreak(v, "2026-07-13")).toBe(2);
  });
  it("keine Historie → 0", () => {
    expect(lernStreak({}, "2026-07-13")).toBe(0);
  });
});

// ── Edge-Case-Härtung (ergänzt gezielt untergetestete reine Funktionen) ──

describe("zufallWort", () => {
  it("leere Liste → null, sonst ein Element aus der Liste", () => {
    expect(zufallWort([])).toBeNull();
    expect(woerter).toContain(zufallWort(woerter));
  });
});

describe("setzeTagesZiel — untere Grenze", () => {
  beforeEach(() => localStorage.clear());
  it("klemmt Werte unter 1 auf 1", () => {
    expect(setzeTagesZiel(0)).toBe(1);
    expect(setzeTagesZiel(-5)).toBe(1);
  });
  it("rundet Kommazahlen", () => {
    expect(setzeTagesZiel(12.4)).toBe(12);
  });
});

describe("sortiere — CEFR-Feinheiten", () => {
  it("gleiche Stufe → alphabetischer Tiebreak, unbekannte Stufe zuletzt", () => {
    const w: PaketWort[] = [
      { w: "zorro", ue: ["z"], cefr: "A1" },
      { w: "apfel", ue: ["a"], cefr: "A1" },
      { w: "ohne", ue: ["o"] },              // keine Stufe → ganz hinten
      { w: "mango", ue: ["m"], cefr: "A1" },
    ];
    expect(sortiere(w, "cefr").map((x) => x.w)).toEqual(["apfel", "mango", "zorro", "ohne"]);
  });
});

describe("baueSatzPuzzle — Grenzfälle", () => {
  it("einzelnes Wort bleibt einzeln", () => {
    const r = baueSatzPuzzle("Haus");
    expect(r.woerter).toEqual(["Haus"]);
    expect(r.gemischt).toEqual(["Haus"]);
  });
  it("leerer/whitespace-Satz → leere Listen", () => {
    expect(baueSatzPuzzle("   ").woerter).toEqual([]);
    expect(baueSatzPuzzle("").gemischt).toEqual([]);
  });
});

describe("schaetzeNiveau — Grenzfälle", () => {
  it("Stufe mit nur 1 Antwort zählt nicht (mind. 2 nötig)", () => {
    const a = [
      { cefr: "A1", richtig: true }, { cefr: "A1", richtig: true },
      { cefr: "C1", richtig: true }, // nur 1 Frage auf C1 → ignoriert
    ];
    expect(schaetzeNiveau(a)).toBe("A1");
  });
  it("überall unter 60 % → A1", () => {
    const a = [
      { cefr: "A1", richtig: false }, { cefr: "A1", richtig: false },
      { cefr: "B1", richtig: true }, { cefr: "B1", richtig: false }, // 50 % < 60 %
    ];
    expect(schaetzeNiveau(a)).toBe("A1");
  });
});

describe("baueClozeSatz — nur erstes Vorkommen", () => {
  it("verdeckt nur das erste Vorkommen des Worts", () => {
    const r = baueClozeSatz({ w: "av", ue: ["Wasser"], bsp: { t: "av û av", ue: "" } });
    expect(r?.satz).toBe("____ û av");
    expect(r?.loesung).toBe("av");
  });
});

describe("markiereGelernt — Idempotenz", () => {
  beforeEach(() => localStorage.clear());
  it("dasselbe Wort erhöht die Zahl nicht doppelt", () => {
    expect(markiereGelernt("tr", "su")).toBe(1);
    expect(markiereGelernt("tr", "su")).toBe(1); // schon drin
    expect(markiereGelernt("tr", "ev")).toBe(2);
    expect(gelerntSet("tr").has("su")).toBe(true);
  });
});
