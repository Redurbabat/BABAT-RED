import { describe, it, expect } from "vitest";
import { ziehSchritte, istKritisch, aufgabenTyp, validiereSchritt, ziehAktionen, ziehTermine, REGELN_DEFAULT } from "../LoopEngineService";
import { istSchwereAufgabe } from "../LoopRouterService";
import { darfWerkzeug } from "../LoopAgentsService";

/* 🔄 RED Loop OS — Unit-Tests der reinen Engine-Funktionen (Welle 2).
 * Async-Engine + Gate laufen im E2E (tools/e2e/test-loop.mjs); hier die
 * deterministische Logik: Plan-Parsing, Kritisch-Erkennung, Validator,
 * Aktions-Extraktion, Router-Heuristik, Berechtigungen. */

describe("ziehSchritte (Plan-Parsing, tolerant)", () => {
  it("zieht ein sauberes JSON-Array", () => {
    expect(ziehSchritte('["A", "B"]', "Ziel")).toEqual(["A", "B"]);
  });
  it("zieht das Array auch aus Geschwätz drumherum", () => {
    expect(ziehSchritte('Klar, gerne: ["Sichten", "Schreiben"] — viel Erfolg!', "Ziel")).toEqual(["Sichten", "Schreiben"]);
  });
  it("kappt auf 4 Schritte", () => {
    expect(ziehSchritte('["1","2","3","4","5","6"]', "Z")).toHaveLength(4);
  });
  it("fällt bei kaputtem JSON ehrlich aufs Ziel zurück", () => {
    expect(ziehSchritte("Ich mache einfach mal was.", "Mein Ziel")).toEqual(["Mein Ziel"]);
    expect(ziehSchritte('["kaputt", ', "Mein Ziel")).toEqual(["Mein Ziel"]);
  });
});

describe("istKritisch (Gate-Pflicht)", () => {
  it.each(["Alte Notizen löschen", "delete everything", "Geld überweisen", "in main mergen", "Supabase-Schema ändern", "api_key rotieren"])(
    "erkennt: %s", (s) => expect(istKritisch(s)).toBe(true),
  );
  it("lässt Harmloses durch", () => {
    expect(istKritisch("Fasse meine Woche zusammen")).toBe(false);
    expect(istKritisch("")).toBe(false);
  });
});

describe("aufgabenTyp (Trust-Gruppen)", () => {
  it("gruppiert nach Absicht", () => {
    expect(aufgabenTyp("Fasse meine Woche zusammen")).toBe("zusammenfassen");
    expect(aufgabenTyp("Recherchiere nach Ideen")).toBe("recherche");
    expect(aufgabenTyp("Plane meinen Tag")).toBe("planen");
    expect(aufgabenTyp("Irgendwas anderes")).toBe("allgemein");
  });
  it("kritische Ziele bilden ihren eigenen Typ (bleibt immer watch)", () => {
    expect(aufgabenTyp("Alles löschen bitte")).toBe("kritisch");
  });
});

describe("validiereSchritt (Validator vor jeder Übernahme)", () => {
  it("lehnt leere und zu dünne Antworten ab", () => {
    expect(validiereSchritt("").ok).toBe(false);
    expect(validiereSchritt("zu kurz").ok).toBe(false);
  });
  it("Privat-Leak-Wächter blockiert IMMER", () => {
    const erg = validiereSchritt("Hier dein passwort: 12345, gern geschehen — ausführlich genug.");
    expect(erg.ok).toBe(false);
    expect(erg.gruende.join()).toMatch(/Privat-Leak/);
  });
  it("lehnt Duplikate ab (Schritt brachte nichts Neues)", () => {
    const antwort = "Dieselbe Antwort wie vorher, lang genug für den Check.";
    expect(validiereSchritt(antwort, `### Schritt 1\n${antwort}`).ok).toBe(false);
  });
  it("akzeptiert eine plausible neue Antwort", () => {
    expect(validiereSchritt("Eine ordentliche, neue Antwort mit Substanz.", "### Schritt 1\nWas anderes").ok).toBe(true);
  });
});

describe("ziehAktionen (Werkzeug Aufgaben, deterministisch)", () => {
  it("zieht Listen-Zeilen in allen Formaten", () => {
    const text = "Fazit:\n- Prüfung vorbereiten\n1. Ordner aufräumen\n* Karten wiederholen\nTODO: Rechnung einreichen\nnormaler Satz.";
    expect(ziehAktionen(text)).toEqual(["Prüfung vorbereiten", "Ordner aufräumen", "Karten wiederholen", "Rechnung einreichen"]);
  });
  it("kappt auf 8 und ignoriert Zu-Kurzes", () => {
    const viele = Array.from({ length: 12 }, (_, i) => `- Aufgabe Nummer ${i + 1}`).join("\n");
    expect(ziehAktionen(viele)).toHaveLength(8);
    expect(ziehAktionen("- ab\n- ok, das reicht")).toEqual(["ok, das reicht"]);
  });
  it("leeres Ergebnis → keine Aktionen", () => {
    expect(ziehAktionen("")).toEqual([]);
  });
});

describe("ziehTermine (Werkzeug Erinnerungen, @Datum-Marker)", () => {
  it("zieht nur Zeilen mit @YYYY-MM-DD und trennt Datum vom Text", () => {
    const text = "- Prüfung anmelden @2026-07-20\n- Ordner aufräumen\n1. Zahnarzt @2026-08-01 anrufen";
    expect(ziehTermine(text)).toEqual([
      { text: "Prüfung anmelden", datum: "2026-07-20" },
      { text: "Zahnarzt anrufen", datum: "2026-08-01" },
    ]);
  });
  it("saubere Trennung: @Datum-Zeilen sind KEINE To-Dos (und umgekehrt)", () => {
    const text = "- Prüfung anmelden @2026-07-20\n- Ordner aufräumen";
    expect(ziehAktionen(text)).toEqual(["Ordner aufräumen"]);
    expect(ziehTermine(text)).toHaveLength(1);
  });
  it("Nicht-Listen-Zeilen und leere Texte fallen raus", () => {
    expect(ziehTermine("Am @2026-07-20 passiert etwas.")).toEqual([]);
    expect(ziehTermine("- @2026-07-20")).toEqual([]);
  });
});

describe("Router-Heuristik + Berechtigungen", () => {
  it("istSchwereAufgabe: lang oder analytisch → Cloud-Kandidat", () => {
    expect(istSchwereAufgabe("Analysiere meine Finanzstruktur")).toBe(true);
    expect(istSchwereAufgabe("x".repeat(150))).toBe(true);
    expect(istSchwereAufgabe("Fasse kurz zusammen")).toBe(false);
  });
  it("VAULT liest nur; NOVA darf Notiz+Aufgabe; Unbekannte = Standard", () => {
    expect(darfWerkzeug("vault", "notiz")).toBe(false);
    expect(darfWerkzeug("pm", "notiz")).toBe(true);
    expect(darfWerkzeug("pm", "aufgabe")).toBe(true);
    expect(darfWerkzeug("gibtsnicht", "lesen")).toBe(true);
    expect(darfWerkzeug("gibtsnicht", "notiz")).toBe(false);
  });
  it("Stopp-Defaults stehen (kein Loop ohne Stopp-Bedingung)", () => {
    expect(REGELN_DEFAULT).toEqual({ maxZyklen: 10, maxMinuten: 15, maxKostenUsd: 0.5, maxFehlerFolge: 3 });
  });
});
