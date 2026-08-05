import { describe, it, expect } from "vitest";
import type { Flashcard } from "../../../../database/schema";
import {
  tippAntwort,
  istTippGeeignet,
  waehleTippKarten,
  bewerteTipp,
  fasseTippSession,
} from "./TippQuiz";

/* Deterministische Unit-Tests der reinen Tipp-Quiz-Helfer.
 * Distanz-Erwartungen sind aus utils/text.editDistance sorgfältig abgeleitet. */

let seq = 0;
function karte(p: Partial<Flashcard> = {}): Flashcard {
  return { id: "k" + seq++, fachId: "m", front: "F", back: "B", ...p };
}

describe("tippAntwort", () => {
  it("nutzt bei normaler Karte die Rückseite als Lösung", () => {
    const r = tippAntwort(karte({ front: "Hauptstadt von Frankreich", back: "Paris" }));
    expect(r).toEqual({ frage: "Hauptstadt von Frankreich", loesung: "Paris", cloze: false });
  });

  it("zieht die Cloze-Lücke aus der Vorderseite als Lösung", () => {
    const r = tippAntwort(karte({ front: "Die Hauptstadt ist {{Paris}}", back: "egal" }));
    expect(r).toEqual({ frage: "Die Hauptstadt ist {{Paris}}", loesung: "Paris", cloze: true });
  });

  it("verbindet mehrere Cloze-Lücken und trimmt sie", () => {
    const r = tippAntwort(karte({ front: "{{ Anna }} und {{Bela}}", back: "x" }));
    expect(r.loesung).toBe("Anna Bela");
    expect(r.cloze).toBe(true);
  });
});

describe("istTippGeeignet", () => {
  it("akzeptiert kurze einzeilige Rückseiten", () => {
    expect(istTippGeeignet(karte({ back: "Paris" }))).toBe(true);
  });

  it("lehnt leere, lange oder mehrzeilige Lösungen ab", () => {
    expect(istTippGeeignet(karte({ back: "" }))).toBe(false);
    expect(istTippGeeignet(karte({ back: "Zeile 1\nZeile 2" }))).toBe(false);
    expect(istTippGeeignet(karte({ back: "x".repeat(49) }))).toBe(false);
    expect(istTippGeeignet(karte({ back: "x".repeat(48) }))).toBe(true);
  });

  it("akzeptiert Cloze-Karten mit langer Vorderseite, aber kurzem Lückenwort", () => {
    const lang = "Ein sehr langer Satz mit vielen Wörtern und der Lücke {{Ohm}} am Ende";
    expect(istTippGeeignet(karte({ front: lang, back: "" }))).toBe(true);
  });
});

describe("waehleTippKarten", () => {
  it("filtert ungeeignete Karten heraus, behält die Reihenfolge und leitet Felder ab", () => {
    const kurz = karte({ front: "F1", back: "Paris" });
    const lang = karte({ front: "F2", back: "y".repeat(60) });
    const cloze = karte({ front: "Wert von {{Ohm}}", back: "" });
    const leer = karte({ front: "F4", back: "" });
    const r = waehleTippKarten([kurz, lang, cloze, leer]);
    expect(r.map((t) => t.karte.id)).toEqual([kurz.id, cloze.id]);
    expect(r[0]).toEqual({ karte: kurz, frage: "F1", loesung: "Paris", cloze: false });
    expect(r[1].cloze).toBe(true);
    expect(r[1].loesung).toBe("Ohm");
  });

  it("kappt die Auswahl auf das Limit", () => {
    const a = karte({ back: "Aha" });
    const b = karte({ back: "Beh" });
    const c = karte({ back: "Ceh" });
    expect(waehleTippKarten([a, b, c], { limit: 2 }).map((t) => t.karte.id)).toEqual([a.id, b.id]);
    expect(waehleTippKarten([a, b, c], { limit: 0 })).toHaveLength(0);
  });

  it("respektiert ein eigenes maxLen (kürzere Grenze schließt mittellange Antworten aus)", () => {
    const kurz = karte({ back: "Ohm" });            // 3 Zeichen
    const mittel = karte({ back: "x".repeat(20) });  // 20 Zeichen
    expect(waehleTippKarten([kurz, mittel], { maxLen: 10 }).map((t) => t.karte.id)).toEqual([kurz.id]);
    expect(waehleTippKarten([kurz, mittel], { maxLen: 25 })).toHaveLength(2);
  });

  it("liefert für ein leeres Kartendeck eine leere Auswahl", () => {
    expect(waehleTippKarten([])).toEqual([]);
  });
});

describe("bewerteTipp", () => {
  it("wertet exakte (normalisierte) Treffer als korrekt", () => {
    expect(bewerteTipp("  Paris  ", "paris")).toEqual({ korrekt: true, distanz: 0, fastRichtig: false });
  });

  it("erlaubt einen Tippfehler bei mittellangen Wörtern (Toleranz 1)", () => {
    // "pariss" vs "paris" = 1 Einfügung, b.length 5 -> Toleranz 1
    expect(bewerteTipp("Pariss", "Paris")).toEqual({ korrekt: true, distanz: 1, fastRichtig: false });
  });

  it("markiert knappe Fehler als fastRichtig (ein Fehler über der Toleranz)", () => {
    // "pairs" vs "paris" = Distanz 2, Toleranz 1 -> falsch, aber fastRichtig
    expect(bewerteTipp("Pairs", "Paris")).toEqual({ korrekt: false, distanz: 2, fastRichtig: true });
  });

  it("ist bei kurzen Wörtern (Toleranz 0) streng", () => {
    // "hus" vs "haus" = Distanz 1, b.length 4 -> Toleranz 0 -> falsch, fastRichtig
    expect(bewerteTipp("Hus", "Haus")).toEqual({ korrekt: false, distanz: 1, fastRichtig: true });
  });

  it("wertet leere Eingabe als falsch mit voller Distanz", () => {
    expect(bewerteTipp("   ", "Paris")).toEqual({ korrekt: false, distanz: 5, fastRichtig: false });
  });

  it("erlaubt bei langen Lösungen (> 8 Zeichen) zwei Tippfehler (Toleranz 2)", () => {
    // b.length 10 > 8 -> Toleranz 2; zwei Substitutionen am Ende = Distanz 2 -> korrekt
    expect(bewerteTipp("abcdefghkl", "abcdefghij")).toEqual({ korrekt: true, distanz: 2, fastRichtig: false });
  });

  it("markiert bei langen Lösungen drei Fehler als knapp daneben (fastRichtig)", () => {
    // drei Substitutionen = Distanz 3, Toleranz 2 -> falsch, aber distanz <= toleranz+1 -> fastRichtig
    expect(bewerteTipp("abcdefgklm", "abcdefghij")).toEqual({ korrekt: false, distanz: 3, fastRichtig: true });
  });
});

describe("fasseTippSession", () => {
  it("zählt richtig und rundet die Quote", () => {
    expect(fasseTippSession([{ korrekt: true }, { korrekt: false }, { korrekt: true }]))
      .toEqual({ gesamt: 3, richtig: 2, quote: 67 });
  });

  it("liefert eine leere Session sauber als Nullwerte", () => {
    expect(fasseTippSession([])).toEqual({ gesamt: 0, richtig: 0, quote: 0 });
  });
});
