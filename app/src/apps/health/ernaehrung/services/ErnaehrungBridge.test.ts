import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import { EINKAUF_A, EINKAUF_B, ZYKLUS, type EinkaufPos } from "../data/ernaehrungsplan";
import {
  neueEinkauf, geaenderteEinkauf, einkaufAufListe, eventIdFuer,
  mahlzeitenInKalender, neueKalenderTage,
} from "./ErnaehrungBridge";
import type { Tageseintrag } from "./ErnaehrungService";

/** Minimal-DB nur mit den Feldern, die die Bridge liest/schreibt. */
function leereDb(): DB {
  return { kalender: [], einkaufsliste: [], rezepte: [], kategorien: [] } as unknown as DB;
}

const tag1: Tageseintrag = { datum: "2026-07-23", tag: ZYKLUS[0], heute: true };

describe("ErnaehrungBridge", () => {
  it("legt neue Einkaufs-Zutaten an und dedupliziert nach Name", () => {
    const db = leereDb();
    einkaufAufListe(EINKAUF_A)(db);
    expect(db.einkaufsliste.length).toBe(EINKAUF_A.length);
    // erneut → keine Duplikate
    einkaufAufListe(EINKAUF_A)(db);
    expect(db.einkaufsliste.length).toBe(EINKAUF_A.length);
    expect(neueEinkauf(db, EINKAUF_A)).toHaveLength(0);
  });

  it("frischt beim Wochenwechsel A→B die Mengen eigener Plan-Einträge auf (statt still zu verwerfen)", () => {
    const db = leereDb();
    einkaufAufListe(EINKAUF_A)(db);
    // eine Zutat, die in beiden Wochen mit anderer Menge vorkommt
    const gemeinsam = EINKAUF_B.find((b) => {
      const a = EINKAUF_A.find((x) => x.name.toLowerCase() === b.name.toLowerCase());
      return a && `${a.menge} ${a.einheit}` !== `${b.menge} ${b.einheit}`;
    }) as EinkaufPos;
    expect(gemeinsam).toBeDefined();
    expect(geaenderteEinkauf(db, EINKAUF_B).length).toBeGreaterThan(0);
    einkaufAufListe(EINKAUF_B)(db);
    const item = db.einkaufsliste.find((e) => e.name.toLowerCase() === gemeinsam.name.toLowerCase());
    expect(item?.menge).toBe(`${gemeinsam.menge} ${gemeinsam.einheit}`.trim());
  });

  it("überschreibt NIE erledigte oder Nutzer-eigene Einträge", () => {
    const db = leereDb();
    const name = EINKAUF_A[0].name;
    db.einkaufsliste.push({ id: "u1", name, menge: "meins", kat: "Eigenes", done: false });
    db.einkaufsliste.push({ id: "u2", name: EINKAUF_A[1].name, menge: "fertig", kat: "🍽 Ernährung", done: true });
    einkaufAufListe(EINKAUF_A)(db);
    expect(db.einkaufsliste.find((e) => e.id === "u1")?.menge).toBe("meins"); // fremde Kategorie unberührt
    expect(db.einkaufsliste.find((e) => e.id === "u2")?.menge).toBe("fertig"); // erledigt unberührt
  });

  it("Kalender-Notiz hat keine leere Trennzeile und stabile Id ohne Doppel", () => {
    const db = leereDb();
    mahlzeitenInKalender([tag1])(db);
    const ev = db.kalender.find((e) => e.id === eventIdFuer(tag1.datum));
    expect(ev).toBeDefined();
    expect(ev!.note.split("\n").every((z) => z.trim() !== "")).toBe(true);
    expect(neueKalenderTage(db, [tag1])).toHaveLength(0);
    mahlzeitenInKalender([tag1])(db); // erneut → kein Doppel
    expect(db.kalender.filter((e) => e.id === eventIdFuer(tag1.datum))).toHaveLength(1);
  });
});
