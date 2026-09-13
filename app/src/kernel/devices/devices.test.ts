import { beforeEach, describe, expect, it } from "vitest";
import { DeviceRegistry, PRESENZ_FENSTER_MS, geraeteArt } from "./DeviceRegistry";
import { CODE_GUELTIG_MS, DevicePairing } from "./DevicePairing";
import type { DevicePairingRecord, DeviceRecord } from "../database/models/devices";

/* Eine Tabellen-Attrappe, die sich wie Dexie verhält, soweit wir sie nutzen. */
function tabelle<T extends { id: string }>() {
  const zeilen = new Map<string, T>();
  return {
    zeilen,
    get: async (id: string) => zeilen.get(id),
    put: async (eintrag: T) => { zeilen.set(eintrag.id, eintrag); return eintrag.id; },
    update: async (id: string, teil: Partial<T>) => {
      const vorhanden = zeilen.get(id);
      if (!vorhanden) return 0;
      zeilen.set(id, { ...vorhanden, ...teil });
      return 1;
    },
    filter: (pruefung: (eintrag: T) => boolean) => ({
      toArray: async () => [...zeilen.values()].filter(pruefung),
    }),
  };
}

function testDatenbank() {
  const devices = tabelle<DeviceRecord>();
  const devicePairings = tabelle<DevicePairingRecord>();
  const meta = new Map<string, { key: string; value: unknown; updatedAt: string }>();
  return {
    devices,
    devicePairings,
    db: {
      devices, devicePairings,
      meta: {
        get: async (key: string) => meta.get(key),
        put: async (eintrag: { key: string; value: unknown; updatedAt: string }) => { meta.set(eintrag.key, eintrag); return eintrag.key; },
      },
    } as never,
  };
}

describe("DeviceRegistry — wer gehört zum Netzwerk", () => {
  it("unterscheidet Handy, Android-Tablet und iPad mit Desktop-Kennung", () => {
    expect(geraeteArt("Mozilla Android 14 Mobile")).toBe("telefon");
    expect(geraeteArt("Mozilla Android 14 Tablet")).toBe("tablet");
    expect(geraeteArt("Mozilla Android 14")).toBe("tablet");
    expect(geraeteArt("Mozilla iPad")).toBe("tablet");
    expect(geraeteArt("Mozilla Macintosh", 5)).toBe("tablet");
    expect(geraeteArt("Mozilla Macintosh", 0)).toBe("laptop");
    expect(geraeteArt("Mozilla Windows")).toBe("laptop");
  });
  let helfer: ReturnType<typeof testDatenbank>;
  beforeEach(() => { helfer = testDatenbank(); });

  it("nimmt dieses Gerät genau einmal auf", async () => {
    const registry = new DeviceRegistry(helfer.db);
    const erst = await registry.diesesGeraet();
    const zweit = await registry.diesesGeraet();
    expect(zweit.id).toBe(erst.id);
    expect(helfer.devices.zeilen.size).toBe(1);
    expect(erst.trustState).toBe("dieses");
  });

  it("nennt dieses Gerät nie offline", async () => {
    const registry = new DeviceRegistry(helfer.db);
    const geraet = await registry.diesesGeraet();
    expect(registry.presenz(geraet, Date.now() + 10 * PRESENZ_FENSTER_MS)).toBe("dieses");
  });

  it("behandelt Offline als normalen Zustand, nicht als Fehler", async () => {
    const registry = new DeviceRegistry(helfer.db);
    const jetzt = Date.now();
    const fremd: DeviceRecord = {
      id: "d1", createdAt: "", updatedAt: "", revision: 1,
      name: "Gaming-PC", kind: "desktop", os: "Windows", trustState: "gekoppelt",
      fingerprint: "ab", capabilities: [], lastSeenAt: new Date(jetzt - 10 * 60 * 1000).toISOString(),
    };
    expect(registry.presenz(fremd, jetzt)).toBe("offline");
    expect(registry.presenz({ ...fremd, lastSeenAt: new Date(jetzt - 1000).toISOString() }, jetzt)).toBe("online");
    expect(registry.presenz({ ...fremd, lastSeenAt: undefined }, jetzt)).toBe("offline");
    expect(registry.presenz({ ...fremd, lastSeenAt: "invalid" }, jetzt)).toBe("offline");
    expect(registry.presenz({ ...fremd, lastSeenAt: new Date(jetzt + 1000).toISOString() }, jetzt)).toBe("offline");
    expect(registry.presenz({ ...fremd, trustState: "widerrufen", lastSeenAt: new Date(jetzt).toISOString() }, jetzt)).toBe("offline");
  });

  it("lässt ein widerrufenes Gerät nicht durch einen Kontakt zurückkommen", async () => {
    const registry = new DeviceRegistry(helfer.db);
    await helfer.devices.put({
      id: "d2", createdAt: "", updatedAt: "", revision: 1,
      name: "Alter Laptop", kind: "laptop", os: "Windows", trustState: "gekoppelt",
      fingerprint: "cd", capabilities: ["files.search"], lastSeenAt: new Date().toISOString(),
    });
    await registry.widerrufen("d2");
    const nachWiderruf = await helfer.devices.get("d2");
    expect(nachWiderruf?.trustState).toBe("widerrufen");
    expect(nachWiderruf?.capabilities).toEqual([]);

    await registry.melde("d2", { agentVersion: "1.0" });
    expect((await helfer.devices.get("d2"))?.agentVersion, "ein Widerruf bleibt ein Widerruf").toBeUndefined();
    expect(await registry.kann("d2", "files.search")).toBe(false);
  });

  it("widerruft dieses Gerät nicht — man sperrt sich nicht selbst aus", async () => {
    const registry = new DeviceRegistry(helfer.db);
    const eigen = await registry.diesesGeraet();
    await registry.widerrufen(eigen.id);
    expect((await helfer.devices.get(eigen.id))?.trustState).toBe("dieses");
  });

  it("sortiert dieses Gerät nach oben, dann online vor offline", async () => {
    const registry = new DeviceRegistry(helfer.db);
    const jetzt = Date.now();
    await helfer.devices.put({ id: "b", createdAt: "", updatedAt: "", revision: 1, name: "Bravo", kind: "laptop", os: "Windows", trustState: "gekoppelt", fingerprint: "x", capabilities: [], lastSeenAt: new Date(jetzt - 99 * 60 * 1000).toISOString() });
    await helfer.devices.put({ id: "a", createdAt: "", updatedAt: "", revision: 1, name: "Alpha", kind: "laptop", os: "Windows", trustState: "gekoppelt", fingerprint: "y", capabilities: [], lastSeenAt: new Date(jetzt).toISOString() });
    const liste = await registry.alle(jetzt);
    expect(liste[0]?.trustState).toBe("dieses");
    expect(liste[1]?.name).toBe("Alpha");
    expect(liste[2]?.name).toBe("Bravo");
  });
});

