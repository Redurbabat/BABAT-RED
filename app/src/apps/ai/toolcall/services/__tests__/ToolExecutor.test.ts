import { describe, expect, it } from "vitest";
import { planeToolAktion, pruefeToolAktion, fuehreToolAktionAus, fuehreLeseWerkzeug } from "../ToolExecutor";
import { dbStore } from "../../../../../database/store";
import type { RedToolCall } from "../ToolSchema";
import { iso } from "../../../../../utils/date";

/* Tests für den Werkzeug-Ausführer: Planung (Argument→Aktion), das Verify-Gate
 * (Leak blockiert, gültige Aktion angewendet) und das Lese-Werkzeug. */

const call = (name: string, args: Record<string, unknown>): RedToolCall => ({ id: "t1", name, args });

describe("planeToolAktion", () => {
  it("baut aus notiz_anlegen eine additive Notiz-Aktion", () => {
    const a = planeToolAktion(call("notiz_anlegen", { titel: "Idee", inhalt: "Text" }));
    expect(a).not.toBeNull();
    expect(a!.toolId).toBe("notiz.anlegen");
    expect(a!.kind).toBe("notiz");
    expect(a!.schreibt).toBe(true);
    expect(a!.fehler).toBeUndefined();
  });

  it("markiert eine Buchung mit ungültigem Betrag als blockiert", () => {
    const a = planeToolAktion(call("buchung_erfassen", { betrag: -5, typ: "aus", kategorie: "X" }));
    expect(a!.fehler).toMatch(/Betrag/);
  });

  it("liefert null für ein Lese-Werkzeug und für Unbekanntes", () => {
    expect(planeToolAktion(call("notiz_suchen", { suche: "x" }))).toBeNull();
    expect(planeToolAktion(call("gibt_es_nicht", {}))).toBeNull();
  });

  it("baut aus ziel_anlegen eine additive Ziel-Aktion (mit optionaler Frist)", () => {
    const a = planeToolAktion(call("ziel_anlegen", { titel: "10k laufen", kategorie: "Gesundheit", frist: "2026-12-31", warum: "fit werden" }));
    expect(a).not.toBeNull();
    expect(a!.toolId).toBe("ziel.anlegen");
    expect(a!.detail).toMatch(/2026-12-31/);
    expect(a!.fehler).toBeUndefined();
  });

  it("blockiert ziel_anlegen ohne Titel", () => {
    expect(planeToolAktion(call("ziel_anlegen", { kategorie: "X" }))!.fehler).toMatch(/Titel/);
  });

  it("normalisiert fehlende Datums-/Zeit-Argumente auf sinnvolle Standards", () => {
    const a = planeToolAktion(call("termin_anlegen", { titel: "Meeting" }));
    expect(a!.detail).toMatch(/09:00–10:00/);
  });

  it("verwirft ein kalendarisch ungültiges Datum (2026-13-45) und nimmt heute", () => {
    const a = planeToolAktion(call("termin_anlegen", { titel: "X", datum: "2026-13-45" }));
    expect(a!.detail).not.toMatch(/2026-13-45/);
  });

  it("plusEineStunde wickelt NICHT über Mitternacht (23:30 → Ende 23:59)", () => {
    const a = planeToolAktion(call("termin_anlegen", { titel: "Spät", datum: "2026-06-30", startzeit: "23:30" }));
    expect(a!.detail).toMatch(/23:30–23:59/);
  });

  it("akzeptiert einen Schweizer Betrag mit Apostroph (1'234.50)", () => {
    const a = planeToolAktion(call("buchung_erfassen", { betrag: "1'234.50", typ: "aus", kategorie: "Miete" }));
    expect(a!.fehler).toBeUndefined();
    expect(a!.label).toMatch(/1234\.50/);
  });
});

