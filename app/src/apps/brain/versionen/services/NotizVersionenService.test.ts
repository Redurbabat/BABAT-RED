import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  sichereNotizVersion, leseNotizVersionen, notizenMitVersionen, loescheNotizVersionen,
} from "./NotizVersionenService";

/* Notiz-Versionen leben in einem eigenen localStorage-Key mit Cap 10/Notiz.
 * Tests sichern: sichern, identische Fassungen überspringen, Cap, Löschen. */

beforeEach(() => localStorage.removeItem("redOs.notizVersionen"));
afterEach(() => vi.useRealTimers());

/* Die 5-Minuten-Drossel fasst eine Schreibsitzung zu EINER Version zusammen
 * (die erste — sie hält den Stand VOR der Sitzung fest). Tests, die mehrere
 * Versionen brauchen, springen deshalb mit Fake-Timern über die Drossel. */
const spaeter = (min: number) => {
  vi.useFakeTimers();
  vi.setSystemTime(Date.now() + min * 60_000);
};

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
    spaeter(6);
    sichereNotizVersion("n1", "Titel", "neu");
    const v = leseNotizVersionen("n1");
    expect(v).toHaveLength(2);
    expect(v[0].inhalt).toBe("neu");
  });

  it("drosselt innerhalb einer Schreibsitzung auf die erste Version (5 min)", () => {
    sichereNotizVersion("n1", "Titel", "Sitzungs-Start");
    sichereNotizVersion("n1", "Titel", "Sitzungs-Start + 1 Zeichen");
    sichereNotizVersion("n1", "Titel", "Sitzungs-Start + 2 Zeichen");
    const v = leseNotizVersionen("n1");
    expect(v).toHaveLength(1);
    expect(v[0].inhalt).toBe("Sitzungs-Start");
  });

  it("kappt auf 10 Versionen je Notiz", () => {
    for (let i = 0; i < 12; i++) { sichereNotizVersion("n1", "Titel", `Fassung ${i}`); spaeter(6 * (i + 1)); }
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
