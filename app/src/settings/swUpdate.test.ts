import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function serviceWorkerAttr<T>(wert: T): T {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: wert,
  });
  return wert;
}

beforeEach(() => {
  vi.resetModules();
  document.body.replaceChildren();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("SW-Update-Banner", () => {
  it("aktiviert den wartenden Worker und lädt erst nach controllerchange neu", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });

    const postMessage = vi.fn();
    const worker = Object.assign(new EventTarget(), {
      postMessage,
      state: "installed",
    }) as unknown as ServiceWorker;
    const container = serviceWorkerAttr(Object.assign(new EventTarget(), {
      controller: {},
    })) as unknown as ServiceWorkerContainer;
    const reg = Object.assign(new EventTarget(), {
      active: worker,
      installing: null,
      waiting: worker,
    }) as unknown as ServiceWorkerRegistration;

    const { ueberwacheSwUpdate } = await import("./swUpdate");
    ueberwacheSwUpdate(reg);

    const button = document.querySelector<HTMLButtonElement>(".red-sw-laden");
    expect(button).not.toBeNull();
    button?.click();

    expect(postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });
    expect(reload).not.toHaveBeenCalled();

    container.dispatchEvent(new Event("controllerchange"));
    expect(reload).toHaveBeenCalledOnce();
  });

  it("schließt eine aktive Eingabe vor dem Update per blur ab", async () => {
    const worker = Object.assign(new EventTarget(), {
      postMessage: vi.fn(),
      state: "installed",
    }) as unknown as ServiceWorker;
    serviceWorkerAttr(Object.assign(new EventTarget(), { controller: {} }));
    const reg = Object.assign(new EventTarget(), {
      active: worker,
      installing: null,
      waiting: worker,
    }) as unknown as ServiceWorkerRegistration;
    const input = document.createElement("input");
    const blur = vi.spyOn(input, "blur");
    document.body.appendChild(input);
    input.focus();

    const { ueberwacheSwUpdate } = await import("./swUpdate");
    ueberwacheSwUpdate(reg);
    document.querySelector<HTMLButtonElement>(".red-sw-laden")?.click();

    expect(blur).toHaveBeenCalledOnce();
    expect(worker.postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });
  });

  it("zeigt beim Erstbesuch ohne aktiven Controller kein Update an", async () => {
    const worker = Object.assign(new EventTarget(), {
      postMessage: vi.fn(),
      state: "installed",
    }) as unknown as ServiceWorker;
    serviceWorkerAttr(Object.assign(new EventTarget(), { controller: {} }));
    const reg = Object.assign(new EventTarget(), {
      active: null,
      installing: null,
      waiting: worker,
    }) as unknown as ServiceWorkerRegistration;

    const { ueberwacheSwUpdate } = await import("./swUpdate");
    ueberwacheSwUpdate(reg);

    expect(document.getElementById("red-sw-update")).toBeNull();
  });

  it("ignoriert updatefound bei der ersten React-SW-Installation", async () => {
    const worker = Object.assign(new EventTarget(), {
      postMessage: vi.fn(),
      state: "installing",
    }) as unknown as ServiceWorker;
    serviceWorkerAttr(Object.assign(new EventTarget(), { controller: {} }));
    const reg = Object.assign(new EventTarget(), {
      active: null,
      installing: worker,
      waiting: null,
    }) as unknown as ServiceWorkerRegistration;

    const { ueberwacheSwUpdate } = await import("./swUpdate");
    ueberwacheSwUpdate(reg);
    reg.dispatchEvent(new Event("updatefound"));
    Object.assign(worker, { state: "installed" });
    worker.dispatchEvent(new Event("statechange"));

    expect(document.getElementById("red-sw-update")).toBeNull();
  });

  it("meldet updatefound bei bereits aktiver React-SW-Registrierung", async () => {
    const active = Object.assign(new EventTarget(), {
      postMessage: vi.fn(),
      state: "activated",
    }) as unknown as ServiceWorker;
    const worker = Object.assign(new EventTarget(), {
      postMessage: vi.fn(),
      state: "installing",
    }) as unknown as ServiceWorker;
    serviceWorkerAttr(Object.assign(new EventTarget(), { controller: {} }));
    const reg = Object.assign(new EventTarget(), {
      active,
      installing: worker,
      waiting: null,
    }) as unknown as ServiceWorkerRegistration;

    const { ueberwacheSwUpdate } = await import("./swUpdate");
    ueberwacheSwUpdate(reg);
    reg.dispatchEvent(new Event("updatefound"));
    Object.assign(worker, { state: "installed" });
    worker.dispatchEvent(new Event("statechange"));

    expect(document.getElementById("red-sw-update")).not.toBeNull();
  });
});
