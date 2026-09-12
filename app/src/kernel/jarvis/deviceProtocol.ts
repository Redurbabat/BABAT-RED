import { z } from "zod";

export const TRANSFER_LIMIT = 128 * 1024 * 1024;
export const CHUNK_SIZE = 16 * 1024;
export const DeviceKind = z.enum(["laptop", "tablet", "phone"]);
export const PairingCode = z.object({
  protocol: z.literal("red-device-1"), session: z.string().uuid(),
  name: z.string().trim().min(1).max(48), kind: DeviceKind,
  expires: z.number().finite(), type: z.enum(["offer", "answer"]), sdp: z.string().min(20).max(60_000),
}).strict();
export type DeviceDescription = { name: string; kind: z.infer<typeof DeviceKind> };
export const RemoteFile = z.object({
  id: z.string().uuid(), name: z.string().min(1).max(512), path: z.string().max(4096),
  size: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER), type: z.string().max(200),
}).strict();
export type RemoteFileInfo = z.infer<typeof RemoteFile>;
export const DeviceMessage = z.discriminatedUnion("type", [
  z.object({ type: z.literal("catalog-start") }),
  z.object({ type: z.literal("file"), file: RemoteFile }),
  z.object({ type: z.literal("catalog-end") }),
  z.object({ type: z.literal("revoke") }),
  z.object({ type: z.literal("request"), id: z.string().uuid() }),
  z.object({ type: z.literal("start"), id: z.string().uuid() }),
  z.object({ type: z.literal("end"), id: z.string().uuid() }),
  z.object({ type: z.literal("unavailable"), id: z.string().uuid() }),
  z.object({ type: z.literal("screen"), enabled: z.boolean() }),
]);
export function readPairingCode(text: string, now = Date.now()) {
  if (text.length > 65_536) throw new Error("Der Verbindungscode ist zu lang.");
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("Bitte den vollständigen Verbindungscode einfügen."); }
  const result = PairingCode.safeParse(parsed);
  if (!result.success) throw new Error("Das ist kein gültiger RED-Verbindungscode.");
  if (result.data.expires <= now || result.data.expires > now + 11 * 60_000) throw new Error("Der Code ist abgelaufen oder die Geräteuhren stimmen nicht überein.");
  return result.data;
}
