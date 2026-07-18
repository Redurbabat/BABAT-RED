import { describe, expect, it } from "vitest";
import { RED_TOOLS, findeTool, toolsFuerProvider } from "./redTools";
import { dbStore } from "../../../../database/store";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* RED Tools sind der sichere, deterministische Kern des Function-Callings:
 * Argumente werden validiert, ein Mutator gebaut — ausgeführt wird nur nach
 * Bestätigung. Hier: Validierung, Zusammenfassung, Provider-Format, Mutator-Effekt. */

describe("redTools — Validierung & Pläne", () => {
  it("bietet die 4 sicheren, additiven Werkzeuge", () => {
    expect(RED_TOOLS.map((t) => t.name).sort()).toEqual(
      ["ausgabe_erfassen", "notiz_erstellen", "termin_erstellen", "todo_erstellen"],
    );
  });

  it("notiz_erstellen: Titel Pflicht, sonst ok + Mutator + Zusammenfassung", () => {
    const t = findeTool("notiz_erstellen")!;
    expect(t.plane({}).ok).toBe(false);
    const plan = t.plane({ titel: "Blitzidee", inhalt: "Text" });
    expect(plan.ok).toBe(true);
    expect(plan.zusammenfassung).toContain("Blitzidee");
    expect(typeof plan.mutator).toBe("function");
  });

  it("termin_erstellen: verlangt ISO-Datum YYYY-MM-DD", () => {
    const t = findeTool("termin_erstellen")!;
    expect(t.plane({ titel: "X", datum: "Freitag" }).ok).toBe(false);
    expect(t.plane({ titel: "X", datum: "2026-05-01", zeit: "09:00" }).ok).toBe(true);
  });

  it("ausgabe_erfassen: Betrag muss positiv sein", () => {
    const t = findeTool("ausgabe_erfassen")!;
    expect(t.plane({ betrag: 0, kategorie: "Essen" }).ok).toBe(false);
    const plan = t.plane({ betrag: 12.5, kategorie: "Essen" });
    expect(plan.ok).toBe(true);
    expect(plan.zusammenfassung).toContain("Essen");
  });

  it("der Mutator legt wirklich eine Notiz an (nach Bestätigung)", () => {
    const t = findeTool("notiz_erstellen")!;
    const plan = t.plane({ titel: "ECHTE-TESTNOTIZ", inhalt: "Inhalt" });
    const db = dbStore.getSnapshot();
    const vorher = leseRedOs(db).notizen.filter((n) => n.titel === "ECHTE-TESTNOTIZ").length;
    plan.mutator!(db);
    const nachher = leseRedOs(db).notizen.filter((n) => n.titel === "ECHTE-TESTNOTIZ").length;
    expect(nachher).toBe(vorher + 1);
  });

  it("toolsFuerProvider liefert das jeweilige Provider-Format", () => {
    const oa = toolsFuerProvider("openai") as { type?: string; function?: { name?: string } }[];
    expect(oa[0].type).toBe("function");
    expect(oa[0].function?.name).toBe("notiz_erstellen");
    const an = toolsFuerProvider("anthropic") as { name?: string; input_schema?: unknown }[];
    expect(an[0].name).toBe("notiz_erstellen");
    expect(an[0].input_schema).toBeTruthy();
  });
});
