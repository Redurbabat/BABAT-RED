import { describe, it, expect } from "vitest";
import { toeneAus, SKALEN, AKKORDE, noteZuFreq, freqZuNote, midiZuFreq, noteIndex, STIMMUNGEN, naechsteSaite, diatonischeAkkorde, INTERVALLE, relativeTonart, PROGRESSIONEN, umkehrungen, intervallAb, transponiere, transponiereAkkordText, erkenneAkkord, erkenneTonart, noteAmBund, solfege, tastaturZuNote, akkordToene, notenPosition, enharmonName, transponierStimmung, tonartVorzeichen, vorzeichenText, skalenVergleich } from "../Musiktheorie";
import { erkenneFrequenz } from "../Stimmgeraet";

describe("Musiktheorie", () => {
  it("C-Dur-Skala liefert C D E F G A B", () => {
    const dur = SKALEN.find((s) => s.id === "dur")!;
    expect(toeneAus("C", dur.schritte)).toEqual(["C", "D", "E", "F", "G", "A", "B"]);
  });
  it("A-Moll-Akkord = A C E", () => {
    const moll = AKKORDE.find((a) => a.id === "moll")!;
    expect(toeneAus("A", moll.schritte)).toEqual(["A", "C", "E"]);
  });
  it("enharmonische Grundtöne (Db = C#)", () => {
    expect(noteIndex("Db")).toBe(noteIndex("C#"));
  });
  it("A4 = 440 Hz, C4 ~ 261.6 Hz", () => {
    expect(noteZuFreq("A", 4)).toBeCloseTo(440, 5);
    expect(noteZuFreq("C", 4)).toBeCloseTo(261.626, 2);
    expect(midiZuFreq(69)).toBe(440);
  });
  it("freqZuNote(440) → A, ~0 Cent", () => {
    const r = freqZuNote(440);
    expect(r.note).toBe("A");
    expect(Math.abs(r.cents)).toBeLessThanOrEqual(1);
  });
  it("freqZuNote leicht verstimmt → Cent-Vorzeichen stimmt", () => {
    expect(freqZuNote(444).cents).toBeGreaterThan(0); // zu hoch
    expect(freqZuNote(436).cents).toBeLessThan(0);    // zu tief
  });
});

describe("erkenneFrequenz (Autokorrelation)", () => {
  function sinus(freq: number, sr: number, n: number): Float32Array {
    const buf = new Float32Array(n);
    for (let i = 0; i < n; i++) buf[i] = 0.6 * Math.sin((2 * Math.PI * freq * i) / sr);
    return buf;
  }
  it("erkennt 440 Hz aus einem Sinus", () => {
    const f = erkenneFrequenz(sinus(440, 44100, 2048), 44100);
    expect(f).toBeGreaterThan(430);
    expect(f).toBeLessThan(450);
  });
  it("erkennt 220 Hz aus einem Sinus", () => {
    const f = erkenneFrequenz(sinus(220, 44100, 2048), 44100);
    expect(f).toBeGreaterThan(212);
    expect(f).toBeLessThan(228);
  });
  it("Stille → -1 (kein Ton)", () => {
    expect(erkenneFrequenz(new Float32Array(2048), 44100)).toBe(-1);
  });
});

describe("diatonischeAkkorde", () => {
  const dur = SKALEN.find((s) => s.id === "dur")!;
  it("C-Dur liefert I ii iii IV V vi vii°", () => {
    const st = diatonischeAkkorde("C", dur.schritte);
    expect(st.map((a) => a.symbol)).toEqual(["I", "ii", "iii", "IV", "V", "vi", "vii°"]);
    expect(st[0].typ).toBe("dur");
    expect(st[1].typ).toBe("moll");
    expect(st[6].typ).toBe("dim");
    expect(st[0].toene).toEqual(["C", "E", "G"]);
    expect(st[4].toene).toEqual(["G", "B", "D"]);
  });
  it("nur für 7-Ton-Skalen (Pentatonik → leer)", () => {
    const penta = SKALEN.find((s) => s.id === "pentatonik-dur")!;
    expect(diatonischeAkkorde("C", penta.schritte)).toEqual([]);
  });
});

describe("Umkehrungen & Intervall-Label", () => {
  it("umkehrungen rotiert die Töne", () => {
    expect(umkehrungen(["C", "E", "G"])).toEqual([["C", "E", "G"], ["E", "G", "C"], ["G", "C", "E"]]);
  });
  it("intervallAb liefert Kurznamen", () => {
    expect(intervallAb("C", "G")).toBe("P5");
    expect(intervallAb("C", "E")).toBe("g3");
    expect(intervallAb("C", "C")).toBe("P1");
  });
});

