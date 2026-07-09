import { describe, expect, it } from "vitest";
import { siehtAusWieCode } from "./RedMaxBuild";

describe("siehtAusWieCode", () => {
  it("accepts typical TypeScript/JavaScript", () => {
    expect(siehtAusWieCode('import { x } from "./x";\nexport const y = 1;')).toBe(true);
    expect(siehtAusWieCode("function f() { return 1; }")).toBe(true);
  });

  it("accepts other languages via structural tokens", () => {
    expect(siehtAusWieCode("def main():\n    pass")).toBe(true);
    expect(siehtAusWieCode("#include <stdio.h>\nint main() {}")).toBe(true);
    expect(siehtAusWieCode('<div class="x"></div>')).toBe(true);
  });

  it("rejects pure German explanation prose", () => {
    expect(siehtAusWieCode("Gerne! Hier ist eine Erklärung dazu, wie man das Modul verbessern könnte. Zuerst sollte man die Datei öffnen und dann die Funktion anpassen.")).toBe(false);
  });
});
