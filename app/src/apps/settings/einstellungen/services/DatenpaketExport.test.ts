import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB } from "../../../../database/schema";
import { baueDatenpaket } from "./DatenpaketExport";
import { darfAnKi } from "../../../documents/datenschutz/services/ConsentService";

/* ============================================================
 * 🛡 Wächter-Test für Privates (Master-Audit Nr. 35, Schritt 1)
 *
 * Vor der Migration des Tagebuchs muss belegt sein, WO der Ausschluss
 * durchgesetzt wird — und dass er hält. Ergebnis der Prüfung:
 *
 *  1. `darfAnKi()` gibt für `tagebuch`/`tresor`/`intima` **immer** false
 *     zurück, noch bevor irgendein Schalter gelesen wird.
 *  2. `baueDatenpaket()` arbeitet mit einer **Positivliste**: Es zählt auf,
 *     was exportiert wird. Das Tagebuch steht dort schlicht nicht.
 *
 * Beides hängt **nicht** am Speicherort. Ein Umzug des Tagebuchs nach
 * IndexedDB kann den Schutz deshalb nicht aufweichen — dieser Test hält das
 * fest, damit die Aussage nach der Migration erneut geprüft wird und nicht
 * bloss behauptet bleibt.
 * ============================================================ */

const GEHEIMNIS = "TAGEBUCH-GEHEIMNIS-ES-DARF-NIRGENDWO-AUFTAUCHEN";

function dbMitPrivatem(): DB {
  const db = createDefaultDB();
  db.tagebuch = [{
    id: "tb-1", datum: "2026-08-04", stimmung: 3,
    text: GEHEIMNIS, tags: [],
  }] as unknown as DB["tagebuch"];
  db.passwoerter = [{
    id: "pw-1", titel: "Bank", benutzer: "robin",
    passwort: "TRESOR-GEHEIMNIS", notiz: "", kat: "",
  }] as unknown as DB["passwoerter"];
  return db;
}

describe("Datenpaket-Export lässt Privates draussen", () => {
  const alleInhalte = (db: DB, opt = { mitFinanzen: true, mitGesundheit: true }) =>
    baueDatenpaket(db, opt).map((d) => d.inhalt).join("\n");

  it("enthält keinen Tagebuch-Inhalt — auch nicht mit allen Opt-ins", () => {
    expect(alleInhalte(dbMitPrivatem())).not.toContain(GEHEIMNIS);
  });

  it("enthält keinen Tresor-Inhalt", () => {
    expect(alleInhalte(dbMitPrivatem())).not.toContain("TRESOR-GEHEIMNIS");
  });

  it("exportiert keine Datei mit „tagebuch“ oder „passwort“ im Namen", () => {
    const pfade = baueDatenpaket(dbMitPrivatem(), { mitFinanzen: true, mitGesundheit: true })
      .map((d) => d.pfad.toLowerCase());
    expect(pfade.filter((p) => p.includes("tagebuch") || p.includes("passwo"))).toEqual([]);
  });

  it("exportiert überhaupt etwas — sonst prüfen die Tests oben nichts", () => {
    // Der Wächter zum Wächter: Ein leeres Datenpaket enthielte trivialerweise
    // kein Geheimnis.
    const dateien = baueDatenpaket(dbMitPrivatem(), { mitFinanzen: false, mitGesundheit: false });
    expect(dateien.length).toBeGreaterThan(5);
    expect(dateien.some((d) => d.pfad === "kalender.json")).toBe(true);
  });

  it("nimmt Finanzen und Gesundheit nur mit Opt-in auf", () => {
    const ohne = baueDatenpaket(dbMitPrivatem(), { mitFinanzen: false, mitGesundheit: false })
      .map((d) => d.pfad);
    const mit = baueDatenpaket(dbMitPrivatem(), { mitFinanzen: true, mitGesundheit: true })
      .map((d) => d.pfad);
    expect(ohne).not.toContain("finanzen.json");
    expect(mit).toContain("finanzen.json");
    expect(mit).toContain("gesundheit.json");
  });
});

describe("darfAnKi hält Privates unabhängig von jedem Schalter zurück", () => {
  it("verweigert tagebuch, tresor und intima immer", () => {
    const db = createDefaultDB();
    for (const kat of ["tagebuch", "tresor", "intima"] as const) {
      expect(darfAnKi(db, kat)).toBe(false);
    }
  });

  it("verweigert sie auch, wenn alle Einwilligungen gesetzt wären", () => {
    // `redOs` fehlt in der Standard-DB — der Teilbaum wird erst bei Bedarf
    // angelegt. Hier bewusst von Hand gesetzt, damit der Test wirklich den
    // Fall "alle Schalter an" abbildet.
    const db = createDefaultDB() as unknown as {
      redOs?: { consent?: Record<string, boolean>; ceoConsent?: Record<string, boolean> };
    };
    db.redOs = db.redOs ?? {};
    db.redOs.consent = {
      aiExtern: true, health: true, finanzen: true, analytics: true,
      // Ein erfundener Schalter darf nichts bewirken.
      tagebuch: true, tresor: true, intima: true,
    };
    db.redOs.ceoConsent = { finanzen: true, gesundheit: true };
    for (const kat of ["tagebuch", "tresor", "intima"] as const) {
      expect(darfAnKi(db as unknown as DB, kat)).toBe(false);
    }
  });
});
