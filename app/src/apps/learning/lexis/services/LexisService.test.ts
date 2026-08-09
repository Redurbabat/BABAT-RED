import { describe, it, expect, beforeEach } from "vitest";
import {
  lex,
  leseLexis,
  lexSprache,
  faelligeWoerter,
  passtZurConfig,
  heutePlan,
  wortAntwort,
  lexisBonusXp,
  addEigenesWort,
  toggleFavorit,
  setzeNotiz,
  setzeEmoji,
  setzeFavoritBulk,
  setzeThemaBulk,
  sucheWoerter,
  verwandteWoerter,
  lexisStats,
  lexisNiveauLeiter,
  setzeAktiveSprache,
  setzeTagesziel,
  defaultLernConfig,
  leseLernConfig,
  setzeLernConfig,
  starterStatus,
  importiereStarterLexikon,
  lexisCoach,
  lexisPausenInfo,
} from "./LexisService";
import { iso } from "../../../../utils/date";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LexisWort } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* 📖 RED LEXIS — LexisService Unit-Tests.
 *
 * Getestet werden die reinen/deterministischen Exporte und die State-Mutatoren
 * gegen eine frische createDefaultDB() (ohne redOs → die Selbstheilung via
 * lex()/lexSprache() wird mitgeprüft). SRS-/Datums-Logik nutzt feste
 * Extrem-Daten ("2000-01-01"/"2999-12-31"), damit die Erwartungen unabhängig
 * vom echten Tagesdatum stabil bleiben.
 *
 * Bewusst NICHT getestet: die Basis-Lexikon-Funktionen aus LexikonService
 * (per fetch geladenes Asset — in happy-dom nicht verfügbar). Die Starter-
 * Import-Funktionen hängen nur an statischen Datenmodulen und sind testbar.
 */

/** Wort-Fabrik: sinnvolle Defaults, per over gezielt überschreibbar. */
function mkWort(id: string, over: Partial<LexisWort> = {}): LexisWort {
  return {
    id, wort: id, uebers: id + "-de", art: "substantiv", niveau: "A1",
    thema: "Alltag", bsp: "", bspUebers: "", favorit: false, notiz: "",
    quelle: "eigen", ...over,
  };
}

/** Frische DB mit den Wörtern als aktive Sprache (Default: kurmanci).
 * Gibt dieselbe Wort-Referenz zurück, die die Mutatoren in-place ändern. */
function makeDb(woerter: LexisWort[] = [], code = "kurmanci"): DB {
  const db = createDefaultDB();
  ros(db).lexis = {
    aktiv: code, tagesziel: 10,
    sprachen: { [code]: { code, woerter, streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] } },
  };
  return db;
}

beforeEach(() => localStorage.clear());

/* ============================================================ */
describe("lex (Selbstheilung, in-place)", () => {
  it("legt auf einer DB ohne redOs die Default-Lexis an", () => {
    const db = createDefaultDB();
    expect(db.redOs).toBeUndefined();
    const l = lex(db);
    expect(l.aktiv).toBe("kurmanci");
    expect(l.tagesziel).toBe(10);
    expect(l.sprachen).toEqual({});
    // die Heilung wurde in-place geschrieben
    expect(db.redOs?.lexis).toBe(l);
  });

  it("repariert leere aktive Sprache und ungültiges Tagesziel", () => {
    const db = createDefaultDB();
    ros(db).lexis = { aktiv: "", tagesziel: 0, sprachen: {} };
    const l = lex(db);
    expect(l.aktiv).toBe("kurmanci");
    expect(l.tagesziel).toBe(10);
  });

  it("liefert bei mehrfachem Aufruf dieselbe Objekt-Identität", () => {
    const db = createDefaultDB();
    expect(lex(db)).toBe(lex(db));
  });
});

/* ============================================================ */
describe("leseLexis (read-only)", () => {
  it("liefert Defaults ohne redOs anzulegen", () => {
    const db = createDefaultDB();
    const l = leseLexis(db);
    expect(l.aktiv).toBe("kurmanci");
    expect(l.tagesziel).toBe(10);
    expect(l.sprachen).toEqual({});
    expect(db.redOs).toBeUndefined();
  });
});

