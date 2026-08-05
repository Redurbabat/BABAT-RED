import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RedModuleIcon } from "./RedModuleIcon";
import { RedDomainIcon } from "./RedDomainIcon";

/* Render-Test als .tsx (JSX) — möglich, seit die vitest-include auch .tsx
 * matcht. Server-Render (renderToStaticMarkup): kein DOM/Store nötig, robust. */
describe("RedModuleIcon", () => {
  it("rendert das Modul-Icon für ein bekanntes Tab", () => {
    const html = renderToStaticMarkup(<RedModuleIcon tab="settings" domainId="brain" />);
    expect(html).toContain("<svg");
    expect(html).toContain("aria-hidden");
  });

  it("fällt bei unbekanntem Tab auf das Domänen-Icon zurück", () => {
    const modul = renderToStaticMarkup(<RedModuleIcon tab="gibt-es-nicht" domainId="universe" size={20} />);
    const domaene = renderToStaticMarkup(<RedDomainIcon domainId="universe" size={20} />);
    expect(modul).toBe(domaene);
  });

  it("reicht die size-Prop ans SVG durch", () => {
    const html = renderToStaticMarkup(<RedModuleIcon tab="settings" domainId="brain" size={30} />);
    expect(html).toContain('width="30"');
    expect(html).toContain('height="30"');
  });
});
