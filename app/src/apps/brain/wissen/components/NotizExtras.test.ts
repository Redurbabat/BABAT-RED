import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { VorlagenGalerie, DailyStreakKalender } from "./NotizExtras";
import { iso } from "../../../../utils/date";
import type { WissenNotiz } from "../../../../database/schema";

/* Reine Props-Komponenten aus dem Editor — statisch gerendert geprüft:
 * Vorlagen-Galerie (Prefix-Strip, Kappe 8, Null bei leer) und der
 * Daily-Streak-Kalender (35 Zellen + Serien-Text). */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: "resources", favorit: false, vorlage: true,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}
const noop = () => {};

describe("VorlagenGalerie", () => {
  it("gibt bei keiner Vorlage nichts aus", () => {
    expect(renderToStaticMarkup(createElement(VorlagenGalerie, { vorlagen: [], onWaehle: noop }))).toBe("");
  });

  it("zeigt Vorlagen ohne den Vorlage-Prefix und kappt bei 8", () => {
    const viele = Array.from({ length: 10 }, (_, i) => notiz({ id: "v" + i, titel: `Vorlage: T${i}` }));
    const out = renderToStaticMarkup(createElement(VorlagenGalerie, { vorlagen: viele, onWaehle: noop }));
    expect(out).toContain("Aus Vorlage starten");
    expect(out).toContain("T0");
    expect(out).not.toContain("Vorlage: T0"); // Prefix entfernt
    expect((out.match(/<button/g) || []).length).toBe(8);
  });
});

describe("DailyStreakKalender", () => {
  afterEach(() => vi.useRealTimers());

  it("zeigt ohne Dailys einen leeren Serien-Hinweis + 35 Tageszellen", () => {
    const out = renderToStaticMarkup(createElement(DailyStreakKalender, { notizen: [] }));
    expect(out).toContain("Daily-Serie");
    expect(out).toContain("noch keine Serie");
    expect((out.match(/<button/g) || []).length).toBe(35);
  });

  it("zeigt die aktuelle Serie an", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-10T12:00:00.000Z"));
    const heute = iso(new Date());
    const gestern = iso(new Date(Date.now() - 86400000));
    const out = renderToStaticMarkup(createElement(DailyStreakKalender, {
      notizen: [
        { ...notiz({ id: "d1", titel: `Daily ${heute}` }), vorlage: false },
        { ...notiz({ id: "d2", titel: `Daily ${gestern}` }), vorlage: false },
      ],
    }));
    expect(out).toContain("2 Tage in Folge");
  });
});
