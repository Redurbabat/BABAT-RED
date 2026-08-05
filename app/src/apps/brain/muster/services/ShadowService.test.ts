import { describe, it, expect } from "vitest";
import { baueSchatten } from "./ShadowService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* AI Shadow erkennt unbewusste Muster (Signatur-Wörter, wiederkehrende Themen,
 * Längen-Tendenz, Favoriten). Tests sichern die Mindest-Schwelle und die
 * ableitbaren Befunde. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-03-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-03-01T00:00:00.000Z",
  };
}

function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("baueSchatten", () => {
  it("liefert nichts bei weniger als 3 Notizen", () => {
    expect(baueSchatten(db([
      notiz({ id: "a", inhalt: "Text eins" }),
      notiz({ id: "b", inhalt: "Text zwei" }),
    ]))).toEqual([]);
  });

  it("erkennt Signatur-Wörter, Längen-Tendenz und Favoriten", () => {
    const befunde = baueSchatten(db([
      notiz({ id: "a", titel: "Note 1", inhalt: "Die architektur ist zentral", favorit: true }),
      notiz({ id: "b", titel: "Note 2", inhalt: "architektur entscheidet alles" }),
      notiz({ id: "c", titel: "Note 3", inhalt: "gute architektur skaliert" }),
      notiz({ id: "d", titel: "Note 4", inhalt: "architektur zuerst denken" }),
    ]));
    const titel = befunde.map((b) => b.titel);
    expect(titel).toContain("Deine Denk-Portionen"); // immer vorhanden
    const signatur = befunde.find((b) => b.titel === "Deine Signatur-Wörter")!;
    expect(signatur).toBeTruthy();
    expect(signatur.text).toContain("architektur");
    expect(titel).toContain("Was dir wichtig ist"); // 1 Favorit
  });
});