/* ============================================================ */
describe("lexSprache (Sprache bei Bedarf anlegen)", () => {
  it("legt eine noch nicht vorhandene Sprache mit leeren Listen an", () => {
    const db = createDefaultDB();
    const s = lexSprache(db, "de");
    expect(s.code).toBe("de");
    expect(s.woerter).toEqual([]);
    expect(s.alphabetGelernt).toEqual([]);
    expect(lex(db).sprachen["de"]).toBe(s);
  });

  it("nutzt ohne Code die aktive Sprache", () => {
    const db = makeDb([mkWort("a")]);
    const s = lexSprache(db);
    expect(s.code).toBe("kurmanci");
    expect(s.woerter).toHaveLength(1);
  });
});

/* ============================================================ */
describe("faelligeWoerter (rein, festes Datum)", () => {
  it("gibt nie geübte und fällige Wörter zurück, überspringt zukünftige", () => {
    const w = [
      mkWort("neu"),                                   // kein srsFaellig → fällig
      mkWort("alt", { srsFaellig: "2000-01-01" }),     // <= heute → fällig
      mkWort("spaeter", { srsFaellig: "2999-12-31" }), // > heute → nicht fällig
    ];
    expect(faelligeWoerter(w, "2026-06-15").map((x) => x.id)).toEqual(["neu", "alt"]);
  });

  it("genau am Fälligkeitstag ist ein Wort fällig", () => {
    const w = [mkWort("heute", { srsFaellig: "2026-06-15" })];
    expect(faelligeWoerter(w, "2026-06-15")).toHaveLength(1);
  });
});

/* ============================================================ */
describe("passtZurConfig (rein)", () => {
  const w = mkWort("x", { niveau: "A2", thema: "Zahlen", art: "verb" });

  it("leere Filter erlauben jedes Wort", () => {
    expect(passtZurConfig(w, defaultLernConfig())).toBe(true);
  });

  it("filtert nach Niveau, Thema und Wortart", () => {
    expect(passtZurConfig(w, { ...defaultLernConfig(), niveaus: ["A1"] })).toBe(false);
    expect(passtZurConfig(w, { ...defaultLernConfig(), niveaus: ["A2"] })).toBe(true);
    expect(passtZurConfig(w, { ...defaultLernConfig(), themen: ["Alltag"] })).toBe(false);
    expect(passtZurConfig(w, { ...defaultLernConfig(), wortarten: ["verb"] })).toBe(true);
    expect(passtZurConfig(w, { ...defaultLernConfig(), wortarten: ["substantiv"] })).toBe(false);
  });
});

/* ============================================================ */
describe("heutePlan (Wiederholungen + neue Wörter)", () => {
  it("trennt neue (nie geübte) von fälligen Wiederholungen", () => {
    const db = makeDb([
      mkWort("n1"),                                              // neu
      mkWort("n2"),                                              // neu
      mkWort("w1", { srsWdh: 3, srsFaellig: "2000-01-01" }),     // Wdh (fällig)
      mkWort("w2", { srsWdh: 1, srsFaellig: "2999-12-31" }),     // geübt, aber nicht fällig
    ]);
    const plan = heutePlan(db);
    expect(plan.neu.map((x) => x.id)).toEqual(["n1", "n2"]);
    expect(plan.wdh.map((x) => x.id)).toEqual(["w1"]);
  });

  it("begrenzt neue Wörter auf das Tagesziel", () => {
    const db = makeDb([mkWort("n1"), mkWort("n2"), mkWort("n3")]);
    setzeTagesziel(1)(db);
    expect(heutePlan(db).neu).toHaveLength(1);
  });

  it("begrenzt Wiederholungen über maxWdhProTag", () => {
    const db = makeDb([
      mkWort("w1", { srsWdh: 1, srsFaellig: "2000-01-01" }),
      mkWort("w2", { srsWdh: 1, srsFaellig: "2000-01-01" }),
      mkWort("w3", { srsWdh: 1, srsFaellig: "2000-01-01" }),
    ]);
    setzeLernConfig({ maxWdhProTag: 2 })(db);
    expect(heutePlan(db).wdh).toHaveLength(2);
  });

  it("respektiert den Niveau-Filter der Lern-Konfiguration", () => {
    const db = makeDb([mkWort("a1"), mkWort("a2", { niveau: "A2" })]);
    setzeLernConfig({ niveaus: ["A1"] })(db);
    expect(heutePlan(db).neu.map((x) => x.id)).toEqual(["a1"]);
  });
});

