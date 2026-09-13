import { describe, expect, it } from "vitest";
import { LEGACY_TAB_TO_SPACE } from "../../../app/redOsSpaces";
import { parseRedRoute } from "../../../app/redOsRouter";
import { DOMAINS } from "../../../registry/navigationRegistry";

/* ============================================================
 * Der Ort der Gerätekontrolle — festgelegt, nicht nur beschrieben
 *
 * Nutzer-Entscheidung 2026-09-13: Die Gerätekontrolle läuft NICHT über
 * JARVIS. Geräteliste, Kopplung, Widerruf UND Freigaben stehen zusammen
 * unter `Einstellungen › Geräte`; JARVIS verweist nur dorthin.
 *
 * Eine Zeile in CLAUDE.md hält das nicht. Ein Test hält es: wer die
 * Fläche zurück ins JARVIS-Panel schiebt, bricht hier — mit der
 * Begründung im Fehlertext, nicht erst in einem Review.
 *
 * Gelesen wird die Quelle selbst (fs via dynamischem Import + schmale
 * Fassade: die App-tsconfig ist browser-only und kennt keine Node-Typen).
 * ============================================================ */

const fs = (await import("node:" + "fs")) as unknown as {
  readFileSync: (p: string, enc: string) => string;
};
// vitest läuft aus app/ (CLAUDE.md-Kadenz §6).
const wurzel = (globalThis as unknown as { process: { cwd(): string } }).process.cwd() + "/src/";
const lies = (pfad: string) => fs.readFileSync(wurzel + pfad, "utf-8");

describe("Gerätekontrolle wohnt in den Einstellungen", () => {
  it("das JARVIS-Panel enthält keine Geräte-Fläche", () => {
    const panel = lies("app/shell/RedJarvisPanel.tsx");
    /* Der Verweis darf dort stehen — die Fläche nicht. */
    for (const verboten of ["RedJarvisDevices", "DeviceRegistry", "DevicePairing"]) {
      expect(
        panel.includes(verboten),
        `RedJarvisPanel.tsx bindet ${verboten} ein. Die Gerätekontrolle gehört nach `
          + `apps/settings/geraete/ (Nutzer-Entscheidung 2026-09-13) — JARVIS verweist nur dorthin.`,
      ).toBe(false);
    }
  });

  it("das JARVIS-Panel zeigt den Weg in die Einstellungen", () => {
    const panel = lies("app/shell/RedJarvisPanel.tsx");
    expect(panel).toContain("red-jarvis-verweis");
    expect(panel).toContain('"geraete"');
  });

  it("die Einstellungen-Seite trägt beide Hälften: Registry und Freigaben", () => {
    const seite = lies("apps/settings/geraete/RedGeraete.tsx");
    /* Oben die Geräteliste mit Kopplung und Widerruf … */
    expect(seite).toContain("DeviceRegistry");
    expect(seite).toContain("DevicePairing");
    /* … unten die Freigabe-Fläche, unverändert übernommen. */
    expect(seite).toContain("RedJarvisDevices");
  });

  it("die Seite ist als Modul der Einstellungen verdrahtet", () => {
    expect(LEGACY_TAB_TO_SPACE.geraete).toBe("settings");
    expect(parseRedRoute("#/geraete")?.tab).toBe("geraete");
    const einstellungen = DOMAINS.find((d) => d.id === "settings");
    expect(einstellungen?.module.some((m) => m.tab === "geraete"), "Eintrag in der Domäne settings").toBe(true);
  });

  it("die Regel steht auch in CLAUDE.md — Doku und Test sagen dasselbe", () => {
    const projekt = fs.readFileSync(wurzel + "../../CLAUDE.md", "utf-8");
    expect(projekt).toContain("Die Gerätekontrolle wohnt in den Einstellungen, nicht in JARVIS");
  });
});
