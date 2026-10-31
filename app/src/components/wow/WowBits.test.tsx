import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GlowRing } from "./WowBits";
function render(value: number | null, max = 100) {
  const root = document.createElement("div"); root.innerHTML = renderToStaticMarkup(<GlowRing value={value} max={max} label="Stand" sub="Lernfortschritt" />); return root;
}
describe("zugänglicher Fortschrittsring", () => {
  it("nennt den tatsächlichen Wert und das Maximum ohne Zahlenduplikate", () => {
    const ring = render(42).querySelector('[role="progressbar"]');
    expect(ring).not.toBeNull();
    expect(ring?.getAttribute("aria-valuenow")).toBe("42");
    expect(ring?.getAttribute("aria-valuemax")).toBe("100");
    expect(ring?.getAttribute("aria-label")).toBe("Lernfortschritt");
    expect(ring?.getAttribute("aria-valuetext")).toBeNull(); // visible labels cannot hide the numeric value
  });
  it.each([[200, 100], [-5, 0]])("begrenzt %s wie den sichtbaren Ring auf %s", (value, expected) => {
    expect(render(value).querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow")).toBe(String(expected));
  });
  it.each([[0, 0], [1, -1], [NaN, 100], [Infinity, 100], [null, 100]])("meldet ungültige Werte %s/%s als unbekannt, nicht als erfundenen Fortschritt", (value, max) => {
    const root = render(value, max);
    expect(root.innerHTML).not.toMatch(/NaN|Infinity/);
    expect(root.querySelector('[role="img"]')?.getAttribute("aria-label")).toContain("Wert nicht verfügbar");
    expect(root.querySelector('[aria-valuenow]')).toBeNull();
  });
  it("hat bei gleichen Labels eindeutige SVG-IDs", () => {
    const root = document.createElement("div"); root.innerHTML = renderToStaticMarkup(<><GlowRing value={10} label="gleich" /><GlowRing value={20} label="gleich" /></>);
    const ids = [...root.querySelectorAll("[id]")].map(el => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
