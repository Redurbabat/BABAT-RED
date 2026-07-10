import { defineConfig } from "vitest/config";

/* Unit-Tests (DEPENDENCIES-AUFTRAG): reine Logik in node — der localStorage-
 * Shim in vitest.setup.ts deckt Module ab, die den DBStore transitiv importieren. */
export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./vitest.setup.ts"],
  },
});
