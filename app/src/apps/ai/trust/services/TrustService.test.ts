import { describe, expect, it } from "vitest";
import { berechneTier, verifiziere } from "./TrustService";

describe("verifiziere (Privat-Leak-Wächter)", () => {
  it("blocks a generated file containing an API key pattern", () => {
    const code = `export const config = {\n  apiKey: "sk-abcdefghij1234567890xyz",\n};\n`;
    const erg = verifiziere("text", { text: code });
    expect(erg.ok).toBe(false);
    expect(erg.gruende.join(" ")).toMatch(/Privat-Leak/);
  });

  it("blocks Passwort:/secret= assignments and vault markers", () => {
    expect(verifiziere("text", { text: "Passwort: hunter2" }).ok).toBe(false);
    expect(verifiziere("text", { text: "const secret = 'abc'" }).ok).toBe(false);
    expect(verifiziere("text", { text: "Prüfwert BABAT_RED_VAULT_V1" }).ok).toBe(false);
    expect(verifiziere("text", { text: "-----BEGIN RSA PRIVATE KEY-----" }).ok).toBe(false);
  });

  it("passes ordinary generated code", () => {
    const code = `export function summe(a: number, b: number) {\n  return a + b;\n}\n`;
    expect(verifiziere("text", { text: code }).ok).toBe(true);
  });

  it("rejects empty content for notiz/text kinds", () => {
    expect(verifiziere("text", { text: "   " }).ok).toBe(false);
    expect(verifiziere("notiz", {}).ok).toBe(false);
  });

  it("rejects an empty or too-short ziel", () => {
    expect(verifiziere("ziel", { ziel: "ab" }).ok).toBe(false);
    expect(verifiziere("ziel", { ziel: "Lexis verbessern" }).ok).toBe(true);
  });

  it("blocks Anthropic/Claude key format (sk-ant-…)", () => {
    expect(verifiziere("text", { text: "apiUrl: sk-ant-api03-AbCdEf12-34GhIjK" }).ok).toBe(false);
    expect(verifiziere("text", { text: "sk-ant-api03-abcdefghijklmnop" }).ok).toBe(false);
    // kein False-Positive auf harmlose sk-ant-artige Wörter gibt es nicht; „risk-…" darf durch:
    expect(verifiziere("text", { text: "risk-management-system" }).ok).toBe(true);
  });

  it("scans the ziel field for leaks too (guard gilt IMMER)", () => {
    expect(verifiziere("ziel", { ziel: "Passwort: geheim123 speichern" }).ok).toBe(false);
    expect(verifiziere("ziel", { ziel: "sk-ant-api03-leakmichnicht123" }).ok).toBe(false);
  });
});

describe("berechneTier (watch → queue → auto)", () => {
  it("stays watch below the queue threshold", () => {
    expect(berechneTier(0, 0)).toBe("watch");
    expect(berechneTier(2, 2)).toBe("watch");
  });

  it("reaches queue at 3 runs with >= 70% success", () => {
    expect(berechneTier(3, 3)).toBe("queue");
    expect(berechneTier(10, 7)).toBe("queue"); // 70% but needs 90% for auto
  });

  it("reaches auto only at 10+ runs with >= 90% success", () => {
    expect(berechneTier(10, 9)).toBe("auto");
    expect(berechneTier(9, 9)).toBe("queue"); // not enough runs yet
  });

  it("falls back on drift (success rate drops)", () => {
    expect(berechneTier(20, 10)).toBe("watch"); // 50% — even queue requires 70%
  });
});
