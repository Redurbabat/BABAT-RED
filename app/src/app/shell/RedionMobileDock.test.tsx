import { act } from "react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fire, key, pointer, render } from "../../touch/test/render";
import { RedionMobileDock } from "./RedionMobileDock";
import { dockDestinations } from "./redionDockModel";
import type { TabId } from "../redOsSpaces";
import type { QuietAreaId } from "./quietAreas";

const rectangle = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height,
    x: left, y: top, toJSON() {} }) as DOMRect;

const originalRect = Object.getOwnPropertyDescriptor(Element.prototype, "getBoundingClientRect");
const originalMatchMedia = window.matchMedia;
beforeAll(() => {
  Object.defineProperty(Element.prototype, "getBoundingClientRect", {
    configurable: true,
    value(this: Element) {
      if (this.classList.contains("redion-mobile-dock")) return rectangle(0, 600, 500, 250);
      if (this.classList.contains("ui-touch-tabbar-track")) return rectangle(20, 720, 500, 60);
      if (this.classList.contains("ui-touch-tabbar-tab")) {
        const index = Array.from(this.parentElement?.querySelectorAll(".ui-touch-tabbar-tab") ?? []).indexOf(this);
        return rectangle(20 + index * 100, 720, 100, 60);
      }
      if (this.hasAttribute("data-redion-target")) {
        const index = Array.from(this.parentElement?.querySelectorAll("[data-redion-target]") ?? []).indexOf(this);
        return rectangle(20 + index * 100, 630, 100, 75);
      }
      return rectangle(0, 0, 0, 0);
    },
  });
});
afterAll(() => {
  if (originalRect) Object.defineProperty(Element.prototype, "getBoundingClientRect", originalRect);
  else Reflect.deleteProperty(Element.prototype, "getBoundingClientRect");
});
let unmount: (() => void) | undefined;
beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("reduce"), media: query,
    addEventListener: () => {}, removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  unmount?.();
  unmount = undefined;
  document.body.innerHTML = "";
  window.matchMedia = originalMatchMedia;
  vi.clearAllMocks();
});

function setup(activeArea: QuietAreaId = "heute") {
  const onNavigate = vi.fn<(tab: TabId) => void>();
  const onMore = vi.fn();
  const onCloseMore = vi.fn();
  const view = render(
    <RedionMobileDock activeArea={activeArea} moreOpen={false} theme="dark"
      badgeCounts={{}} onNavigate={onNavigate} onMore={onMore} onCloseMore={onCloseMore} />,
  );
  unmount = view.unmount;
  return { ...view, onNavigate, onMore, onCloseMore };
}
const tabs = () => Array.from(document.querySelectorAll<HTMLButtonElement>(".ui-touch-tabbar-tab"));
const touch = (type: string, x: number, y: number) =>
  pointer(type, { clientX: x, clientY: y, pointerId: 7, isPrimary: true });

