import { describe, expect, it } from "vitest";
import { htmlZuMarkdown, siehtNachHtmlAus } from "../htmlZuMarkdown";

describe("htmlZuMarkdown", () => {
  it("konvertiert Überschriften und Listen", () => {
    const md = htmlZuMarkdown("<h1>Titel</h1><ul><li>eins</li><li>zwei</li></ul>");
    expect(md).toContain("# Titel");
    expect(md).toContain("- eins");
    expect(md).toContain("- zwei");
  });
  it("konvertiert Links und Fettung", () => {
    const md = htmlZuMarkdown('<p>Ein <a href="https://example.com">Link</a> und <strong>fett</strong>.</p>');
    expect(md).toContain("[Link](https://example.com)");
    expect(md).toContain("**fett**");
  });
});

describe("siehtNachHtmlAus", () => {
  it("erkennt strukturiertes HTML", () => {
    expect(siehtNachHtmlAus("<p>hi</p>")).toBe(true);
    expect(siehtNachHtmlAus("<h2>x</h2>")).toBe(true);
  });
  it("lässt einfachen Text in Ruhe", () => {
    expect(siehtNachHtmlAus("nur text ohne tags")).toBe(false);
    expect(siehtNachHtmlAus("<span>nur inline-span</span>")).toBe(false);
  });
});
