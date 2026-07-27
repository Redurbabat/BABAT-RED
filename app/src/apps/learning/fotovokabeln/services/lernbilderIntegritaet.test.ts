import { describe, expect, it } from "vitest";
import { FOTO_KATEGORIEN } from "./FotoVokabelnService";

/* LEXIS-AUFTRAG P0.9: Inhaltsvalidator für die Foto-Vokabeln.
 * Läuft in jeder Unit-Runde und hält Datensatz (woerter.json) und
 * Bild-Assets (public/lernbilder/*.jpg) im Gleichschritt — der Wortschatz
 * wurde teils maschinell angereichert, darum wachen hier harte Checks.
 * (fs via dynamischem Import + schmaler Fassade: die App-tsconfig ist
 * browser-only und kennt keine Node-Typen — Muster process.env.TZ-Falle.) */

const fs = (await import("node:" + "fs")) as unknown as {
  readdirSync: (p: string) => string[];
  readFileSync: (p: string) => Uint8Array;
};
// vitest läuft aus app/ (CLAUDE.md-Kadenz); import.meta.url wäre hier eine /@fs-Virtual-URL.
const ORDNER = (globalThis as unknown as { process: { cwd(): string } }).process.cwd() + "/public/lernbilder/";
const daten = JSON.parse(new TextDecoder().decode(fs.readFileSync(ORDNER + "woerter.json"))) as {
  eintraege: { id: string; wort: string; fr: string; en: string; ku?: string; kategorie: string; lizenz?: string; urheber?: string }[];
};
const bilder = fs.readdirSync(ORDNER).filter((f) => f.endsWith(".jpg"));

describe("Lernbilder-Integrität (Foto-Vokabeln)", () => {
  it("jeder Datensatz hat seine Bilddatei", () => {
    const fehlend = daten.eintraege.filter((e) => !bilder.includes(`${e.id}.jpg`)).map((e) => e.id);
    expect(fehlend, `Datensätze ohne Bild: ${fehlend.join(", ")}`).toEqual([]);
  });

  it("jede Bilddatei hat ihren Datensatz (keine Asset-Leichen)", () => {
    const ids = new Set(daten.eintraege.map((e) => e.id));
    const verwaist = bilder.filter((f) => !ids.has(f.replace(/\.jpg$/, "")));
    expect(verwaist, `Bilder ohne Datensatz: ${verwaist.join(", ")}`).toEqual([]);
  });

  it("Ids sind eindeutig und URL-tauglich", () => {
    const ids = daten.eintraege.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id, `Id "${id}" nicht URL-tauglich`).toMatch(/^[a-z0-9_]+$/);
  });

  it("jedes Wort hat DE-Wort, EN- und FR-Übersetzung und bekannte Kategorie", () => {
    const bekannt = new Set(FOTO_KATEGORIEN.map((k) => k.id));
    for (const e of daten.eintraege) {
      expect(e.wort.trim().length, `Leeres Wort bei ${e.id}`).toBeGreaterThan(1);
      expect(e.en.trim().length, `EN fehlt bei ${e.id}`).toBeGreaterThan(0);
      expect(e.fr.trim().length, `FR fehlt bei ${e.id}`).toBeGreaterThan(0);
      expect(bekannt.has(e.kategorie), `Unbekannte Kategorie "${e.kategorie}" bei ${e.id}`).toBe(true);
    }
  });

  it("jedes Bild trägt eine Lizenzangabe (Attribution-Pflicht)", () => {
    const ohne = daten.eintraege.filter((e) => !(e.lizenz || "").trim()).map((e) => e.id);
    expect(ohne, `Ohne Lizenz: ${ohne.join(", ")}`).toEqual([]);
  });

  it("alle Bilddateien sind echte Bilder (JPEG/PNG/WebP-Signatur) und > 2 kB", () => {
    for (const f of bilder) {
      const buf = fs.readFileSync(ORDNER + f);
      const echt = (buf[0] === 0xff && buf[1] === 0xd8) || (buf[0] === 0x89 && buf[1] === 0x50) || (buf[0] === 0x52 && buf[1] === 0x49);
      expect(echt, `${f} ist kein Bild (Magic-Bytes)`).toBe(true);
      // 2 kB-Untergrenze fing bereits das komplett schwarze SVG-„tisch"-Bild.
      expect(buf.length, `${f} verdächtig klein`).toBeGreaterThan(2000);
    }
  });

  it("Kurmancî-Abdeckung fällt nie unter den P0-Stand (180/183)", () => {
    const mitKu = daten.eintraege.filter((e) => (e.ku || "").trim().length > 0).length;
    expect(daten.eintraege.length).toBeGreaterThanOrEqual(183);
    expect(mitKu).toBeGreaterThanOrEqual(180);
  });
});