describe("Redion dock – accessible React integration", () => {
  it("has five real focusable tabs with a labelled navigation landmark", () => {
    setup();
    expect(tabs()).toHaveLength(5);
    expect(tabs().map((tab) => tab.textContent?.trim())).toEqual(
      expect.arrayContaining(["Heute", "Lernen", "Wissen", "Körper", "Mehr"]),
    );
    expect(document.querySelector('[aria-label="BABAT RED Hauptnavigation"]')).not.toBeNull();
  });

  it("a regular tap navigates directly without opening a quick shelf", () => {
    const { onNavigate } = setup();
    act(() => tabs()[3].click());
    expect(onNavigate).toHaveBeenCalledWith("health");
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
  });

  it("a tap on the already-active tab reopens its default destination", () => {
    const { onNavigate } = setup();
    act(() => tabs()[0].click());
    expect(onNavigate).toHaveBeenCalledWith("dashboard");
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it("an upward gesture reveals only targets from that area's registered routes", () => {
    const { onNavigate } = setup();
    const target = tabs()[2];
    fire(target, touch("pointerdown", 270, 750));
    fire(target, touch("pointermove", 270, 675));
    const shelf = document.querySelector<HTMLElement>(".redion-dock-shelf");
    expect(shelf).not.toBeNull();
    expect(shelf?.getAttribute("aria-label")).toContain("Wissen");
    expect(document.querySelectorAll("[data-redion-target]").length).toBeLessThanOrEqual(5);
    expect(onNavigate).not.toHaveBeenCalled();
    fire(target, touch("pointerup", 270, 675));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(dockDestinations("wissen")[2].tab);
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
  });

  it("uses unanimated layout hitboxes during a very fast upward swipe", () => {
    const { onNavigate } = setup();
    const source = tabs()[0];
    fire(source, touch("pointerdown", 70, 750));
    fire(source, touch("pointermove", 125, 660));
    const shelf = document.querySelector<HTMLElement>(".redion-dock-shelf");
    expect(shelf).not.toBeNull();
    // Animate the visual DOM rects to a misleading position. In real iOS
    // Safari, transform: scale(.96) does this for the first ~180 ms.
    Object.defineProperties(shelf!, {
      offsetLeft: { configurable: true, value: 45 },
      offsetTop: { configurable: true, value: 30 },
      offsetWidth: { configurable: true, value: 450 },
    });
    const quickButtons = Array.from(shelf!.querySelectorAll<HTMLButtonElement>("[data-redion-target]"));
    quickButtons.forEach((button, i) => {
      Object.defineProperties(button, {
        offsetLeft: { configurable: true, value: i * 90 },
        offsetTop: { configurable: true, value: 0 },
        offsetWidth: { configurable: true, value: 90 },
        offsetHeight: { configurable: true, value: 75 },
      });
    });
    // x=125 lies in stable slot 0 (45..135), but in the mocked
    // animated bounding boxes it would select slot 1 (120..220).
    fire(source, touch("pointerup", 125, 660));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(dockDestinations("heute")[0].tab);
  });

  it("Escape from a quick menu restores focus to the initiating tab", () => {
    setup();
    const initiatingTab = tabs()[3];
    act(() => initiatingTab.focus());
    fire(initiatingTab, key("keydown", "ArrowUp"));
    const shelf = document.querySelector<HTMLElement>(".redion-dock-shelf");
    expect(shelf?.getAttribute("aria-label")).toContain("Körper");
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    try {
      fire(shelf!.querySelector<HTMLButtonElement>("[data-redion-target]")!, key("keydown", "Escape"));
      expect(document.querySelector(".redion-dock-shelf")).toBeNull();
      expect(document.activeElement).toBe(initiatingTab);
    } finally {
      raf.mockRestore();
    }
  });

  it("returns focus after activating a keyboard-opened destination exactly once", () => {
    const { onNavigate } = setup();
    const origin = tabs()[1];
    act(() => origin.focus());
    fire(origin, key("keydown", "ArrowUp"));
    const menuButton = document.querySelector<HTMLButtonElement>(".redion-dock-shelf [data-redion-target]");
    expect(menuButton).not.toBeNull();
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    try {
      act(() => menuButton!.click());
      expect(onNavigate).toHaveBeenCalledTimes(1);
      expect(onNavigate).toHaveBeenCalledWith(dockDestinations("lernen")[0].tab);
      expect(document.querySelector(".redion-dock-shelf")).toBeNull();
      expect(document.activeElement).toBe(origin);
    } finally {
      raf.mockRestore();
    }
  });

  it("never changes a horizontal Touch-Kit drag into an upward menu later", () => {
    setup();
    const tab = tabs()[1];
    fire(tab, touch("pointerdown", 170, 750));
    // The gesture starts sideways, past Touch-Kit's axis-lock threshold.
    fire(tab, touch("pointermove", 225, 750));
    // The same pointer then rises well beyond the vertical menu threshold.
    fire(tab, touch("pointermove", 225, 595));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
    fire(tab, touch("pointerup", 225, 595));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
  });

  it("a cancelled upward gesture closes its shelf without any navigation", () => {
    const { onNavigate } = setup();
    const tab = tabs()[2];
    fire(tab, touch("pointerdown", 270, 750));
    fire(tab, touch("pointermove", 270, 675));
    expect(document.querySelector(".redion-dock-shelf")).not.toBeNull();
    fire(tab, touch("pointercancel", 270, 675));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("releasing an upward gesture outside a destination does not navigate", () => {
    const { onNavigate } = setup();
    const tab = tabs()[2];
    fire(tab, touch("pointerdown", 270, 750));
    fire(tab, touch("pointermove", 270, 680));
    expect(document.querySelector(".redion-dock-shelf")).not.toBeNull();
    fire(tab, touch("pointerup", 270, 720));
    expect(onNavigate).not.toHaveBeenCalled();
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
    expect(tab.hasAttribute("data-pressed")).toBe(false);
  });

  it("accepts keyboard/assistive click after a swipe, even within the click-suppression window", () => {
    const { onNavigate } = setup();
    const target = tabs()[2];
    fire(target, touch("pointerdown", 270, 750));
    fire(target, touch("pointermove", 270, 675));
    fire(target, touch("pointerup", 270, 675));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    // HTMLElement.click() dispatches a detail=0 accessible/programmatic
    // activation; a previous physical swipe must never block this input.
    act(() => tabs()[3].click());
    expect(onNavigate).toHaveBeenCalledTimes(2);
    expect(onNavigate).toHaveBeenLastCalledWith("health");
  });

  it("sideways dragging and a stationary long press never open the shelf", () => {
    setup();
    const target = tabs()[1];
    fire(target, touch("pointerdown", 170, 750));
    fire(target, touch("pointermove", 275, 745));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
    fire(target, touch("pointerup", 275, 745));
    fire(target, touch("pointerdown", 170, 750));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
    fire(target, touch("pointerup", 170, 750));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
  });

  it("ArrowUp opens the focused area's shelf (not the currently active area)", () => {
    setup();
    act(() => tabs()[3].focus());
    fire(tabs()[3], key("keydown", "ArrowUp"));
    const shelf = document.querySelector<HTMLElement>(".redion-dock-shelf");
    expect(shelf?.getAttribute("aria-label")).toContain("Körper");
    expect(Array.from(shelf?.querySelectorAll("[data-redion-target]") ?? []).map((e) => e.getAttribute("data-redion-target")))
      .toEqual(dockDestinations("koerper").map((entry) => entry.tab));
    fire(tabs()[3], key("keydown", "Escape"));
    expect(document.querySelector(".redion-dock-shelf")).toBeNull();
  });
});
