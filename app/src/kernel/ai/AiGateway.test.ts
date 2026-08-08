import { describe, expect, it } from "vitest";
import { isNeverAiScope } from "../privacy/privacy";

describe("AI privacy boundary", () => {
  it.each(["vault", "intima", "password", "privateJournal"] as const)("blockiert %s immer", (scope) => {
    expect(isNeverAiScope(scope)).toBe(true);
  });
});
