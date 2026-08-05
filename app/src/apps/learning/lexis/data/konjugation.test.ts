import { describe, it, expect } from "vitest";
import { konjugiere, KONJUGATIONEN, PRONOMEN, ERGATIV_PRONOMEN } from "./konjugation";

describe("konjugiere — Präsens (regelmäßig di- + Stamm + Endung)", () => {
  it("kirin → dikim/dikî/dike …", () => {
    const t = konjugiere("kirin")!;
    expect(t.praesens.map((p) => p.form)).toEqual(["dikim", "dikî", "dike", "dikin", "dikin", "dikin"]);
    expect(t.praesens[0].pronomen).toBe("ez");
    expect(t.praesens.length).toBe(6);
  });
  it("Präfix-Verb vexwarin schiebt di- hinter den Präfix → vedixwim", () => {
    expect(konjugiere("vexwarin")!.praesens[0].form).toBe("vedixwim");
  });
  it("unregelmäßiges hatin nutzt den Präsens-Override → têm", () => {
    const t = konjugiere("hatin")!;
    expect(t.praesens[0].form).toBe("têm");
    expect(t.bemerkung).toContain("Unregelmäßig");
  });
});

describe("konjugiere — Präteritum", () => {
  it("transitives Verb → Ergativ (Objekt-Bezug, Obliquus-Pronomen)", () => {
    const t = konjugiere("kirin")!;
    expect(t.praeteritum[0].pronomen).toBe(ERGATIV_PRONOMEN[0]); // "min"
    expect(t.praeteritum[0].form).toBe("… kir");
  });
  it("intransitives çûn → normale Endungen nach Vokal (çûm/çûyî/çû …)", () => {
    const t = konjugiere("çûn")!;
    expect(t.praeteritum.map((p) => p.form)).toEqual(["çûm", "çûyî", "çû", "çûn", "çûn", "çûn"]);
    expect(t.praeteritum[0].pronomen).toBe(PRONOMEN[0]); // "ez"
  });
  it("intransitives hatin nach Konsonant → hatim/hatî/hat …", () => {
    expect(konjugiere("hatin")!.praeteritum.map((p) => p.form)).toEqual(["hatim", "hatî", "hat", "hatin", "hatin", "hatin"]);
  });
});

describe("konjugiere — Robustheit", () => {
  it("case-insensitiv + trim", () => {
    expect(konjugiere("  KIRIN ")?.inf).toBe("kirin");
  });
  it("unbekanntes Verb → null", () => {
    expect(konjugiere("gibtsnicht")).toBeNull();
  });
  it("jedes kuratierte Verb liefert vollständige Tabellen", () => {
    for (const k of KONJUGATIONEN) {
      const t = konjugiere(k.inf)!;
      expect(t.praesens.length).toBe(6);
      expect(t.praeteritum.length).toBe(6);
      expect(t.praesens.every((p) => p.form.length > 0)).toBe(true);
    }
  });
});

describe("konjugiere — Randfälle", () => {
  it("leerer und reiner Whitespace-String → null (kein Wurf)", () => {
    expect(konjugiere("")).toBeNull();
    expect(konjugiere("   ")).toBeNull();
    expect(() => konjugiere("")).not.toThrow();
  });

  it("unregelmäßiges hatin nutzt den Präsens-Override über ALLE sechs Formen", () => {
    expect(konjugiere("hatin")!.praesens.map((p) => p.form))
      .toEqual(["têm", "têyî", "tê", "tên", "tên", "tên"]);
  });

  it("Präfix-Verb vexwarin bildet ALLE sechs Präsensformen mit di- hinter dem Präfix", () => {
    expect(konjugiere("vexwarin")!.praesens.map((p) => p.form))
      .toEqual(["vedixwim", "vedixwî", "vedixwe", "vedixwin", "vedixwin", "vedixwin"]);
  });

  it("transitives Verb → Ergativ über ALLE sechs Obliquus-Pronomen, Form je „… Stamm“", () => {
    const t = konjugiere("kirin")!; // vStamm „kir“
    expect(t.praeteritum.map((p) => p.pronomen)).toEqual(ERGATIV_PRONOMEN);
    expect(t.praeteritum.every((p) => p.form === "… kir")).toBe(true);
  });

  it("intransitives Verb mit Vokal-Stamm (man → ma) nimmt die Vokal-Endungen", () => {
    // vStamm „ma“ endet auf Vokal → -m/-yî/–/-n
    expect(konjugiere("man")!.praeteritum.map((p) => p.form))
      .toEqual(["mam", "mayî", "ma", "man", "man", "man"]);
  });

  it("ist rein: zwei Aufrufe sind gleich und die Quell-Tabelle bleibt unberührt", () => {
    const vorher = JSON.stringify(KONJUGATIONEN);
    expect(konjugiere("dîtin")).toEqual(konjugiere("dîtin"));
    expect(JSON.stringify(KONJUGATIONEN)).toBe(vorher);
  });
});
