import { beforeEach, describe, expect, it } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { getLook } from "../../../../settings/redLook";
import { baueBundle, importiereBundle, parseBundle } from "./SettingsProfilService";

beforeEach(() => localStorage.clear());
describe("PR #397: import preview", () => {
  it("round-trips the actual export without writes or applying the preview", () => {
    const db = createDefaultDB();
    const bundle = baueBundle(db), vorher = JSON.stringify(db), look = getLook();
    expect(parseBundle(JSON.stringify(bundle))).toMatchObject(JSON.parse(JSON.stringify(bundle)));
    expect(JSON.stringify(db)).toBe(vorher);
    expect(getLook()).toBe(look);
    expect(localStorage.length).toBe(0);
  });
  it("rejects unsupported versions, invalid nesting, enum values and overlarge files", () => {
    const b = baueBundle(createDefaultDB());
    for (const value of [null, [], { ...b, version: 2 }, { ...b, look: [] }, { ...b, profile: {} },
      { ...b, look: { anim: "infinite" } }, { ...b, theme: { ...b.theme, accent: "url(https://example.test)" } },
      { ...b, settings: { autoLockMin: -1 } }]) expect(() => parseBundle(JSON.stringify(value))).toThrow();
    expect(() => parseBundle(" ".repeat(1_000_001))).toThrow();
    expect(localStorage.length).toBe(0);
  });
  it("strips unrelated credentials, permission keys and profile payloads", () => {
    const b = baueBundle(createDefaultDB());
    const raw = JSON.stringify({ ...b, settings: { ...b.settings, sync: { url: "https://example.test" }, freigaben: { anything: true } },
      profile: [{ id: "own", name: "Mein Profil", ico: "⭐", settings: { fontSize: "gross", sync: { key: "synthetic" } },
        theme: { accent: "#abcdef" }, look: { mode: "performance" }, secret: "synthetic" }] });
    const preview = parseBundle(raw);
    expect(preview.settings).not.toHaveProperty("sync");
    expect(preview.settings).not.toHaveProperty("freigaben");
    expect(preview.profile[0]).not.toHaveProperty("secret");
    expect(preview.profile[0].look).toEqual({ mode: "performance" });
    expect(preview.profile[0].theme).toEqual({ accent: "#abcdef" });
    const db = createDefaultDB(), sync = db.settings.sync;
    importiereBundle(raw)(db);
    expect(db.settings.sync).toBe(sync);
    expect(JSON.parse(localStorage.getItem("redOs.settingsProfile")!)[0].settings).toEqual({ fontSize: "gross" });
  });
});
