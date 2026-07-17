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
