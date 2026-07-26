import { describe, it, expect } from "vitest";
import type { DB, Fach, Flashcard, NoteEintrag, PruefungEintrag, QuizErgebnis } from "../../../../database/schema";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import {
  anstehendePruefungen,
  baueFrage,
  baueNotizQuiz,
  baueQuiz,
  lernplanHeute,
  lernStatistik,
  NIVEAU_LABEL,
  noteSechsFortschritt,
  notizPaare,
  passeNiveauAn,
  srsFaelligeKarten,
  WOCHENTAGE,
} from "./LernenService";

/* Unit-Tests für die reinen/deterministischen Helfer des LernenService.
 * sm2() ist bereits abgedeckt (../__tests__/sm2.test.ts) → hier NICHT erneut. */

/* ---------- kleine Test-Fabriken (nur Pflichtfelder) ---------- */
function karte(p: Partial<Flashcard> & Pick<Flashcard, "id" | "fachId" | "front" | "back">): Flashcard {
  return { ...p };
}
function fach(id: string, name: string, noten: NoteEintrag[]): Fach {
  return { id, name, color: "#000", semesterId: "s1", noten, summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 };
}
function note(wert: number, gewichtung: number): NoteEintrag {
  return { id: `n-${wert}-${gewichtung}`, wert, gewichtung, titel: "", datum: "" };
}
function pruefung(id: string, fachId: string, date: string): PruefungEintrag {
  return { id, fachId, titel: id, date, gew: 1 };
}

const HEUTE = "2026-01-15";

/* ============================================================ */
describe("srsFaelligeKarten", () => {
  const karten: Flashcard[] = [
    karte({ id: "a", fachId: "f1", front: "A", back: "1" }), // kein srsFaellig → fällig
    karte({ id: "b", fachId: "f1", front: "B", back: "2", srsFaellig: "2026-01-10" }), // Vergangenheit → fällig
    karte({ id: "c", fachId: "f1", front: "C", back: "3", srsFaellig: HEUTE }), // heute → fällig
    karte({ id: "d", fachId: "f1", front: "D", back: "4", srsFaellig: "2026-01-20" }), // Zukunft → nicht fällig
  ];

  it("liefert Karten ohne Fälligkeit, überfällige und heute fällige", () => {
    const faellig = srsFaelligeKarten(karten, HEUTE);
    expect(faellig.map((k) => k.id)).toEqual(["a", "b", "c"]);
  });

  it("Karte mit Fälligkeit exakt = heute gilt als fällig (Grenzfall <=)", () => {
    const nur = [karte({ id: "x", fachId: "f1", front: "X", back: "9", srsFaellig: HEUTE })];
    expect(srsFaelligeKarten(nur, HEUTE)).toHaveLength(1);
  });
});

/* ============================================================ */
describe("lernplanHeute", () => {
  // 2026-01-15 ist ein Donnerstag → getDay() === 4.
  const donnerstag = new Date(2026, 0, 15);

  it("filtert Einträge auf den Wochentag von d.getDay()", () => {
    expect(donnerstag.getDay()).toBe(4); // Vorbedingung
    const plan = [
      { id: "1", fachId: "f1", thema: "heute", wochentag: 4, minuten: 30 },
      { id: "2", fachId: "f1", thema: "morgen", wochentag: 5, minuten: 30 },
      { id: "3", fachId: "f1", thema: "auch heute", wochentag: 4, minuten: 45 },
    ];
    expect(lernplanHeute(plan, donnerstag).map((e) => e.id)).toEqual(["1", "3"]);
  });
});