/* ============================================================ */
describe("wortAntwort (SM-2 + XP + Streak + Verlauf)", () => {
  it("aktualisiert die SRS-Felder nach Bewertung Gut (2)", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    wortAntwort("w1", 2)(db);
    const w = woerter[0];
    expect(w.srsWdh).toBe(1);
    expect(w.srsIntervall).toBe(1);
    expect(w.srsEf).toBe(2.5);
    expect(w.srsFaellig).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // FSRS-Felder werden PARALLEL mitgeführt
    expect(w.fsrsWdh).not.toBeUndefined();
    expect(w.fsrsS).not.toBeUndefined();
  });

  it("gibt für richtige Antworten (>=2) 5 XP, sonst 1 XP", () => {
    const dbGut = makeDb([mkWort("w1")]);
    wortAntwort("w1", 2)(dbGut);
    expect(lex(dbGut).sprachen["kurmanci"].xp).toBe(5);

    const dbNochmal = makeDb([mkWort("w1")]);
    wortAntwort("w1", 0)(dbNochmal);
    expect(lex(dbNochmal).sprachen["kurmanci"].xp).toBe(1);
  });

  it("protokolliert schlechte Antworten (<=1) im Fehler-Log", () => {
    const db = makeDb([mkWort("w1")]);
    wortAntwort("w1", 1)(db);
    const s = lex(db).sprachen["kurmanci"];
    expect(s.fehler).toHaveLength(1);
    expect(s.fehler?.[0].wortId).toBe("w1");
    // gute Antwort erzeugt keinen Fehler-Eintrag
    const db2 = makeDb([mkWort("w1")]);
    wortAntwort("w1", 3)(db2);
    expect(lex(db2).sprachen["kurmanci"].fehler).toBeUndefined();
  });

  it("startet die Streak am ersten Lerntag bei 1", () => {
    const db = makeDb([mkWort("w1")]);
    wortAntwort("w1", 2)(db);
    expect(lex(db).sprachen["kurmanci"].streak).toBe(1);
  });

  it("zählt die Streak am selben Tag nicht doppelt", () => {
    // Bewertung 0 (Nochmal) hält die FSRS-Fälligkeit auf heute, sodass ein
    // zweiter Aufruf am selben Tag gültig bleibt; getestet wird die Streak.
    const db = makeDb([mkWort("w1")]);
    wortAntwort("w1", 0)(db);
    wortAntwort("w1", 0)(db);
    expect(lex(db).sprachen["kurmanci"].streak).toBe(1);
  });

  it("setzt die Streak fort, wenn zuletzt gestern gelernt wurde", () => {
    const gesternDatum = new Date();
    gesternDatum.setDate(gesternDatum.getDate() - 1);
    const gestern = iso(gesternDatum);
    const db = makeDb([mkWort("w1")]);
    const s = lex(db).sprachen["kurmanci"];
    s.streak = 5;
    s.letzterLerntag = gestern;
    wortAntwort("w1", 2)(db);
    expect(lex(db).sprachen["kurmanci"].streak).toBe(6);
  });

  it("führt die Tages-Lernaktivität im Verlauf mit", () => {
    const db = makeDb([mkWort("w1")]);
    wortAntwort("w1", 2)(db);
    const s = lex(db).sprachen["kurmanci"];
    const summe = Object.values(s.lernVerlauf ?? {}).reduce((a, b) => a + b, 0);
    expect(summe).toBe(1);
  });

  it("ist bei unbekannter Wort-id ein No-Op (wirft nicht)", () => {
    const db = makeDb([mkWort("w1")]);
    expect(() => wortAntwort("gibts-nicht", 2)(db)).not.toThrow();
    expect(lex(db).sprachen["kurmanci"].xp).toBe(0);
  });
});

/* ============================================================ */
describe("lexisBonusXp", () => {
  it("addiert gerundete Bonus-XP und startet die Streak", () => {
    const db = makeDb([mkWort("w1")]);
    lexisBonusXp(3.6)(db);
    const s = lex(db).sprachen["kurmanci"];
    expect(s.xp).toBe(4);
    expect(s.streak).toBe(1);
  });

  it("ignoriert negative Werte (kein XP-Abzug)", () => {
    const db = makeDb([mkWort("w1")]);
    lexisBonusXp(-5)(db);
    expect(lex(db).sprachen["kurmanci"].xp).toBe(0);
  });
});

