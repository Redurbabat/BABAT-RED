import { beforeEach, expect, it, vi } from "vitest";

const library = vi.hoisted(() => ({
  Map: vi.fn(), Marker: vi.fn(), NavigationControl: vi.fn(), Popup: vi.fn(),
  setWorkerUrl: vi.fn(),
}));
vi.mock("maplibre-gl", () => library);
vi.mock("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url", () => ({
  default: "/react/assets/maplibre-worker-test.js",
}));
beforeEach(() => { vi.resetModules(); vi.clearAllMocks(); });

it("configures a local worker once before returning the four used exports", async () => {
  const { loadMaplibre } = await import("./maplibreRuntime");
  expect(library.setWorkerUrl).not.toHaveBeenCalled();
  const [first, second] = await Promise.all([loadMaplibre(), loadMaplibre()]);
  expect(first).toBe(second);
  expect(Object.keys(first).sort()).toEqual(["Map", "Marker", "NavigationControl", "Popup"]);
  expect(library.setWorkerUrl).toHaveBeenCalledExactlyOnceWith("/react/assets/maplibre-worker-test.js");
  expect(first.Map).toBe(library.Map);
  expect(library.Map).not.toHaveBeenCalled();
});

it("allows a later retry when worker configuration fails", async () => {
  library.setWorkerUrl.mockImplementationOnce(() => { throw new Error("worker unavailable"); });
  const { loadMaplibre } = await import("./maplibreRuntime");
  await expect(loadMaplibre()).rejects.toThrow("worker unavailable");
  const loaded = await loadMaplibre();
  expect(loaded.Marker).toBe(library.Marker);
  expect(library.setWorkerUrl).toHaveBeenCalledTimes(2);
});