/* ============================================================ */
describe("passeNiveauAn", () => {
  it("richtig unterhalb der 2er-Serie erhöht nur die Serie", () => {
    expect(passeNiveauAn(2, true, 0)).toEqual({ niveau: 2, serie: 1 });
  });

  it("zwei richtige in Folge steigern das Niveau und setzen die Serie zurück", () => {
    expect(passeNiveauAn(2, true, 1)).toEqual({ niveau: 3, serie: 0 });
  });

  it("beim höchsten Niveau steigt nur die Serie weiter (kein Niveau > 3)", () => {
    expect(passeNiveauAn(3, true, 5)).toEqual({ niveau: 3, serie: 6 });
  });

  it("ein Fehler senkt das Niveau und setzt die Serie zurück", () => {
    expect(passeNiveauAn(2, false, 3)).toEqual({ niveau: 1, serie: 0 });
  });

  it("Fehler auf dem tiefsten Niveau bleibt bei 1", () => {
    expect(passeNiveauAn(1, false, 0)).toEqual({ niveau: 1, serie: 0 });
  });
});

/* ============================================================ */
describe("notizPaare", () => {
  it("parst Begriff-Doppelpunkt-Zeilen (auch **fett** und *-Aufzaehlung)", () => {
    const inhalt = [
      "- Photosynthese: Umwandlung von Licht in Energie",
      "- **Mitose**: Zellteilung",
      "Eine normale Zeile ohne Doppelpunkt-Muster",
      "- [x] Aufgabe erledigt: soll ignoriert werden",
      "* Osmose: Diffusion durch eine Membran",
    ].join("\n");
    const paare = notizPaare([{ titel: "Biologie", inhalt, vorlage: false, ordner: "resources" }]);
    expect(paare).toEqual([
      { frage: "Photosynthese", antwort: "Umwandlung von Licht in Energie", notizTitel: "Biologie" },
      { frage: "Mitose", antwort: "Zellteilung", notizTitel: "Biologie" },
      { frage: "Osmose", antwort: "Diffusion durch eine Membran", notizTitel: "Biologie" },
    ]);
  });

  it("überspringt Vorlagen und Archiv-Notizen komplett", () => {
    const inhalt = "- Begriff: eine Erklärung dazu";
    expect(notizPaare([{ titel: "V", inhalt, vorlage: true, ordner: "resources" }])).toEqual([]);
    expect(notizPaare([{ titel: "A", inhalt, vorlage: false, ordner: "archive" }])).toEqual([]);
  });

  it("ignoriert zu kurze Begriffe (<2) und zu kurze Erklärungen (<3)", () => {
    const inhalt = ["- A: Erklärung lang genug", "- Begriff: xy"].join("\n");
    expect(notizPaare([{ titel: "T", inhalt, vorlage: false, ordner: "inbox" }])).toEqual([]);
  });
});

/* ============================================================ */
describe("baueFrage", () => {
  const pool: Flashcard[] = [
    karte({ id: "1", fachId: "f", front: "Frage eins", back: "Antwort eins" }),
    karte({ id: "2", fachId: "f", front: "Frage zwei", back: "Antwort zwei" }),
    karte({ id: "3", fachId: "f", front: "Frage drei", back: "Antwort drei" }),
  ];

  it("liefert null bei weniger als 2 gültigen Karten", () => {
    expect(baueFrage([])).toBeNull();
    expect(baueFrage([karte({ id: "1", fachId: "f", front: "a", back: "b" })])).toBeNull();
    // leere Vorder-/Rückseiten zählen nicht als gültig
    expect(baueFrage([
      karte({ id: "1", fachId: "f", front: "  ", back: "b" }),
      karte({ id: "2", fachId: "f", front: "c", back: "  " }),
    ])).toBeNull();
  });

  it("die als richtig markierte Option ist wirklich die Rückseite der Frage-Karte", () => {
    const f = baueFrage(pool, 2)!;
    const quelle = pool.find((k) => k.id === f.karteId)!;
    expect(f.frage).toBe(quelle.front);
    expect(f.optionen[f.richtig]).toBe(quelle.back);
    expect(f.optionen).toContain(quelle.back);
  });
});

