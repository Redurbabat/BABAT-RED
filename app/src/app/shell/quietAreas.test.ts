import { describe, expect, it } from "vitest";
import { DOMAINS } from "../../registry/navigationRegistry";
import { QUIET_AREAS, areaForLegacyDomain, areaForTab } from "./quietAreas";
import { parseRedRoute } from "../redOsRouter";

describe("RED Quiet Shell — fünf Wege", () => {
  it("zeigt genau fünf permanente Wege", () => {
    expect(QUIET_AREAS).toHaveLength(5);
    expect(QUIET_AREAS.map((area) => area.label)).toEqual(["Heute", "Lernen", "Wissen", "Körper", "Mehr"]);
  });

  it("lässt keinen gewachsenen Bereich verschwinden — jeder wohnt in genau einem Weg", () => {
    const zugeordnet = QUIET_AREAS.flatMap((area) => area.legacyDomainIds);
    for (const domain of DOMAINS) {
      expect(zugeordnet.filter((id) => id === domain.id)).toHaveLength(1);
    }
    expect(zugeordnet).toHaveLength(DOMAINS.length);
  });

  it("führt nur auf echte Routen — der Router erkennt jeden Weg", () => {
    const gueltig = (tab: string) => parseRedRoute(`#/${tab}`)?.tab === tab;
    for (const area of QUIET_AREAS) {
      if (area.entryTab) expect(gueltig(area.entryTab), `Einstieg ${area.label}`).toBe(true);
      for (const entry of area.entries) expect(gueltig(entry.tab), `Eintrag ${entry.label}`).toBe(true);
    }
  });

  it("beschriftet jeden Eintrag — kein roher Tab-Name rutscht durch", () => {
    for (const area of QUIET_AREAS) {
      for (const entry of area.entries) {
        expect(entry.label).not.toBe(entry.tab);
        expect(entry.label.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("hält die zweite Ebene kurz — höchstens sieben Einträge je Weg", () => {
    for (const area of QUIET_AREAS) expect(area.entries.length).toBeLessThanOrEqual(7);
  });

  it("findet zu jedem der 263 Module einen Weg", () => {
    for (const domain of DOMAINS) {
      for (const modul of domain.module) {
        expect(areaForTab(modul.tab, domain.id)).toBeTruthy();
      }
    }
  });

  it("ordnet die gewachsenen Bereiche wie erwartet zu", () => {
    expect(areaForLegacyDomain("home").id).toBe("heute");
    expect(areaForLegacyDomain("calendar").id).toBe("heute");
    expect(areaForLegacyDomain("learning").id).toBe("lernen");
    expect(areaForLegacyDomain("brain").id).toBe("wissen");
    expect(areaForLegacyDomain("health").id).toBe("koerper");
    expect(areaForLegacyDomain("finance").id).toBe("mehr");
  });

  it("nur „Mehr“ öffnet die Bibliothek statt einer Seite", () => {
    const ohneZiel = QUIET_AREAS.filter((area) => area.entryTab === null);
    expect(ohneZiel).toHaveLength(1);
    expect(ohneZiel[0].id).toBe("mehr");
  });
});
