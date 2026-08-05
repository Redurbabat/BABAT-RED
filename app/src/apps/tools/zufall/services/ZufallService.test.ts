import { describe, expect, it } from "vitest";
import {
  zufallsInt, wuerfel, muenze, ausLosen, mischen, teams, zerlege,
  passwort, passwortStaerke, jaNein, type Rng,
} from "./ZufallService";

/** Deterministische Zufallsquelle aus einer Werteliste (zyklisch). */
function fakeRng(werte: number[]): Rng {
  let i = 0;
  return () => werte[i++ % werte.length];
}

describe("ZufallService", () => {
  it("zufallsInt bleibt im Bereich [min,max]", () => {
    expect(zufallsInt(1, 6, fakeRng([0]))).toBe(1);
    expect(zufallsInt(1, 6, fakeRng([0.999]))).toBe(6);
    expect(zufallsInt(1, 6, fakeRng([0.5]))).toBe(4);
  });

  it("wuerfel: n Werte, korrekte Summe, Seiten geklemmt", () => {
    const r = wuerfel(6, 3, fakeRng([0, 0.999, 0.5]));
    expect(r.werte).toEqual([1, 6, 4]);
    expect(r.summe).toBe(11);
    expect(wuerfel(1, 30, fakeRng([0])).werte.length).toBe(20); // Anzahl auf 20 geklemmt
  });

  it("muenze liefert Kopf/Zahl", () => {
    expect(muenze(fakeRng([0.2]))).toBe("Kopf");
    expect(muenze(fakeRng([0.8]))).toBe("Zahl");
  });

  it("ausLosen: leere Liste → null, sonst gültiges Element", () => {
    expect(ausLosen([], fakeRng([0]))).toBeNull();
    expect(ausLosen(["a", "b", "c"], fakeRng([0.999]))).toBe("c");
  });

  it("mischen ist eine Permutation, Original bleibt", () => {
    const orig = [1, 2, 3, 4];
    const gem = mischen(orig, fakeRng([0.5, 0.5, 0.5]));
    expect(gem.slice().sort()).toEqual([1, 2, 3, 4]);
    expect(orig).toEqual([1, 2, 3, 4]);
  });

  it("teams verteilt alle Namen ohne Verlust", () => {
    const t = teams(["A", "B", "C", "D", "E"], 2, fakeRng([0.1, 0.9, 0.4, 0.6]));
    expect(t.length).toBe(2);
    expect(t.flat().sort()).toEqual(["A", "B", "C", "D", "E"]);
    expect(Math.abs(t[0].length - t[1].length)).toBeLessThanOrEqual(1);
  });

  it("zerlege trennt an Zeilen/Komma/Semikolon", () => {
    expect(zerlege("Anna, Ben;\nCem")).toEqual(["Anna", "Ben", "Cem"]);
  });

  it("passwort: Länge geklemmt, ohne ähnliche Zeichen", () => {
    const pw = passwort(20, { ohneAehnliche: true }, fakeRng([0.01, 0.5, 0.99]));
    expect(pw.length).toBe(20);
    expect(pw).not.toMatch(/[0O1lI5S8B]/);
    expect(passwort(2, {}, fakeRng([0])).length).toBe(4); // Minimum 4
  });

  it("passwortStaerke steigt mit Länge und Klassen", () => {
    expect(passwortStaerke("abc").stufe).toBe(0);
    expect(passwortStaerke("Abcd1234!xyzWXYZ").stufe).toBe(4);
  });

  it("jaNein respektiert Vielleicht-Option", () => {
    expect(jaNein(false, fakeRng([0.9]))).toBe("Nein");
    expect(jaNein(true, fakeRng([0.99]))).toBe("Vielleicht");
  });
});
