import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ViewLoader } from "./ViewLoader";
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe("echter Bereichs-Ladezustand", () => {
  it("zeigt benannte Skeletons statt Dauerrotation und nach acht Sekunden den Retry", async () => {
    vi.useFakeTimers(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const host = document.createElement("div"), root = createRoot(host);
    try {
      await act(async () => root.render(<ViewLoader />));
      expect(host.querySelector('[role="status"]')).not.toBeNull();
      expect(host.querySelector('[aria-busy="true"]')?.textContent).toContain("Bereich lädt");
      expect(host.querySelectorAll(".ui-touch-skeleton").length).toBeGreaterThan(5);
      expect(host.querySelector(".red-view-loader-ring")).toBeNull();
      await act(async () => vi.advanceTimersByTime(7999));
      expect(host.querySelector('[role="alert"]')).toBeNull();
      await act(async () => vi.advanceTimersByTime(1));
      expect(host.querySelector('[role="alert"]')?.textContent).toContain("acht Sekunden");
      expect(host.querySelector("button")?.textContent).toContain("Neu laden");
      expect(host.querySelector('[aria-busy="true"]')).toBeNull();
    } finally { await act(async () => root.unmount()); }
    expect(vi.getTimerCount()).toBe(0);
  });
});
