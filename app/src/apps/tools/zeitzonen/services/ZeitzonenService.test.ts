import { describe, expect, it } from "vitest";
import {
  STAEDTE, stadtVonId, offsetMinuten, zeitIn, diffStunden, diffText, tagesabschnitt,
} from "./ZeitzonenService";

// Fester Instant im Sommer (DST aktiv in EU/US): 2026-07-22 12:00 UTC.
const NOW = new Date("2026-07-22T12:00:00Z");

describe("ZeitzonenService", () => {
  it("Katalog hat eindeutige Ids + gültige Zeitzonen", () => {
    expect(new Set(STAEDTE.map((s) => s.id)).size).toBe(STAEDTE.length);
    expect(stadtVonId("tokyo")?.tz).toBe("Asia/Tokyo");
    expect(stadtVonId("gibtsnicht")).toBeUndefined();
  });

  it("offsetMinuten (Sommer-DST)", () => {
    expect(offsetMinuten(NOW, "Europe/Zurich")).toBe(120);   // CEST
    expect(offsetMinuten(NOW, "Asia/Tokyo")).toBe(540);      // JST
    expect(offsetMinuten(NOW, "America/New_York")).toBe(-240); // EDT
    expect(offsetMinuten(NOW, "Asia/Kolkata")).toBe(330);    // +5:30
  });

  it("zeitIn formatiert Ortszeit", () => {
    expect(zeitIn(NOW, "Europe/Zurich").zeit).toBe("14:00");
    expect(zeitIn(NOW, "Asia/Tokyo").zeit).toBe("21:00");
    expect(zeitIn(NOW, "America/New_York").zeit).toBe("08:00");
  });

  it("diffStunden gegenüber Referenz", () => {
    expect(diffStunden(NOW, "Asia/Tokyo", "Europe/Zurich")).toBe(7);
    expect(diffStunden(NOW, "America/New_York", "Europe/Zurich")).toBe(-6);
    expect(diffStunden(NOW, "Europe/Zurich", "Europe/Zurich")).toBe(0);
  });

  it("diffText inkl. halber Stunden", () => {
    expect(diffText(0)).toBe("gleiche Zeit");
    expect(diffText(7)).toBe("+7 h");
    expect(diffText(-6)).toBe("−6 h");
    expect(diffText(3.5)).toBe("+3,5 h");
  });

  it("tagesabschnitt", () => {
    expect(tagesabschnitt(NOW, "Asia/Tokyo")).toBe("abend");     // 21:00
    expect(tagesabschnitt(NOW, "America/New_York")).toBe("morgen"); // 08:00
    expect(tagesabschnitt(NOW, "Europe/Zurich")).toBe("tag");    // 14:00
  });
});
