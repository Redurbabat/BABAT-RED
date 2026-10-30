import { describe, expect, it, vi } from "vitest";
import { featureCatalog } from "./featureCatalog";

// Product lookup must be usable without initializing navigation badges or stores.
vi.mock("../../registry/navigationRegistry", () => { throw new Error("Runtime navigation loaded by product registry"); });

describe("static feature catalog", () => {
  it("can build the product registry without the runtime adapter", async () => {
    const { featureRegistry } = await import("./featureRegistry");
    expect(featureRegistry.map(({ legacyTab }) => legacyTab))
      .toEqual(featureCatalog.flatMap(({ module }) => module.map(({ tab }) => tab)));
  });
});
