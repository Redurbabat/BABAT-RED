import { describe, it, expect, beforeEach } from "vitest";
import { createDefaultDB, type DB, type Flashcard } from "../../../../database/schema";
import type { KartenPaket } from "../data/kartenBibliothek";
import {
  addFlashcard,
  deleteFlashcard,
  tauscheFlashcard,
  setzeKartenEmoji,
  setzeKartenTags,
  istGemeistert,
  GEMEISTERT_TAGE,
  istKartenDuplikat,
  importiereKartenPaket,
  zaehlePaketStatus,
  importiereAnkiKarten,
  istAnkiTxt,
  reifeTage,
  kartenFaellig,
  jeGelernt,
  kartenStatus,
} from "./FlashcardsService";

/* Deterministische Unit-Tests der reinen/mutierenden Flashcards-Funktionen.
 * Mutatoren (return (db)=>void) werden auf createDefaultDB() angewandt und
 * ihr Effekt geprüft. localStorage kommt aus happy-dom. */

beforeEach(() => {
  localStorage.clear();
});

function frischeDB(): DB {
  return createDefaultDB();
}

const paket: KartenPaket = {
  id: "test-paket",
  fach: "Test Fach",
  ico: "🧪",
  farbe: "#c9a76a",
  beschreibung: "Test-Paket für die Unit-Tests",
  karten: [
    { f: "Frage 1", b: "Antwort 1" },
    { f: "Frage 2", b: "Antwort 2" },
    { f: "Frage 3", b: "Antwort 3" },
  ],
};

describe("istGemeistert", () => {
  it("gilt ab FSRS-Stabilität ≥ GEMEISTERT_TAGE", () => {
    expect(GEMEISTERT_TAGE).toBe(60);
    expect(istGemeistert({ fsrsS: 60 } as Flashcard)).toBe(true);
    expect(istGemeistert({ fsrsS: 120 } as Flashcard)).toBe(true);
  });

  it("gilt ab SM-2-Intervall ≥ GEMEISTERT_TAGE", () => {
    expect(istGemeistert({ srsIntervall: 60 } as Flashcard)).toBe(true);
    expect(istGemeistert({ srsIntervall: 90 } as Flashcard)).toBe(true);
  });

  it("ist false, wenn beide Felder unter der Schwelle oder undefiniert sind", () => {
    expect(istGemeistert({} as Flashcard)).toBe(false);
    expect(istGemeistert({ fsrsS: 59, srsIntervall: 59 } as Flashcard)).toBe(false);
  });
});

describe("istKartenDuplikat", () => {
  it("ist false bei leerer/whitespace-Vorderseite", () => {
    const db = frischeDB();
    expect(istKartenDuplikat(db, "")).toBe(false);
    expect(istKartenDuplikat(db, "   ")).toBe(false);
  });

  it("erkennt vorhandene Vorderseite normalisiert (trim + lowercase)", () => {
    const db = frischeDB();
    addFlashcard("Hallo Welt", "Salut")(db);
    expect(istKartenDuplikat(db, "  hallo welt ")).toBe(true);
    expect(istKartenDuplikat(db, "HALLO WELT")).toBe(true);
    expect(istKartenDuplikat(db, "unbekannt")).toBe(false);
  });
});

describe("addFlashcard", () => {
  it("legt eine Karte mit leerem fachId ohne emoji/tags an", () => {
    const db = frischeDB();
    addFlashcard("Frage", "Antwort")(db);
    expect(db.flashcards).toHaveLength(1);
    const k = db.flashcards[0];
    expect(k.fachId).toBe("");
    expect(k.front).toBe("Frage");
    expect(k.back).toBe("Antwort");
    expect(k.emoji).toBeUndefined();
    expect(k.tags).toBeUndefined();
    expect(k.id).toBeTruthy();
  });

  it("übernimmt emoji und normalisiert tags (trim + lowercase, ohne leere)", () => {
    const db = frischeDB();
    addFlashcard("F", "B", "📘", [" Mathe ", "Physik", ""])(db);
    const k = db.flashcards[0];
    expect(k.emoji).toBe("📘");
    expect(k.tags).toEqual(["mathe", "physik"]);
  });

  it("vergibt eindeutige IDs für mehrere Karten", () => {
    const db = frischeDB();
    addFlashcard("A", "1")(db);
    addFlashcard("B", "2")(db);
    expect(db.flashcards).toHaveLength(2);
    expect(db.flashcards[0].id).not.toBe(db.flashcards[1].id);
  });
});

describe("deleteFlashcard", () => {
  it("entfernt nur die Karte mit passender ID", () => {
    const db = frischeDB();
    addFlashcard("A", "1")(db);
    addFlashcard("B", "2")(db);
    const idA = db.flashcards[0].id;
    deleteFlashcard(idA)(db);
    expect(db.flashcards).toHaveLength(1);
    expect(db.flashcards[0].front).toBe("B");
  });

  it("lässt die Liste unverändert bei unbekannter ID", () => {
    const db = frischeDB();
    addFlashcard("A", "1")(db);
    deleteFlashcard("gibt-es-nicht")(db);
    expect(db.flashcards).toHaveLength(1);
  });
});

