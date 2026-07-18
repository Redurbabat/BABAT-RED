import { describe, expect, it } from "vitest";
import { zeilenDiff } from "./diff";

describe("zeilenDiff (LCS)", () => {
  it("markiert gleiche / hinzu / weg korrekt", () => {
    const d = zeilenDiff("a\nb\nc", "a\nx\nc");
    expect(d.filter((z) => z.art === "gleich").map((z) => z.text)).toEqual(["a", "c"]);
    expect(d.some((z) => z.art === "weg" && z.text === "b")).toBe(true);
    expect(d.some((z) => z.art === "hinzu" && z.text === "x")).toBe(true);
  });
});

describe("zeilenDiff — großer-Datei-Fallback (kein O(n·m)-Freeze/OOM)", () => {
  const gross = Array.from({ length: 2100 }, (_, i) => `zeile ${i}`).join("\n");

  it("bleibt schnell und findet die geänderte Zeile (Präfix/Suffix-Fallback)", () => {
    const geaendert = gross.replace("zeile 1050", "GEAENDERT");
    const t0 = performance.now();
    const d = zeilenDiff(gross, geaendert);
    expect(performance.now() - t0).toBeLessThan(1500); // keine 2100×2100-Matrix
    expect(d.some((z) => z.art === "hinzu" && z.text === "GEAENDERT")).toBe(true);
    expect(d.some((z) => z.art === "weg" && z.text === "zeile 1050")).toBe(true);
    // Präfix + Suffix bleiben unverändert
    expect(d.filter((z) => z.art === "gleich").length).toBeGreaterThan(2000);
  });

  it("reines Anhängen wird als hinzu erkannt", () => {
    const d = zeilenDiff(gross, gross + "\nNEU");
    expect(d[d.length - 1]).toMatchObject({ art: "hinzu", text: "NEU" });
  });

  it("identische große Dateien → alles gleich", () => {
    const d = zeilenDiff(gross, gross);
    expect(d.every((z) => z.art === "gleich")).toBe(true);
    expect(d.length).toBe(2100);
  });
});
