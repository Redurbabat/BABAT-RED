import { z } from "zod";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { JarvisGateway } from "./JarvisGateway";
import { leereRegistry, registriereTool } from "./toolRegistry";
import { brauchtBestaetigung, mindestens, RISIKO_REGELN } from "./risiko";

/** Ein Protokoll-Doppel, das merkt, was geschrieben wurde. */
function testDatenbank() {
  const eintraege: Record<string, unknown>[] = [];
  return {
    eintraege,
    db: { auditEntries: { add: async (e: Record<string, unknown>) => { eintraege.push(e); return "id"; } } } as never,
  };
}

function testBerechtigungen(entscheidung: "allow" | "ask" | "deny" = "allow") {
  return { decision: async () => entscheidung } as never;
}

const kontextNutzer = { ausloeser: "nutzer" } as const;

describe("JARVIS-Gateway — der eine Weg nach draussen", () => {
  beforeEach(() => leereRegistry());

  it("kennt kein unbekanntes Werkzeug", async () => {
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    const ergebnis = await gateway.fuehreAus({ tool: "gibts.nicht", eingabe: {}, kontext: kontextNutzer });
    expect(ergebnis.art).toBe("fehler");
  });

  it("lässt keine Eingabe durch, die nicht zum Schema passt", async () => {
    const lauf = vi.fn();
    registriereTool({
      id: "test.zahl", gruppe: "system", beschreibung: "Zahl", risiko: "niedrig", scopes: [],
      eingabe: z.object({ wert: z.number() }), ausgabe: z.object({ ok: z.boolean() }),
      ausfuehren: () => { lauf(); return { ok: true }; },
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    const ergebnis = await gateway.fuehreAus({ tool: "test.zahl", eingabe: { wert: "keine Zahl" }, kontext: kontextNutzer });
    expect(ergebnis.art).toBe("fehler");
    expect(lauf, "das Werkzeug darf gar nicht erst laufen").not.toHaveBeenCalled();
  });

  it("führt niedriges Risiko ohne Rückfrage aus", async () => {
    registriereTool({
      id: "test.lesen", gruppe: "suche", beschreibung: "Lesen", risiko: "niedrig", scopes: [],
      eingabe: z.object({}), ausgabe: z.object({ treffer: z.number() }),
      ausfuehren: () => ({ treffer: 3 }),
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    const ergebnis = await gateway.fuehreAus({ tool: "test.lesen", eingabe: {}, kontext: kontextNutzer });
    expect(ergebnis).toEqual({ art: "erledigt", tool: "test.lesen", ausgabe: { treffer: 3 } });
  });

  it("hält bei mittlerem Risiko an und nennt Umfang und Ziel", async () => {
    const lauf = vi.fn();
    registriereTool({
      id: "test.anlegen", gruppe: "erfassen", beschreibung: "Anlegen", risiko: "mittel", scopes: [],
      eingabe: z.object({ titel: z.string() }), ausgabe: z.object({ ok: z.boolean() }),
      frage: (e) => `${e.titel} anlegen?`,
      ausfuehren: () => { lauf(); return { ok: true }; },
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    const frage = await gateway.fuehreAus({ tool: "test.anlegen", eingabe: { titel: "Zahnarzt" }, kontext: kontextNutzer });
    expect(frage).toMatchObject({ art: "bestaetigung", frage: "Zahnarzt anlegen?", risiko: "mittel" });
    expect(lauf).not.toHaveBeenCalled();

    const nachher = await gateway.fuehreAus({ tool: "test.anlegen", eingabe: { titel: "Zahnarzt" }, kontext: kontextNutzer, bestaetigt: true });
    expect(nachher.art).toBe("erledigt");
    expect(lauf).toHaveBeenCalledOnce();
  });

  it("fragt bei hohem Risiko auch dann, wenn Mittleres automatisch laufen darf", async () => {
    registriereTool({
      id: "test.loeschen", gruppe: "dateien", beschreibung: "Löschen", risiko: "hoch", scopes: [],
      eingabe: z.object({ anzahl: z.number() }), ausgabe: z.object({ ok: z.boolean() }),
      frage: (e) => `${e.anzahl} Dateien löschen?`,
      ausfuehren: () => ({ ok: true }),
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen(), { mittleresAutomatisch: true });
    const ergebnis = await gateway.fuehreAus({ tool: "test.loeschen", eingabe: { anzahl: 42 }, kontext: kontextNutzer });
    expect(ergebnis).toMatchObject({ art: "bestaetigung", frage: "42 Dateien löschen?" });
  });

  it("sperrt Tresor, Intima und privates Tagebuch — auch für den Nutzer selbst", async () => {
    for (const scope of ["vault.read", "intima.read", "privateJournal.read", "password.read"] as const) {
      leereRegistry();
      registriereTool({
        id: "test.privat", gruppe: "system", beschreibung: "Privat", risiko: "niedrig", scopes: [scope],
        eingabe: z.object({}), ausgabe: z.object({ ok: z.boolean() }),
        ausfuehren: () => ({ ok: true }),
      });
      const { db } = testDatenbank();
      const gateway = new JarvisGateway(db, testBerechtigungen("allow"));
      const ergebnis = await gateway.fuehreAus({ tool: "test.privat", eingabe: {}, kontext: kontextNutzer });
      expect(ergebnis.art, scope).toBe("verweigert");
    }
  });

  it("verlangt die KI-Freigabe, wenn ein Modell auslöst — nicht, wenn der Nutzer tippt", async () => {
    registriereTool({
      id: "test.notizen", gruppe: "suche", beschreibung: "Notizen", risiko: "niedrig", scopes: ["notes.read"],
      eingabe: z.object({}), ausgabe: z.object({ ok: z.boolean() }),
      ausfuehren: () => ({ ok: true }),
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen("ask"));
    expect((await gateway.fuehreAus({ tool: "test.notizen", eingabe: {}, kontext: { ausloeser: "nutzer" } })).art).toBe("erledigt");
    expect((await gateway.fuehreAus({ tool: "test.notizen", eingabe: {}, kontext: { ausloeser: "ki" } })).art).toBe("verweigert");
    expect((await gateway.fuehreAus({ tool: "test.notizen", eingabe: {}, kontext: { ausloeser: "automation" } })).art).toBe("verweigert");
  });

  it("meldet eine unerwartete Antwort des Werkzeugs, statt sie durchzureichen", async () => {
    registriereTool({
      id: "test.kaputt", gruppe: "system", beschreibung: "Kaputt", risiko: "niedrig", scopes: [],
      eingabe: z.object({}), ausgabe: z.object({ zahl: z.number() }),
      ausfuehren: () => ({ zahl: "keine Zahl" } as never),
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    expect((await gateway.fuehreAus({ tool: "test.kaputt", eingabe: {}, kontext: kontextNutzer })).art).toBe("fehler");
  });

  it("fängt einen Absturz des Werkzeugs ab", async () => {
    registriereTool({
      id: "test.wirft", gruppe: "system", beschreibung: "Wirft", risiko: "niedrig", scopes: [],
      eingabe: z.object({}), ausgabe: z.object({ ok: z.boolean() }),
      ausfuehren: () => { throw new Error("Gerät antwortet nicht"); },
    });
    const { db } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    const ergebnis = await gateway.fuehreAus({ tool: "test.wirft", eingabe: {}, kontext: kontextNutzer });
    expect(ergebnis).toMatchObject({ art: "fehler", grund: "Gerät antwortet nicht" });
  });
});

describe("JARVIS-Protokoll — was getan wurde, nicht womit", () => {
  beforeEach(() => leereRegistry());

  it("schreibt bei mittlerem Risiko einen Eintrag — ohne die Eingabe", async () => {
    registriereTool({
      id: "test.notiz", gruppe: "erfassen", beschreibung: "Notiz", risiko: "mittel", scopes: [],
      eingabe: z.object({ geheim: z.string() }), ausgabe: z.object({ ok: z.boolean() }),
      ausfuehren: () => ({ ok: true }),
    });
    const { db, eintraege } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    await gateway.fuehreAus({ tool: "test.notiz", eingabe: { geheim: "mein Passwort lautet Hund" }, kontext: kontextNutzer, bestaetigt: true });

    expect(eintraege).toHaveLength(1);
    const eintrag = JSON.stringify(eintraege[0]);
    expect(eintrag).toContain("jarvis.tool");
    expect(eintrag).toContain("test.notiz");
    expect(eintrag, "die Eingabe darf NIE im Protokoll stehen").not.toContain("Hund");
    expect(eintrag).not.toContain("geheim");
  });

  it("protokolliert niedriges Risiko nicht — sonst ertrinkt das Protokoll", async () => {
    registriereTool({
      id: "test.suche", gruppe: "suche", beschreibung: "Suche", risiko: "niedrig", scopes: [],
      eingabe: z.object({}), ausgabe: z.object({ ok: z.boolean() }),
      ausfuehren: () => ({ ok: true }),
    });
    const { db, eintraege } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    await gateway.fuehreAus({ tool: "test.suche", eingabe: {}, kontext: kontextNutzer });
    expect(eintraege).toHaveLength(0);
  });

  it("hält fest, ob bestätigt wurde", async () => {
    registriereTool({
      id: "test.hoch", gruppe: "dateien", beschreibung: "Hoch", risiko: "hoch", scopes: [],
      eingabe: z.object({}), ausgabe: z.object({ ok: z.boolean() }),
      ausfuehren: () => ({ ok: true }),
    });
    const { db, eintraege } = testDatenbank();
    const gateway = new JarvisGateway(db, testBerechtigungen());
    await gateway.fuehreAus({ tool: "test.hoch", eingabe: {}, kontext: kontextNutzer, bestaetigt: true });
    expect(eintraege[0]).toMatchObject({ details: { bestaetigt: true, risiko: "hoch" } });
  });
});

describe("Risikostufen", () => {
  it("verlangt bei hoch und kritisch IMMER eine Bestätigung", () => {
    expect(brauchtBestaetigung("hoch", true)).toBe(true);
    expect(brauchtBestaetigung("kritisch", true)).toBe(true);
  });

  it("lässt niedriges Risiko immer durch", () => {
    expect(brauchtBestaetigung("niedrig", false)).toBe(false);
  });

  it("macht mittleres Risiko von der Einstellung abhängig", () => {
    expect(brauchtBestaetigung("mittel", false)).toBe(true);
    expect(brauchtBestaetigung("mittel", true)).toBe(false);
  });

  it("ordnet die Stufen von harmlos nach schwerwiegend", () => {
    expect(mindestens("kritisch", "hoch")).toBe(true);
    expect(mindestens("niedrig", "mittel")).toBe(false);
  });

  it("protokolliert alles ausser niedrigem Risiko", () => {
    expect(RISIKO_REGELN.niedrig.protokoll).toBe(false);
    for (const stufe of ["mittel", "hoch", "kritisch"] as const) {
      expect(RISIKO_REGELN[stufe].protokoll, stufe).toBe(true);
    }
  });
});
