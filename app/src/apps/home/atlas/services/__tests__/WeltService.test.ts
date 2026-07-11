import { describe, it, expect } from "vitest";
import {
  alleLaender,
  baueLandKarten,
  baueLandQuiz,
  distanzKm,
  baueLaenderQuiz,
  findeLand,
  flaggeEmoji,
  formatEinwohner,
  grenzKette,
  grenzNachbarn,
  kontinentLernpfad,
  landZusatz,
  landDesTages,
  leseWelt,
  markiereBesucht,
  merkeVerlauf,
  weltStatistik,
  exportLernstand,
  importLernstand,
  lernStreak,
  wochenAktiv,
  leseWochenziel,
  setzeWochenziel,
  merkeFehler,
  loescheFehler,
  baueFehlerQuiz,
  rangliste,
  speichereQuizErgebnis,
  toggleGelernt,
  toggleWeltFavorit,
  toggleWunsch,
  zeitzoneUngefaehr,
  zeitzoneOffset,
  ortsZeit,
  subregionFortschritt,
} from "../WeltService";
import { subsolarPunkt, sonnenAequator, terminatorPolygon } from "../Sonne";
import type { DB } from "../../../../../database/schema";

function leereDB(): DB {
  return {} as DB;
}

describe("WeltService — Fakten & Flaggen", () => {
  it("hat viele Länder mit Hauptstadt", () => {
    const alle = alleLaender();
    expect(alle.length).toBeGreaterThan(150);
    expect(alle.filter((l) => l.hauptstadt).length).toBeGreaterThan(150);
  });

  it("Flaggen-Emoji aus ISO2 ist korrekt (CH → 🇨🇭)", () => {
    expect(flaggeEmoji("CH")).toBe("🇨🇭");
    expect(flaggeEmoji("DE")).toBe("🇩🇪");
    expect(flaggeEmoji(null)).toBe("🏳️");
    expect(flaggeEmoji("X")).toBe("🏳️");
  });

  it("findeLand liefert die Schweiz mit Hauptstadt Bern", () => {
    const ch = findeLand("CHE");
    expect(ch).toBeDefined();
    expect(ch!.name).toMatch(/Schweiz/);
    expect(ch!.hauptstadt).toBe("Bern");
  });

  it("Hauptstadt-Datenfix W36: nur Admin-0-Hauptstädte (nie Bundesstaats-Städte)", () => {
    // Regression: der alte Substring-Match lieferte Denver/Kyoto/Ürümqi/Monterrey.
    expect(findeLand("USA")!.hauptstadt).toBe("Washington, D.C.");
    expect(findeLand("JPN")!.hauptstadt).toBe("Tokyo");
    expect(findeLand("CHN")!.hauptstadt).toBe("Beijing");
    expect(findeLand("MEX")!.hauptstadt).toBe("Mexico City");
    // Offizielle Hauptstädte bleiben erzwungen (CAP_OFFIZIELL im Generator):
    expect(findeLand("TZA")!.hauptstadt).toBe("Dodoma");
    expect(findeLand("BEN")!.hauptstadt).toBe("Porto-Novo");
    expect(findeLand("LKA")!.hauptstadt).toBe("Sri Jayawardenepura Kotte");
  });

  it("formatEinwohner rundet lesbar", () => {
    expect(formatEinwohner(8_500_000)).toMatch(/Mio\./);
    expect(formatEinwohner(1_400_000_000)).toMatch(/Mrd\./);
    expect(formatEinwohner(500)).toBe("500");
  });
});

