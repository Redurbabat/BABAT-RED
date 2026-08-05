import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import {
  leseBuecher,
  setzeLesePosition,
  loescheBuch,
  schlageWortNach,
} from "./LexisReaderService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LexisBuch, LexisWort } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* 📖 RED Lexis Reader — Unit-Tests.
 * Getestet werden die reinen Sichten + Mutatoren gegen eine frische
 * createDefaultDB() mit in-place gesetztem lexis-State:
 *   - leseBuecher (Sprachfilter, Leer-/undefined-Fall)
 *   - setzeLesePosition (Position/zuletztGelesen/abgeschlossen; unbekannte id = No-Op)
 *   - loescheBuch (Filter der Bücher-Liste; unbekannte id / fehlende Liste = No-Op)
 *   - schlageWortNach (Trim + case-/NFC-insensitives Matching gegen EIGENE Wörter;
 *     null-Fall, weil das Basis-Lexikon (fetch/IndexedDB) im Test NICHT geladen ist)
 *
 * Bewusst NICHT getestet: leseBuchText/importiereBuch — async gegen
 * IndexedDB/File/ZIP, im Node-/happy-dom-Umfeld nicht sinnvoll deterministisch.
 *
 * happy-dom stellt kein indexedDB bereit. loescheBuch feuert intern ein
 * fire-and-forget loescheText() gegen IndexedDB; damit daraus kein unhandled
 * rejection wird, installiert dieser Test einen minimalen resolvenden
 * indexedDB-Stub (nur hier, keine Produktivdatei geändert). */

/* ---- minimaler IndexedDB-Stub (resolvt sauber, damit keine Rejection) ---- */
type FakeReq = {
  result?: unknown;
  onsuccess: (() => void) | null;
  onerror: (() => void) | null;
  onupgradeneeded: (() => void) | null;
};
function fakeReq(result?: unknown): FakeReq {
  const req: FakeReq = { result, onsuccess: null, onerror: null, onupgradeneeded: null };
  queueMicrotask(() => { req.onsuccess?.(); });
  return req;
}
const fakeStore = {
  put: () => fakeReq(undefined),
  get: () => fakeReq(undefined),
  delete: () => fakeReq(undefined),
};
const fakeDbObj = {
  objectStoreNames: { contains: () => true },
  createObjectStore: () => fakeStore,
  transaction: () => ({ objectStore: () => fakeStore }),
};
const fakeIndexedDB = {
  open: () => fakeReq(fakeDbObj),
};

beforeAll(() => {
  globalThis.indexedDB = fakeIndexedDB as unknown as IDBFactory;
});
beforeEach(() => localStorage.clear());

/* ---- Fixtures ---- */
function mkBuch(over: Partial<LexisBuch> = {}): LexisBuch {
  return {
    id: "b1",
    titel: "Titel",
    format: "txt",
    sprache: "kurmanci",
    hinzugefuegt: "2026-01-01T00:00:00.000Z",
    woerterGesamt: 10,
    position: 0,
    ...over,
  };
}

function mkWort(over: Partial<LexisWort> = {}): LexisWort {
  return {
    id: "w1", wort: "av", uebers: "Wasser", art: "substantiv", niveau: "A1",
    thema: "Natur", bsp: "", bspUebers: "", favorit: false, notiz: "",
    quelle: "eigen", ...over,
  };
}

/** Frische DB mit in-place gesetztem lexis-State. */
function neueDb(opts: { buecher?: LexisBuch[]; woerter?: LexisWort[]; code?: string } = {}): DB {
  const db = createDefaultDB();
  const code = opts.code ?? "kurmanci";
  ros(db).lexis = {
    aktiv: code,
    tagesziel: 10,
    sprachen: opts.woerter
      ? { [code]: { code, woerter: opts.woerter, streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] } }
      : {},
    ...(opts.buecher ? { buecher: opts.buecher } : {}),
  };
  return db;
}

/* ============================================================ */
describe("leseBuecher", () => {
  it("leere Bibliothek ergibt eine leere Liste", () => {
    const db = neueDb({ buecher: [] });
    expect(leseBuecher(db)).toEqual([]);
  });

  it("fehlendes buecher-Feld ergibt eine leere Liste", () => {
    const db = neueDb(); // lexis ohne buecher-Feld
    expect(leseBuecher(db)).toEqual([]);
    expect(leseBuecher(db, "kurmanci")).toEqual([]);
  });

  it("ohne Sprachfilter kommen alle Bücher zurück", () => {
    const buecher = [
      mkBuch({ id: "a", sprache: "kurmanci" }),
      mkBuch({ id: "b", sprache: "deutsch" }),
      mkBuch({ id: "c", sprache: "kurmanci" }),
    ];
    const db = neueDb({ buecher });
    expect(leseBuecher(db).map((b) => b.id)).toEqual(["a", "b", "c"]);
  });

  it("filtert nach Sprache", () => {
    const buecher = [
      mkBuch({ id: "a", sprache: "kurmanci" }),
      mkBuch({ id: "b", sprache: "deutsch" }),
      mkBuch({ id: "c", sprache: "kurmanci" }),
    ];
    const db = neueDb({ buecher });
    expect(leseBuecher(db, "kurmanci").map((b) => b.id)).toEqual(["a", "c"]);
    expect(leseBuecher(db, "deutsch").map((b) => b.id)).toEqual(["b"]);
    expect(leseBuecher(db, "gibtsnicht")).toEqual([]);
  });
});

