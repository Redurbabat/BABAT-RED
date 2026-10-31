import { describe, expect, it } from "vitest";
import type { WissenNotiz } from "../../../../database/schema";
import { waehleZufallsNotiz } from "./NotizWiederentdecken";
const note = (id: string, teil: Partial<WissenNotiz> = {}): WissenNotiz => ({ id, titel: id, inhalt: id, ordner: "inbox", vorlage: false, favorit: false, erstellt: "", geaendert: "", ...teil });
describe("Notiz wiederentdecken", () => {
  it("nutzt nur echte aktive Notizen, verändert weder Reihenfolge noch Inhalt", () => {
    const notizen = [note("template", { vorlage: true }), note("archive", { ordner: "archive" }), note("a"), note("b")];
    const vorher = structuredClone(notizen);
    expect(waehleZufallsNotiz(notizen, "a", () => 0)?.id).toBe("b");
    expect(notizen).toEqual(vorher);
  });
  it("erreicht beide Ränder und erlaubt eine einzelne vorhandene Notiz", () => {
    const notizen = [note("a"), note("b")];
    expect(waehleZufallsNotiz(notizen, null, () => 0)?.id).toBe("a");
    expect(waehleZufallsNotiz(notizen, null, () => .999)?.id).toBe("b");
    expect(waehleZufallsNotiz([notizen[0]], "a", () => 0)?.id).toBe("a");
    expect(waehleZufallsNotiz([], null)).toBeNull();
    expect(waehleZufallsNotiz([note("archive", { ordner: "archive" })], null)).toBeNull();
  });
  it.each([NaN, Infinity, -1, 1])("begrenzt ungültigen Zufallswert %s", wert => {
    expect(waehleZufallsNotiz([note("a")], null, () => wert)).toBeNull();
  });
});