/* ============================================================ */
describe("addEigenesWort (duplikatsicher)", () => {
  it("legt ein neues Wort als Quelle eigen an und trimmt", () => {
    const db = createDefaultDB();
    addEigenesWort({ wort: "  av  ", uebers: "  Wasser  ", art: "substantiv", niveau: "A1", thema: "Natur" })(db);
    const w = lex(db).sprachen["kurmanci"].woerter[0];
    expect(w.wort).toBe("av");
    expect(w.uebers).toBe("Wasser");
    expect(w.thema).toBe("Natur");
    expect(w.quelle).toBe("eigen");
  });

  it("setzt bei leerem Thema den Standard Eigene Wörter", () => {
    const db = createDefaultDB();
    addEigenesWort({ wort: "roj", uebers: "Sonne", art: "substantiv", niveau: "A1", thema: "   " })(db);
    expect(lex(db).sprachen["kurmanci"].woerter[0].thema).toBe("Eigene Wörter");
  });

  it("übernimmt optionale Aussprache nur wenn nicht leer", () => {
    const db = createDefaultDB();
    addEigenesWort({ wort: "mal", uebers: "Haus", art: "substantiv", niveau: "A1", thema: "t", aussprache: "  mal  " })(db);
    addEigenesWort({ wort: "kar", uebers: "Arbeit", art: "substantiv", niveau: "A1", thema: "t", aussprache: "   " })(db);
    const woerter = lex(db).sprachen["kurmanci"].woerter;
    expect(woerter[0].aussprache).toBe("mal");
    expect(woerter[1].aussprache).toBeUndefined();
  });

  it("lehnt leeres Wort oder leere Übersetzung ab", () => {
    const db = createDefaultDB();
    addEigenesWort({ wort: "  ", uebers: "x", art: "substantiv", niveau: "A1", thema: "t" })(db);
    addEigenesWort({ wort: "x", uebers: "  ", art: "substantiv", niveau: "A1", thema: "t" })(db);
    expect(lex(db).sprachen["kurmanci"].woerter).toHaveLength(0);
  });

  it("verhindert Duplikate (normalisiert)", () => {
    const db = createDefaultDB();
    addEigenesWort({ wort: "Av", uebers: "Wasser", art: "substantiv", niveau: "A1", thema: "t" })(db);
    addEigenesWort({ wort: "av", uebers: "H2O", art: "substantiv", niveau: "A1", thema: "t" })(db);
    expect(lex(db).sprachen["kurmanci"].woerter).toHaveLength(1);
  });
});

/* ============================================================ */
describe("Wort-Mutatoren (Favorit/Notiz/Emoji)", () => {
  it("toggleFavorit kippt das Favorit-Flag", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    toggleFavorit("w1")(db);
    expect(woerter[0].favorit).toBe(true);
    toggleFavorit("w1")(db);
    expect(woerter[0].favorit).toBe(false);
  });

  it("setzeNotiz schreibt die Notiz", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    setzeNotiz("w1", "merken!")(db);
    expect(woerter[0].notiz).toBe("merken!");
  });

  it("setzeEmoji trimmt, kürzt und leert bei leerem Wert", () => {
    const woerter = [mkWort("w1")];
    const db = makeDb(woerter);
    setzeEmoji("w1", "  🎯  ")(db);
    expect(woerter[0].emoji).toBe("🎯");
    setzeEmoji("w1", "   ")(db);
    expect(woerter[0].emoji).toBeUndefined();
  });
});

/* ============================================================ */
describe("Bulk-Mutatoren", () => {
  it("setzeFavoritBulk markiert genau die übergebenen ids", () => {
    const woerter = [mkWort("a"), mkWort("b"), mkWort("c")];
    const db = makeDb(woerter);
    setzeFavoritBulk(["a", "c"], true)(db);
    expect(woerter.map((w) => w.favorit)).toEqual([true, false, true]);
  });

  it("setzeThemaBulk trimmt und ist bei leerem Thema ein No-Op", () => {
    const woerter = [mkWort("a"), mkWort("b")];
    const db = makeDb(woerter);
    setzeThemaBulk(["a"], "  Reise  ")(db);
    expect(woerter[0].thema).toBe("Reise");
    setzeThemaBulk(["b"], "   ")(db);
    expect(woerter[1].thema).toBe("Alltag");
  });
});

