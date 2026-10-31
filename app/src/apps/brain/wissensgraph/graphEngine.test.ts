import { afterEach, describe, expect, it, vi } from "vitest";
import { starteGraphEngine, type GraphEngineContext } from "./graphEngine";

const ref = <T>(current: T) => ({ current });
afterEach(() => vi.restoreAllMocks());

function context(): GraphEngineContext {
  const canvas = document.createElement("canvas");
  const wrap = document.createElement("div");
  vi.spyOn(canvas, "getContext").mockReturnValue({ setTransform: vi.fn() } as unknown as CanvasRenderingContext2D);
  return {
    canvasRef: ref(canvas), wrapRef: ref(wrap), setGedrosselt: vi.fn(),
    vollbildRef: ref(false), stil: "galaxy", kameraRef: ref(null), knoten: [], kanten: [],
    paletteRef: ref("standard"), ausRef: ref(new Set()), nurBereichRef: ref(""),
    zeitRef: ref(Infinity), ultraRef: ref(false), reduce: true, flachRef: ref(false),
    bewegungRef: ref(1), positionen: { pos: new Map(), band: new Map() },
    fokusTiefeRef: ref(2), relationAusRef: ref(new Set()),
    kantenRef: ref({ staerke: 1, kurve: 1, fluss: true, glow: 0, strich: "solid" }),
    heatRef: ref(false), besucheRef: ref({ b: {}, max: 1 }), kantenGewichtRef: ref(true),
    gewichtRef: ref([]), hoverRef: ref(null), sucheRef: ref(""), favRef: ref(false),
    pfadAktivRef: ref(false), pfadKantenRef: ref(new Set()), pauseRef: ref(false),
    pfadIdsRef: ref(new Set()), markierRef: ref(new Set()), minimapRef: ref(false),
    zurueckFlugRef: ref(false), historieRef: ref([]), setHistLen: vi.fn(),
    setFokusInfo: vi.fn(), steuerRef: ref(null), setHoverInfo: vi.fn(),
    showToast: vi.fn(), onNavigate: vi.fn(),
  };
}

describe("graph renderer lifecycle", () => {
  it("applies the live dream ref to actual camera rotation, without restarting or overriding quiet gates", () => {
    const run = (traum: boolean, gate: "none" | "pause" | "reduce" | "flat" = "none") => {
      const options = context();
      options.reduce = gate === "reduce";
      options.flachRef.current = gate === "flat";
      options.pauseRef.current = gate === "pause";
      options.traumRef = ref(false);
      const gradient = { addColorStop: vi.fn() };
      const ctx = new Proxy({ createRadialGradient: () => gradient }, { get: (target, key) => key in target ? target[key as keyof typeof target] : vi.fn(), set: () => true });
      vi.spyOn(options.canvasRef.current!, "getContext").mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
      let tick: FrameRequestCallback = () => {};
      vi.spyOn(window, "requestAnimationFrame").mockImplementation(callback => { tick = callback; return 1; });
      const cleanup = starteGraphEngine(options)!;
      options.traumRef.current = traum; // the already running renderer must read it
      tick(100);
      cleanup();
      return options.kameraRef.current!.yaw - .6;
    };
    const normal = run(false);
    expect(normal).toBeGreaterThan(0);
    expect(run(true) / normal).toBeCloseTo(.45);
    for (const gate of ["pause", "reduce", "flat"] as const) expect(run(true, gate)).toBe(0);
  });

  it("releases every listener and scheduled frame while preserving the camera for remount", () => {
    const options = context();
    const canvas = options.canvasRef.current!;
    const addCanvas = vi.spyOn(canvas, "addEventListener");
    const removeCanvas = vi.spyOn(canvas, "removeEventListener");
    const addWindow = vi.spyOn(window, "addEventListener");
    const removeWindow = vi.spyOn(window, "removeEventListener");
    const frame = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(17);
    const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    const cleanup = starteGraphEngine(options);
    expect(frame).toHaveBeenCalledTimes(1);
    expect(options.steuerRef.current?.fliegeZu).toBeTypeOf("function");
    expect(cleanup).toBeTypeOf("function");
    cleanup!();
    expect(cancel).toHaveBeenCalledWith(17);
    expect(removeCanvas.mock.calls.map(([type, listener]) => [type, listener]))
      .toEqual(addCanvas.mock.calls.map(([type, listener]) => [type, listener]));
    for (const [type, listener] of addWindow.mock.calls) {
      expect(removeWindow).toHaveBeenCalledWith(type, listener);
    }
    expect(options.kameraRef.current).toMatchObject({ stil: "galaxy", zoom: 1 });
    const secondCleanup = starteGraphEngine(options);
    expect(frame).toHaveBeenCalledTimes(2);
    secondCleanup!();
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it("does not schedule anything before the canvas mounts", () => {
    const options = context();
    options.canvasRef.current = null;
    const frame = vi.spyOn(window, "requestAnimationFrame");
    expect(starteGraphEngine(options)).toBeUndefined();
    expect(frame).not.toHaveBeenCalled();
  });
});
