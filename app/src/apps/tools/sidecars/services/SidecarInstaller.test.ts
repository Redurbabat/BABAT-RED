import { afterEach, describe, expect, it, vi } from "vitest";
import { mehrpfadigeHealth } from "./SidecarInstallerService";
import { dbStore } from "../../../../database/store";
import { ros } from "../../../brain/wissen/services/WissenService";

/* Der Kill-Switch (enabled===false) muss AUCH den mehrpfadigen Health-Check stoppen —
 * kein Fetch, kein Bearer-Token an einen ausgeschalteten Dienst. */

afterEach(() => {
  vi.restoreAllMocks();
  dbStore.update((db) => { ros(db).sidecars = {}; });
});

describe("mehrpfadigeHealth — Kill-Switch", () => {
  it("ausgeschalteter Dienst → false OHNE Fetch", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    dbStore.update((db) => { ros(db).sidecars = { crawl4ai: { url: "http://localhost:11235", enabled: false } }; });

    expect(await mehrpfadigeHealth(dbStore.getSnapshot(), "crawl4ai")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ohne URL → false", async () => {
    dbStore.update((db) => { ros(db).sidecars = {}; });
    expect(await mehrpfadigeHealth(dbStore.getSnapshot(), "crawl4ai")).toBe(false);
  });
});