describe("Progressionen", () => {
  it("verweisen auf gültige Stufen-Indizes (0–6)", () => {
    expect(PROGRESSIONEN.length).toBeGreaterThanOrEqual(5);
    for (const p of PROGRESSIONEN) {
      expect(p.stufen.length).toBeGreaterThan(0);
      expect(p.stufen.every((s) => s >= 0 && s <= 6)).toBe(true);
    }
    expect(PROGRESSIONEN.find((p) => p.id === "1-4-5")!.stufen).toEqual([0, 3, 4]);
  });
});

describe("Intervalle & relative Tonart", () => {
  it("13 Intervalle von Prime bis Oktave", () => {
    expect(INTERVALLE.length).toBe(13);
    expect(INTERVALLE[7].name).toBe("Quinte");
    expect(INTERVALLE[12].kurz).toBe("P8");
  });
  it("C-Dur → A-Moll, A-Moll → C-Dur", () => {
    expect(relativeTonart("C", true)).toBe("A");
    expect(relativeTonart("A", false)).toBe("C");
    expect(relativeTonart("G", true)).toBe("E");
  });
});

describe("naechsteSaite (Instrumenten-Stimmung)", () => {
  const gitarre = STIMMUNGEN.find((s) => s.id === "gitarre")!;
  it("E2 (~82 Hz) → tiefste Saite, ~0 Cent", () => {
    const r = naechsteSaite(noteZuFreq("E", 2), gitarre);
    expect(r.index).toBe(0);
    expect(r.saite.note).toBe("E");
    expect(Math.abs(r.cents)).toBeLessThanOrEqual(1);
  });
  it("A2 (~110 Hz) → A-Saite (index 1)", () => {
    expect(naechsteSaite(noteZuFreq("A", 2), gitarre).index).toBe(1);
  });
  it("leicht zu tief → negative Cent (höher stimmen)", () => {
    expect(naechsteSaite(noteZuFreq("A", 2) - 3, gitarre).cents).toBeLessThan(0);
  });
});

describe("transponiereAkkordText", () => {
  it("C G Am F +2 → D A Bm G", () => {
    expect(transponiereAkkordText("C G Am F", 2)).toBe("D A Bm G");
  });
  it("erhält Suffixe (maj7, sus4, /E)", () => {
    expect(transponiereAkkordText("Cmaj7 G7 C/E", 0)).toBe("Cmaj7 G7 C/E");
    expect(transponiereAkkordText("Cmaj7", 2)).toBe("Dmaj7");
  });
  it("transponiert #/b-Grundtöne", () => {
    expect(transponiereAkkordText("F#m", 1)).toBe("Gm");
  });
});

describe("transponiere", () => {
  it("C-Dur +2 Halbtöne → D-Dur", () => {
    expect(transponiere(["C", "E", "G"], 2)).toEqual(["D", "F#", "A"]);
  });
  it("wrappt im Oktavraum (B +1 → C)", () => {
    expect(transponiere(["B"], 1)).toEqual(["C"]);
  });
  it("abwärts (C −1 → B)", () => {
    expect(transponiere(["C"], -1)).toEqual(["B"]);
  });
});

describe("erkenneAkkord", () => {
  it("C E G → C-Dur (unter den Treffern)", () => {
    const t = erkenneAkkord(["C", "E", "G"]);
    expect(t.some((x) => x.kurz === "C" && x.name === "Dur")).toBe(true);
  });
  it("A C E → A-Moll", () => {
    const t = erkenneAkkord(["A", "C", "E"]);
    expect(t.some((x) => x.kurz === "Am")).toBe(true);
  });
  it("reihenfolge-unabhängig (G C E → C-Dur)", () => {
    expect(erkenneAkkord(["G", "C", "E"]).some((x) => x.kurz === "C")).toBe(true);
  });
  it("nur ein Ton → kein Treffer", () => {
    expect(erkenneAkkord(["C"])).toEqual([]);
  });
});

describe("erkenneTonart", () => {
  it("I–IV–V–vi in C → C-Dur", () => {
    const t = erkenneTonart(["C", "F", "G", "A"]);
    expect(t?.dur).toBe("C");
    expect(t?.moll).toBe("A");
    expect(t?.treffer).toBe(4);
  });
  it("G–C–F# → G-Dur (C schließt D-Dur aus, F# schließt C-Dur aus)", () => {
    expect(erkenneTonart(["G", "C", "F#"])?.dur).toBe("G");
  });
  it("leere Eingabe → null", () => {
    expect(erkenneTonart([])).toBeNull();
  });
});

describe("tastaturZuNote", () => {
  it("weiße Tasten a s d f g h j k → C D E F G A B C", () => {
    expect(tastaturZuNote("a")).toBe(0);
    expect(tastaturZuNote("s")).toBe(2);
    expect(tastaturZuNote("k")).toBe(12);
  });
  it("schwarze Tasten w e t y u", () => {
    expect(tastaturZuNote("w")).toBe(1);
    expect(tastaturZuNote("u")).toBe(10);
  });
  it("unbelegte Taste → null", () => {
    expect(tastaturZuNote("z")).toBeNull();
  });
});

