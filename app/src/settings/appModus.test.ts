import { describe, it, expect, beforeEach } from "vitest";
import {
  APP_FAVORITEN, getAktiveApp, setAktiveApp, imAppModus,
} from "./appModus";

beforeEach(() => {
  try { localStorage.removeItem("redOs.appModus"); } catch { /* ignore */ }
  setAktiveApp("alle");
});

describe("appModus", () => {
  it("APP_FAVORITEN = die 4 Schnellwahl-Apps", () => {
    expect(APP_FAVORITEN.map((i) => i.tab)).toEqual(["kalender", "knowledge", "learning", "health"]);
  });

  it("Default ist Vollmodus 'alle', imAppModus false", () => {
    expect(getAktiveApp()).toBe("alle");
    expect(imAppModus()).toBe(false);
  });

  it("setAktiveApp wechselt in eine Einzel-App und persistiert", () => {
    setAktiveApp("kalender");
    expect(getAktiveApp()).toBe("kalender");
    expect(imAppModus()).toBe(true);
    expect(localStorage.getItem("redOs.appModus")).toBe("kalender");
    setAktiveApp("alle");
    expect(imAppModus()).toBe(false);
    expect(localStorage.getItem("redOs.appModus")).toBe("alle");
  });

  it("beliebiger Bereich als App möglich (nicht nur Favoriten)", () => {
    setAktiveApp("finance");
    expect(getAktiveApp()).toBe("finance");
    expect(imAppModus()).toBe(true);
  });
});
