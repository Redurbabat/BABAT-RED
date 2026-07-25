import { describe, expect, it } from "vitest";
import { pageVariants } from "./motionTokens";

describe("pageVariants", () => {
  it("entfernt den Blur-Filter nach dem Übergang für viewport-feste Modulnavigationen", () => {
    expect(pageVariants.animate).toMatchObject({
      filter: "blur(0px)",
      transitionEnd: { filter: "none" },
    });
  });
});