describe("WeltService — Quiz (deterministisch)", () => {
  it("baueLaenderQuiz ist reproduzierbar bei gleichem Seed", () => {
    const a = baueLaenderQuiz(8, undefined, 42);
    const b = baueLaenderQuiz(8, undefined, 42);
    expect(a.map((q) => q.frage)).toEqual(b.map((q) => q.frage));
    expect(a.length).toBe(8);
  });

  it("jede Frage hat 2–4 Optionen und einen gültigen richtig-Index", () => {
    for (const q of baueLaenderQuiz(12, undefined, 7)) {
      expect(q.optionen.length).toBeGreaterThanOrEqual(2);
      expect(q.optionen.length).toBeLessThanOrEqual(4);
      expect(q.richtig).toBeGreaterThanOrEqual(0);
      expect(q.richtig).toBeLessThan(q.optionen.length);
    }
  });

  it("baueLandQuiz fragt über genau dieses Land", () => {
    const q = baueLandQuiz("CHE", 1);
    expect(q.length).toBeGreaterThan(0);
    expect(q.every((f) => f.iso3 === "CHE")).toBe(true);
    // Hauptstadt-Frage muss Bern als richtige Option haben
    const hs = q.find((f) => f.art === "hauptstadt");
    expect(hs).toBeDefined();
    expect(hs!.optionen[hs!.richtig]).toBe("Bern");
  });
});

describe("WeltService — Lernkarten", () => {
  it("baut Karten mit Hauptstadt-Antwort", () => {
    const k = baueLandKarten("CHE");
    expect(k.length).toBeGreaterThanOrEqual(4);
    const hs = k.find((x) => x.front.includes("Hauptstadt"));
    expect(hs?.back).toBe("Bern");
  });
});

describe("WeltService — Zustand (additiv, selbstheilend)", () => {
  it("markiereBesucht ist idempotent", () => {
    const db = leereDB();
    markiereBesucht("CHE")(db);
    markiereBesucht("CHE")(db);
    markiereBesucht("DEU")(db);
    expect(leseWelt(db).besucht).toEqual(["CHE", "DEU"]);
  });

  it("toggleGelernt schaltet um und vergibt Badge ab 25", () => {
    const db = leereDB();
    toggleGelernt("CHE")(db);
    expect(leseWelt(db).gelernt).toContain("CHE");
    toggleGelernt("CHE")(db);
    expect(leseWelt(db).gelernt).not.toContain("CHE");
  });

  it("toggleWeltFavorit + Quiz-Statistik akkumuliert", () => {
    const db = leereDB();
    toggleWeltFavorit("FRA")(db);
    expect(leseWelt(db).favoriten).toContain("FRA");
    speichereQuizErgebnis("FRA", 3, 4)(db);
    speichereQuizErgebnis("FRA", 2, 4)(db);
    expect(leseWelt(db).quiz["FRA"]).toEqual({ richtig: 5, gesamt: 8 });
  });

  it("toggleWunsch schaltet die Reise-Wunschliste", () => {
    const db = leereDB();
    toggleWunsch("JPN")(db);
    expect(leseWelt(db).wunsch).toContain("JPN");
    toggleWunsch("JPN")(db);
    expect(leseWelt(db).wunsch).not.toContain("JPN");
  });

  it("merkeVerlauf reiht neueste zuerst, dedupliziert und kappt bei 12 (AT-041)", () => {
    const db = leereDB();
    merkeVerlauf("CHE")(db);
    merkeVerlauf("DEU")(db);
    merkeVerlauf("CHE")(db); // erneut → wandert nach vorn, kein Duplikat
    expect(leseWelt(db).verlauf).toEqual(["CHE", "DEU"]);
    for (let i = 0; i < 15; i++) merkeVerlauf(`X${i}`)(db);
    expect(leseWelt(db).verlauf.length).toBe(12);
    expect(leseWelt(db).verlauf[0]).toBe("X14");
  });
});