/* ============================================================ */
describe("sucheWoerter (rein)", () => {
  const woerter = [
    mkWort("a", { wort: "av", uebers: "Wasser", en: "water", thema: "Natur", bsp: "Av sar e." }),
    mkWort("b", { wort: "roj", uebers: "Sonne", thema: "Natur" }),
    mkWort("c", { wort: "mal", uebers: "Haus", thema: "Wohnen" }),
  ];

  it("leere Suche gibt alle Wörter zurück", () => {
    expect(sucheWoerter(woerter, "")).toHaveLength(3);
  });

  it("findet über Wort, Übersetzung, Englisch und Thema (case-insensitiv)", () => {
    expect(sucheWoerter(woerter, "WASSER").map((w) => w.id)).toEqual(["a"]);
    expect(sucheWoerter(woerter, "water").map((w) => w.id)).toEqual(["a"]);
    expect(sucheWoerter(woerter, "natur").map((w) => w.id)).toEqual(["a", "b"]);
    expect(sucheWoerter(woerter, "sar").map((w) => w.id)).toEqual(["a"]); // Beispielsatz
  });
});

/* ============================================================ */
describe("verwandteWoerter (rein)", () => {
  it("nennt zuerst gleiches Thema, dann gleiche Wortart, ohne das Wort selbst", () => {
    const ziel = mkWort("z", { thema: "Natur", art: "substantiv" });
    const woerter = [
      ziel,
      mkWort("gleichesThema", { thema: "Natur", art: "verb" }),
      mkWort("gleicheArt", { thema: "Wohnen", art: "substantiv" }),
      mkWort("nichts", { thema: "Wohnen", art: "verb" }),
    ];
    const r = verwandteWoerter(woerter, ziel).map((w) => w.id);
    expect(r).toEqual(["gleichesThema", "gleicheArt"]);
  });

  it("respektiert das Maximum", () => {
    const ziel = mkWort("z", { thema: "T" });
    const woerter = [ziel, mkWort("a", { thema: "T" }), mkWort("b", { thema: "T" }), mkWort("c", { thema: "T" })];
    expect(verwandteWoerter(woerter, ziel, 2)).toHaveLength(2);
  });
});

/* ============================================================ */
describe("lexisStats", () => {
  it("aggregiert Gesamt/Gelernt/Aktiv/Fällig/Favoriten korrekt", () => {
    const db = makeDb([
      mkWort("w1", { niveau: "A1", thema: "Alltag" }),                                        // nicht gelernt, fällig
      mkWort("w2", { niveau: "A1", thema: "Alltag", srsWdh: 1, srsFaellig: "2999-01-01", favorit: true }), // gelernt, nicht aktiv/fällig
      mkWort("w3", { niveau: "A2", thema: "Zahlen", srsWdh: 3, srsFaellig: "2000-01-01" }),    // gelernt, aktiv, fällig
    ]);
    const s = lex(db).sprachen["kurmanci"];
    s.xp = 42;
    s.streak = 7;
    const stats = lexisStats(db);
    expect(stats.gesamt).toBe(3);
    expect(stats.gelernt).toBe(2);
    expect(stats.aktiv).toBe(1);
    expect(stats.faellig).toBe(2);
    expect(stats.favoriten).toBe(1);
    expect(stats.jeNiveau).toEqual({ A1: 2, A2: 1 });
    expect(stats.jeThema).toEqual([
      { thema: "Alltag", anzahl: 2, gelernt: 1 },
      { thema: "Zahlen", anzahl: 1, gelernt: 1 },
    ]);
    expect(stats.xp).toBe(42);
    expect(stats.streak).toBe(7);
  });
});

/* ============================================================ */
describe("lexisNiveauLeiter", () => {
  it("liefert alle sechs Niveaus mit Anzahl/Gelernt/Prozent", () => {
    const db = makeDb([
      mkWort("a", { niveau: "A1" }),
      mkWort("b", { niveau: "A1", srsWdh: 1 }),
      mkWort("c", { niveau: "A2", srsWdh: 2 }),
    ]);
    const leiter = lexisNiveauLeiter(db);
    expect(leiter.map((x) => x.niveau)).toEqual(["A1", "A2", "B1", "B2", "C1", "C2"]);
    expect(leiter[0]).toEqual({ niveau: "A1", anzahl: 2, gelernt: 1, prozent: 50 });
    expect(leiter[1]).toEqual({ niveau: "A2", anzahl: 1, gelernt: 1, prozent: 100 });
    expect(leiter[2]).toEqual({ niveau: "B1", anzahl: 0, gelernt: 0, prozent: 0 });
  });
});

