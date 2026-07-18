import { afterEach, describe, it, expect } from "vitest";
import { ziehSchritte, istKritisch, aufgabenTyp, validiereSchritt, aufgabenTier, REGELN_DEFAULT, loopState } from "../LoopKernService";
import type { DB } from "../../../../../database/schema";
import { ziehAktionen, ziehTermine, loopStatistik, legeFaelligeAufgabenAn } from "../LoopWerkzeugeService";
import { dbStore } from "../../../../../database/store";
import { iso } from "../../../../../utils/date";
import type { LoopAufgabe } from "../../../../../database/schema";
import { istSchwereAufgabe } from "../LoopRouterService";
import { darfWerkzeug } from "../LoopAgentsService";
import { kostenProTag } from "../../../ops/services/OpsService";
import type { OpsEintrag } from "../../../../../database/schema";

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
  it("Teil-Text eines früheren Abschnitts ist KEIN Duplikat (Review-Fix W7)", () => {
    const bisher = "### Schritt 1\nDie Woche lief gut. Projekt Synapse ist vorangekommen und die Prüfung naht.";
    expect(validiereSchritt("Projekt Synapse ist vorangekommen und die Prüfung naht.", bisher).ok).toBe(true);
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
  it("kalendarisch ungültige @Daten (2026-06-31, 2026-13-45) werden übersprungen", () => {
    expect(ziehTermine("- Termin X @2026-06-31")).toEqual([]);
    expect(ziehTermine("- Termin Y @2026-13-45")).toEqual([]);
    // gültiger Nachbar bleibt erhalten
    expect(ziehTermine("- Ungültig @2026-02-30\n- Gültig @2026-02-28")).toEqual([{ text: "Gültig", datum: "2026-02-28" }]);
  });
});

describe("legeFaelligeAufgabenAn (Fälligkeit, lokal/driftfrei)", () => {
  const vorTagen = (t: number) => iso(new Date(Date.now() - t * 86_400_000));
  const setWdk = (letzter: string | undefined, tage = 7) => dbStore.update((db) => {
    const l = loopState(db);
    l.aufgaben = [];
    l.notAus = false;
    l.wiederkehrend = [{ id: "w1", ziel: "Woche zusammenfassen", agent: "pm", tage, letzter }];
  });
  afterEach(() => dbStore.update((db) => { const l = loopState(db); l.wiederkehrend = []; l.aufgaben = []; }));

  it("fällig (letzter ≥ tage her) → legt genau eine OFFENE Aufgabe an", () => {
    setWdk(vorTagen(8), 7);
    let n = 0;
    dbStore.update((db) => { n = legeFaelligeAufgabenAn(db); });
    expect(n).toBe(1);
    const auf = dbStore.getSnapshot().redOs?.loop?.aufgaben ?? [];
    expect(auf.some((a) => a.ziel === "Woche zusammenfassen" && a.status === "offen")).toBe(true);
  });

  it("NICHT fällig (letzter < tage her) → keine Aufgabe", () => {
    setWdk(vorTagen(3), 7);
    let n = -1;
    dbStore.update((db) => { n = legeFaelligeAufgabenAn(db); });
    expect(n).toBe(0);
  });

  it("Not-Aus stoppt das Anlegen komplett", () => {
    setWdk(vorTagen(30), 7);
    dbStore.update((db) => { loopState(db).notAus = true; });
    let n = -1;
    dbStore.update((db) => { n = legeFaelligeAufgabenAn(db); });
    expect(n).toBe(0);
  });
});

describe("loopStatistik (reine Ableitung fürs Governance-Panel)", () => {
  const basis = { id: "x", ziel: "z", agent: "pm", fehlerFolge: 0, zeit: "2026-07-11T08:00:00Z" };
  const auf = (p: Partial<LoopAufgabe>): LoopAufgabe => ({ ...basis, typ: "zusammenfassen", status: "fertig", zyklen: 3, kosten: 0.02, ...p } as LoopAufgabe);
  it("gruppiert beendete Läufe je Typ mit Quote/Ø-Werten", () => {
    const stats = loopStatistik([
      auf({ id: "a", zyklen: 2, kosten: 0.01, gestartet: "2026-07-11T08:00:00Z", beendet: "2026-07-11T08:02:00Z" }),
      auf({ id: "b", status: "fehler", zyklen: 4, kosten: 0.03 }),
      auf({ id: "c", typ: "planen", status: "laufend" }), // läuft noch → zählt nicht
    ]);
    expect(stats).toHaveLength(1);
    expect(stats[0]).toMatchObject({ typ: "zusammenfassen", laeufe: 2, fertig: 1, quote: 0.5, mittelZyklen: 3 });
    expect(stats[0].mittelKostenUsd).toBeCloseTo(0.02);
    expect(stats[0].mittelDauerMin).toBeCloseTo(2); // nur der Lauf mit Zeitstempeln
  });
  it("ohne beendete Läufe → leer; sortiert nach Läufen absteigend", () => {
    expect(loopStatistik([auf({ status: "offen" })])).toEqual([]);
    const stats = loopStatistik([
      auf({ id: "1", typ: "planen" }),
      auf({ id: "2" }), auf({ id: "3" }),
    ]);
    expect(stats.map((s) => s.typ)).toEqual(["zusammenfassen", "planen"]);
    expect(stats[0].mittelDauerMin).toBeNull();
  });
});

describe("kostenProTag (Ops-Verlauf, pure)", () => {
  const e = (zeit: string, kosten: number): OpsEintrag => ({ id: "x", zeit, provider: "ollama", model: "m", tokensIn: 1, tokensOut: 1, kosten, ms: 1, ok: true });
  it("summiert je Tag und füllt fehlende Tage mit 0", () => {
    const heute = new Date("2026-07-11T12:00:00Z");
    const tage = kostenProTag([e("2026-07-11T08:00:00Z", 0.01), e("2026-07-11T09:00:00Z", 0.02), e("2026-07-09T09:00:00Z", 0.5)], 3, heute);
    expect(tage).toEqual([
      { tag: "2026-07-09", kosten: 0.5 },
      { tag: "2026-07-10", kosten: 0 },
      { tag: "2026-07-11", kosten: expect.closeTo(0.03) },
    ]);
  });
  it("leeres Log → nur Null-Tage in korrekter Länge", () => {
    const tage = kostenProTag([], 14);
    expect(tage).toHaveLength(14);
    expect(tage.every((t) => t.kosten === 0)).toBe(true);
  });
});

describe("aufgabenTier (Crash-Guard, Review-Fix W8)", () => {
  it("Sammel-Typen bleiben immer watch", () => {
    const db = {} as DB;
    expect(aufgabenTier(db, "kritisch")).toBe("watch");
    expect(aufgabenTier(db, "allgemein")).toBe("watch");
  });
  it("partielles trust-Objekt (trust ohne .aktionen) crasht NICHT → watch", () => {
    // Szenario aus altem Backup/Fremd-Write: trust da, aber aktionen fehlt.
    const db = { redOs: { trust: { ereignisse: [] } } } as unknown as DB;
    expect(() => aufgabenTier(db, "zusammenfassen")).not.toThrow();
    expect(aufgabenTier(db, "zusammenfassen")).toBe("watch");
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
