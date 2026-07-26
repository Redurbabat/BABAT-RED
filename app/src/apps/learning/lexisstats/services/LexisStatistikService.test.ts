import { describe, it, expect } from "vitest";
import { iso } from "../../../../utils/date";
import { createDefaultDB } from "../../../../database/schema";
import { addEigenesWort, lex } from "../../lexis/services/LexisService";
import { baueLexisStatistik } from "./LexisStatistikService";

/* Fester Anker: 12:00 UTC vermeidet Tagesgrenzen-Off-by-one in jeder Zeitzone.
 * `key` repliziert EXAKT die Datums-Ableitung in baueLexisStatistik
 * (new Date(heute) → setDate(getDate()-offset) → toISOString().slice(0,10)),
 * damit die lernVerlauf-Schlüssel deterministisch mit den erwarteten Tagen
 * übereinstimmen. */
const HEUTE = new Date("2026-06-15T12:00:00Z");
const key = (offset: number) => {
  const d = new Date(HEUTE);
  d.setDate(d.getDate() - offset);
  return iso(d);
};
const HEUTE_S = key(0);

/** Baut eine frische DB mit deterministischem Lexis-Zustand über echte
 * Mutatoren (addEigenesWort) + gezielt gesetzte SRS-/Verlaufs-Felder. */
function baueDb() {
  const db = createDefaultDB();

  // 5 eigene Wörter (Reihenfolge = Einfüge-Reihenfolge), aktive Sprache = kurmanci
  addEigenesWort({ wort: "bav", uebers: "Vater", art: "substantiv", niveau: "A1", thema: "Familie" })(db);
  addEigenesWort({ wort: "dê", uebers: "Mutter", art: "substantiv", niveau: "A1", thema: "Familie" })(db);
  addEigenesWort({ wort: "hejmar", uebers: "Zahl", art: "substantiv", niveau: "A2", thema: "Zahlen" })(db);
  addEigenesWort({ wort: "jimartin", uebers: "zählen", art: "verb", niveau: "B1", thema: "Zahlen" })(db);
  addEigenesWort({ wort: "rê", uebers: "Weg", art: "substantiv", niveau: "B1", thema: "Reisen" })(db);

  const sp = lex(db).sprachen["kurmanci"];
  const byWort = (w: string) => sp.woerter.find((x) => x.wort === w)!;
  const w1 = byWort("bav");
  const w2 = byWort("dê");
  const w3 = byWort("hejmar");
  const w4 = byWort("jimartin");
  const w5 = byWort("rê");

  // Reifegrade + Fälligkeiten gezielt setzen
  w1.srsWdh = 3; w1.srsFaellig = key(5); w1.fsrsFaellig = key(1); // gefestigt, SM2-fällig, FSRS-fällig
  w2.srsWdh = 4; w2.srsFaellig = "2026-12-31";                    // gefestigt, klar in der Zukunft
  w3.srsWdh = 1; w3.srsFaellig = key(0);                          // in Arbeit, heute fällig
  w4.srsWdh = 2;                                                  // in Arbeit, keine Fälligkeit gesetzt
  w5.favorit = true;                                             // neu (kein srsWdh) + Favorit

  sp.streak = 7;
  sp.xp = 42;

  sp.lernVerlauf = {
    [key(0)]: 3,
    [key(1)]: 5,
    [key(3)]: 2,
    [key(10)]: 8, // Rekordtag
  };

  sp.fehler = [
    { wortId: w3.id, datum: key(1) },
    { wortId: w3.id, datum: key(0) },
    { wortId: w4.id, datum: key(0) },
  ];

  return { db, ids: { w1: w1.id, w3: w3.id, w4: w4.id } };
}

