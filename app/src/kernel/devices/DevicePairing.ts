import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { DeviceCapability, DevicePairingRecord, DeviceRecord } from "../database/models/devices";

/* ============================================================
 * 🔗 Kopplung — ein Gerät kommt nie still dazu (Master-Auftrag §18)
 *
 * Der Ablauf ist bewusst umständlich, und das ist der Punkt:
 *
 *   1. Der Nutzer startet die Kopplung auf Gerät A. RED zeigt einen
 *      sechsstelligen Code.
 *   2. Auf Gerät B tippt er den Code ein und meldet, wie das Gerät
 *      heisst und welches System es hat.
 *   3. Auf Gerät A steht, WAS sich verbinden will — und erst ein
 *      ausdrückliches „Gerät erlauben" macht daraus ein Gerät.
 *
 * Codes laufen ab. Ein abgelaufener Code ist kein Gerät, und ein
 * falscher Code sagt nicht, wie nah er dran war.
 * ============================================================ */

/** Wie lange ein Code gilt. Kurz genug, um nicht herumzuliegen. */
export const CODE_GUELTIG_MS = 5 * 60 * 1000;

export type KopplungAntwort =
  | { art: "unbekannt" }
  | { art: "abgelaufen" }
  | { art: "gemeldet"; kopplung: DevicePairingRecord };

function sechsstellig(zufall: () => number = Math.random): string {
  /* Kryptografisch sichere Zufallszahlen, wo sie verfügbar sind. `Math.random`
   * ist nur der Notnagel für Umgebungen ohne WebCrypto (etwa alte Tests). */
  const krypto = typeof globalThis.crypto !== "undefined" && "getRandomValues" in globalThis.crypto
    ? globalThis.crypto
    : undefined;
  if (krypto) {
    const puffer = new Uint32Array(1);
    krypto.getRandomValues(puffer);
    return String(puffer[0]! % 1_000_000).padStart(6, "0");
  }
  return String(Math.floor(zufall() * 1_000_000)).padStart(6, "0");
}

export class DevicePairing {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }

  /** Schritt 1 — auf dem Gerät, das einlädt. */
  async starte(jetzt = Date.now()): Promise<DevicePairingRecord> {
    await this.raeumeAuf(jetzt);
    const eintrag: DevicePairingRecord = {
      ...createEntityBase("pair"),
      code: sechsstellig(),
      status: "offen",
      expiresAt: new Date(jetzt + CODE_GUELTIG_MS).toISOString(),
    };
    await this.database.devicePairings.put(eintrag);
    return eintrag;
  }

  /**
   * Schritt 2 — auf dem Gerät, das dazukommen will. Der Name und das System
   * sind an dieser Stelle BEHAUPTUNGEN: sie werden angezeigt, damit der
   * Mensch entscheiden kann, und nicht geglaubt, weil sie geschrieben stehen.
   */
  async melde(code: string, name: string, os: string, jetzt = Date.now()): Promise<KopplungAntwort> {
    const sauber = code.replace(/\D/g, "");
    const offen = await this.database.devicePairings.filter((item) => item.code === sauber).toArray();
    const kopplung = offen.find((item) => item.status === "offen");
    if (!kopplung) return { art: "unbekannt" };
    if (Date.parse(kopplung.expiresAt) <= jetzt) {
      await this.database.devicePairings.update(kopplung.id, { status: "abgelaufen" });
      return { art: "abgelaufen" };
    }
    const gemeldet: DevicePairingRecord = {
      ...kopplung,
      angemeldeterName: name.trim().slice(0, 60) || "Unbenanntes Gerät",
      angemeldetesOs: os.trim().slice(0, 40) || "unbekannt",
      updatedAt: new Date(jetzt).toISOString(),
    };
    await this.database.devicePairings.put(gemeldet);
    return { art: "gemeldet", kopplung: gemeldet };
  }

  /**
   * Schritt 3 — die ausdrückliche Zustimmung. Erst hier entsteht ein Gerät,
   * und erst hier bekommt es einen Fingerabdruck, an dem RED es wiedererkennt.
   */
  async bestaetige(
    kopplungId: string,
    faehigkeiten: DeviceCapability[] = [],
    jetzt = Date.now(),
  ): Promise<DeviceRecord | null> {
    const kopplung = await this.database.devicePairings.get(kopplungId);
    if (!kopplung || kopplung.status !== "offen") return null;
    if (Date.parse(kopplung.expiresAt) <= jetzt) {
      await this.database.devicePairings.update(kopplungId, { status: "abgelaufen" });
      return null;
    }
    if (!kopplung.angemeldeterName) return null;

    const geraet: DeviceRecord = {
      ...createEntityBase("device"),
      name: kopplung.angemeldeterName,
      kind: "unbekannt",
      os: kopplung.angemeldetesOs ?? "unbekannt",
      trustState: "gekoppelt",
      fingerprint: await fingerabdruck(kopplung.code, kopplung.id),
      capabilities: faehigkeiten,
      lastSeenAt: new Date(jetzt).toISOString(),
    };
    await this.database.devices.put(geraet);
    await this.database.devicePairings.update(kopplungId, { status: "bestaetigt", deviceId: geraet.id });
    return geraet;
  }

  async brich_ab(kopplungId: string): Promise<void> {
    await this.database.devicePairings.update(kopplungId, { status: "abgebrochen" });
  }

  /** Die offene Kopplung, falls eine läuft und noch gilt. */
  async offene(jetzt = Date.now()): Promise<DevicePairingRecord | undefined> {
    await this.raeumeAuf(jetzt);
    const alle = await this.database.devicePairings.filter((item) => item.status === "offen").toArray();
    return alle.find((item) => Date.parse(item.expiresAt) > jetzt);
  }

  /** Abgelaufene Codes werden abgelaufen genannt — nicht stillschweigend gültig. */
  private async raeumeAuf(jetzt: number): Promise<void> {
    const offen = await this.database.devicePairings.filter((item) => item.status === "offen").toArray();
    for (const eintrag of offen) {
      if (Date.parse(eintrag.expiresAt) <= jetzt) {
        await this.database.devicePairings.update(eintrag.id, { status: "abgelaufen" });
      }
    }
  }
}

/**
 * Ein stabiler, öffentlicher Fingerabdruck aus Code und Kopplungs-Id.
 *
 * Das ist bewusst KEIN Schlüsselpaar: der geheime Teil einer Geräte-Identität
 * gehört auf das Gerät, nicht in diese Datenbank. Wenn der RED Device Agent
 * kommt (Stufe D), bringt er sein eigenes Schlüsselpaar mit und meldet hier
 * nur den öffentlichen Teil.
 */
async function fingerabdruck(code: string, id: string): Promise<string> {
  const text = `${code}:${id}`;
  const krypto = globalThis.crypto;
  if (!krypto?.subtle) return text;
  const roh = await krypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(roh)].slice(0, 8).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
