import { describe, it, expect } from "vitest";
import { autoKarten } from "./AutoKartenService";
import { ros } from "../../brain/wissen/services/WissenService";
import { createDefaultDB, type DB, type WissenNotiz } from "../../../database/schema";

let seq = 0;
function notiz(titel: string, inhalt: string, extra: Partial<WissenNotiz> = {}): WissenNotiz {
  return { id: "n" + seq++, titel, inhalt, ordner: "inbox", favorit: false, vorlage: false, erstellt: "", geaendert: "", ...extra };
}
function mitNotizen(notizen: WissenNotiz[]): DB {
  const db = createDefaultDB();
  ros(db).notizen = notizen; // ros() heilt den redOs-Slice selbst
  return db;
}

const HEADING = "## Ohmsches Gesetz\nDas Gesetz verbindet Spannung, Strom und Widerstand.";

describe("autoKarten", () => {
  it("erzeugt Karten aus Überschriften", () => {
    const out = autoKarten(mitNotizen([notiz("Physik", HEADING)]));
    expect(out.length).toBe(1);
    expect(out[0].karten.some((k) => k.front === "Was bedeutet: Ohmsches Gesetz?")).toBe(true);
  });

  it("überspringt Vorlagen und Archiv", () => {
    const db = mitNotizen([
      notiz("Physik", HEADING),
      notiz("Vorlage", "## Test\nDies ist eine Vorlagen-Notiz mit genug Text.", { vorlage: true }),
      notiz("Alt", "## Alt\nEine archivierte Notiz mit ausreichend Inhalt.", { ordner: "archive" }),
    ]);
    expect(autoKarten(db).length).toBe(1);
  });

  it("dedupliziert gegen vorhandene Karteikarten", () => {
    const db = mitNotizen([notiz("Physik", HEADING)]);
    db.flashcards = [{ id: "c1", fachId: "f", front: "Was bedeutet: Ohmsches Gesetz?", back: "egal" }];
    expect(autoKarten(db).length).toBe(0); // einzige Karte ist ein Duplikat
  });

  it("leere Notizliste → []", () => {
    expect(autoKarten(mitNotizen([]))).toEqual([]);
  });
});
