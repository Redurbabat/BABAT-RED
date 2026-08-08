import { afterEach, describe, expect, it } from "vitest";
import type { DB } from "./schema";
import {
  eingefrorenerWert,
  friereEin,
  taueAuf,
  tauscheEingefrorenEin,
  tauscheZurueck,
} from "./eingefroreneBereiche";

/* ============================================================
 * Eingefrorene Bereiche (Master-Audit Nr. 31).
 *
 * Die Zusage, die hier hängt: Das Original in `localStorage` bleibt Zeichen
 * für Zeichen so liegen, wie es zum Zeitpunkt der Migration war — auch wenn
 * die Liste im Arbeitsspeicher weiterwächst.
 * ============================================================ */

const log = (id: string) => ({ id, datum: "2026-08-01", uebungId: "bank", gewicht: 80, wdh: 5, saetze: 3 });

function dbMit(logs: unknown, marker = true): DB {
  return {
    ...(marker ? { migrationen: { gymLogs: "kopiert" } } : {}),
    redOs: { gym: { logs } },
  } as unknown as DB;
}

afterEach(() => taueAuf());

describe("friereEin", () => {
  it("hält den gespeicherten Stand fest", () => {
    friereEin({ redOs: { gym: { logs: [log("a")] } } });
    expect(eingefrorenerWert("gymLogs")).toEqual([log("a")]);
  });

  it("merkt sich nichts, wenn der Pfad fehlt", () => {
    friereEin({ redOs: {} });
    expect(eingefrorenerWert("gymLogs")).toBeUndefined();
  });

  it("verträgt null (frische App, kein gespeicherter Stand)", () => {
    expect(() => friereEin(null)).not.toThrow();
    expect(eingefrorenerWert("gymLogs")).toBeUndefined();
  });
});

describe("Tausch beim Serialisieren", () => {
  it("schreibt den eingefrorenen Stand, obwohl der Speicher gewachsen ist", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = dbMit([log("alt"), log("neu1"), log("neu2")]);

    const verdraengt = tauscheEingefrorenEin(db);
    const payload = JSON.parse(JSON.stringify(db));
    tauscheZurueck(db, verdraengt);

    // Auf der Platte: nur der eingefrorene Stand.
    expect(payload.redOs.gym.logs.map((l: { id: string }) => l.id)).toEqual(["alt"]);
    // Im Arbeitsspeicher: unverändert alle drei — sonst verschwänden die
    // Sätze aus der laufenden Ansicht.
    expect(db.redOs!.gym!.logs.map((l) => l.id)).toEqual(["alt", "neu1", "neu2"]);
  });

  it("lässt alles unangetastet, solange der Marker fehlt", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = dbMit([log("alt"), log("neu")], false);

    const verdraengt = tauscheEingefrorenEin(db);
    expect(verdraengt).toEqual([]);
    expect(db.redOs!.gym!.logs).toHaveLength(2);
    tauscheZurueck(db, verdraengt);
    expect(db.redOs!.gym!.logs).toHaveLength(2);
  });

  it("tauscht nichts, wenn nie eingefroren wurde", () => {
    const db = dbMit([log("neu")]);
    expect(tauscheEingefrorenEin(db)).toEqual([]);
    expect(db.redOs!.gym!.logs).toHaveLength(1);
  });

  it("stolpert nicht über einen fehlenden Pfad im Arbeitsspeicher", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = { migrationen: { gymLogs: "kopiert" } } as unknown as DB;
    expect(() => tauscheEingefrorenEin(db)).not.toThrow();
  });

  it("ist mehrfach hintereinander anwendbar (jeder Speichervorgang erneut)", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = dbMit([log("alt"), log("neu")]);
    for (let i = 0; i < 3; i++) {
      const v = tauscheEingefrorenEin(db);
      expect(JSON.parse(JSON.stringify(db)).redOs.gym.logs).toHaveLength(1);
      tauscheZurueck(db, v);
      expect(db.redOs!.gym!.logs).toHaveLength(2);
    }
  });
});
