import { describe, it, expect } from "vitest";
import { baueRealm, leseRealmZustand, setzeAvatar, setzeSkin, markiereBesucht, realmFortschritt, REALM_SKINS } from "./RealmService";
import { createDefaultDB, createDefaultRedOs } from "../../../database/schema";
import type { DB, WissenNotiz } from "../../../database/schema";

/* RED Realm ist eine DETERMINISTISCHE Projektion der DB (kein zweiter Bestand).
 * Tests sichern: CEO-Turm & Sternwarte immer da, Gebäude wachsen mit Daten,
 * und der persistente Zustand (Avatar/Skin/besucht) bleibt sauber. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}

function dbMitNotizen(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("baueRealm", () => {
  it("hat immer CEO-Turm, Sternwarte und feste Weltmaße", () => {
    const w = baueRealm(createDefaultDB());
    expect(w.breite).toBe(2600);
    expect(w.hoehe).toBe(1800);
    expect(w.distrikte.some((d) => d.id === "ceo")).toBe(true);
    expect(w.distrikte.some((d) => d.id === "universum")).toBe(true);
    expect(w.gebaeude.some((g) => g.id === "ceo:turm")).toBe(true);
  });

  it("baut das Brain-Viertel aus Notizen (Datenmenge = Gebäude-Kennzahl)", () => {
    const w = baueRealm(dbMitNotizen([notiz({ id: "a", titel: "A" }), notiz({ id: "b", titel: "B" })]));
    expect(w.distrikte.some((d) => d.id === "brain")).toBe(true);
    const bib = w.gebaeude.find((g) => g.id === "brain:bibliothek")!;
    expect(bib).toBeTruthy();
    expect(bib.inhalte.length).toBe(2);
  });
});

describe("Realm-Zustand", () => {
  it("hat sinnvolle Vorgaben", () => {
    const z = leseRealmZustand(createDefaultDB());
    expect(z.skin).toBe("city");
    expect(z.besucht).toEqual([]);
  });

  it("rundet Avatar-Koordinaten und setzt den Skin", () => {
    const d = createDefaultDB();
    setzeAvatar(10.6, 20.2)(d);
    setzeSkin("nacht")(d);
    const z = leseRealmZustand(d);
    expect(z.avatarX).toBe(11);
    expect(z.avatarY).toBe(20);
    expect(z.skin).toBe("nacht");
  });

  it("markiert Besuche duplikatfrei", () => {
    const d = createDefaultDB();
    markiereBesucht("brain:bibliothek")(d);
    markiereBesucht("brain:bibliothek")(d);
    expect(leseRealmZustand(d).besucht).toEqual(["brain:bibliothek"]);
  });

  it("bietet vier Skins", () => {
    expect(REALM_SKINS.map((s) => s.id)).toEqual(["city", "cyberpunk", "minimal", "nacht"]);
  });
});

describe("realmFortschritt", () => {
  it("startet bei 0 % und steigt mit besuchten Gebäuden", () => {
    const d = createDefaultDB();
    const leer = realmFortschritt(d);
    expect(leer.gesamt).toBeGreaterThanOrEqual(2); // CEO-Turm + Planetarium immer da
    expect(leer.besucht).toBe(0);
    expect(leer.prozent).toBe(0);

    markiereBesucht("ceo:turm")(d);
    const nach = realmFortschritt(d);
    expect(nach.besucht).toBe(1);
    expect(nach.prozent).toBeGreaterThan(0);
  });

  it("zählt verwaiste Besuch-IDs (nicht existierende Gebäude) nicht mit", () => {
    const d = createDefaultDB();
    markiereBesucht("gibtsnicht:xyz")(d);
    expect(realmFortschritt(d).besucht).toBe(0);
  });
});
