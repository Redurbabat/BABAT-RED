import { describe, it, expect } from "vitest";
import { examProzent, examVerlaufFuer, examTrend, examBestwert, examSchnitt } from "./ExamAnalyse";
import type { QuizErgebnis } from "../../../database/schema";

let seq = 0;
function erg(fachId: string, richtig: number, gesamt: number): QuizErgebnis {
  return { id: "q" + seq++, fachId, datum: "2026-07-18", richtig, gesamt };
}

describe("examProzent", () => {
  it("rechnet Prozent, 0 ohne Fragen", () => {
    expect(examProzent(erg("exam:m", 8, 10))).toBe(80);
    expect(examProzent(erg("exam:m", 0, 0))).toBe(0);
  });
});

describe("examVerlaufFuer", () => {
  it("filtert nach exam:<fach> und ignoriert andere Einträge", () => {
    const v = [erg("exam:m", 8, 10), erg("lernen:m", 5, 5), erg("exam:m", 6, 10), erg("exam:alle", 9, 10)];
    expect(examVerlaufFuer(v, "m").length).toBe(2);
    expect(examVerlaufFuer(v, "").length).toBe(1); // exam:alle
  });
});

describe("examTrend", () => {
  it("erkennt Verbesserung (gespeichert newest-first)", () => {
    // chronologisch 40% → 60% → 80% ⇒ gespeichert [80,60,40]
    const v = [erg("exam:m", 8, 10), erg("exam:m", 6, 10), erg("exam:m", 4, 10)];
    const t = examTrend(v)!;
    expect(t.richtung).toBe("auf");
    expect(t.delta).toBeGreaterThan(0);
  });
  it("weniger als 2 Versuche → null", () => {
    expect(examTrend([erg("exam:m", 8, 10)])).toBeNull();
  });
  it("stabil bei kleiner Differenz", () => {
    const v = [erg("exam:m", 8, 10), erg("exam:m", 8, 10)];
    expect(examTrend(v)!.richtung).toBe("gleich");
  });
  it("erkennt Verschlechterung (chronologisch fallend)", () => {
    // chronologisch 80% → 60% → 40% ⇒ gespeichert newest-first [40,60,80]
    const v = [erg("exam:m", 4, 10), erg("exam:m", 6, 10), erg("exam:m", 8, 10)];
    const t = examTrend(v)!;
    expect(t.richtung).toBe("ab");
    expect(t.delta).toBeLessThan(0);
  });
});

describe("examBestwert / examSchnitt", () => {
  it("Bestwert und Durchschnitt", () => {
    const v = [erg("exam:m", 9, 10), erg("exam:m", 5, 10), erg("exam:m", 7, 10)];
    expect(examBestwert(v)).toBe(90);
    expect(examSchnitt(v)).toBe(70); // (90+50+70)/3
  });
  it("leer → 0", () => {
    expect(examBestwert([])).toBe(0);
    expect(examSchnitt([])).toBe(0);
  });
});
