import { describe, expect, it } from "vitest";
import { extrahiereCode, testPfadVorschlag } from "./RedCodeAiService";

describe("extrahiereCode", () => {
  it("extracts a single code block", () => {
    const antwort = "Erklärung.\n```ts\nconst a = 1;\n```\nFertig.";
    expect(extrahiereCode(antwort)).toBe("const a = 1;\n");
  });

  it("returns null when there is no code block", () => {
    expect(extrahiereCode("Nur Prosa, kein Code.")).toBeNull();
  });

  it("picks the LARGEST block, not the first (inline example before the real file)", () => {
    const beispiel = "```ts\nfoo();\n```";
    const datei = "```ts\n" + "export function gross() {\n  return 42;\n}\n".repeat(5) + "```";
    const antwort = `- Ich habe z. B. ${beispiel} ersetzt.\n\nDie komplette Datei:\n${datei}`;
    const code = extrahiereCode(antwort);
    expect(code).toContain("export function gross()");
    expect(code).not.toBe("foo();\n");
  });

  it("trims trailing blank lines to a single newline", () => {
    expect(extrahiereCode("```\nx = 1;\n\n\n```")).toBe("x = 1;\n");
  });
});

describe("testPfadVorschlag", () => {
  it("inserts .test before the extension", () => {
    expect(testPfadVorschlag("src/utils/canvas.ts")).toBe("src/utils/canvas.test.ts");
  });

  it("appends .test when there is no extension", () => {
    expect(testPfadVorschlag("Makefile")).toBe("Makefile.test");
  });
});