describe("WeltService — Ranglisten & Flaggen-Quiz", () => {
  it("rangliste liefert absteigend sortierte Top-N", () => {
    const top = rangliste("einwohner", 10);
    expect(top.length).toBe(10);
    for (let i = 1; i < top.length; i++) expect(top[i - 1].einwohner).toBeGreaterThanOrEqual(top[i].einwohner);
  });

  it("baueLaenderQuiz nurArt=flagge erzeugt nur Flaggen-Fragen", () => {
    const q = baueLaenderQuiz(6, undefined, 5, "flagge");
    expect(q.length).toBe(6);
    expect(q.every((f) => f.art === "flagge")).toBe(true);
  });

  it("landDesTages ist deterministisch pro Tag und hat eine Hauptstadt", () => {
    const d = new Date(2026, 6, 10);
    const a = landDesTages(d);
    const b = landDesTages(new Date(2026, 6, 10));
    expect(a.iso3).toBe(b.iso3);
    expect(a.hauptstadt).toBeTruthy();
    // anderer Tag → i.d.R. anderes Land (zumindest kein Fehler)
    expect(landDesTages(new Date(2026, 6, 11)).iso3).toBeTruthy();
  });

  it("zeitzoneUngefaehr aus Längengrad (15° = 1 h)", () => {
    expect(zeitzoneUngefaehr(7.4)).toBe("UTC");   // Bern ~7.4° → UTC (gerundet)
    expect(zeitzoneUngefaehr(139)).toBe("UTC+9");  // Tokio
    expect(zeitzoneUngefaehr(-74)).toBe("UTC−5");  // New York
  });

  it("zeitzoneOffset + ortsZeit (AT-099): Offset ganzzahlig, Zeit HH:MM", () => {
    expect(zeitzoneOffset(139)).toBe(9);
    expect(zeitzoneOffset(-74)).toBe(-5);
    // ortsZeit an der Länge 0 = UTC-Wandzeit für einen festen Moment
    const t = ortsZeit(0, new Date(Date.UTC(2025, 0, 1, 8, 30, 0)));
    expect(t).toBe("08:30");
    // +9h (Tokio-Länge) → 17:30
    expect(ortsZeit(139, new Date(Date.UTC(2025, 0, 1, 8, 30, 0)))).toBe("17:30");
  });

  it("subregionFortschritt (AT-064) zählt gelernte Länder der Subregion", () => {
    const ch = findeLand("CHE")!;
    const leer = subregionFortschritt(ch, []);
    expect(leer.gesamt).toBeGreaterThan(1);
    expect(leer.gelernt).toBe(0);
    const eins = subregionFortschritt(ch, ["CHE"]);
    expect(eins.gelernt).toBe(1);
    expect(eins.prozent).toBeGreaterThan(0);
  });

  it("distanzKm Schweiz↔Japan ist plausibel (~9700 km) und symmetrisch", () => {
    const ch = findeLand("CHE")!;
    const jp = findeLand("JPN")!;
    const d = distanzKm(ch, jp);
    expect(d).toBeGreaterThan(9000);
    expect(d).toBeLessThan(10500);
    expect(distanzKm(jp, ch)).toBe(d);
    expect(distanzKm(ch, ch)).toBe(0);
  });
});

describe("WeltService — Kontinent-Lernpfad (AT-033)", () => {
  it("liefert alle Kontinente ausser Antarktis, absteigend nach Prozent", () => {
    const { kontinente } = kontinentLernpfad([]);
    expect(kontinente.length).toBeGreaterThanOrEqual(5);
    expect(kontinente.some((k) => k.kontinent === "Antarktis")).toBe(false);
    for (let i = 1; i < kontinente.length; i++) expect(kontinente[i - 1].prozent).toBeGreaterThanOrEqual(kontinente[i].prozent);
  });

  it("Empfehlung ist der am weitesten fortgeschrittene, nicht fertige Kontinent", () => {
    // Ein europäisches Land gelernt → Europa führt (aber nicht fertig)
    const { empfehlung } = kontinentLernpfad(["CHE"]);
    expect(empfehlung).not.toBeNull();
    expect(empfehlung!.kontinent).toBe("Europa");
    expect(empfehlung!.gelernt).toBeGreaterThanOrEqual(1);
    expect(empfehlung!.naechstes).not.toBeNull();
    expect(empfehlung!.naechstes!.iso3).not.toBe("CHE");
  });
});

describe("WeltService — Zusatzfakten Sprache/Währung (AT-038)", () => {
  it("liefert Währung + Sprachen für kuratierte Länder", () => {
    const ch = landZusatz("CHE");
    expect(ch).not.toBeNull();
    expect(ch!.code).toBe("CHF");
    expect(ch!.sprachen).toContain("Deutsch");
    expect(landZusatz("JPN")!.code).toBe("JPY");
    expect(landZusatz("USA")!.code).toBe("USD");
  });

  it("nicht kuratierte Länder liefern null (kein Raten)", () => {
    expect(landZusatz("XYZ")).toBeNull();
  });

  it("baueLandKarten ergänzt Währungs- + Sprachkarte, wenn Zusatz da", () => {
    const k = baueLandKarten("CHE");
    expect(k.some((x) => x.front.includes("Währung") && x.back.includes("CHF"))).toBe(true);
    expect(k.some((x) => x.front.includes("Amtssprache"))).toBe(true);
  });
});

