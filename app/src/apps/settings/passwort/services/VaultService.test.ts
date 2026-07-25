import { describe, expect, it } from "vitest";
import {
  vaultDecrypt,
  vaultDerive,
  vaultEncrypt,
  vaultIterations,
} from "./VaultService";

describe("VaultService PBKDF2-Metadaten", () => {
  it("verwendet die gespeicherte Iterationszahl für einen Roundtrip", async () => {
    const salt = new Uint8Array(16);
    const iterations = 100_001;
    const key = await vaultDerive("sehr-geheim", salt, iterations);
    const box = await vaultEncrypt("fitness-backup", key);
    const keyAusMetadaten = await vaultDerive("sehr-geheim", salt, iterations);

    await expect(vaultDecrypt(box, keyAusMetadaten)).resolves.toBe("fitness-backup");
  });

  it("weist manipulierte oder unvernünftige Iterationszahlen zurück", () => {
    expect(() => vaultIterations(99_999)).toThrow("Iterationszahl");
    expect(() => vaultIterations(5_000_001)).toThrow("Iterationszahl");
    expect(() => vaultIterations(Number.NaN)).toThrow("Iterationszahl");
  });
});