describe("tauscheFlashcard", () => {
  it("tauscht Vorder- und Rückseite", () => {
    const db = frischeDB();
    addFlashcard("Frage", "Antwort")(db);
    const id = db.flashcards[0].id;
    tauscheFlashcard(id)(db);
    expect(db.flashcards[0].front).toBe("Antwort");
    expect(db.flashcards[0].back).toBe("Frage");
  });

  it("ignoriert unbekannte IDs", () => {
    const db = frischeDB();
    addFlashcard("Frage", "Antwort")(db);
    tauscheFlashcard("x")(db);
    expect(db.flashcards[0].front).toBe("Frage");
    expect(db.flashcards[0].back).toBe("Antwort");
  });
});

describe("setzeKartenEmoji", () => {
  it("setzt das Emoji der Karte", () => {
    const db = frischeDB();
    addFlashcard("F", "B")(db);
    const id = db.flashcards[0].id;
    setzeKartenEmoji(id, "🎯")(db);
    expect(db.flashcards[0].emoji).toBe("🎯");
  });

  it("tut nichts bei unbekannter ID", () => {
    const db = frischeDB();
    addFlashcard("F", "B")(db);
    setzeKartenEmoji("nope", "🎯")(db);
    expect(db.flashcards[0].emoji).toBeUndefined();
  });
});

describe("setzeKartenTags", () => {
  it("dedupliziert, trimmt und schreibt tags klein", () => {
    const db = frischeDB();
    addFlashcard("F", "B")(db);
    const id = db.flashcards[0].id;
    setzeKartenTags(id, [" A ", "a", "B", "", "b"])(db);
    expect(db.flashcards[0].tags).toEqual(["a", "b"]);
  });
});

describe("zaehlePaketStatus", () => {
  it("meldet alle Karten als neu, wenn das Fach fehlt", () => {
    const db = frischeDB();
    expect(zaehlePaketStatus(db, paket)).toEqual({ vorhanden: 0, neu: 3 });
  });

  it("zählt nach dem Import alle als vorhanden", () => {
    const db = frischeDB();
    importiereKartenPaket(paket)(db);
    expect(zaehlePaketStatus(db, paket)).toEqual({ vorhanden: 3, neu: 0 });
  });

  it("unterscheidet bei teilweiser Überschneidung korrekt", () => {
    const db = frischeDB();
    importiereKartenPaket(paket)(db);
    const paket2: KartenPaket = {
      ...paket,
      karten: [
        { f: "Frage 1", b: "Antwort 1" },
        { f: "Frage 4", b: "Antwort 4" },
      ],
    };
    expect(zaehlePaketStatus(db, paket2)).toEqual({ vorhanden: 1, neu: 1 });
  });
});

describe("importiereKartenPaket", () => {
  it("legt Fach + Semester an und importiert alle Karten", () => {
    const db = frischeDB();
    importiereKartenPaket(paket)(db);
    expect(db.flashcards).toHaveLength(3);
    expect(db.faecher).toHaveLength(1);
    expect(db.semester).toHaveLength(1);
    const fach = db.faecher[0];
    expect(fach.name).toBe("Test Fach");
    expect(fach.color).toBe("#c9a76a");
    expect(db.flashcards.every((c) => c.fachId === fach.id)).toBe(true);
  });

  it("ist duplikatsicher: zweiter Import fügt nichts hinzu", () => {
    const db = frischeDB();
    const mut = importiereKartenPaket(paket);
    mut(db);
    mut(db); // zweifacher Import
    expect(db.flashcards).toHaveLength(3);
    expect(db.faecher).toHaveLength(1); // kein zweites Fach
    expect(db.semester).toHaveLength(1); // kein zweites Semester
  });

  it("fügt bei erneutem Import nur fehlende Karten hinzu", () => {
    const db = frischeDB();
    importiereKartenPaket(paket)(db);
    const paket2: KartenPaket = {
      ...paket,
      karten: [
        { f: "Frage 1", b: "Antwort 1" },
        { f: "Frage 4", b: "Antwort 4" },
      ],
    };
    importiereKartenPaket(paket2)(db);
    expect(db.flashcards).toHaveLength(4);
    expect(db.faecher).toHaveLength(1); // gleiches Fach wiederverwendet
    expect(db.flashcards.some((c) => c.front === "Frage 4")).toBe(true);
  });

  it("behandelt case-/whitespace-Varianten der Vorderseite als Duplikat", () => {
    const db = frischeDB();
    importiereKartenPaket(paket)(db);
    const paketVariante: KartenPaket = {
      ...paket,
      karten: [{ f: "  frage 1  ", b: "abweichend" }],
    };
    importiereKartenPaket(paketVariante)(db);
    expect(db.flashcards).toHaveLength(3); // nichts Neues, da normalisiert gleich
  });
});

