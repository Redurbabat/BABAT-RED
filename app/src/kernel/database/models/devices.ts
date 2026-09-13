import type { EntityBase } from "../../core/entity";

/* ============================================================
 * 🖥️ Das persönliche Geräte-Netzwerk (Master-Auftrag §17)
 *
 * Nur eigene oder ausdrücklich freigegebene Geräte. Ein Gerät
 * kommt NIE still dazu: es braucht eine bewusste Kopplung mit
 * Code und Bestätigung (§18).
 *
 * Was hier NICHT steht: Zugangsdaten. Der geheime Teil einer
 * Geräte-Identität verlässt sein Gerät nicht; hier liegt nur der
 * öffentliche Fingerabdruck, an dem RED es wiedererkennt.
 * ============================================================ */

/** Was ein Gerät kann. Wächst mit den Stufen D bis H. */
export type DeviceCapability =
  | "system.info"
  | "system.apps"
  | "files.search"
  | "files.transfer"
  | "media.index"
  | "screen.capture";

/**
 * Vertrauensstand. `dieses` ist das Gerät, auf dem RED gerade läuft — es
 * braucht keine Kopplung. `gekoppelt` hat den Code-Weg durchlaufen.
 * `widerrufen` bleibt in der Liste, damit nachvollziehbar ist, dass es
 * einmal da war — es bekommt aber nichts mehr.
 */
export type DeviceTrust = "dieses" | "gekoppelt" | "widerrufen";

export type DeviceKind = "laptop" | "desktop" | "telefon" | "tablet" | "unbekannt";

export interface DeviceRecord extends EntityBase {
  /** Name, den der Nutzer sieht und ändern darf. */
  name: string;
  kind: DeviceKind;
  /** Betriebssystem, wie das Gerät es selbst meldet. */
  os: string;
  /** Version des RED Device Agent. Leer, solange keiner läuft. */
  agentVersion?: string;
  trustState: DeviceTrust;
  /** Öffentlicher Fingerabdruck — nie der geheime Teil. */
  fingerprint: string;
  capabilities: DeviceCapability[];
  /** Zuletzt gesehen. Offline ist ein normaler Zustand, kein Fehler (§24). */
  lastSeenAt?: string;
  /** Optionale Zusatzinfos, die ein Agent meldet. */
  akkuProzent?: number;
  speicherFreiGb?: number;
  deletedAt?: string;
}

export type PairingStatus = "offen" | "bestaetigt" | "abgelaufen" | "abgebrochen";

export interface DevicePairingRecord extends EntityBase {
  /** Sechs Ziffern, die der Nutzer abliest und drüben eintippt. */
  code: string;
  status: PairingStatus;
  /** Was das andere Gerät über sich sagt — ungeprüft, bis bestätigt wird. */
  angemeldeterName?: string;
  angemeldetesOs?: string;
  expiresAt: string;
  /** Gesetzt, sobald aus der Kopplung ein Gerät geworden ist. */
  deviceId?: string;
}