/* ============================================================ */
describe("setzeLesePosition (Mutator)", () => {
  it("setzt Position und zuletztGelesen", () => {
    const buch = mkBuch({ woerterGesamt: 10, position: 0 });
    const db = neueDb({ buecher: [buch] });
    setzeLesePosition("b1", 5)(db);
    expect(buch.position).toBe(5);
    expect(typeof buch.zuletztGelesen).toBe("string");
    expect((buch.zuletztGelesen ?? "").length).toBeGreaterThan(0);
    expect(buch.abgeschlossen).toBeUndefined(); // 5 >= 9 ist falsch
  });

  it("markiert abgeschlossen ab position >= woerterGesamt - 1", () => {
    const buch = mkBuch({ woerterGesamt: 10, position: 0 });
    const db = neueDb({ buecher: [buch] });
    setzeLesePosition("b1", 9)(db);
    expect(buch.position).toBe(9);
    expect(buch.abgeschlossen).toBe(true);
  });

  it("markiert abgeschlossen auch bei nur einem Wort (woerterGesamt 1, position 0)", () => {
    const buch = mkBuch({ woerterGesamt: 1, position: 0 });
    const db = neueDb({ buecher: [buch] });
    setzeLesePosition("b1", 0)(db);
    expect(buch.abgeschlossen).toBe(true);
  });

  it("markiert NICHT abgeschlossen, wenn woerterGesamt 0 ist", () => {
    const buch = mkBuch({ woerterGesamt: 0, position: 0 });
    const db = neueDb({ buecher: [buch] });
    setzeLesePosition("b1", 5)(db);
    expect(buch.position).toBe(5);
    expect(buch.abgeschlossen).toBeUndefined();
  });

  it("unbekannte Buch-id ist ein No-Op (wirft nicht, ändert nichts)", () => {
    const buch = mkBuch({ position: 3 });
    const db = neueDb({ buecher: [buch] });
    expect(() => setzeLesePosition("gibt-es-nicht", 7)(db)).not.toThrow();
    expect(buch.position).toBe(3);
    expect(buch.zuletztGelesen).toBeUndefined();
  });
});

/* ============================================================ */
describe("loescheBuch (Mutator)", () => {
  it("entfernt genau das genannte Buch aus der Liste", () => {
    const db = neueDb({ buecher: [mkBuch({ id: "b1" }), mkBuch({ id: "b2" })] });
    loescheBuch("b1")(db);
    expect(leseBuecher(db).map((b) => b.id)).toEqual(["b2"]);
  });

  it("unbekannte Buch-id lässt die Liste unverändert (wirft nicht)", () => {
    const db = neueDb({ buecher: [mkBuch({ id: "b1" }), mkBuch({ id: "b2" })] });
    expect(() => loescheBuch("nope")(db)).not.toThrow();
    expect(leseBuecher(db).map((b) => b.id)).toEqual(["b1", "b2"]);
  });

  it("fehlendes buecher-Feld ist ein No-Op (wirft nicht)", () => {
    const db = neueDb(); // ohne buecher
    expect(() => loescheBuch("b1")(db)).not.toThrow();
    expect(leseBuecher(db)).toEqual([]);
  });
});

/* ============================================================ */
describe("schlageWortNach", () => {
  it("leeres oder reines Whitespace-Wort ergibt null", () => {
    const db = neueDb({ woerter: [mkWort()] });
    expect(schlageWortNach(db, "", "kurmanci")).toBeNull();
    expect(schlageWortNach(db, "   ", "kurmanci")).toBeNull();
  });

  it("findet ein eigenes Wort (Quelle eigen)", () => {
    const db = neueDb({ woerter: [mkWort({ wort: "av", uebers: "Wasser" })] });
    expect(schlageWortNach(db, "av", "kurmanci")).toEqual({
      quelle: "eigen", wort: "av", uebers: "Wasser",
    });
  });

  it("matcht trim- und gross-/kleinschreibungsunabhängig", () => {
    const db = neueDb({ woerter: [mkWort({ wort: "av", uebers: "Wasser" })] });
    expect(schlageWortNach(db, "  AV  ", "kurmanci")).toEqual({
      quelle: "eigen", wort: "av", uebers: "Wasser",
    });
  });

  it("ohne Treffer und ohne geladenes Basis-Lexikon ergibt null", () => {
    const db = neueDb({ woerter: [mkWort({ wort: "av" })] });
    expect(schlageWortNach(db, "unbekannt", "kurmanci")).toBeNull();
  });

  it("unbekannte Sprache liefert keine eigenen Treffer und ergibt null", () => {
    const db = neueDb({ woerter: [mkWort({ wort: "av" })] });
    expect(schlageWortNach(db, "av", "gibtsnicht")).toBeNull();
  });
});