describe("importiereAnkiKarten", () => {
  it("parst Tab-getrennte Zeilen, ignoriert #-Kopf und unvollständige Zeilen", () => {
    const db = frischeDB();
    const text = "# header\nFrage A\tAntwort A\nFrage B\tAntwort B\n\nNurEinFeld";
    const { mutator, gelesen } = importiereAnkiKarten(text, "fach-1");
    expect(gelesen).toBe(2);
    mutator(db);
    expect(db.flashcards).toHaveLength(2);
    expect(db.flashcards.every((c) => c.fachId === "fach-1")).toBe(true);
    expect(db.flashcards[0].front).toBe("Frage A");
    expect(db.flashcards[0].back).toBe("Antwort A");
  });

  it("überspringt Karten mit bereits vorhandener Vorderseite (global)", () => {
    const db = frischeDB();
    addFlashcard("Frage A", "alt")(db);
    const { mutator } = importiereAnkiKarten("Frage A\tneu\nFrage B\tAntwort B", "fach-1");
    mutator(db);
    // Frage A existierte schon -> nur Frage B kommt hinzu
    expect(db.flashcards).toHaveLength(2);
    expect(db.flashcards.filter((c) => c.front === "Frage A")).toHaveLength(1);
  });

  it("wirft, wenn keine gültigen Zeilen vorhanden sind", () => {
    expect(() => importiereAnkiKarten("# nur kopf", "fach-1")).toThrow();
  });
});

describe("istAnkiTxt", () => {
  it("erkennt Anki-Kopfzeilen", () => {
    expect(istAnkiTxt("#separator:tab\nFrage\tAntwort")).toBe(true);
    expect(istAnkiTxt("#html:false\nFrage\tAntwort")).toBe(true);
  });

  it("erkennt Tab-getrennte Daten ohne Kopf", () => {
    expect(istAnkiTxt("Frage\tAntwort")).toBe(true);
  });

  it("lehnt Text ohne Tab ab", () => {
    expect(istAnkiTxt("Kein Tab in dieser Zeile")).toBe(false);
  });
});

/* ---- Abgeleitete Reife-/Fälligkeits-Felder (rein lesend, bisher ungetestet) ---- */

describe("reifeTage", () => {
  it("nimmt das Maximum aus FSRS-Stabilität und SM-2-Intervall; 0 wenn beide fehlen", () => {
    expect(reifeTage({} as Flashcard)).toBe(0);
    expect(reifeTage({ fsrsS: 10 } as Flashcard)).toBe(10);
    expect(reifeTage({ srsIntervall: 15 } as Flashcard)).toBe(15);
    expect(reifeTage({ fsrsS: 10, srsIntervall: 15 } as Flashcard)).toBe(15);
  });
});

describe("kartenFaellig", () => {
  it("liefert '' ohne Termine und sonst den frühesten der beiden Termine", () => {
    expect(kartenFaellig({} as Flashcard)).toBe("");
    expect(kartenFaellig({ srsFaellig: "2026-01-10" } as Flashcard)).toBe("2026-01-10");
    // beide gesetzt → früherer gewinnt (ISO-Strings sind lexikografisch sortierbar)
    expect(kartenFaellig({ srsFaellig: "2026-01-10", fsrsFaellig: "2026-01-05" } as Flashcard)).toBe("2026-01-05");
  });
});

describe("jeGelernt", () => {
  it("ist true bei irgendeinem gesetzten SR-Feld und false für eine frische Karte", () => {
    expect(jeGelernt({} as Flashcard)).toBe(false);
    expect(jeGelernt({ srsWdh: 1 } as Flashcard)).toBe(true);
    expect(jeGelernt({ fsrsS: 5 } as Flashcard)).toBe(true);
    // 0-Werte sind falsy → gelten als noch nicht gelernt
    expect(jeGelernt({ srsWdh: 0, srsIntervall: 0, fsrsS: 0 } as Flashcard)).toBe(false);
  });
});

describe("kartenStatus", () => {
  it("stuft neu → lernen → reif → gemeistert an den Grenzen 21/60", () => {
    expect(kartenStatus({} as Flashcard)).toBe("neu");
    expect(kartenStatus({ fsrsS: 10, fsrsWdh: 2 } as Flashcard)).toBe("lernen"); // gelernt, < 21
    expect(kartenStatus({ fsrsS: 21, fsrsWdh: 1 } as Flashcard)).toBe("reif");    // genau 21
    expect(kartenStatus({ srsIntervall: 25, srsWdh: 4 } as Flashcard)).toBe("reif");
    expect(kartenStatus({ fsrsS: 60 } as Flashcard)).toBe("gemeistert");           // genau 60
    expect(kartenStatus({ srsIntervall: 90, srsWdh: 3 } as Flashcard)).toBe("gemeistert");
  });
});
