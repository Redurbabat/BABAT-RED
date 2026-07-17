import { describe, it, expect, beforeEach } from "vitest";
import {
  sichereNotizVersion, leseNotizVersionen, notizenMitVersionen, loescheNotizVersionen,
} from "./NotizVersionenService";

/* Notiz-Versionen leben in einem eigenen localStorage-Key mit Cap 10/Notiz.
 * Tests sichern: sichern, identische Fassungen überspringen, Cap, Löschen. */

beforeEach(() => localStorage.removeItem("redOs.notizVersionen"));

describe("Notiz-Versionen", () => {
  it("sichert eine Fassung und liest sie zurück", () => {
    sichereNotizVersion("n1", "Titel", "Inhalt 1");
    const v = leseNotizVersionen("n1");
    expect(v).toHaveLength(1);
    expect(v[0].inhalt).toBe("Inhalt 1");
  });

  it("überspringt identische aufeinanderfolgende Fassungen", () => {
    sichereNotizVersion("n1", "Titel", "gleich");
    sichereNotizVersion("n1", "Titel", "gleich");
    expect(leseNotizVersionen("n1")).toHaveLength(1);
  });

  it("legt neue Fassungen vorne an (neueste zuerst)", () => {
    sichereNotizVersion("n1", "Titel", "alt");
    sichereNotizVersion("n1", "Titel", "neu");
    const v = leseNotizVersionen("n1");
    expect(v).toHaveLength(2);
    expect(v[0].inhalt).toBe("neu");
  });

  it("kappt auf 10 Versionen je Notiz", () => {
    for (let i = 0; i < 12; i++) sichereNotizVersion("n1", "Titel", `Fassung ${i}`);
    expect(leseNotizVersionen("n1")).toHaveLength(10);
  });

  it("listet Notizen mit Versionen und löscht sie", () => {
    sichereNotizVersion("n1", "Erste", "x");
    sichereNotizVersion("n2", "Zweite", "y");
    expect(notizenMitVersionen().map((e) => e.notizId).sort()).toEqual(["n1", "n2"]);
    loescheNotizVersionen("n1");
    expect(leseNotizVersionen("n1")).toEqual([]);
    expect(notizenMitVersionen().map((e) => e.notizId)).toEqual(["n2"]);
  });
});
