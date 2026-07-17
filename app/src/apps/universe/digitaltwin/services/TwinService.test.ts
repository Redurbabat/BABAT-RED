import { describe, it, expect } from "vitest";
import { leseTwin, addTwinObjekt, loescheTwinObjekt, setzeTwinInfo, toggleTwinVerknuepfung } from "./TwinService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB } from "../../../../database/schema";

/* RED Digital Twin: selbstheilender Sub-State mit deterministischer Objekt-
 * Streuung (kein Math.random). Tests sichern die Mutatoren. */

const db = (): DB => createDefaultDB();

describe("Digital-Twin-Objekte", () => {
  it("startet leer und legt ein Objekt mit deterministischer Position an", () => {
    const d = db();
    expect(leseTwin(d).objekte).toEqual([]);
    addTwinObjekt("Auto", "🚗", "fahrzeug")(d);
    const objekte = leseTwin(d).objekte;
    expect(objekte).toHaveLength(1);
    expect(objekte[0]).toMatchObject({ label: "Auto", icon: "🚗", kategorie: "fahrzeug" });
    expect(Number.isFinite(objekte[0].x) && Number.isFinite(objekte[0].y) && Number.isFinite(objekte[0].z)).toBe(true);
  });

  it("streut mehrere Objekte auf unterschiedliche Positionen", () => {
    const d = db();
    addTwinObjekt("A", "🅰", "x")(d);
    addTwinObjekt("B", "🅱", "x")(d);
    const [a, b] = leseTwin(d).objekte;
    expect(a.x !== b.x || a.z !== b.z).toBe(true);
  });

  it("setzt Info, schaltet Verknüpfung um und löscht", () => {
    const d = db();
    addTwinObjekt("Objekt", "⭐", "k")(d);
    const id = leseTwin(d).objekte[0].id;
    setzeTwinInfo(id, "Notiz dazu")(d);
    toggleTwinVerknuepfung(id)(d);
    let o = leseTwin(d).objekte[0];
    expect(o.info).toBe("Notiz dazu");
    expect(o.verknuepft).toBe(true);
    loescheTwinObjekt(id)(d);
    expect(leseTwin(d).objekte).toEqual([]);
  });
});
