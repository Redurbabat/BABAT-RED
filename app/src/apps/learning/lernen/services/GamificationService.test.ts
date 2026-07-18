import { describe, it, expect } from "vitest";
import type { DB, Fach, Flashcard, NoteEintrag, QuizErgebnis } from "../../../../database/schema";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { berechneGami } from "./GamificationService";

/* Unit-Tests fuer berechneGami — reine Ableitung von XP/Level/Streak/Note-6
 * aus echten Lern-Daten. Erwartete Werte folgen exakt den Formeln im Service:
 *   xp    = Wiederholungen*10 + richtige Quiz-Antworten*5 + Noten-Anzahl*20
 *   level = floor(sqrt(xp/60)) + 1 ; xpFuerLevel(l) = (l-1)^2 * 60
 * Streak-Daten werden lokal ueber iso() gebaut, damit die Tages-Grenze passt. */

function karte(id: string, extra: Partial<Flashcard> = {}): Flashcard {
  return { id, fachId: "f1", front: id, back: id, ...extra };
}
function note(wert: number, gewichtung: number): NoteEintrag {
  return { id: `n-${wert}-${gewichtung}`, wert, gewichtung, titel: "", datum: "" };
}
function fach(id: string, noten: NoteEintrag[]): Fach {
  return { id, name: id, color: "#000", semesterId: "s1", noten, summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 };
}
function quizErg(datum: string, richtig: number): QuizErgebnis {
  return { id: `q-${datum}-${richtig}`, fachId: "f1", datum, richtig, gesamt: 10 };
}
function dbMit(opts: { flashcards?: Flashcard[]; faecher?: Fach[]; quiz?: QuizErgebnis[] }): DB {
  const db = createDefaultDB();
  if (opts.flashcards) db.flashcards = opts.flashcards;
  if (opts.faecher) db.faecher = opts.faecher;
  db.redOs = createDefaultRedOs();
  if (opts.quiz) db.redOs.quizVerlauf = opts.quiz;
  return db;
}

/** Lokales Tages-Datum vor n Tagen (spiegelt die Streak-Logik des Service). */
function tagVor(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
}

describe("berechneGami — Grundzustand", () => {
  it("leere DB: Level 1 Neuling, 0 XP, keine Streak, keine Note", () => {
    const s = berechneGami(createDefaultDB());
    expect(s).toEqual({
      xp: 0,
      level: 1,
      titel: "Neuling",
      xpImLevel: 0,
      xpProLevel: 60,
      levelProzent: 0,
      streak: 0,
      avg: null,
      note6Prozent: 0,
    });
  });
});

describe("berechneGami — XP, Level und Fortschritt im Level", () => {
  it("6 Wiederholungen (60 XP) + 6 richtige Antworten (30 XP) = 90 XP, Level 2", () => {
    const db = dbMit({
      flashcards: [karte("k1", { srsWdh: 3 }), karte("k2", { srsWdh: 3 })],
      quiz: [quizErg("2020-01-01", 6)], // altes Datum: keine Streak
    });
    const s = berechneGami(db);
    expect(s.xp).toBe(90);
    expect(s.level).toBe(2);
    expect(s.titel).toBe("Lehrling");
    expect(s.xpImLevel).toBe(30); // 90 - xpFuerLevel(2)=60
    expect(s.xpProLevel).toBe(180); // xpFuerLevel(3)=240 minus 60
    expect(s.levelProzent).toBe(17); // round(30/180*100)
    expect(s.streak).toBe(0);
    expect(s.avg).toBeNull();
  });

  it("genau 240 XP liegt exakt auf Levelgrenze 3 mit 0 % Fortschritt", () => {
    const db = dbMit({ flashcards: [karte("k1", { srsWdh: 24 })] }); // 240 XP
    const s = berechneGami(db);
    expect(s.xp).toBe(240);
    expect(s.level).toBe(3);
    expect(s.titel).toBe("Geselle");
    expect(s.xpImLevel).toBe(0);
    expect(s.xpProLevel).toBe(300); // xpFuerLevel(4)=540 minus 240
    expect(s.levelProzent).toBe(0);
  });

  it("sehr hohe XP deckelt den Titel beim Maximaltitel", () => {
    const db = dbMit({ flashcards: [karte("k1", { srsWdh: 1000 })] }); // 10000 XP
    const s = berechneGami(db);
    expect(s.xp).toBe(10000);
    expect(s.level).toBe(13); // floor(sqrt(10000/60))+1 = 12+1
    expect(s.titel).toBe("Note-6-Legende");
  });
});

describe("berechneGami — Noten, Schnitt und Note-6-Fortschritt", () => {
  it("zaehlt 20 XP je Note und bildet den gewichteten Schnitt", () => {
    const db = dbMit({
      faecher: [fach("f1", [note(5, 1), note(4, 1)]), fach("f2", [note(6, 2)])],
    });
    const s = berechneGami(db);
    expect(s.xp).toBe(60); // 3 Noten * 20
    // gewichtet: (5*1 + 4*1 + 6*2) / (1+1+2) = 21/4 = 5.25
    expect(s.avg).toBe(5.25);
    expect(s.note6Prozent).toBe(88); // round(5.25/6*100) = round(87.5)
  });

  it("ohne Gewichtungs-Angabe zaehlt jede Note einfach (gewichtung || 1)", () => {
    const db = dbMit({ faecher: [fach("f1", [note(4, 0), note(6, 0)])] });
    const s = berechneGami(db);
    // 0 faellt auf 1 zurueck: (4+6)/2 = 5
    expect(s.avg).toBe(5);
    expect(s.note6Prozent).toBe(83); // round(5/6*100) = round(83.33)
  });
});

describe("berechneGami — Streak aus dem Quiz-Verlauf", () => {
  it("drei aufeinanderfolgende Tage (heute, gestern, vorgestern) ergeben Streak 3", () => {
    const db = dbMit({ quiz: [quizErg(tagVor(0), 1), quizErg(tagVor(1), 1), quizErg(tagVor(2), 1)] });
    expect(berechneGami(db).streak).toBe(3);
  });

  it("eine Luecke bricht die Streak (heute, dann vorgestern) → 1", () => {
    const db = dbMit({ quiz: [quizErg(tagVor(0), 1), quizErg(tagVor(2), 1)] });
    expect(berechneGami(db).streak).toBe(1);
  });

  it("Streak beginnt tolerant bei gestern, wenn heute noch fehlt → 2", () => {
    const db = dbMit({ quiz: [quizErg(tagVor(1), 1), quizErg(tagVor(2), 1)] });
    expect(berechneGami(db).streak).toBe(2);
  });

  it("liegt die letzte Aktivitaet vor mehr als einem Tag, ist die Streak 0", () => {
    const db = dbMit({ quiz: [quizErg(tagVor(2), 1), quizErg(tagVor(3), 1)] });
    expect(berechneGami(db).streak).toBe(0);
  });
});
