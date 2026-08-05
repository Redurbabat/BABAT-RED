import { describe, expect, it } from "vitest";
import { extrahiereTranskript } from "./AudioNotizService";

describe("extrahiereTranskript", () => {
  it("nimmt data.text, wenn vorhanden", () => {
    expect(extrahiereTranskript({ text: "hallo welt" })).toBe("hallo welt");
  });

  it("LEERER data.text hebelt NICHT den Segment-Fallback aus", () => {
    expect(extrahiereTranskript({ text: "", segments: [{ text: "aus" }, { text: "Segmenten" }] })).toBe("aus Segmenten");
    expect(extrahiereTranskript({ text: "   ", segments: [{ text: "getrimmt" }] })).toBe("getrimmt");
  });

  it("robust gegen nicht-string-Felder (untrusted JSON)", () => {
    expect(extrahiereTranskript({ text: 42 as unknown as string })).toBe("");
    expect(extrahiereTranskript({ segments: [{ text: 1 as unknown as string }, { text: "ok" }] })).toBe("ok");
  });

  it("leere Antwort → leerer String (Aufrufer wirft dann)", () => {
    expect(extrahiereTranskript({})).toBe("");
  });
});