/* ============================================================ */
describe("baueQuiz", () => {
  const karten: Flashcard[] = [
    karte({ id: "a1", fachId: "f1", front: "F1-A", back: "R1-A" }),
    karte({ id: "a2", fachId: "f1", front: "F1-B", back: "R1-B" }),
    karte({ id: "a3", fachId: "f1", front: "F1-C", back: "R1-C" }),
    karte({ id: "b1", fachId: "f2", front: "F2-A", back: "R2-A" }),
  ];

  it("filtert nach Fach und jede Frage passt zu ihrer Karte", () => {
    const quiz = baueQuiz(karten, "f1", 10, 2);
    expect(quiz).toHaveLength(3); // nur die drei f1-Karten
    for (const frage of quiz) {
      const quelle = karten.find((k) => k.id === frage.karteId)!;
      expect(quelle.fachId).toBe("f1");
      expect(frage.frage).toBe(quelle.front);
      expect(frage.optionen[frage.richtig]).toBe(quelle.back);
    }
  });

  it("liefert ein leeres Array, wenn der Pool < 2 gültige Karten hat", () => {
    expect(baueQuiz(karten, "f2", 10, 2)).toEqual([]); // nur 1 Karte in f2
  });
});

/* ============================================================ */
describe("baueNotizQuiz", () => {
  it("baut aus Notiz-Paaren gültige MC-Fragen (Titel im Fragetext)", () => {
    const inhalt = [
      "- Alpha: erste Erklärung",
      "- Beta: zweite Erklärung",
      "- Gamma: dritte Erklärung",
    ].join("\n");
    const paare = notizPaare([{ titel: "Griechisch", inhalt, vorlage: false, ordner: "areas" }]);
    const quiz = baueNotizQuiz(paare, 10);
    expect(quiz).toHaveLength(3);
    for (const frage of quiz) {
      expect(frage.frage).toContain("(Griechisch)");
      expect(frage.richtig).toBeGreaterThanOrEqual(0);
      expect(frage.richtig).toBeLessThan(frage.optionen.length);
      // die richtige Option ist eine der geparsten Antworten
      expect(paare.map((p) => p.antwort)).toContain(frage.optionen[frage.richtig]);
    }
  });

  it("liefert leeres Array bei weniger als 2 Paaren", () => {
    expect(baueNotizQuiz([{ frage: "x", antwort: "y", notizTitel: "t" }])).toEqual([]);
  });
});

/* ============================================================ */
describe("anstehendePruefungen", () => {
  function db(): DB {
    const d = createDefaultDB();
    d.faecher = [fach("f1", "Mathe", []), fach("f2", "Bio", [])];
    d.pruefungen = [
      pruefung("p1", "f1", "2026-01-20"),
      pruefung("p2", "f2", "2026-01-25"),
      pruefung("past", "f1", "2026-01-01"), // in der Vergangenheit
    ];
    d.flashcards = [
      karte({ id: "c1", fachId: "f1", front: "a", back: "b", srsFaellig: "2026-01-10" }), // fällig
      karte({ id: "c2", fachId: "f1", front: "c", back: "d", srsFaellig: "2026-02-01" }), // nicht fällig
      karte({ id: "c3", fachId: "f2", front: "e", back: "f" }), // fällig (kein srsFaellig)
    ];
    return d;
  }

  it("filtert vergangene Prüfungen, sortiert aufsteigend und rechnet Kennzahlen", () => {
    const r = anstehendePruefungen(db(), HEUTE);
    expect(r.map((p) => p.id)).toEqual(["p1", "p2"]); // past raus, aufsteigend sortiert

    expect(r[0]).toMatchObject({
      id: "p1",
      fachName: "Mathe",
      inTagen: 5,
      kartenImFach: 2, // c1 + c2
      faelligImFach: 1, // nur c1
    });
    expect(r[1]).toMatchObject({
      id: "p2",
      fachName: "Bio",
      inTagen: 10,
      kartenImFach: 1, // c3
      faelligImFach: 1, // c3 (kein srsFaellig)
    });
  });

  it("unbekanntes Fach ergibt den Platzhalter Bindestrich", () => {
    const d = createDefaultDB();
    d.faecher = [];
    d.pruefungen = [pruefung("p", "gibtsNicht", "2026-01-20")];
    d.flashcards = [];
    const r = anstehendePruefungen(d, HEUTE);
    expect(r[0].fachName).toBe("—");
    expect(r[0].kartenImFach).toBe(0);
  });
});

