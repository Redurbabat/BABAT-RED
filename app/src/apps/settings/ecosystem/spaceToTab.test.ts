import { describe, expect, it } from "vitest";
import { tabForSpace } from "./spaceToTab";

describe("spaceToTab", () => {
  it("öffnet RED Fitness über die echte Fitness-App", () => {
    expect(tabForSpace("red-fitness")).toBe("fitness");
  });
});
