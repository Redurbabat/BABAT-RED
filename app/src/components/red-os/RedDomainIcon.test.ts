import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RedDomainIcon } from "./RedDomainIcon";

// Erster Render-Test (UI). Server-Render (renderToStaticMarkup) mit
// createElement statt JSX, damit die Datei als .test.ts zur vitest-include
// passt. Kein DOM, kein Store, kein IndexedDB noetig -> robust und schnell.
// Schliesst einen Teil der bisher offenen Komponenten-Testluecke.
describe("RedDomainIcon", () => {
  it("rendert ein SVG-Icon fuer eine bekannte Domaene", () => {
    const html = renderToStaticMarkup(createElement(RedDomainIcon, { domainId: "finance" }));
    expect(html).toContain("<svg");
    expect(html).toContain("aria-hidden");
  });

  it("faellt bei unbekannter Domaene auf die Orbit-Ikone zurueck (= 'universe')", () => {
    const unbekannt = renderToStaticMarkup(createElement(RedDomainIcon, { domainId: "gibt-es-nicht" }));
    const universe = renderToStaticMarkup(createElement(RedDomainIcon, { domainId: "universe" }));
    expect(unbekannt).toBe(universe);
  });

  it("reicht die size-Prop ans SVG durch", () => {
    const html = renderToStaticMarkup(createElement(RedDomainIcon, { domainId: "home", size: 40 }));
    expect(html).toContain('width="40"');
    expect(html).toContain('height="40"');
  });
});
