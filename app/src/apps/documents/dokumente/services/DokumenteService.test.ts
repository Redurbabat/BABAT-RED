import { describe, expect, it } from "vitest";
import type { DB, DokumentMeta } from "../../../../database/schema";
import { istKopiert } from "../../../../database/migrationRunner";
import {
  DOKUMENTE_BEREICH,
  dokumenteMigration,
  filterDokumente,
  alleTags,
  formatSize,
  parseTags,
  dokumenteStatistik,
  neueDokumentMeta,
  vorschauArt,
  tagHaeufigkeit,
} from "./DokumenteService";

/* Erste Testabdeckung für den DokumenteService (war ungetestet). Deckt die
 * reinen Funktionen ab — Suche/Filter, Tags, Formatierung, Kennzahlen. */
function doc(over: Partial<DokumentMeta>): DokumentMeta {
  return { id: "x", name: "Datei", mime: "application/pdf", size: 100, tags: [], notiz: "", datum: "2026-07-31", ...over };
}

describe("DokumenteService", () => {
  describe("filterDokumente", () => {
    const docs = [
      doc({ id: "1", name: "Rechnung Migros", tags: ["rechnung"], notiz: "Januar" }),
      doc({ id: "2", name: "Lohn 2026", tags: ["lohn", "2026"], notiz: "" }),
      doc({ id: "3", name: "Foto", tags: [], notiz: "Urlaub" }),
    ];
    it("gibt ohne Suche/Tag alle zurück", () => {
      expect(filterDokumente(docs, "", null)).toHaveLength(3);
    });
    it("sucht im Namen (case-insensitiv)", () => {
      expect(filterDokumente(docs, "MIGROS", null).map((d) => d.id)).toEqual(["1"]);
    });
    it("sucht in der Notiz", () => {
      expect(filterDokumente(docs, "urlaub", null).map((d) => d.id)).toEqual(["3"]);
    });
    it("sucht in Tags", () => {
      expect(filterDokumente(docs, "lohn", null).map((d) => d.id)).toEqual(["2"]);
    });
    it("filtert nach Tag", () => {
      expect(filterDokumente(docs, "", "2026").map((d) => d.id)).toEqual(["2"]);
    });
    it("kombiniert Tag und Suche", () => {
      expect(filterDokumente(docs, "lohn", "2026").map((d) => d.id)).toEqual(["2"]);
      expect(filterDokumente(docs, "xxx", "2026")).toHaveLength(0);
    });
  });

  it("alleTags: eindeutig und sortiert", () => {
    expect(alleTags([doc({ tags: ["b", "a"] }), doc({ tags: ["a", "c"] })])).toEqual(["a", "b", "c"]);
    expect(alleTags([])).toEqual([]);
  });

  it("formatSize: B / KB / MB", () => {
    expect(formatSize(512)).toBe("512 B");
    expect(formatSize(2048)).toBe("2 KB");
    expect(formatSize(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  it("parseTags: trennt, trimmt, begrenzt auf 10", () => {
    expect(parseTags("a, b ; c")).toEqual(["a", "b", "c"]);
    expect(parseTags("")).toEqual([]);
    expect(parseTags(Array.from({ length: 15 }, (_, i) => `t${i}`).join(","))).toHaveLength(10);
  });

  describe("dokumenteStatistik", () => {
    it("leer → Nullwerte", () => {
      expect(dokumenteStatistik([])).toEqual({ anzahl: 0, gesamtGroesse: 0, tagAnzahl: 0, groesste: null });
    });
    it("summiert Größe, zählt Tags, findet die größte Datei", () => {
      const s = dokumenteStatistik([
        doc({ id: "1", size: 100, tags: ["a"] }),
        doc({ id: "2", size: 900, tags: ["a", "b"] }),
      ]);
      expect(s.anzahl).toBe(2);
      expect(s.gesamtGroesse).toBe(1000);
      expect(s.tagAnzahl).toBe(2);
      expect(s.groesste?.id).toBe("2");
    });
  });

  it("tagHaeufigkeit: zählt und sortiert (Anzahl desc, dann Name)", () => {
    const docs = [doc({ tags: ["a", "b"] }), doc({ tags: ["a"] }), doc({ tags: ["c", "a"] })];
    expect(tagHaeufigkeit(docs)).toEqual([
      { tag: "a", anzahl: 3 },
      { tag: "b", anzahl: 1 },
      { tag: "c", anzahl: 1 },
    ]);
    expect(tagHaeufigkeit([])).toEqual([]);
  });

  it("vorschauArt: pdf/bild/text/download nach MIME", () => {
    expect(vorschauArt("application/pdf")).toBe("pdf");
    expect(vorschauArt("image/png")).toBe("bild");
    expect(vorschauArt("image/jpeg")).toBe("bild");
    expect(vorschauArt("text/plain")).toBe("text");
    expect(vorschauArt("application/json")).toBe("text");
    expect(vorschauArt("application/octet-stream")).toBe("download");
    expect(vorschauArt("application/zip")).toBe("download");
  });

  it("neueDokumentMeta: Felder gesetzt, id eindeutig", () => {
    const a = neueDokumentMeta("x.pdf", "application/pdf", 5, ["t"], "n");
    const b = neueDokumentMeta("y.pdf", "application/pdf", 6, [], "");
    expect(a.name).toBe("x.pdf");
    expect(a.tags).toEqual(["t"]);
    expect(a.size).toBe(5);
    expect(a.id).not.toBe(b.id);
  });
});

describe("Migrations-Verdrahtung (Master-Audit Nr. 30)", () => {
  const meta = (id: string): DokumentMeta =>
    ({ id, name: `${id}.pdf`, mime: "application/pdf", size: 1, tags: [], notiz: "", datum: "2026-08-04" });

  it("liest die Metadaten aus db.dokumente und nutzt deren Id", () => {
    const auftrag = dokumenteMigration();
    const db = { dokumente: [meta("a"), meta("b")] } as unknown as DB;
    expect(auftrag.name).toBe(DOKUMENTE_BEREICH);
    expect(auftrag.lesen(db).map(auftrag.idVon)).toEqual(["a", "b"]);
  });

  it("kommt mit einer Datenbank ohne Dokumente-Feld zurecht", () => {
    // Alte Staende haben das Feld nicht — ein Absturz waere hier der Anfang
    // eines abgebrochenen Laufs statt eines uebersprungenen.
    expect(dokumenteMigration().lesen({} as unknown as DB)).toEqual([]);
  });

  it("ohne Marker ist localStorage massgeblich, mit Marker IndexedDB", () => {
    expect(istKopiert({} as unknown as DB, DOKUMENTE_BEREICH)).toBe(false);
    expect(istKopiert({ migrationen: {} } as unknown as DB, DOKUMENTE_BEREICH)).toBe(false);
    expect(istKopiert({ migrationen: { dokumente: "kopiert" } } as unknown as DB, DOKUMENTE_BEREICH)).toBe(true);
  });
});