describe("Kopplung — nie still, nie ewig", () => {
  let helfer: ReturnType<typeof testDatenbank>;
  beforeEach(() => { helfer = testDatenbank(); });

  it("gibt einen sechsstelligen Code aus", async () => {
    const kopplung = new DevicePairing(helfer.db);
    const start = await kopplung.starte();
    expect(start.code).toMatch(/^\d{6}$/);
    expect(start.status).toBe("offen");
  });

  it("führt den ganzen Weg: Code, Meldung, Zustimmung", async () => {
    const kopplung = new DevicePairing(helfer.db);
    const start = await kopplung.starte();

    const antwort = await kopplung.melde(start.code, "ThinkPad", "Windows");
    expect(antwort.art).toBe("gemeldet");

    /* Vor der Zustimmung existiert KEIN Gerät. */
    expect(helfer.devices.zeilen.size).toBe(0);

    const geraet = await kopplung.bestaetige(start.id, ["system.info"]);
    expect(geraet?.name).toBe("ThinkPad");
    expect(geraet?.os).toBe("Windows");
    expect(geraet?.trustState).toBe("gekoppelt");
    expect(geraet?.fingerprint).not.toBe("");
    expect(helfer.devices.zeilen.size).toBe(1);
  });

  it("macht ohne Meldung kein Gerät — Zustimmung allein reicht nicht", async () => {
    const kopplung = new DevicePairing(helfer.db);
    const start = await kopplung.starte();
    expect(await kopplung.bestaetige(start.id)).toBeNull();
    expect(helfer.devices.zeilen.size).toBe(0);
  });

  it("verrät bei einem falschen Code nicht, wie nah er dran war", async () => {
    const kopplung = new DevicePairing(helfer.db);
    await kopplung.starte();
    const antwort = await kopplung.melde("000000", "Fremd", "Windows");
    expect(antwort.art === "unbekannt" || antwort.art === "gemeldet").toBe(true);
    if (antwort.art === "unbekannt") expect(Object.keys(antwort)).toEqual(["art"]);
  });

  it("lässt einen Code ablaufen", async () => {
    const kopplung = new DevicePairing(helfer.db);
    const jetzt = Date.now();
    const start = await kopplung.starte(jetzt);
    const spaeter = jetzt + CODE_GUELTIG_MS + 1;

    expect((await kopplung.melde(start.code, "Spät", "Windows", spaeter)).art).toBe("abgelaufen");
    expect(await kopplung.offene(spaeter)).toBeUndefined();
    expect(await kopplung.bestaetige(start.id, [], spaeter)).toBeNull();
    expect(helfer.devices.zeilen.size).toBe(0);
  });

  it("kann abgebrochen werden", async () => {
    const kopplung = new DevicePairing(helfer.db);
    const start = await kopplung.starte();
    await kopplung.brich_ab(start.id);
    expect(await kopplung.offene()).toBeUndefined();
    expect(await kopplung.bestaetige(start.id)).toBeNull();
  });
});
