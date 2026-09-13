import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { DeviceCapability, DeviceKind, DeviceRecord, DeviceTrust } from "../database/models/devices";
import { IdentityService } from "../identity/IdentityService";

/* ============================================================
 * 🖥️ DeviceRegistry — wer gehört zu diesem Netzwerk?
 *
 * Master-Auftrag §17. Die Registry kennt Geräte, sie spricht nicht
 * mit ihnen. Verbindung, Aufträge und Fernaktionen kommen später
 * (Stufen D bis H) und laufen dann über das JARVIS-Gateway.
 *
 * Der IdentityService wird ERWEITERT, nicht ersetzt: dieses Gerät
 * behält seine bestehende Id und seinen Namen.
 * ============================================================ */

/** Wie lange nach dem letzten Kontakt gilt ein Gerät als online? */
export const PRESENZ_FENSTER_MS = 2 * 60 * 1000;

export type Presenz = "online" | "offline" | "dieses";

export interface GeraeteSicht extends DeviceRecord {
  presenz: Presenz;
}

export function geraeteArt(nutzerAgent: string, touchPoints = 0): DeviceKind {
  const text = nutzerAgent.toLowerCase();
  if (text.includes("ipad") || text.includes("tablet")) return "tablet";
  if (text.includes("macintosh") && touchPoints > 1) return "tablet";
  if (text.includes("android")) return text.includes("mobile") ? "telefon" : "tablet";
  if (text.includes("iphone")) return "telefon";
  if (text.includes("mac") || text.includes("windows") || text.includes("linux")) return "laptop";
  return "unbekannt";
}

function betriebssystem(nutzerAgent: string): string {
  const text = nutzerAgent.toLowerCase();
  if (text.includes("iphone") || text.includes("ipad")) return "iOS";
  if (text.includes("android")) return "Android";
  if (text.includes("mac")) return "macOS";
  if (text.includes("windows")) return "Windows";
  if (text.includes("linux")) return "Linux";
  return "unbekannt";
}

export class DeviceRegistry {
  private readonly database: RedDatabase;
  private readonly identity: IdentityService;

  constructor(database: RedDatabase = getRedDatabase(), identity = new IdentityService(database)) {
    this.database = database;
    this.identity = identity;
  }

  /**
   * Sorgt dafür, dass dieses Gerät in der Liste steht. Idempotent: beim
   * zweiten Aufruf wird nur `lastSeenAt` aufgefrischt, nichts verdoppelt.
   */
  async diesesGeraet(): Promise<DeviceRecord> {
    const identitaet = await this.identity.getOrCreate();
    const vorhanden = await this.database.devices.get(identitaet.deviceId);
    const jetzt = new Date().toISOString();
    if (vorhanden) {
      await this.database.devices.update(identitaet.deviceId, { lastSeenAt: jetzt, updatedAt: jetzt });
      return { ...vorhanden, lastSeenAt: jetzt };
    }
    const nutzerAgent = typeof navigator === "undefined" ? "" : navigator.userAgent;
    const eintrag: DeviceRecord = {
      ...createEntityBase(identitaet.deviceId),
      name: identitaet.deviceName,
      kind: geraeteArt(nutzerAgent, typeof navigator === "undefined" ? 0 : navigator.maxTouchPoints),
      os: betriebssystem(nutzerAgent),
      trustState: "dieses",
      /* Dieses Gerät braucht keinen Fingerabdruck zum Wiedererkennen —
       * es IST das Gerät. Der Platzhalter hält das Feld ehrlich leer. */
      fingerprint: "",
      capabilities: [],
      lastSeenAt: jetzt,
    };
    await this.database.devices.put(eintrag);
    return eintrag;
  }

  /** Alle Geräte mit ihrem Präsenzzustand, dieses Gerät zuerst. */
  async alle(jetzt = Date.now()): Promise<GeraeteSicht[]> {
    await this.diesesGeraet();
    const eintraege = await this.database.devices.filter((item) => !item.deletedAt).toArray();
    return eintraege
      .map((eintrag) => ({ ...eintrag, presenz: this.presenz(eintrag, jetzt) }))
      .sort((a, b) => {
        if (a.trustState === "dieses") return -1;
        if (b.trustState === "dieses") return 1;
        if (a.presenz !== b.presenz) return a.presenz === "online" ? -1 : 1;
        return a.name.localeCompare(b.name, "de");
      });
  }

  /**
   * Offline ist ein normaler Zustand, kein Fehler (§24). Ohne jeden Kontakt
   * gilt ein Gerät als offline — nicht als kaputt.
   */
  presenz(eintrag: DeviceRecord, jetzt = Date.now()): Presenz {
    if (eintrag.trustState === "dieses") return "dieses";
    if (eintrag.trustState === "widerrufen") return "offline";
    if (!eintrag.lastSeenAt) return "offline";
    const alter = jetzt - Date.parse(eintrag.lastSeenAt);
    return Number.isFinite(alter) && alter >= 0 && alter <= PRESENZ_FENSTER_MS ? "online" : "offline";
  }

  /** Meldet einen Kontakt. Widerrufene Geräte kommen so NICHT zurück. */
  async melde(deviceId: string, daten: Partial<Pick<DeviceRecord, "agentVersion" | "capabilities" | "akkuProzent" | "speicherFreiGb">> = {}): Promise<void> {
    const eintrag = await this.database.devices.get(deviceId);
    if (!eintrag || eintrag.trustState === "widerrufen") return;
    await this.database.devices.update(deviceId, {
      ...daten,
      lastSeenAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  async umbenennen(deviceId: string, name: string): Promise<void> {
    const sauber = name.trim().slice(0, 60);
    if (!sauber) return;
    await this.database.devices.update(deviceId, { name: sauber, updatedAt: new Date().toISOString() });
  }

  /**
   * Zugriff entziehen. Der Eintrag bleibt sichtbar: Wer einmal verbunden war,
   * soll nachvollziehbar bleiben. Er bekommt nur nichts mehr.
   */
  async widerrufen(deviceId: string): Promise<void> {
    const eintrag = await this.database.devices.get(deviceId);
    if (!eintrag || eintrag.trustState === "dieses") return;
    await this.database.devices.update(deviceId, {
      trustState: "widerrufen" as DeviceTrust,
      capabilities: [],
      updatedAt: new Date().toISOString(),
    });
  }

  /** Kann dieses Gerät das — und darf es überhaupt noch? */
  async kann(deviceId: string, faehigkeit: DeviceCapability): Promise<boolean> {
    const eintrag = await this.database.devices.get(deviceId);
    if (!eintrag || eintrag.trustState !== "gekoppelt") return false;
    return eintrag.capabilities.includes(faehigkeit);
  }
}
