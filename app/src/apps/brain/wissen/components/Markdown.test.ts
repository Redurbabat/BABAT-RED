import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Markdown, toggleCheckboxInText } from "./Markdown";

/* Der eigene Mini-Markdown-Renderer ist komplex (Tabellen, Callouts,
 * verschachtelte Listen, Inline-Formatierung), war aber ungetestet. Wir
 * rendern statisch nach HTML und prüfen die Kern-Blöcke — ohne DOM-Bibliothek
 * und ohne JSX (die Vitest-include-Regel matcht nur *.test.ts). */

const html = (text: string) => renderToStaticMarkup(createElement(Markdown, { text }));

describe("Markdown-Renderer", () => {
  it("wandelt Überschriften in verschobene h-Ebenen (## → h3)", () => {
    expect(html("## Titel")).toContain("<h3>Titel</h3>");
    expect(html("# Gross")).toContain("<h2>Gross</h2>");
  });

  it("rendert Checkboxen als echte Inputs", () => {
    const out = html("- [ ] offen\n- [x] erledigt");
    expect(out).toContain('type="checkbox"');
    expect((out.match(/type="checkbox"/g) || []).length).toBe(2);
  });

  it("rendert Pipe-Tabellen mit Kopfzeile", () => {
    const out = html("| A | B |\n| --- | --- |\n| 1 | 2 |");
    expect(out).toContain("<table");
    expect(out).toContain("<th");
    expect(out).toContain("<td");
  });

  it("übernimmt die Spalten-Ausrichtung aus der Trennzeile", () => {
    const out = html("| L | R | C |\n|:---|---:|:---:|\n| a | b | c |");
    expect(out).toContain("text-align:right");
    expect(out).toContain("text-align:center");
  });

  it("rendert Callout-Blöcke", () => {
    expect(html("> [!warn] Achtung\n> Passt auf")).toContain("md-callout");
  });

  it("kennt weitere Obsidian-Callout-Typen (+ deutsche Aliasse)", () => {
    expect(html("> [!success] Geschafft")).toContain("Geschafft");
    expect(html("> [!frage] Wieso?")).toContain("md-callout"); // deutscher Alias
    expect(html("> [!quote] Zitat hier")).toContain("Zitat hier");
  });

  it("faellt bei unbekanntem Callout-Typ auf das Notiz-Label zurück (kein Crash)", () => {
    const out = html("> [!unbekannt123]");
    expect(out).toContain("md-callout");
    expect(out).toContain("Notiz"); // note-Fallback-Label
  });

  it("rendert Wikilinks als anklickbare Anker", () => {
    const out = html("Siehe [[Zielnotiz]] dazu.");
    expect(out).toContain('class="wikilink"');
    expect(out).toContain("Zielnotiz");
  });

  it("rendert Wikilinks mit Abschnitts-Anker weiterhin als Anker", () => {
    const out = html("Siehe [[Notiz#Abschnitt]] dazu.");
    expect(out).toContain('class="wikilink"');
    expect(out).toContain("Notiz#Abschnitt");
  });

  it("hebt #tags hervor und rendert Inline-Formatierung", () => {
    expect(html("Ein #thema hier")).toContain("md-tag");
    expect(html("**fett** und *kursiv* und ~~weg~~")).toMatch(/<strong>[\s\S]*<em>[\s\S]*<del>/);
  });

  it("rendert Bilder per URL (lazy, no-referrer)", () => {
    const out = html("![Alt](https://example.com/bild.png)");
    expect(out).toContain("<img");
    expect(out).toContain("https://example.com/bild.png");
  });

  it("verlinkt blanke URLs im Fließtext automatisch", () => {
    const out = html("Besuch https://example.com heute");
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('target="_blank"');
  });

  it("lässt Satzzeichen nicht Teil der auto-verlinkten URL werden", () => {
    const out = html("Siehe https://example.com/pfad. Ende");
    expect(out).toContain('href="https://example.com/pfad"');
    expect(out).not.toContain('href="https://example.com/pfad."');
  });

  it("verlinkt einen Markdown-Link NICHT doppelt (Anzeigetext bleibt)", () => {
    const out = html("[RED Docs](https://example.com/docs)");
    expect(out).toContain('href="https://example.com/docs"');
    expect(out).toContain(">RED Docs<");
    // die URL erscheint nur einmal als href, nicht zusätzlich als Roh-Autolink
    expect((out.match(/https:\/\/example\.com\/docs/g) || []).length).toBe(1);
  });
});

describe("toggleCheckboxInText", () => {
  it("schaltet eine Checkbox-Zeile um", () => {
    expect(toggleCheckboxInText("- [ ] Task", 0, true)).toBe("- [x] Task");
    expect(toggleCheckboxInText("- [x] Task", 0, false)).toBe("- [ ] Task");
  });
  it("lässt den Text bei ungültigem Zeilenindex unverändert", () => {
    expect(toggleCheckboxInText("- [ ] Task", 5, true)).toBe("- [ ] Task");
  });
  it("ändert nur die Zielzeile", () => {
    const t = "Zeile 0\n- [ ] Zeile 1\n- [ ] Zeile 2";
    expect(toggleCheckboxInText(t, 1, true)).toBe("Zeile 0\n- [x] Zeile 1\n- [ ] Zeile 2");
  });
});