describe("Verify-Gate (pruefeToolAktion / fuehreToolAktionAus)", () => {
  it("blockiert einen Privat-Leak (Passwort im Inhalt) VOR dem Anwenden", () => {
    const a = planeToolAktion(call("notiz_anlegen", { titel: "Zugang", inhalt: "mein passwort: 1234" }))!;
    const erg = pruefeToolAktion(a);
    expect(erg.ok).toBe(false);
    expect(erg.gruende.join(" ")).toMatch(/Leak/i);
  });

  it("wendet eine gültige Notiz-Aktion durchs Gate an (Notiz landet im Store)", () => {
    const titel = `MaschinenraumTest ${Math.round(performance.now())}`;
    const a = planeToolAktion(call("notiz_anlegen", { titel, inhalt: "sicherer Inhalt" }))!;
    const erg = fuehreToolAktionAus(a);
    expect(erg.ok).toBe(true);
    const notizen = dbStore.getSnapshot().redOs?.notizen ?? [];
    expect(notizen.some((n) => n.titel === titel)).toBe(true);
  });

  it("wendet eine Leak-Aktion NICHT an (Store bleibt unberührt)", () => {
    const titel = `LeakTest ${Math.round(performance.now())}`;
    const a = planeToolAktion(call("notiz_anlegen", { titel, inhalt: "api_key = sk-geheimnisvollundlang123" }))!;
    const erg = fuehreToolAktionAus(a);
    expect(erg.ok).toBe(false);
    const notizen = dbStore.getSnapshot().redOs?.notizen ?? [];
    expect(notizen.some((n) => n.titel === titel)).toBe(false);
  });

  it("protokolliert jede Ausführung im toolcall-Verlauf", () => {
    const a = planeToolAktion(call("todo_anlegen", { text: "Verlaufstest" }))!;
    fuehreToolAktionAus(a);
    const verlauf = dbStore.getSnapshot().redOs?.toolcall?.verlauf ?? [];
    expect(verlauf.length).toBeGreaterThan(0);
    expect(verlauf[0].toolId).toBe("todo.anlegen");
  });
});

describe("fuehreLeseWerkzeug", () => {
  it("notiz_suchen liefert einen Text (kein Absturz bei leerer Suche)", () => {
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("notiz_suchen", { suche: "" }));
    expect(typeof r).toBe("string");
    expect(r).toMatch(/Suchbegriff/);
  });

  it("finanz_lesen liefert eine Monats-Zusammenfassung (Aggregat, keine Einzelbuchung)", () => {
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("finanz_lesen", {}));
    expect(r).toMatch(/Finanzen/);
    expect(r).toMatch(/Bilanz/);
  });

  it("todo_lesen liefert die offenen Aufgaben (oder Leerhinweis)", () => {
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("todo_lesen", {}));
    expect(typeof r).toBe("string");
    expect(r).toMatch(/Aufgabe/);
  });

  it("kalender_lesen liefert kommende Termine (oder Leerhinweis)", () => {
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("kalender_lesen", { tage: 30 }));
    expect(typeof r).toBe("string");
    expect(r).toMatch(/Termine|Termin/);
  });

  it("kalender_lesen zeigt einen zukünftigen Termin an", () => {
    const morgen = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
    dbStore.update((db) => {
      db.kalender = [...(db.kalender ?? []), { id: `k_test_${morgen}`, title: "MaschinenraumTermin", date: morgen, endDate: morgen, time: "10:00", endTime: "11:00", ort: "Büro", catId: "k1", recur: "none", recurUntil: "", note: "" }];
    });
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("kalender_lesen", { tage: 14 }));
    expect(r).toMatch(/MaschinenraumTermin/);
  });

  it("gewohnheit_lesen liefert den Stand der Routinen (oder Leerhinweis)", () => {
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("gewohnheit_lesen", {}));
    expect(typeof r).toBe("string");
    expect(r).toMatch(/Gewohnheit/);
  });

  it("gewohnheit_lesen zeigt eine heute abgehakte Gewohnheit als erledigt", () => {
    const heute = iso(new Date());
    dbStore.update((db) => {
      db.gewohnheiten = [...(db.gewohnheiten ?? []), { id: `g_test_${heute}`, name: "MaschinenraumRoutine", ico: "💧", checks: [heute] }];
    });
    const r = fuehreLeseWerkzeug(dbStore.getSnapshot(), call("gewohnheit_lesen", {}));
    expect(r).toMatch(/MaschinenraumRoutine/);
    expect(r).toMatch(/erledigt/);
  });

  it("unbekanntes Lese-Werkzeug bricht nicht ab", () => {
    expect(fuehreLeseWerkzeug(dbStore.getSnapshot(), call("gibt_es_nicht", {}))).toMatch(/Unbekannt/);
  });
});
