import { describe, expect, it } from "vitest";
import { werkzeugeFuerAgent, toolFreigabe, darfAgentToolAutonom } from "../ToolAgentBridge";
import { WERKZEUG_BUCHUNG_ERFASSEN, WERKZEUG_NOTIZ_ANLEGEN } from "../ToolSchema";
import { dbStore } from "../../../../../database/store";

/* Prüft die Anbindung des kernel-Capability-Manifests an das Function-Calling:
 * Werkzeuge werden je Agent begrenzt (kleinere, verlässlichere Tool-Sets). */

describe("werkzeugeFuerAgent (Manifest-Scoping)", () => {
  it("Finanz-Agent (mint) bekommt Finanz-Werkzeuge, aber keine Notiz-Werkzeuge", () => {
    const ids = werkzeugeFuerAgent("mint").map((w) => w.name);
    expect(ids).toContain("buchung_erfassen");
    expect(ids).toContain("finanz_lesen");
    expect(ids).not.toContain("notiz_anlegen");
  });

  it("Wissens-Agent (echo) bekommt Notiz-/Aufgaben-Werkzeuge", () => {
    const ids = werkzeugeFuerAgent("echo").map((w) => w.name);
    expect(ids).toContain("notiz_anlegen");
    expect(ids).toContain("todo_anlegen");
    expect(ids).toContain("notiz_suchen");
  });

  it("reiner Code-Agent (forge) bekommt keine dieser Alltags-Werkzeuge", () => {
    expect(werkzeugeFuerAgent("forge")).toHaveLength(0);
  });

  it("unbekannter Agent fällt auf das Fallback-Manifest (nur Wissen) zurück", () => {
    const ids = werkzeugeFuerAgent("gibt_es_nicht").map((w) => w.name);
    expect(ids).toContain("notiz_suchen"); // Fallback erlaubt Wissen
    expect(ids).not.toContain("buchung_erfassen");
  });
});

describe("toolFreigabe / darfAgentToolAutonom (Manifest + Trust)", () => {
  it("lesendes Werkzeug im Manifest ist autonom erlaubt", () => {
    const db = dbStore.getSnapshot();
    // notiz_suchen (lesend) für echo → erlaubt
    const def = { ...WERKZEUG_NOTIZ_ANLEGEN, id: "notiz.suchen", name: "notiz_suchen", schreibt: false };
    expect(darfAgentToolAutonom(db, "echo", def)).toBe(true);
  });

  it("schreibendes Werkzeug ohne Trust-Historie braucht Freigabe (nicht autonom)", () => {
    const db = dbStore.getSnapshot();
    expect(darfAgentToolAutonom(db, "mint", WERKZEUG_BUCHUNG_ERFASSEN)).toBe(false);
    expect(toolFreigabe(db, "mint", WERKZEUG_BUCHUNG_ERFASSEN).entscheidung).toBe("freigabe_noetig");
  });

  it("Werkzeug außerhalb des Manifests ist verboten", () => {
    const db = dbStore.getSnapshot();
    // buchung für einen Wissens-Agenten (echo) → nicht im Manifest → verboten
    expect(toolFreigabe(db, "echo", WERKZEUG_BUCHUNG_ERFASSEN).entscheidung).toBe("verboten");
  });
});
