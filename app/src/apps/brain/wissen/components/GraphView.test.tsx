import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { WissenNotiz } from "../../../../database/schema";
import { GraphView } from "./GraphView";
import * as wissen from "../services/WissenService";
const note = (id: string, titel: string, inhalt = ""): WissenNotiz => ({ id, titel, inhalt, ordner: "inbox", vorlage: false, favorit: false, erstellt: "", geaendert: "" });
describe("zugängliche Graph-Verbindungen", () => {
  it("benennt die echte gerichtete Verbindung und behält die Notiz-Buttons", () => {
    const root = document.createElement("div"); root.innerHTML = renderToStaticMarkup(<GraphView notizen={[note("a", "Alpha", "[[Beta]]"), note("b", "Beta")]} onOpen={vi.fn()} />);
    const line = root.querySelector('line[role="img"]');
    expect(line?.getAttribute("aria-label")).toBe("„Alpha“ verlinkt „Beta“");
    expect(line?.querySelector("title")?.textContent).toBe("„Alpha“ verlinkt „Beta“");
    expect(line?.getAttribute("stroke")).toBe("var(--muted-c)");
    expect(root.querySelectorAll('g[role="button"][tabindex="0"]')).toHaveLength(2);
  });
  it("kennzeichnet fehlende Ziele weiterhin als Ghost-Knoten", () => {
    const html = renderToStaticMarkup(<GraphView notizen={[note("a", "Alpha", "[[Fehlt]]")]} onOpen={vi.fn()} />);
    expect(html).toContain("(noch nicht angelegt)");
    expect(html).toContain("verlinkt „Fehlt“");
  });
  it("bietet im echten leeren Graph die bestehende Anlegeaktion an", () => {
    const html = renderToStaticMarkup(<GraphView notizen={[]} onOpen={vi.fn()} onCreate={vi.fn()} />);
    expect(html).toContain("Notiz anlegen");
    expect(html).not.toContain("<svg");
  });
  it("hält Beschriftungen an den Rändern innen statt im SVG abzuschneiden", () => {
    const layout = vi.spyOn(wissen, "layoutGraph").mockReturnValue(new Map([["a", { x: .02, y: .98 }], ["b", { x: .98, y: .02 }]]));
    try {
      const root = document.createElement("div"); root.innerHTML = renderToStaticMarkup(<GraphView notizen={[note("a", "Alpha", "[[Beta]]"), note("b", "Beta")]} onOpen={vi.fn()} />);
      const texte = root.querySelectorAll("g text");
      expect(texte[0]?.getAttribute("text-anchor")).toBe("start");
      expect(Number(texte[0]?.getAttribute("y"))).toBeLessThan(0);
      expect(texte[1]?.getAttribute("text-anchor")).toBe("end");
    } finally { layout.mockRestore(); }
  });
});
