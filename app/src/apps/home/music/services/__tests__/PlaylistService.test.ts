import { describe, it, expect } from "vitest";
import { dedupe, playlistAlsText } from "../PlaylistService";

describe("dedupe", () => {
  it("entfernt Doppel je (typ, ref), Reihenfolge bleibt", () => {
    const items = [
      { typ: "lokal" as const, ref: "a", titel: "A" },
      { typ: "youtube" as const, ref: "a", titel: "YT-A" }, // gleiche Ref, andere Quelle → bleibt
      { typ: "lokal" as const, ref: "a", titel: "A nochmal" }, // echtes Doppel → weg
      { typ: "lokal" as const, ref: "b", titel: "B" },
    ];
    const erg = dedupe(items);
    expect(erg).toHaveLength(3);
    expect(erg.map((i) => i.titel)).toEqual(["A", "YT-A", "B"]);
  });
});

describe("playlistAlsText", () => {
  it("nummeriert und verlinkt YouTube-Einträge", () => {
    const text = playlistAlsText({
      id: "pl_x", name: "Test-Mix",
      items: [
        { typ: "lokal", ref: "la_1", titel: "Mein Song" },
        { typ: "youtube", ref: "dQw4w9WgXcQ", titel: "YT-Song" },
      ],
    });
    expect(text).toContain("Test-Mix (2 Titel)");
    expect(text).toContain("1. Mein Song (lokale Datei)");
    expect(text).toContain("2. YT-Song — https://youtu.be/dQw4w9WgXcQ");
  });
});
