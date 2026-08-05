import { describe, it, expect, beforeEach } from "vitest";
import { frageVerlauf, merkeFrage, loescheVerlauf, vorschlaege, gepinnteFragen, togglePin, antwortLog, merkeAntwort, loescheAntwortLog, gespeicherteSuchen, toggleSuche, frageDesTages } from "./ZweitgehirnVerlaufService";
import type { WissenNotiz } from "../../../../database/schema";

function n(id: string, inhalt: string): WissenNotiz {
  return { id, titel: id, inhalt, ordner: "inbox", favorit: false, vorlage: false, erstellt: "", geaendert: "" };
}

describe("Frage-Verlauf", () => {
  beforeEach(() => localStorage.clear());
  it("merkt neueste zuerst, dedupliziert, kappt bei 8", () => {
    for (let i = 0; i < 10; i++) merkeFrage(`Frage ${i}`);
    const v = frageVerlauf();
    expect(v.length).toBe(8);
    expect(v[0]).toBe("Frage 9");
    merkeFrage("Frage 5"); // Duplikat rückt nach vorn
    expect(frageVerlauf()[0]).toBe("Frage 5");
    expect(frageVerlauf().filter((x) => x === "Frage 5").length).toBe(1);
  });
  it("löschen leert den Verlauf", () => {
    merkeFrage("x"); loescheVerlauf();
    expect(frageVerlauf()).toEqual([]);
  });
});

describe("vorschlaege", () => {
  it("bildet Fragen aus den häufigsten Tags", () => {
    const notizen = [n("a", "#garten #werkzeug"), n("b", "#garten"), n("c", "#kochen")];
    const v = vorschlaege(notizen, 3);
    expect(v[0]).toContain("garten"); // häufigster Tag zuerst
    expect(v.every((s) => s.startsWith("Was habe ich über "))).toBe(true);
  });
});

describe("gepinnte Fragen", () => {
  beforeEach(() => localStorage.clear());
  it("pinnt an, dedupliziert, löst wieder", () => {
    expect(gepinnteFragen()).toEqual([]);
    togglePin("Wichtige Frage?");
    expect(gepinnteFragen()).toContain("Wichtige Frage?");
    togglePin("Wichtige Frage?"); // dasselbe → lösen
    expect(gepinnteFragen()).not.toContain("Wichtige Frage?");
  });
  it("neueste zuerst", () => {
    togglePin("A"); togglePin("B");
    expect(gepinnteFragen()[0]).toBe("B");
  });
});

describe("Antwort-Log", () => {
  beforeEach(() => localStorage.clear());
  it("merkt beantwortete Fragen mit gekürztem Auszug, Zitatmarken raus", () => {
    merkeAntwort("Was ist X?", "X ist [1] eine Sache.", "ki");
    const log = antwortLog();
    expect(log[0].frage).toBe("Was ist X?");
    expect(log[0].auszug).toBe("X ist  eine Sache.");
    expect(log[0].modus).toBe("ki");
  });
  it("dedupliziert nach Frage, neueste zuerst, löschbar", () => {
    merkeAntwort("A", "a1", "ki");
    merkeAntwort("B", "b1", "ki");
    merkeAntwort("A", "a2", "ki"); // rückt nach vorn, kein Duplikat
    expect(antwortLog().map((e) => e.frage)).toEqual(["A", "B"]);
    loescheAntwortLog();
    expect(antwortLog()).toEqual([]);
  });
});

describe("frageDesTages", () => {
  it("deterministisch pro Tagesindex, aus einem Tag gebildet", () => {
    const notizen = [n("a", "#garten"), n("b", "#kochen")];
    const f0 = frageDesTages(notizen, 0);
    expect(f0).toBe(frageDesTages(notizen, 0)); // deterministisch
    expect(f0).toMatch(/garten|kochen/);
  });
  it("ohne Tags → null", () => {
    expect(frageDesTages([n("a", "kein tag")], 0)).toBeNull();
  });
});

describe("gespeicherte Suchen", () => {
  beforeEach(() => localStorage.clear());
  it("speichert/entfernt (Toggle), neueste zuerst", () => {
    expect(gespeicherteSuchen()).toEqual([]);
    toggleSuche("tag:idee");
    toggleSuche("ordner:projects");
    expect(gespeicherteSuchen()[0]).toBe("ordner:projects");
    toggleSuche("tag:idee"); // entfernen
    expect(gespeicherteSuchen()).toEqual(["ordner:projects"]);
  });
});
