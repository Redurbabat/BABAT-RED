import { describe, it, expect } from "vitest";
import { LINIEN, metroAktivitaet, stationLinien, umsteigeStationen } from "./MetroService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { WissenNotiz } from "../../../../database/schema";

/* RED Metro: statisches Liniennetz + abgeleitete Stations-Aktivität. Der
 * wichtigste Test ist die Konsistenz — jede Station muss einen Aktivitätswert
 * haben, sonst „schrumpft" sie stumm auf undefined. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}

describe("LINIEN", () => {
  it("hat die drei Linien mit Stationen", () => {
    expect(LINIEN.map((l) => l.id)).toEqual(["lernen", "leben", "wissen"]);
    LINIEN.forEach((l) => expect(l.stationen.length).toBeGreaterThan(0));
  });
});

describe("metroAktivitaet", () => {
  it("liefert für JEDE Station des Netzes einen Aktivitätswert (Konsistenz-Wächter)", () => {
    const akt = metroAktivitaet(createDefaultDB());
    for (const linie of LINIEN) {
      for (const st of linie.stationen) {
        expect(akt[st.tab], `Station ${st.tab} ohne Aktivität`).toBeTypeOf("number");
      }
    }
  });

  it("spiegelt die Notiz-Anzahl in Brain- und Realm-Station", () => {
    const d = createDefaultDB();
    d.redOs = { ...createDefaultRedOs(), notizen: [notiz({ id: "a" }), notiz({ id: "b" }), notiz({ id: "c" })] };
    const akt = metroAktivitaet(d);
    expect(akt.knowledge).toBe(3);
    expect(akt.realm).toBe(3);
  });

  it("gibt dem Dashboard immer die Grundaktivität 1", () => {
    expect(metroAktivitaet(createDefaultDB()).dashboard).toBe(1);
  });
});

describe("Umsteige-Stationen", () => {
  it("nennt alle Linien, die durch eine Station verlaufen", () => {
    expect(stationLinien("dashboard").map((l) => l.id).sort()).toEqual(["leben", "lernen", "wissen"]);
    expect(stationLinien("recall").map((l) => l.id)).toEqual(["lernen"]);
  });

  it("erkennt Knotenpunkte (Tabs auf ≥2 Linien), meistverbunden zuerst", () => {
    const um = umsteigeStationen();
    const dash = um.find((s) => s.tab === "dashboard")!;
    expect(dash).toBeTruthy();
    expect(dash.linien).toBe(3);
    expect(um[0].tab).toBe("dashboard"); // meistverbunden zuerst
    // eine Station auf nur einer Linie ist kein Knotenpunkt
    expect(um.some((s) => s.tab === "recall")).toBe(false);
  });
});
