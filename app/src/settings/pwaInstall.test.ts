import { describe, expect, it } from "vitest";
import { mayOfferPwaInstall, nextPwaVisit } from "./pwaInstall";

describe("PWA-Installationshinweis", () => {
  it("erscheint erst ab dem dritten Besuch", () => {
    expect(nextPwaVisit(null)).toBe(1);
    expect(nextPwaVisit("2")).toBe(3);
    expect(mayOfferPwaInstall(2, false, false)).toBe(false);
    expect(mayOfferPwaInstall(3, false, false)).toBe(true);
  });

  it("bleibt nach Ablehnung und in der installierten App verborgen", () => {
    expect(mayOfferPwaInstall(8, true, false)).toBe(false);
    expect(mayOfferPwaInstall(8, false, true)).toBe(false);
  });
});