describe("baueLexisStatistik", () => {
  const { db, ids } = baueDb();
  const stat = baueLexisStatistik(db, HEUTE);

  it("liefert Sprache und Grundzahlen", () => {
    expect(stat.sprache).toBe("kurmanci");
    expect(stat.gesamt).toBe(5);
    expect(stat.eigene).toBe(5);
    expect(stat.favoriten).toBe(1);
  });

  it("teilt Wörter nach Reifegrad auf und füllt die Karteikästen", () => {
    expect(stat.gefestigt).toBe(2); // srsWdh >= 3 (bav, dê)
    expect(stat.inArbeit).toBe(2);  // srsWdh 1..2 (hejmar, jimartin)
    expect(stat.neu).toBe(1);       // ohne srsWdh (rê)
    // kaesten[min(4, srsWdh??0)] → je ein Wort in Box 0..4
    expect(stat.kaesten).toEqual([1, 1, 1, 1, 1]);
  });

  it("zählt SM-2- und FSRS-Fälligkeiten getrennt", () => {
    expect(stat.faelligHeute).toBe(2);     // bav (key5 <= heute) + hejmar (heute)
    expect(stat.fsrsFaelligHeute).toBe(1); // nur bav
  });

  it("übernimmt Streak und XP aus der aktiven Sprache", () => {
    expect(stat.streak).toBe(7);
    expect(stat.xp).toBe(42);
  });

  it("baut Tages-/Wochen-/Monats-Summen samt Rekordtag und Verläufen", () => {
    expect(stat.verlauf).toHaveLength(28);
    expect(stat.verlauf[stat.verlauf.length - 1].datum).toBe(HEUTE_S);
    expect(stat.heute).toBe(3);
    expect(stat.woche).toBe(10);  // letzte 7 Tage: 3 + 5 + 2
    expect(stat.monat).toBe(18);  // letzte 28 Tage: 3 + 5 + 2 + 8
    expect(stat.rekordTag).toEqual({ datum: key(10), anzahl: 8 });
    expect(stat.jahr).toHaveLength(364);
    expect(stat.jahr[stat.jahr.length - 1]).toEqual({ datum: HEUTE_S, anzahl: 3 });
  });

  it("berechnet die Streak mit einem Joker pro 7-Tage-Fenster", () => {
    // key0=3, key1=5, key2 fehlt (Joker), key3=2, key4 fehlt → Bruch
    expect(stat.streakJoker).toEqual({ tage: 3, jokerBenutzt: 1 });
  });

  it("verteilt die Wörter auf Themen (nach Anzahl sortiert)", () => {
    expect(stat.themen).toEqual([
      { thema: "Familie", anzahl: 2, gefestigt: 2 },
      { thema: "Zahlen", anzahl: 2, gefestigt: 0 },
      { thema: "Reisen", anzahl: 1, gefestigt: 0 },
    ]);
  });

  it("markiert Meilensteine erst ab der jeweiligen Wortzahl", () => {
    // geübt = srsWdh >= 1 → 4 Wörter, unter allen Schwellen
    expect(stat.meilensteine).toEqual([
      { wert: 50, erreicht: false },
      { wert: 100, erreicht: false },
      { wert: 250, erreicht: false },
      { wert: 500, erreicht: false },
      { wert: 1000, erreicht: false },
    ]);
  });

  it("sammelt die zuletzt falsch bewerteten Wörter", () => {
    const schwierigeIds = stat.schwierige.map((w) => w.id);
    expect(stat.schwierige).toHaveLength(2);
    expect(schwierigeIds).toContain(ids.w3);
    expect(schwierigeIds).toContain(ids.w4);
    expect(schwierigeIds).not.toContain(ids.w1);
  });

  it("clustert Fehler-Muster nach Thema und Wortart (nur Häufungen >= 2)", () => {
    expect(stat.fehlerMuster).toHaveLength(2);
    // Thema „Zahlen“ tritt 3× auf und steht ganz oben
    expect(stat.fehlerMuster[0].anzahl).toBe(3);
    expect(stat.fehlerMuster[0].label).toContain("Zahlen");
    // Wortart substantiv (hejmar 2×) ist die zweite Häufung
    expect(stat.fehlerMuster.some((m) => m.label.includes("substantiv") && m.anzahl === 2)).toBe(true);
  });
});
