import { describe, expect, it } from "vitest";
import { DeviceMessage, readPairingCode } from "./deviceProtocol";

describe("pairing protocol input validation", () => {
  const now = Date.now();
  const code = { protocol: "red-device-1", session: "29e49f22-4a72-4f62-ad83-274b89a028ec", name: "Mein Tablet", kind: "tablet", expires: now + 600_000, type: "offer", sdp: "v=0\r\no=test signaling description" };
  it("accepts a named, expiring device invite", () => { expect(readPairingCode(JSON.stringify(code), now)).toEqual(code); });
  it("rejects broken JSON", () => { expect(() => readPairingCode("not json", now)).toThrow(); });
  it("rejects huge signaling messages", () => { expect(() => readPairingCode("x".repeat(65_537), now)).toThrow(); });
  it("rejects expired invites", () => { expect(() => readPairingCode(JSON.stringify({ ...code, expires: now }), now)).toThrow(); });
  it("rejects non-expiring invites", () => { expect(() => readPairingCode(JSON.stringify({ ...code, expires: now + 60 * 60_000 }), now)).toThrow(); });
  it("rejects unexpected permissions attached to a code", () => { expect(() => readPairingCode(JSON.stringify({ ...code, allFiles: true }), now)).toThrow(); });
  it("does not understand OS commands or deletion requests", () => {
    for (const type of ["exec", "delete", "mouse", "keyboard"]) expect(DeviceMessage.safeParse({ type, path: "C:/" }).success).toBe(false);
  });
  it("rejects paths as file request IDs", () => { expect(DeviceMessage.safeParse({ type: "request", id: "../../private" }).success).toBe(false); });
  it("rejects negative and huge sizes", () => {
    for (const size of [-1, Infinity, Number.MAX_SAFE_INTEGER + 1]) expect(DeviceMessage.safeParse({ type: "file", file: { id: code.session, name: "test", path: "test", type: "", size } }).success).toBe(false);
  });
});
