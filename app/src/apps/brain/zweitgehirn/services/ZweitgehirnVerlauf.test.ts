import { describe, it, expect, beforeEach } from "vitest";
import { frageVerlauf, merkeFrage, loescheVerlauf, vorschlaege, gepinnteFragen, togglePin } from "./ZweitgehirnVerlaufService";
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
