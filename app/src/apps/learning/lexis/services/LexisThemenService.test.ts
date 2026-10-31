import { describe, expect, it } from "vitest";
import { createDefaultDB, type LexisWort } from "../../../../database/schema";
import { lex, lexSprache } from "./LexisService";
import { benenneThemaUm, emojiVorschlag, istGueltigerThemenname, setzeThemaEmoji, sprachFortschritt, themaEmoji } from "./LexisThemenService";

const wort = (id: string, thema = "Alltag"): LexisWort => ({ id, wort: id, uebers: id, art: "substantiv", niveau: "A1", thema,
  bsp: "", bspUebers: "", favorit: true, notiz: "bleibt", quelle: "eigen", srsWdh: 3, srsFaellig: "2026-11-01" });
describe("PR #385: current Lexis topic tools", () => {
  it("rejects reserved/empty names before either data changes or UI success", () => {
    const db = createDefaultDB();
    lexSprache(db, "de").woerter = [wort("a")];
    const before = JSON.stringify(db);
    for (const name of ["", " ", "__proto__", " prototype ", "constructor"]) {
      expect(istGueltigerThemenname(name)).toBe(false);
      benenneThemaUm("Alltag", name, "de")(db);
      expect(JSON.stringify(db)).toBe(before);
    }
    expect(istGueltigerThemenname("Alltag neu")).toBe(true);
  });
  it("renames only the specified language, preserving every ID and learning field", () => {
    const db = createDefaultDB();
    lexSprache(db, "de").woerter = [wort("a"), wort("b", "Andere")];
    lexSprache(db, "kurmanci").woerter = [wort("c")];
    setzeThemaEmoji("Alltag", "🧭")(db);
    const vorher = { ...lexSprache(db, "de").woerter[0] };
    benenneThemaUm("Alltag", " Alltag neu ", "de")(db);
    expect(lexSprache(db, "de").woerter[0]).toEqual({ ...vorher, thema: "Alltag neu" });
    expect(lexSprache(db, "de").woerter[1].thema).toBe("Andere");
    expect(lexSprache(db, "kurmanci").woerter[0].thema).toBe("Alltag");
    expect(themaEmoji(db, "Alltag neu")).toBe("🧭");
    expect(themaEmoji(db, "Alltag")).toBe("🧭");
  });
  it("reads actual per-language progress without changing data", () => {
    const db = createDefaultDB();
    lexSprache(db, "de").woerter = [wort("a"), { ...wort("b"), srsWdh: 1 }];
    const vor = JSON.stringify(db);
    expect(sprachFortschritt(db).de).toEqual({ woerter: 2, gefestigt: 1 });
    expect(JSON.stringify(db)).toBe(vor);
  });
  it("preserves graphemes, supports removing marks and rejects prototype field names", () => {
    const db = createDefaultDB();
    setzeThemaEmoji("Familie", "👨‍👩‍👧‍👦❤️xyz")(db);
    expect(themaEmoji(db, "Familie")).toBe("👨‍👩‍👧‍👦❤️");
    setzeThemaEmoji("Familie", "")(db);
    expect(themaEmoji(db, "Familie")).toBeUndefined();
    setzeThemaEmoji("__proto__", "🔥")(db);
    expect(Object.getPrototypeOf(lex(db).themaEmojis!)).toBe(Object.prototype);
    expect(themaEmoji(db, "__proto__")).toBeUndefined();
    expect(emojiVorschlag("Wasser")).toBe("💧");
    expect(emojiVorschlag("unbekannt")).toBe("");
  });
});
