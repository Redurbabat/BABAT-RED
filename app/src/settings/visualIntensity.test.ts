import { describe, expect, it } from "vitest";
import { DEFAULT_LOOK, type RedLook } from "./redLook";
import { intensitaetVon } from "./visualIntensity";

const look = (patch: Partial<RedLook>): RedLook => ({
  ...DEFAULT_LOOK,
  ...patch,
  effekte: { ...DEFAULT_LOOK.effekte, ...(patch.effekte ?? {}) },
});

describe("visualIntensity", () => {
  it("meldet minimal, wenn jede Bewegung aus ist", () => {
    expect(intensitaetVon(look({ anim: "off" }), "bereiche")).toBe("minimal");
  });

  it("meldet minimal für die vollständig ruhige Kombination", () => {
    const ruhig = look({ three: "off", effekte: { ...DEFAULT_LOOK.effekte, partikel: false, parallax: false } });
    expect(intensitaetVon(ruhig, "graphit")).toBe("minimal");
  });

  it("meldet cinematic nur bei voller Ebenen-Kombination", () => {
    expect(intensitaetVon(look({ anim: "high" }), "cosmic")).toBe("cinematic");
    expect(intensitaetVon(look({ anim: "medium" }), "cosmic")).toBe("red");
  });

  it("meldet RED als Standard", () => {
    expect(intensitaetVon(DEFAULT_LOOK, "bereiche")).toBe("red");
  });
});
