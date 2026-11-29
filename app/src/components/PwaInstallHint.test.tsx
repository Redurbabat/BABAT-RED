import { act, createElement, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PwaInstallHint } from "./PwaInstallHint";
import { PWA_DISMISSED_KEY, PWA_VISIT_KEY } from "../settings/pwaInstall";

describe("PWA install UI", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    localStorage.clear();
    localStorage.setItem(PWA_VISIT_KEY, "2");
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await act(async () => {
      root.render(createElement(StrictMode, null, createElement(PwaInstallHint)));
    });
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  function installEvent(prompt = vi.fn(async () => {}), outcome: "accepted" | "dismissed" = "accepted") {
    return Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt, userChoice: Promise.resolve({ outcome }),
    });
  }

  it("counts one visit during StrictMode and clears externally installed prompts", async () => {
    expect(localStorage.getItem(PWA_VISIT_KEY)).toBe("3");
    const event = installEvent();
    await act(async () => { window.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    expect(host.querySelector(".red-pwa-install-primary")).not.toBeNull();
    await act(async () => { window.dispatchEvent(new Event("appinstalled")); });
    expect(host.querySelector(".red-pwa-install")).toBeNull();
    const late = installEvent();
    await act(async () => { window.dispatchEvent(late); });
    expect(late.defaultPrevented).toBe(false);
    expect(host.querySelector(".red-pwa-install")).toBeNull();
  });

  it("uses a rejected prompt only once, even with two rapid clicks", async () => {
    const prompt = vi.fn(async () => { throw new Error("Browser rejected prompt"); });
    await act(async () => { window.dispatchEvent(installEvent(prompt)); });
    const button = host.querySelector<HTMLButtonElement>(".red-pwa-install-primary")!;
    await act(async () => {
      button.click();
      button.click();
    });
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(host.querySelector(".red-pwa-install")).toBeNull();
    expect(localStorage.getItem(PWA_DISMISSED_KEY)).toBeNull();
  });

  it("remembers dismissal and never consumes a later browser prompt", async () => {
    await act(async () => { window.dispatchEvent(installEvent(undefined, "dismissed")); });
    const button = host.querySelector<HTMLButtonElement>(".red-pwa-install-primary")!;
    await act(async () => { button.click(); });
    expect(localStorage.getItem(PWA_DISMISSED_KEY)).toBe("true");
    const late = installEvent();
    await act(async () => { window.dispatchEvent(late); });
    expect(late.defaultPrevented).toBe(false);
    expect(host.querySelector(".red-pwa-install")).toBeNull();
  });
});
