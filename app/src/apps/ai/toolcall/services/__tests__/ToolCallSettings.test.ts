import { describe, expect, it } from "vitest";
import { toolcallState, leseToolcall, istToolcallAktiv, setzeToolcallAktiv, verbucheToolVerlauf } from "../ToolCallSettings";
import { dbStore } from "../../../../../database/store";

/* Tests der Schalter-/Verlauf-Schicht: selbstheilend, gekappt, korrekt schaltend. */

describe("ToolCallSettings", () => {
  it("toolcallState heilt fehlenden State selbst (aktiv=false, verlauf=[])", () => {
    let s = { aktiv: undefined as unknown as boolean, verlauf: undefined as unknown };
    dbStore.update((db) => {
      // erzwinge Fehlen
      if (db.redOs) db.redOs.toolcall = undefined;
      s = toolcallState(db) as typeof s;
    });
    expect(s.aktiv).toBe(false);
    expect(Array.isArray(s.verlauf)).toBe(true);
  });

  it("setzeToolcallAktiv schaltet und istToolcallAktiv liest korrekt", () => {
    dbStore.update(setzeToolcallAktiv(true));
    expect(istToolcallAktiv(dbStore.getSnapshot())).toBe(true);
    dbStore.update(setzeToolcallAktiv(false));
    expect(istToolcallAktiv(dbStore.getSnapshot())).toBe(false);
  });

  it("leseToolcall verändert die DB nicht (nur Lese-Kopie)", () => {
    dbStore.update(setzeToolcallAktiv(false));
    const vorher = dbStore.getSnapshot().redOs?.toolcall?.aktiv;
    leseToolcall(dbStore.getSnapshot());
    expect(dbStore.getSnapshot().redOs?.toolcall?.aktiv).toBe(vorher);
  });

  it("verbucheToolVerlauf hängt vorne an und kappt bei 40", () => {
    dbStore.update((db) => {
      for (let i = 0; i < 50; i++) verbucheToolVerlauf(db, "todo.anlegen", `Aktion ${i}`, true, "ok");
    });
    const verlauf = dbStore.getSnapshot().redOs?.toolcall?.verlauf ?? [];
    expect(verlauf.length).toBe(40);
    expect(verlauf[0].label).toBe("Aktion 49"); // neuester zuerst
  });
});
