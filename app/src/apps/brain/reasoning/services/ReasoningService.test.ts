import { describe, it, expect } from "vitest";
import { setzeAbschnitt, baueMorningBrief, vaultDiagnose, neueDecision } from "./ReasoningService";
import { leseRedOs } from "../../wissen/services/WissenService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* RED Reasoning schreibt strukturierte Notizen zurück. Kernstück ist die
 * idempotente Abschnitts-Ersetzung setzeAbschnitt — sonst wachsen Daily/Weekly
 * bei jedem Lauf. Ergänzt Morning Brief, Vault-Diagnose, Decision Journal. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}
function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("setzeAbschnitt", () => {
  it("hängt einen neuen Abschnitt an", () => {
    const out = setzeAbschnitt("Body", "Neu", "Inhalt");
    expect(out).toContain("## Neu");
    expect(out).toContain("Inhalt");
  });

  it("ersetzt beim zweiten Lauf statt zu duplizieren (idempotent)", () => {
    const einmal = setzeAbschnitt("Body", "Neu", "alt");
    const zweimal = setzeAbschnitt(einmal, "Neu", "neu");
    expect((zweimal.match(/## Neu/g) || []).length).toBe(1);
    expect(zweimal).toContain("neu");
    expect(zweimal).not.toContain("alt");
  });

  it("ersetzt einen Abschnitt und lässt den folgenden ## unberührt", () => {
    const basis = "## Erste\nAltInhalt\n\n## Zweite\nBeta";
    const out = setzeAbschnitt(basis, "Erste", "NeuInhalt");
    expect(out).toContain("NeuInhalt");
    expect(out).not.toContain("AltInhalt");
    expect(out).toContain("## Zweite");
    expect(out).toContain("Beta");
  });
});

describe("baueMorningBrief", () => {
  it("enthält die Kernabschnitte und listet offene Aufgaben aus Notizen", () => {
    const brief = baueMorningBrief(db([notiz({ id: "a", titel: "Plan", inhalt: "- [ ] Einkaufen" })]));
    expect(brief).toContain("Höchster Hebel heute");
    expect(brief).toContain("Offene Aufgaben aus Notizen");
    expect(brief).toContain("Einkaufen");
  });
});

describe("vaultDiagnose", () => {
  it("findet Ghost-Links, Duplikate und Waisen", () => {
    const d = vaultDiagnose(db([
      notiz({ id: "a", titel: "Quelle", inhalt: "siehe [[FehltGhost]]" }),
      notiz({ id: "b", titel: "Doppelt", inhalt: "eins" }),
      notiz({ id: "c", titel: "doppelt", inhalt: "zwei" }),
    ]));
    expect(d.ghosts.some((g) => g.ziel === "FehltGhost")).toBe(true);
    expect(d.duplikate.length).toBe(1);
  });
});

describe("neueDecision", () => {
  it("legt eine Entscheidungs-Notiz mit Frontmatter an", () => {
    const start = db([]);
    const { mutator } = neueDecision("Umzug");
    mutator(start);
    const angelegt = leseRedOs(start).notizen.find((n) => n.titel === "Umzug")!;
    expect(angelegt).toBeTruthy();
    expect(angelegt.inhalt).toContain("typ: decision");
  });
});