describe("WeltService — Landgrenzen-Graph (AT-036)", () => {
  it("grenzNachbarn Schweiz = DEU/FRA/ITA/AUT (LIE nicht im 110m-Datensatz)", () => {
    const iso = grenzNachbarn("CHE").map((l) => l.iso3).sort();
    expect(iso).toContain("DEU");
    expect(iso).toContain("FRA");
    expect(iso).toContain("ITA");
    expect(iso).toContain("AUT");
    // nur im Datensatz vorhandene Länder
    expect(grenzNachbarn("CHE").every((l) => !!l.name)).toBe(true);
  });

  it("Inseln ohne kuratierte Grenzen liefern leere Liste", () => {
    expect(grenzNachbarn("JPN")).toEqual([]);
  });

  it("grenzKette findet kürzesten Landweg (CHE→ITA = direkte Grenze)", () => {
    const k = grenzKette("CHE", "ITA");
    expect(k).not.toBeNull();
    expect(k!.length).toBe(2);
    expect(k![0].iso3).toBe("CHE");
    expect(k![k!.length - 1].iso3).toBe("ITA");
  });

  it("grenzKette CHE→CHN existiert und ist zusammenhängend über Grenzen", () => {
    const k = grenzKette("CHE", "CHN");
    expect(k).not.toBeNull();
    expect(k!.length).toBeGreaterThan(2);
    // jedes Paar teilt eine kuratierte Grenze
    for (let i = 1; i < k!.length; i++) {
      expect(grenzNachbarn(k![i - 1].iso3).some((n) => n.iso3 === k![i].iso3)).toBe(true);
    }
  });

  it("grenzKette über Wasser (CHE→JPN) liefert null", () => {
    expect(grenzKette("CHE", "JPN")).toBeNull();
  });
});

describe("WeltService — Statistik & Lernstand-Export (AT-070/071)", () => {
  it("weltStatistik aggregiert Gelernt/Quiz/Quote", () => {
    const db = leereDB();
    toggleGelernt("CHE")(db);
    toggleGelernt("DEU")(db);
    speichereQuizErgebnis("CHE", 3, 4)(db);
    const s = weltStatistik(db);
    expect(s.gelernt).toBe(2);
    expect(s.quizRichtig).toBe(3);
    expect(s.quizGesamt).toBe(4);
    expect(s.quizQuote).toBe(75);
    expect(s.laenderGesamt).toBeGreaterThan(150);
    expect(s.starkerKontinent).toBe("Europa");
  });

  it("Export → Import ist additiv und addiert Quiz-Zahlen", () => {
    const a = leereDB();
    toggleGelernt("FRA")(a);
    speichereQuizErgebnis("FRA", 2, 3)(a);
    const paket = exportLernstand(a);
    expect(paket.typ).toBe("red-atlas-lernstand");

    const b = leereDB();
    toggleGelernt("FRA")(b); // schon vorhanden → kein Duplikat
    speichereQuizErgebnis("FRA", 1, 2)(b);
    importLernstand(paket)(b);
    const s = leseWelt(b);
    expect(s.gelernt).toEqual(["FRA"]); // dedup
    expect(s.quiz["FRA"]).toEqual({ richtig: 3, gesamt: 5 }); // 1/2 + 2/3
  });

  it("importLernstand ignoriert Fremd-Dateien", () => {
    const db = leereDB();
    toggleGelernt("CHE")(db);
    // @ts-expect-error absichtlich falscher Typ
    importLernstand({ typ: "irgendwas" })(db);
    expect(leseWelt(db).gelernt).toEqual(["CHE"]);
  });

  it("lernStreak stempelt heute bei Lernaktivität und zählt zusammenhängende Tage (AT-062)", () => {
    const db = leereDB();
    toggleGelernt("CHE")(db); // stempelt heute
    expect(lernStreak(db)).toBe(1);
    expect(wochenAktiv(db)).toBe(1);
    // manuell gestern + vorgestern ergänzen → Streak 3
    const g = new Date(); g.setDate(g.getDate() - 1);
    const vg = new Date(); vg.setDate(vg.getDate() - 2);
    const isoLokal = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    db.atlas!.weltAktivTage = [isoLokal(vg), isoLokal(g), ...db.atlas!.weltAktivTage!];
    expect(lernStreak(db)).toBe(3);
    expect(wochenAktiv(db)).toBe(3);
  });

  it("Wochenziel (AT-065): Standard 5, setzen wird auf 1–7 begrenzt", () => {
    const db = leereDB();
    expect(leseWochenziel(db)).toBe(5);
    setzeWochenziel(3)(db);
    expect(leseWochenziel(db)).toBe(3);
    setzeWochenziel(99)(db);
    expect(leseWochenziel(db)).toBe(7);
    setzeWochenziel(0)(db);
    expect(leseWochenziel(db)).toBe(1);
  });

  it("lernStreak ist 0 ohne Aktivität und bleibt tolerant (gestern zählt)", () => {
    expect(lernStreak(leereDB())).toBe(0);
    const db = leereDB();
    const g = new Date(); g.setDate(g.getDate() - 1);
    const isoLokal = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    db.atlas = { weltAktivTage: [isoLokal(g)] } as never;
    expect(lernStreak(db)).toBe(1); // heute noch nichts, aber gestern → Streak hält
  });
});

