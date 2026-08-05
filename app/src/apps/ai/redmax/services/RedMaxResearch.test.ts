import { afterEach, describe, expect, it } from "vitest";
import { researchMoeglich, researchDienst } from "./RedMaxResearch";
import { dbStore } from "../../../../database/store";
import { ros } from "../../../brain/wissen/services/WissenService";

/* researchMoeglich darf NUR true melden, wenn Research wirklich geht (Browser-Use).
 * crawl4ai allein reicht nicht — fuehreResearch wirft dafür immer (braucht konkrete URL). */

const setDienste = (dienste: Record<string, { url?: string; enabled?: boolean }>) =>
  dbStore.update((db) => { ros(db).sidecars = dienste; });

afterEach(() => dbStore.update((db) => { ros(db).sidecars = {}; }));

describe("researchMoeglich / researchDienst", () => {
  it("Browser-Use verbunden → möglich", () => {
    setDienste({ browseruse: { url: "http://localhost:3000", enabled: true } });
    expect(researchDienst(dbStore.getSnapshot())).toBe("browseruse");
    expect(researchMoeglich(dbStore.getSnapshot())).toBe(true);
  });

  it("nur crawl4ai verbunden → NICHT als möglich melden (fuehreResearch würde werfen)", () => {
    setDienste({ crawl4ai: { url: "http://localhost:11235", enabled: true } });
    expect(researchDienst(dbStore.getSnapshot())).toBe("crawl4ai");
    expect(researchMoeglich(dbStore.getSnapshot())).toBe(false);
  });

  it("nichts verbunden → nicht möglich", () => {
    setDienste({});
    expect(researchMoeglich(dbStore.getSnapshot())).toBe(false);
  });

  it("ausgeschalteter Browser-Use (Kill-Switch) zählt nicht", () => {
    setDienste({ browseruse: { url: "http://localhost:3000", enabled: false } });
    expect(researchMoeglich(dbStore.getSnapshot())).toBe(false);
  });
});
