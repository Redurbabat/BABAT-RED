import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { WissenTabelle, WissenKanban } from "./WissenAnsichten";
import type { WissenNotiz } from "../../../../database/schema";

/* Tabelle & Kanban sind reine Props-Komponenten. Statisch gerendert prüfen wir
 * die Status-Gruppierung (Kanban-Spalten aus dem status-Frontmatter) und die
 * Leerzustände (REGEL 36: Leerzustand ist Pflicht-Design). */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-02T00:00:00.000Z",
  };
}
const noop = () => {};

describe("WissenTabelle", () => {
  it("rendert Titel + Status und zeigt bei Leere einen Leerzustand", () => {
    const voll = renderToStaticMarkup(createElement(WissenTabelle, {
      notizen: [notiz({ id: "a", titel: "Aktiv-Task", inhalt: "---\nstatus: aktiv\n---\n\ntext" })],
      onOpen: noop,
    }));
    expect(voll).toContain("Aktiv-Task");
    expect(voll).toContain("aktiv");

    const leer = renderToStaticMarkup(createElement(WissenTabelle, { notizen: [], onOpen: noop }));
    expect(leer).toContain("Keine Notizen.");
  });
});

describe("WissenKanban", () => {
  it("gruppiert Notizen nach dem status-Frontmatter (Default: offen)", () => {
    const out = renderToStaticMarkup(createElement(WissenKanban, {
      notizen: [
        notiz({ id: "a", titel: "AktivTask", inhalt: "---\nstatus: aktiv\n---\n\ntext" }),
        notiz({ id: "b", titel: "OffenTask", inhalt: "kein frontmatter" }),
      ],
      update: noop, onOpen: noop, showToast: noop,
    }));
    expect(out).toContain("aktiv (1)");
    expect(out).toContain("offen (1)");
    expect(out).toContain("wartet (0)");
    expect(out).toContain("fertig (0)");
    expect(out).toContain("AktivTask");
    expect(out).toContain("OffenTask");
  });
});
