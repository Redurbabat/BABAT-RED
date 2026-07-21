import { afterEach, describe, expect, it } from "vitest";
import { werteOpsAus, kostenProTag, budgetStatus } from "./OpsService";
import { dbStore } from "../../../../database/store";
import { ros } from "../../../brain/wissen/services/WissenService";
import type { OpsEintrag } from "../../../../database/schema";

/* werteOpsAus.fehlerNachArt macht das Log diagnostisch: fehlgeschlagene Aufrufe
 * werden nach Fehler-Art gruppiert (netzwerk/auth/ratelimit/…). */

const eintrag = (over: Partial<OpsEintrag>): OpsEintrag =>
  ({ id: `e${Math.round(performance.now() * 1000)}${Math.random()}`, zeit: new Date().toISOString(), provider: "ollama", model: "m", tokensIn: 1, tokensOut: 1, kosten: 0, ms: 1, ok: true, ...over });

const setLog = (log: OpsEintrag[]) => dbStore.update((db) => { ros(db).ops = { preisIn: 10, preisOut: 50, tier: "hobby", log }; });

afterEach(() => setLog([]));

describe("werteOpsAus — fehlerNachArt", () => {
  it("gruppiert fehlgeschlagene Aufrufe nach Fehler-Art", () => {
    setLog([
      eintrag({ ok: false, fehlerArt: "ratelimit" }),
      eintrag({ ok: false, fehlerArt: "ratelimit" }),
      eintrag({ ok: false, fehlerArt: "auth" }),
      eintrag({ ok: true }),
    ]);
    const a = werteOpsAus(dbStore.getSnapshot());
    expect(a.fehler).toBe(3);
    const map = Object.fromEntries(a.fehlerNachArt.map((f) => [f.art, f.anzahl]));
    expect(map).toEqual({ ratelimit: 2, auth: 1 });
    // meiste zuerst
    expect(a.fehlerNachArt[0].art).toBe("ratelimit");
  });

  it("Altdaten ohne fehlerArt → „?“", () => {
    setLog([eintrag({ ok: false })]);
    expect(werteOpsAus(dbStore.getSnapshot()).fehlerNachArt).toEqual([{ art: "?", anzahl: 1 }]);
  });

  it("keine Fehler → leere Liste", () => {
    setLog([eintrag({ ok: true }), eintrag({ ok: true })]);
    expect(werteOpsAus(dbStore.getSnapshot()).fehlerNachArt).toEqual([]);
  });
});

describe("kostenProTag", () => {
  it("summiert Kosten je Tag über das gewünschte Fenster", () => {
    const heute = new Date("2026-07-15T10:00:00Z");
    const log: OpsEintrag[] = [
      eintrag({ zeit: "2026-07-15T09:00:00Z", kosten: 2 }),
      eintrag({ zeit: "2026-07-15T11:00:00Z", kosten: 3 }),
      eintrag({ zeit: "2026-07-14T11:00:00Z", kosten: 1 }),
    ];
    const reihe = kostenProTag(log, 3, heute);
    expect(reihe).toHaveLength(3);
    expect(reihe[reihe.length - 1]).toMatchObject({ tag: "2026-07-15", kosten: 5 });
    expect(reihe[reihe.length - 2]).toMatchObject({ tag: "2026-07-14", kosten: 1 });
  });
});

describe("budgetStatus — Warnstufen (#417)", () => {
  it("ok unter 80 %", () => {
    expect(budgetStatus(50, 100).stufe).toBe("ok");
    expect(budgetStatus(79.9, 100).stufe).toBe("ok");
  });
  it("warnung ab 80 %", () => {
    expect(budgetStatus(80, 100).stufe).toBe("warnung");
    expect(budgetStatus(99, 100)).toEqual({ prozent: 99, stufe: "warnung" });
  });
  it("ueber ab 100 %", () => {
    expect(budgetStatus(100, 100).stufe).toBe("ueber");
    expect(budgetStatus(250, 100).stufe).toBe("ueber");
  });
  it("kein Budget (0) → 0 % ok, kein Division-durch-Null", () => {
    expect(budgetStatus(42, 0)).toEqual({ prozent: 0, stufe: "ok" });
  });
});