/* ============================================================ */
describe("Sprachumschaltung & Tagesziel", () => {
  it("setzeAktiveSprache ändert die aktive Sprache", () => {
    const db = makeDb([]);
    setzeAktiveSprache("de")(db);
    expect(lex(db).aktiv).toBe("de");
  });

  it("setzeTagesziel rundet und begrenzt auf 1..50", () => {
    const db = makeDb([]);
    setzeTagesziel(3.6)(db);
    expect(lex(db).tagesziel).toBe(4);
    setzeTagesziel(0)(db);
    expect(lex(db).tagesziel).toBe(1);
    setzeTagesziel(100)(db);
    expect(lex(db).tagesziel).toBe(50);
  });
});

/* ============================================================ */
describe("Lern-Konfiguration", () => {
  it("defaultLernConfig hat leere Filter und Standard-Werte", () => {
    expect(defaultLernConfig()).toEqual({
      niveaus: [], themen: [], wortarten: [],
      richtung: "gemischt", maxWdhProTag: 0, autoNachschub: false, ziel: "",
    });
  });

  it("leseLernConfig liefert ohne Konfiguration die Defaults", () => {
    expect(leseLernConfig(createDefaultDB())).toEqual(defaultLernConfig());
  });

  it("setzeLernConfig merged additiv über die Defaults", () => {
    const db = makeDb([]);
    setzeLernConfig({ niveaus: ["A1"], ziel: "B1 schaffen" })(db);
    const c = leseLernConfig(db);
    expect(c.niveaus).toEqual(["A1"]);
    expect(c.ziel).toBe("B1 schaffen");
    expect(c.richtung).toBe("gemischt");
    expect(c.maxWdhProTag).toBe(0);
  });
});

/* ============================================================ */
describe("Starter-Lexikon (statisches Datenmodul)", () => {
  it("meldet auf leerer DB fehlende Wörter", () => {
    const status = starterStatus(createDefaultDB());
    expect(status.vorhanden).toBe(0);
    expect(status.neu).toBeGreaterThan(0);
  });

  it("importiert additiv und ist danach vollständig (neu == 0)", () => {
    const db = createDefaultDB();
    const vorher = starterStatus(db).neu;
    importiereStarterLexikon()(db);
    const nachher = starterStatus(db);
    expect(nachher.neu).toBe(0);
    expect(nachher.vorhanden).toBe(vorher);
    expect(lexisStats(db).gesamt).toBeGreaterThan(0);
  });

  it("ist beim zweiten Import duplikatsicher", () => {
    const db = createDefaultDB();
    importiereStarterLexikon()(db);
    const anzahl = lexisStats(db).gesamt;
    importiereStarterLexikon()(db);
    expect(lexisStats(db).gesamt).toBe(anzahl);
  });
});

/* ============================================================ */
describe("Coach & Pausen-Info (Null-Fälle deterministisch)", () => {
  it("lexisCoach ist null, wenn die aktive Sprache keine Wörter hat", () => {
    expect(lexisCoach(makeDb([]))).toBeNull();
  });

  it("lexisCoach empfiehlt bei wenig Aktivität ein kleineres Ziel", () => {
    const db = makeDb([mkWort("w1")]); // tagesziel 10, kein Verlauf
    const coach = lexisCoach(db);
    expect(coach).not.toBeNull();
    expect(coach?.schnitt7).toBe(0);
    expect(coach?.aktiveTage7).toBe(0);
    expect(coach?.faellig).toBe(0);
    expect(coach?.schwer).toBe(0);
    expect(coach?.tagesziel).toBe(10);
    expect(coach?.empfehlung).toBe(7); // aktiveTage<=2 && tagesziel>8 → tagesziel-3
  });

  it("lexisPausenInfo ist null ohne redOs bzw. ohne gelernte Wörter", () => {
    expect(lexisPausenInfo(createDefaultDB())).toBeNull();
    expect(lexisPausenInfo(makeDb([]))).toBeNull();
  });
});
