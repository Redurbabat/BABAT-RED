import { beforeEach, describe, expect, it } from "vitest";
import { DEMO_STORAGE_KEY, aktiverStorageKey, istDemoModus } from "./demoModus";
import { STORAGE_KEY } from "./store";
import { baueDemoDb } from "./demoDaten";

/* Der Demo-Modus ist eine Datenschutz-Grenze: Er darf den echten Datensatz
 * niemals lesen oder ueberschreiben. Diese Tests halten das fest. */

function setzeUrl(suche: string) {
  window.history.replaceState({}, "", `/react/${suche}`);
}

describe("Demo-Modus", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    setzeUrl("");
  });

  it("ist standardmaessig aus", () => {
    expect(istDemoModus()).toBe(false);
    expect(aktiverStorageKey(STORAGE_KEY)).toBe(STORAGE_KEY);
  });

  it("schaltet mit ?demo=1 ein und benutzt einen EIGENEN Speicherschluessel", () => {
    setzeUrl("?demo=1");
    expect(istDemoModus()).toBe(true);
    const schluessel = aktiverStorageKey(STORAGE_KEY);
    expect(schluessel).toBe(DEMO_STORAGE_KEY);
    expect(schluessel).not.toBe(STORAGE_KEY);
  });

  it("haelt die Entscheidung ueber Hash-Navigation hinweg", () => {
    setzeUrl("?demo=1");
    expect(istDemoModus()).toBe(true);
    setzeUrl("#/kalender"); // Parameter weg, Entscheidung bleibt
    expect(istDemoModus()).toBe(true);
  });

  it("laesst sich mit ?demo=0 wieder abschalten", () => {
    setzeUrl("?demo=1");
    expect(istDemoModus()).toBe(true);
    setzeUrl("?demo=0");
    expect(istDemoModus()).toBe(false);
    expect(aktiverStorageKey(STORAGE_KEY)).toBe(STORAGE_KEY);
  });

  it("fasst den echten Datensatz nicht an", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ echt: true }));
    setzeUrl("?demo=1");
    localStorage.setItem(aktiverStorageKey(STORAGE_KEY), JSON.stringify(baueDemoDb()));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ echt: true });
    expect(localStorage.getItem(DEMO_STORAGE_KEY)).toBeTruthy();
  });
});

describe("Beispieldaten", () => {
  it("fuellen die Hauptbereiche", () => {
    const db = baueDemoDb();
    expect(db.kalender.length).toBeGreaterThan(4);
    expect(db.faecher.length).toBeGreaterThan(2);
    expect(db.todos.length).toBeGreaterThan(2);
    expect(db.finanzen.eintraege.length).toBeGreaterThan(5);
    expect(db.gesundheit.gewicht.length).toBeGreaterThan(5);
    expect(db.ziele.length).toBeGreaterThan(1);
    expect(db.redOs?.notizen?.length ?? 0).toBeGreaterThan(3);
    expect(db.redOs?.gym?.logs?.length ?? 0).toBeGreaterThan(5);
  });

  it("enthalten genug geschlossene Trades fuer die Equity-Kurve", () => {
    const geschlossen = (baueDemoDb().redOs?.trades ?? []).filter((t) => t.ausstieg !== null);
    expect(geschlossen.length).toBeGreaterThanOrEqual(2);
  });

  it("markieren das Profil klar als Demo", () => {
    expect(baueDemoDb().profil.name.toLowerCase()).toContain("demo");
  });
});
