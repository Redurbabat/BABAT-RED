import { describe, expect, it } from "vitest";
import { canonicalPathForTab, tabForCanonicalPath } from "./canonicalRoutes";

describe("canonicalRoutes", () => {
  it("löst 2031-Domänenrouten auf", () => {
    expect(tabForCanonicalPath("/time/tasks")?.tab).toBe("fokus");
    expect(tabForCanonicalPath("/health/training")?.tab).toBe("fitness");
  });
  it("bewahrt stabile Detail-IDs", () => {
    expect(tabForCanonicalPath("/projects/abc-123")).toEqual({ tab: "projects", path: ["abc-123"] });
    expect(canonicalPathForTab("dashboard")).toBe("/home");
  });
});