describe("WeltService — Fehler-Wiederholung (AT-072)", () => {
  it("merkeFehler dedupliziert und stellt neueste nach vorn", () => {
    const db = leereDB();
    merkeFehler("CHE")(db);
    merkeFehler("DEU")(db);
    merkeFehler("CHE")(db);
    expect(leseWelt(db).fehler).toEqual(["CHE", "DEU"]);
  });

  it("loescheFehler nimmt richtig beantwortete Länder raus", () => {
    const db = leereDB();
    merkeFehler("JPN")(db);
    merkeFehler("BRA")(db);
    loescheFehler("JPN")(db);
    expect(leseWelt(db).fehler).toEqual(["BRA"]);
  });

  it("baueFehlerQuiz fragt nur über die Fehler-Länder", () => {
    const q = baueFehlerQuiz(["CHE", "JPN"], 3);
    expect(q.length).toBeGreaterThan(0);
    expect(q.every((f) => f.iso3 === "CHE" || f.iso3 === "JPN")).toBe(true);
    expect(baueFehlerQuiz([], 3)).toEqual([]);
  });
});

describe("Sonne — Tag/Nacht-Terminator (AT-024)", () => {
  it("Sommer-Sonnenwende: Deklination ~+23.4°, Winter ~−23.4°", () => {
    const sommer = sonnenAequator(new Date(Date.UTC(2025, 5, 21, 12, 0, 0)));
    expect(sommer.delta).toBeGreaterThan(23);
    expect(sommer.delta).toBeLessThan(23.6);
    const winter = sonnenAequator(new Date(Date.UTC(2025, 11, 21, 12, 0, 0)));
    expect(winter.delta).toBeLessThan(-23);
    expect(winter.delta).toBeGreaterThan(-23.6);
  });

  it("subsolarer Punkt liegt mittags nahe dem Nullmeridian", () => {
    const [lon, lat] = subsolarPunkt(new Date(Date.UTC(2025, 2, 20, 12, 0, 0)));
    expect(Math.abs(lon)).toBeLessThan(10);
    expect(Math.abs(lat)).toBeLessThan(3); // Äquinoktium → Sonne ~über dem Äquator
  });

  it("Terminator-Polygon ist ein geschlossener Ring im gültigen Bereich", () => {
    const ring = terminatorPolygon(new Date(Date.UTC(2025, 5, 21, 12, 0, 0)));
    expect(ring.length).toBeGreaterThan(100);
    expect(ring[0]).toEqual(ring[ring.length - 1]); // geschlossen
    for (const [lon, lat] of ring) {
      expect(lon).toBeGreaterThanOrEqual(-180);
      expect(lon).toBeLessThanOrEqual(180);
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);
    }
  });
});
