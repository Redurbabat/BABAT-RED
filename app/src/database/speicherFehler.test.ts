import { beforeEach, describe, expect, it, vi } from "vitest";
import { beobachteSpeicherFehler, dbStore, leseSpeicherFehler } from "./store";

/* Master-Audit Nr. 29: Ein gescheiterter Speichervorgang darf nicht still
 * bleiben. Gemessen (Nr. 23): Ab ~5 MB lehnt localStorage ab — die Änderung
 * steht dann nur im Arbeitsspeicher und geht beim Neuladen verloren. */

describe("Speicherfehler wird sichtbar gemeldet", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // Zustand zurücksetzen: ein gelungener Schreibvorgang hebt die Warnung auf.
    dbStore.update((db) => { db.schnellNotiz = "zuruecksetzen"; });
  });

  it("meldet keinen Fehler, solange das Speichern gelingt", () => {
    dbStore.update((db) => { db.schnellNotiz = "geht"; });
    expect(leseSpeicherFehler()).toBeNull();
  });

  it("setzt den Fehlerzustand, wenn localStorage ablehnt", () => {
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });
    dbStore.update((db) => { db.schnellNotiz = "zu gross"; });
    const fehler = leseSpeicherFehler();
    expect(fehler).not.toBeNull();
    expect(fehler?.meldung).toContain("Quota");
  });

  it("benachrichtigt angemeldete Beobachter", () => {
    const gerufen = vi.fn();
    const ab = beobachteSpeicherFehler(gerufen);
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });
    dbStore.update((db) => { db.schnellNotiz = "auch zu gross"; });
    expect(gerufen).toHaveBeenCalled();
    ab();
  });

  it("nimmt die Warnung zurück, sobald wieder gespeichert werden kann", () => {
    const spion = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("QuotaExceededError", "QuotaExceededError");
    });
    dbStore.update((db) => { db.schnellNotiz = "fehlschlag"; });
    expect(leseSpeicherFehler()).not.toBeNull();

    spion.mockRestore(); // Speichern gelingt wieder
    dbStore.update((db) => { db.schnellNotiz = "geht wieder"; });
    expect(leseSpeicherFehler()).toBeNull();
  });
});