/* ============================================================ */
describe("noteSechsFortschritt", () => {
  it("berechnet gewichteten Schnitt + Lücke und sortiert aufsteigend nach Schnitt", () => {
    const d = createDefaultDB();
    d.faecher = [
      fach("f1", "Mathe", [note(5, 1), note(4, 1)]), // Schnitt 4.5
      fach("f2", "Bio", [note(6, 2), note(5, 1)]), // (12+5)/3 = 5.67
      fach("f3", "Geschichte", []), // keine Noten → 0
    ];
    const r = noteSechsFortschritt(d);

    expect(r.map((f) => f.name)).toEqual(["Geschichte", "Mathe", "Bio"]); // nach Schnitt aufsteigend

    expect(r[0]).toEqual({ fachId: "f3", name: "Geschichte", schnitt: 0, luecke: 6 });
    expect(r[1]).toEqual({ fachId: "f1", name: "Mathe", schnitt: 4.5, luecke: 1.5 });
    expect(r[2]).toEqual({ fachId: "f2", name: "Bio", schnitt: 5.67, luecke: 0.33 });
  });

  it("Welle L3: dispensierte Noten zählen nicht (Semantik wie fachSchnitt)", () => {
    const d = createDefaultDB();
    // Vanilla seedet dispensiert sogar als wert null + gewichtung 0 → ohne
    // Filter ergab `gewichtung || 1` eine Phantom-Nullnote.
    const dispensiert = { ...note(2, 1), dispensiert: true };
    const vanillaStil = { ...note(0, 0), dispensiert: true, wert: null as unknown as number };
    d.faecher = [fach("f1", "Mathe", [note(5, 1), dispensiert, vanillaStil])];
    const r = noteSechsFortschritt(d);
    expect(r[0].schnitt).toBe(5);
    expect(r[0].luecke).toBe(1);
  });
});

/* ============================================================ */
describe("lernStatistik", () => {
  it("zählt Karten, gelernte Karten, heute fällige und den Quiz-Schnitt", () => {
    const d = createDefaultDB();
    d.flashcards = [
      karte({ id: "c1", fachId: "f1", front: "a", back: "b", srsWdh: 3 }), // gelernt + fällig (kein srsFaellig)
      karte({ id: "c2", fachId: "f1", front: "c", back: "d", srsWdh: 0, srsFaellig: "2099-01-01" }), // ungelernt + nie fällig
      karte({ id: "c3", fachId: "f1", front: "e", back: "f" }), // ungelernt + fällig
    ];
    const quiz: QuizErgebnis[] = [
      { id: "q1", fachId: "f1", datum: HEUTE, richtig: 8, gesamt: 10 },
      { id: "q2", fachId: "f1", datum: HEUTE, richtig: 5, gesamt: 10 },
    ];
    d.redOs = createDefaultRedOs();
    d.redOs.quizVerlauf = quiz;

    const s = lernStatistik(d);
    expect(s.kartenGesamt).toBe(3);
    expect(s.kartenGelernt).toBe(1); // nur c1 (srsWdh > 0)
    expect(s.heuteFaellig).toBe(2); // c1 + c3 (c2 liegt weit in der Zukunft)
    expect(s.quizSchnitt).toBe(65); // ((0.8 + 0.5) / 2) * 100
  });

  it("ohne Quiz-Verlauf ist der Quiz-Schnitt 0 (Default-DB hat kein redOs)", () => {
    const s = lernStatistik(createDefaultDB());
    expect(s).toEqual({ kartenGesamt: 0, kartenGelernt: 0, heuteFaellig: 0, quizSchnitt: 0 });
  });
});

/* ============================================================ */
describe("Konstanten", () => {
  it("NIVEAU_LABEL bildet die drei Stufen ab", () => {
    expect(NIVEAU_LABEL).toEqual({ 1: "leicht", 2: "mittel", 3: "schwer" });
  });

  it("WOCHENTAGE beginnt bei So und deckt getDay() 0–6 ab", () => {
    expect(WOCHENTAGE).toEqual(["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"]);
  });
});
