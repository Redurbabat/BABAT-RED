import { describe, expect, it } from "vitest";
import { ampelAus, ratHatBlocker } from "./RedCeoService";

describe("ampelAus", () => {
  it("reads a leading OK/VORSICHT/STOP protocol word first", () => {
    expect(ampelAus("OK, unbedenklich.")).toBe("gruen");
    expect(ampelAus("Vorsicht, bitte nachbessern.")).toBe("gelb");
    expect(ampelAus("Stopp, das berührt den Tresor.")).toBe("rot");
  });

  it("is robust against a negated signal word after an OK head", () => {
    // Without the leading-word priority, "leak" inside "kein Leak-Risiko" would wrongly trigger rot.
    expect(ampelAus("OK, kein Leak-Risiko erkennbar.")).toBe("gruen");
  });

  it("falls back to signal words when there is no protocol head", () => {
    expect(ampelAus("Das ist ein echter Blocker für den Tresor.")).toBe("rot");
    expect(ampelAus("Das könnte riskant sein, bitte prüfen.")).toBe("gelb");
    expect(ampelAus("Sieht solide aus, passt ins Muster.")).toBe("gruen");
  });
});

describe("ratHatBlocker", () => {
  it("is true when any verdict is rot", () => {
    expect(ratHatBlocker([
      { agent: "cto", label: "ATLAS", icon: "🏗️", ampel: "gruen", urteil: "ok" },
      { agent: "vault", label: "VAULT", icon: "🛡️", ampel: "rot", urteil: "stop" },
    ])).toBe(true);
  });

  it("is false when no verdict is rot", () => {
    expect(ratHatBlocker([
      { agent: "cto", label: "ATLAS", icon: "🏗️", ampel: "gruen", urteil: "ok" },
      { agent: "vault", label: "VAULT", icon: "🛡️", ampel: "gelb", urteil: "vorsicht" },
    ])).toBe(false);
  });

  it("is false for undefined (no rat held yet)", () => {
    expect(ratHatBlocker(undefined)).toBe(false);
  });
});
