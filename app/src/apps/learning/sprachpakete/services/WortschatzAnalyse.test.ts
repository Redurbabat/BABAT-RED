import { describe, it, expect } from "vitest";
import { themenUebersicht, wortschatzInfo, baueSitzungBericht } from "./WortschatzAnalyse";
import type { PaketWort, Thema } from "./SprachpaketeService";

const themen: Thema[] = [
  { key: "essen", titel: "Essen", titles: {}, woerter: { tr: [{ w: "su", ue: ["Wasser"] }, { w: "ekmek", ue: ["Brot"] }] } },
  { key: "haus", titel: "Haus", titles: {}, woerter: { tr: [{ w: "ev", ue: ["Haus"] }, { w: "yol", ue: ["Weg"] }, { w: "kapi", ue: ["Tuer"] }, { w: "cam", ue: ["Fenster"] }] } },
  { key: "leer", titel: "Nur Franzoesisch", titles: {}, woerter: { fr: [{ w: "eau", ue: ["Wasser"] }] } },
];

describe("themenUebersicht", () => {
  it("aggregiert Fortschritt und findet das schwaechste Thema", () => {
    // Essen 2/2 = 100 %, Haus 1/4 = 25 %; das fr-Thema wird uebersprungen (keine tr-Woerter).
    const u = themenUebersicht(themen, "tr", new Set(["su", "ekmek", "ev"]));
    expect(u.anzahl).toBe(2);
    expect(u.abgeschlossen).toBe(1);
    expect(u.gesamtWoerter).toBe(6);
    expect(u.gelernteWoerter).toBe(3);
    expect(u.prozent).toBe(50);
    expect(u.schwaechstes).toEqual({ titel: "Haus", prozent: 25 });
  });
  it("alles gelernt → kein schwaechstes Thema", () => {
    const u = themenUebersicht(themen, "tr", new Set(["su", "ekmek", "ev", "yol", "kapi", "cam"]));
    expect(u.abgeschlossen).toBe(2);
    expect(u.prozent).toBe(100);
    expect(u.schwaechstes).toBeNull();
  });
  it("leere Themenliste → Nullwerte", () => {
    const u = themenUebersicht([], "tr", new Set());
    expect(u.anzahl).toBe(0);
    expect(u.gesamtWoerter).toBe(0);
    expect(u.prozent).toBe(0);
    expect(u.schwaechstes).toBeNull();
  });
});

describe("wortschatzInfo", () => {
  const w: PaketWort[] = [
    { w: "su", ue: ["Wasser"], cefr: "A1", ipa: "su", bsp: { t: "Su ic", ue: "Trink Wasser" } },
    { w: "merhaba", ue: ["Hallo"], cefr: "A1" },
    { w: "ev", ue: ["Haus"] },
  ];
  it("zaehlt Beispiele, Lautschrift, Niveau und misst die Laenge", () => {
    const info = wortschatzInfo(w);
    expect(info.gesamt).toBe(3);
    expect(info.mitBeispiel).toBe(1);
    expect(info.mitIpa).toBe(1);
    expect(info.mitCefr).toBe(2);
    // Laengen 2 + 7 + 2 = 11, /3 = 3.67 → gerundet 4
    expect(info.durchschnittsLaenge).toBe(4);
    expect(info.laengstesWort).toBe("merhaba");
  });
  it("leerer Wortschatz → Nullwerte und leeres laengstes Wort", () => {
    const info = wortschatzInfo([]);
    expect(info.gesamt).toBe(0);
    expect(info.durchschnittsLaenge).toBe(0);
    expect(info.laengstesWort).toBe("");
  });
});

describe("baueSitzungBericht", () => {
  it("berechnet Quote, Note und deduplizierte Fehler", () => {
    const b = baueSitzungBericht([
      { wort: "su", richtig: true }, { wort: "ev", richtig: false },
      { wort: "ev", richtig: false }, { wort: "yol", richtig: true },
    ]);
    expect(b.gesehen).toBe(4);
    expect(b.richtig).toBe(2);
    expect(b.prozent).toBe(50);
    expect(b.fehler).toEqual(["ev"]);
    expect(b.note).toBe("Solide — dranbleiben");
    expect(b.emoji).toBe("💪");
  });
  it("volle Punktzahl → Trophaee", () => {
    const b = baueSitzungBericht([{ wort: "a", richtig: true }, { wort: "b", richtig: true }]);
    expect(b.prozent).toBe(100);
    expect(b.emoji).toBe("🏆");
    expect(b.note).toBe("Ausgezeichnet");
  });
  it("70 % → 🎉, unter 50 % → 📚", () => {
    const gut = baueSitzungBericht([
      { wort: "a", richtig: true }, { wort: "b", richtig: true }, { wort: "c", richtig: true },
      { wort: "d", richtig: true }, { wort: "e", richtig: true }, { wort: "f", richtig: true },
      { wort: "g", richtig: true }, { wort: "h", richtig: false }, { wort: "i", richtig: false }, { wort: "j", richtig: false },
    ]);
    expect(gut.prozent).toBe(70);
    expect(gut.emoji).toBe("🎉");
    const schwach = baueSitzungBericht([{ wort: "a", richtig: true }, { wort: "b", richtig: false }, { wort: "c", richtig: false }]);
    expect(schwach.prozent).toBe(33);
    expect(schwach.emoji).toBe("📚");
    expect(schwach.note).toBe("Weiter üben");
  });
  it("keine Antworten → 0 % mit Hinweis", () => {
    const b = baueSitzungBericht([]);
    expect(b.gesehen).toBe(0);
    expect(b.prozent).toBe(0);
    expect(b.fehler).toEqual([]);
    expect(b.emoji).toBe("📝");
  });
});
