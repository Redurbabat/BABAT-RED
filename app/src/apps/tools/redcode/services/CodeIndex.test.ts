import { describe, expect, it } from "vitest";
import { findeUngenutzteExporte, type DateiIndex } from "./CodeIndexService";

/* findeUngenutzteExporte nutzt jetzt die bereits gelesenen Texte + einen Token-Set-Lookup
 * (kein FS-Re-Read, kein O(Exporte×Dateien)-Volltext-Regex). Verhalten muss gleich bleiben. */

const datei = (pfad: string, exporte: string[]): DateiIndex =>
  ({ pfad, sprache: "TypeScript", zeilen: 1, bytes: 10, hash: pfad, exporte, importe: [], funktionen: 0, klassen: 0 });

describe("findeUngenutzteExporte (Token-Set)", () => {
  it("flaggt einen Export, der in keiner anderen Datei vorkommt", () => {
    const dateien = [datei("a.ts", ["nurHier"]), datei("b.ts", [])];
    const texte = new Map([["a.ts", "export function nurHier(){}"], ["b.ts", "const x = 1;"]]);
    const v = findeUngenutzteExporte(dateien, texte);
    expect(v).toEqual([{ pfad: "a.ts", name: "nurHier" }]);
  });

  it("flaggt NICHT, wenn der Name woanders referenziert wird", () => {
    const dateien = [datei("a.ts", ["benutzt"]), datei("b.ts", [])];
    const texte = new Map([["a.ts", "export const benutzt = 1;"], ["b.ts", "import { benutzt } from './a'; benutzt();"]]);
    expect(findeUngenutzteExporte(dateien, texte)).toEqual([]);
  });

  it("überspringt index/main-Barrel-Dateien", () => {
    const dateien = [datei("index.ts", ["reexport"])];
    const texte = new Map([["index.ts", "export { reexport } from './x';"]]);
    expect(findeUngenutzteExporte(dateien, texte)).toEqual([]);
  });

  it("ignoriert zu kurze Namen (< 3 Zeichen)", () => {
    const dateien = [datei("a.ts", ["ab"])];
    const texte = new Map([["a.ts", "export const ab = 1;"]]);
    expect(findeUngenutzteExporte(dateien, texte)).toEqual([]);
  });

  it("Teilstring-Treffer zählt NICHT (Token-Grenze): 'foo' ist nicht in 'foobar'", () => {
    const dateien = [datei("a.ts", ["foo"]), datei("b.ts", [])];
    const texte = new Map([["a.ts", "export const foo = 1;"], ["b.ts", "const foobar = 2;"]]);
    expect(findeUngenutzteExporte(dateien, texte)).toEqual([{ pfad: "a.ts", name: "foo" }]);
  });
});