describe("notenPosition", () => {
  it("Violinschlüssel: E4 = unterste Linie (0), F4 = 1, C4 = −2", () => {
    expect(notenPosition("E", 4, "violin")).toBe(0);
    expect(notenPosition("F", 4, "violin")).toBe(1);
    expect(notenPosition("C", 4, "violin")).toBe(-2);
  });
  it("Bassschlüssel: G2 = unterste Linie (0)", () => {
    expect(notenPosition("G", 2, "bass")).toBe(0);
    expect(notenPosition("A", 2, "bass")).toBe(1);
  });
});

describe("tonartVorzeichen / vorzeichenText", () => {
  it("Dur-Vorzeichen (C=0, G=1♯, F=1♭, E=4♯)", () => {
    expect(tonartVorzeichen("C", true)).toBe(0);
    expect(tonartVorzeichen("G", true)).toBe(1);
    expect(tonartVorzeichen("F", true)).toBe(-1);
    expect(tonartVorzeichen("E", true)).toBe(4);
  });
  it("Moll nutzt die relative Dur-Tonart (Am = 0, Em = 1♯)", () => {
    expect(tonartVorzeichen("A", false)).toBe(0);
    expect(tonartVorzeichen("E", false)).toBe(1);
  });
  it("vorzeichenText", () => {
    expect(vorzeichenText(0)).toBe("keine Vorzeichen");
    expect(vorzeichenText(2)).toBe("2 ♯");
    expect(vorzeichenText(-3)).toBe("3 ♭");
  });
});

describe("skalenVergleich", () => {
  it("Moll ggü. Dur: b3 b6 b7 neu, 3 6 7 fehlen", () => {
    const dur = SKALEN.find((s) => s.id === "dur")!.schritte;
    const moll = SKALEN.find((s) => s.id === "moll")!.schritte;
    const v = skalenVergleich(moll, dur);
    expect(v.nurA).toEqual([3, 8, 10]); // b3, b6, b7
    expect(v.nurB).toEqual([4, 9, 11]); // 3, 6, 7
    expect(v.gemeinsam).toContain(0);
    expect(v.gemeinsam).toContain(7);
  });
});

describe("transponierStimmung", () => {
  const gitarre = STIMMUNGEN.find((s) => s.id === "gitarre")!;
  it("Kapo 2. Bund: E2 → F#2, hohe E4 → F#4", () => {
    const t = transponierStimmung(gitarre, 2);
    expect(t.saiten[0]).toEqual({ note: "F#", oktave: 2 });
    expect(t.saiten[5]).toEqual({ note: "F#", oktave: 4 });
  });
  it("Oktav-Übertritt: A2 +3 → C3", () => {
    const t = transponierStimmung(gitarre, 3);
    expect(t.saiten[1]).toEqual({ note: "C", oktave: 3 });
  });
});

describe("enharmonName", () => {
  it("C# → Db, unveränderte Stammtöne bleiben", () => {
    expect(enharmonName("C#")).toBe("Db");
    expect(enharmonName("A#")).toBe("Bb");
    expect(enharmonName("C")).toBe("C");
  });
});

describe("akkordToene", () => {
  it("C → C E G, Am → A C E", () => {
    expect(akkordToene("C")).toEqual(["C", "E", "G"]);
    expect(akkordToene("Am")).toEqual(["A", "C", "E"]);
  });
  it("G7 → G B D F, Fmaj7 → F A C E", () => {
    expect(akkordToene("G7")).toEqual(["G", "B", "D", "F"]);
    expect(akkordToene("Fmaj7")).toEqual(["F", "A", "C", "E"]);
  });
  it("unbekannt → []", () => {
    expect(akkordToene("Xyz")).toEqual([]);
    expect(akkordToene("")).toEqual([]);
  });
});

describe("solfege", () => {
  it("Grundton = Do, Quinte = Sol", () => {
    expect(solfege("C", "C")).toBe("Do");
    expect(solfege("C", "G")).toBe("Sol");
    expect(solfege("C", "E")).toBe("Mi");
  });
  it("bewegliches Do (G-Grundton, D = Sol)", () => {
    expect(solfege("G", "G")).toBe("Do");
    expect(solfege("G", "D")).toBe("Sol");
  });
});

describe("noteAmBund", () => {
  it("Leersaite (Bund 0) = Saitennote", () => {
    expect(noteAmBund({ note: "E", oktave: 2 }, 0)).toBe("E");
  });
  it("E-Saite, 5. Bund = A", () => {
    expect(noteAmBund({ note: "E", oktave: 2 }, 5)).toBe("A");
  });
  it("wrappt um die Oktave (E + 12 = E)", () => {
    expect(noteAmBund({ note: "E", oktave: 2 }, 12)).toBe("E");
  });
});
