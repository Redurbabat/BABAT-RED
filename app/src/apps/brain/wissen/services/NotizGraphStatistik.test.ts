import { describe, expect, it } from "vitest";
import { createDefaultDB, createDefaultRedOs, type WissenNotiz } from "../../../../database/schema";
import { aktivitaetJeTag, toteLinks, verbindungsStatistik } from "./NotizGraphStatistik";
const n = (id: string, inhalt = "", patch: Partial<WissenNotiz> = {}): WissenNotiz => ({ id, titel: id, inhalt,
  ordner: "inbox", favorit: false, vorlage: false, erstellt: "2026-10-30T12:00:00", geaendert: "2026-10-31T12:00:00", ...patch });
describe("PR #398: real note graph statistics", () => {
  it("distinguishes missing and archived targets without modifying any data", () => {
    const db = createDefaultDB();
    db.redOs = { ...createDefaultRedOs(), notizen: [n("a", "[[b|Alias]] [[alt]] [[fehlt]]"), n("b"), n("alt", "", { ordner: "archive" })] };
    const vorher = JSON.stringify(db);
    expect(toteLinks(db)).toEqual([{ notizId: "a", notizTitel: "a", ziel: "fehlt" }]);
    expect(toteLinks(db, 0)).toEqual([]);
    expect(verbindungsStatistik(db)).toEqual({ notizen: 2, linksGesamt: 3, oJeNotiz: 1.5, mitLinks: 2, tote: 1 });
    expect(aktivitaetJeTag(db, 2, new Date("2026-10-31T12:00:00"))).toEqual([
      { iso: "2026-10-30", neu: 2, geaendert: 0 }, { iso: "2026-10-31", neu: 0, geaendert: 2 },
    ]);
    expect(JSON.stringify(db)).toBe(vorher);
  });
  it("handles empty sets and caps the requested date window", () => {
    const db = createDefaultDB();
    expect(verbindungsStatistik(db).oJeNotiz).toBe(0);
    expect(aktivitaetJeTag(db, -1)).toEqual([]);
    expect(aktivitaetJeTag(db, 10000)).toHaveLength(366);
  });
});
