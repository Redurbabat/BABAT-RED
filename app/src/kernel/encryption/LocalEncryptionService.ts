import { ValidationError } from "../errors/KernelError";

export interface EncryptedEnvelope { version: 1; algorithm: "AES-GCM"; iterations: 310_000; salt: number[]; iv: number[]; ciphertext: number[]; }
const encoder = new TextEncoder();
const decoder = new TextDecoder();

async function deriveKey(secret: string, salt: Uint8Array): Promise<CryptoKey> {
  if (secret.length < 8) throw new ValidationError("Das lokale Verschlüsselungsgeheimnis ist zu kurz.");
  const base = await crypto.subtle.importKey("raw", encoder.encode(secret), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt as BufferSource, iterations: 310_000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export async function encryptLocal(plaintext: string, secret: string): Promise<EncryptedEnvelope> {
  const salt = crypto.getRandomValues(new Uint8Array(16)); const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(secret, salt), encoder.encode(plaintext));
  return { version: 1, algorithm: "AES-GCM", iterations: 310_000, salt: [...salt], iv: [...iv], ciphertext: [...new Uint8Array(ciphertext)] };
}
export async function decryptLocal(envelope: EncryptedEnvelope, secret: string): Promise<string> {
  if (envelope.version !== 1 || envelope.algorithm !== "AES-GCM") throw new ValidationError("Unbekanntes Verschlüsselungsformat.");
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(envelope.iv) }, await deriveKey(secret, new Uint8Array(envelope.salt)), new Uint8Array(envelope.ciphertext));
  return decoder.decode(plaintext);
}
