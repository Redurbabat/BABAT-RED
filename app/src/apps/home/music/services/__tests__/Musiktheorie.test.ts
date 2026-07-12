import { describe, it, expect } from "vitest";
import { toeneAus, SKALEN, AKKORDE, noteZuFreq, freqZuNote, midiZuFreq, noteIndex, STIMMUNGEN, naechsteSaite } from "../Musiktheorie";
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
