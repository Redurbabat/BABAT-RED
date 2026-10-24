import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RedPage, RedPageGrid, RedPageMetric, RedPagePanel, RedPageSection } from "./RedPage";

/* Server-Render wie bei RedModuleIcon: kein DOM/Store nötig, robust. */
describe("RedPage", () => {
  it("rendert Kopf, Variante und Inhalt", () => {
    const html = renderToStaticMarkup(
      <RedPage variant="overview" kicker="Finanzen" title="Übersicht" lead="Dein Monat auf einen Blick.">
        <RedPageSection title="Konten">Inhalt</RedPageSection>
      </RedPage>,
    );
    expect(html).toContain('data-variant="overview"');
    expect(html).toContain("<h1>Übersicht</h1>");
    expect(html).toContain("Finanzen");
    expect(html).toContain("Dein Monat auf einen Blick.");
    expect(html).toContain("Konten");
  });

  it("wählt Premium nur auf ausdrücklich umgestellten Seiten und belässt Standard-Module unverändert", () => {
    const premium = renderToStaticMarkup(
      <RedPage variant="overview" appearance="premium" kicker="Wissen & Brain" title="Dein Wissen">
        <RedPageMetric label="Notizen" value="12" />
      </RedPage>,
    );
    const standard = renderToStaticMarkup(<RedPage variant="overview" title="Eine ältere Seite">Inhalt</RedPage>);
    expect(premium).toContain('data-appearance="premium"');
    expect(premium).toContain("Wissen &amp; Brain");
    expect(premium).toContain("Dein Wissen");
    expect(premium).toContain("Notizen");
    expect(standard).toContain('data-appearance="standard"');
    expect(standard).not.toContain('data-appearance="premium"');
  });

  it("verknüpft jeden Abschnitt mit seiner Überschrift", () => {
    const html = renderToStaticMarkup(
      <RedPage variant="detail" title="Seite"><RedPageSection title="Letzte Buchungen">x</RedPageSection></RedPage>,
    );
    expect(html).toContain('aria-labelledby="red-section-letzte-buchungen"');
    expect(html).toContain('id="red-section-letzte-buchungen"');
  });

  it("macht klickbare Flächen zu echten Buttons, statische nicht", () => {
    const html = renderToStaticMarkup(
      <RedPage variant="workspace" title="Seite">
        <RedPageGrid min="200px">
          <RedPagePanel title="Konto" onClick={() => {}}>CHF 100</RedPagePanel>
          <RedPagePanel title="Hinweis">nur Text</RedPagePanel>
          <RedPageMetric label="Offen" value="3" hint="diese Woche" />
        </RedPageGrid>
      </RedPage>,
    );
    expect(html).toContain('<button type="button" class="red-page-panel"');
    expect(html).toContain('<div class="red-page-panel"');
    expect(html).toContain("--red-grid-min:200px");
    expect(html).toContain("diese Woche");
  });

  it("bietet für jede der fünf Seitenarten eine Variante an", () => {
    for (const variant of ["overview", "workspace", "detail", "data", "immersive"] as const) {
      const html = renderToStaticMarkup(<RedPage variant={variant} title="Seite">x</RedPage>);
      expect(html).toContain(`data-variant="${variant}"`);
    }
  });
});
