import { afterEach, describe, expect, it } from "vitest";
import type { DB } from "./schema";
import {
  eingefrorenerWert,
  friereEin,
  loescheMarkerFuerEingefrorene,
  mitNachzueglern,
  meldeBereichsPersistenz,
  ordneWieOriginal,
  synchronisiereBereiche,
  taueAuf,
  tauscheEingefrorenEin,
  tauscheZurueck,
  vergissPersistenzen,
} from "./eingefroreneBereiche";

/* ============================================================
 * Eingefrorene Bereiche (Master-Audit Nr. 31).
 *
 * Die Zusage, die hier hängt: Das Original in `localStorage` bleibt Zeichen
 * für Zeichen so liegen, wie es zum Zeitpunkt der Migration war — auch wenn
 * die Liste im Arbeitsspeicher weiterwächst.
 * ============================================================ */

const log = (id: string) => ({ id, datum: "2026-08-01", uebungId: "bank", gewicht: 80, wdh: 5, saetze: 3 });

function dbMit(logs: unknown, marker = true): DB {
  return {
    ...(marker ? { migrationen: { gymLogs: "kopiert" } } : {}),
    redOs: { gym: { logs } },
  } as unknown as DB;
}

afterEach(() => { taueAuf(); vergissPersistenzen(); });

describe("friereEin", () => {
  it("hält den gespeicherten Stand fest", () => {
    friereEin({ redOs: { gym: { logs: [log("a")] } } });
    expect(eingefrorenerWert("gymLogs")).toEqual([log("a")]);
  });

  it("merkt sich nichts, wenn der Pfad fehlt", () => {
    friereEin({ redOs: {} });
    expect(eingefrorenerWert("gymLogs")).toBeUndefined();
  });

  it("verträgt null (frische App, kein gespeicherter Stand)", () => {
    expect(() => friereEin(null)).not.toThrow();
    expect(eingefrorenerWert("gymLogs")).toBeUndefined();
  });
});

describe("Tausch beim Serialisieren", () => {
  it("schreibt den eingefrorenen Stand, obwohl der Speicher gewachsen ist", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = dbMit([log("alt"), log("neu1"), log("neu2")]);

    const verdraengt = tauscheEingefrorenEin(db);
    const payload = JSON.parse(JSON.stringify(db));
    tauscheZurueck(db, verdraengt);

    // Auf der Platte: nur der eingefrorene Stand.
    expect(payload.redOs.gym.logs.map((l: { id: string }) => l.id)).toEqual(["alt"]);
    // Im Arbeitsspeicher: unverändert alle drei — sonst verschwänden die
    // Sätze aus der laufenden Ansicht.
    expect(db.redOs!.gym!.logs.map((l) => l.id)).toEqual(["alt", "neu1", "neu2"]);
  });

  it("lässt alles unangetastet, solange der Marker fehlt", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = dbMit([log("alt"), log("neu")], false);

    const verdraengt = tauscheEingefrorenEin(db);
    expect(verdraengt).toEqual([]);
    expect(db.redOs!.gym!.logs).toHaveLength(2);
    tauscheZurueck(db, verdraengt);
    expect(db.redOs!.gym!.logs).toHaveLength(2);
  });

  it("tauscht nichts, wenn nie eingefroren wurde", () => {
    const db = dbMit([log("neu")]);
    expect(tauscheEingefrorenEin(db)).toEqual([]);
    expect(db.redOs!.gym!.logs).toHaveLength(1);
  });

  it("stolpert nicht über einen fehlenden Pfad im Arbeitsspeicher", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = { migrationen: { gymLogs: "kopiert" } } as unknown as DB;
    expect(() => tauscheEingefrorenEin(db)).not.toThrow();
  });

  it("ist mehrfach hintereinander anwendbar (jeder Speichervorgang erneut)", () => {
    friereEin({ redOs: { gym: { logs: [log("alt")] } } });
    const db = dbMit([log("alt"), log("neu")]);
    for (let i = 0; i < 3; i++) {
      const v = tauscheEingefrorenEin(db);
      expect(JSON.parse(JSON.stringify(db)).redOs.gym.logs).toHaveLength(1);
      tauscheZurueck(db, v);
      expect(db.redOs!.gym!.logs).toHaveLength(2);
    }
  });
});

describe("Abgleich mit dem Zielspeicher", () => {
  /** Attrappe, die mitschreibt, WAS angewiesen wurde. */
  function ziel() {
    const geschrieben: string[] = [];
    const geloescht: string[] = [];
    return {
      geschrieben, geloescht,
      persistenz: {
        schreiben: async (satz: { id: string }) => { geschrieben.push(satz.id); },
        loeschen: async (id: string) => { geloescht.push(id); },
      },
    };
  }

  const warte = () => new Promise((f) => setTimeout(f, 0));

  it("schreibt nur, was neu oder verändert ist", async () => {
    const z = ziel();
    const db = dbMit([log("a"), log("b")]);
    meldeBereichsPersistenz("gymLogs", z.persistenz, [log("a"), log("b")]);

    synchronisiereBereiche(db);
    await warte();
    expect(z.geschrieben).toEqual([]); // nichts verändert

    db.redOs!.gym!.logs.push(log("c"));
    synchronisiereBereiche(db);
    await warte();
    expect(z.geschrieben).toEqual(["c"]);
  });

  it("erkennt eine Änderung an einem vorhandenen Datensatz", async () => {
    const z = ziel();
    const db = dbMit([log("a")]);
    meldeBereichsPersistenz("gymLogs", z.persistenz, [log("a")]);

    db.redOs!.gym!.logs[0].gewicht = 90;
    synchronisiereBereiche(db);
    await warte();
    expect(z.geschrieben).toEqual(["a"]);
  });

  it("löscht im Ziel, was im Arbeitsspeicher verschwunden ist", async () => {
    const z = ziel();
    const db = dbMit([log("a"), log("b")]);
    meldeBereichsPersistenz("gymLogs", z.persistenz, [log("a"), log("b")]);

    db.redOs!.gym!.logs = [log("a")];
    synchronisiereBereiche(db);
    await warte();
    expect(z.geloescht).toEqual(["b"]);
  });

  it("fasst einen nicht migrierten Bereich nicht an", async () => {
    const z = ziel();
    const db = dbMit([log("a"), log("b")], false);
    meldeBereichsPersistenz("gymLogs", z.persistenz, []);
    synchronisiereBereiche(db);
    await warte();
    expect(z.geschrieben).toEqual([]);
    expect(z.geloescht).toEqual([]);
  });

  it("löscht nichts, solange kein Zielspeicher angemeldet ist", async () => {
    // Der gefährlichste denkbare Fehler: Abgleich gegen eine leere Liste, bevor
    // der Stand aus IndexedDB gespiegelt wurde — das wäre ein Löschbefehl für
    // alles. Ohne Anmeldung passiert deshalb gar nichts.
    const db = dbMit([log("a")]);
    expect(() => synchronisiereBereiche(db)).not.toThrow();
  });

  it("überspringt Datensätze ohne Id, statt zu stolpern", async () => {
    const z = ziel();
    const db = dbMit([log("a"), { kaputt: true }]);
    meldeBereichsPersistenz("gymLogs", z.persistenz, []);
    synchronisiereBereiche(db);
    await warte();
    expect(z.geschrieben).toEqual(["a"]);
  });
});

describe("ordneWieOriginal (Master-Audit Nr. 33)", () => {
  /* IndexedDB liefert nach Schlüssel sortiert, die alte Liste stand in
   * Einfügereihenfolge. Ohne diese Korrektur tauschten Einträge mit gleichem
   * Datum in der Anzeige die Plätze — gefunden vom Finanz-Beleg, weil der die
   * angezeigten Beträge DER REIHE NACH vergleicht. */
  it("stellt die Reihenfolge der alten Liste wieder her", () => {
    friereEin({ redOs: { gym: { logs: [log("b"), log("a"), log("c")] } } });
    const ausIdb = [log("a"), log("b"), log("c")]; // nach Schlüssel sortiert
    expect(ordneWieOriginal("gymLogs", ausIdb).map((s) => s.id)).toEqual(["b", "a", "c"]);
  });

  it("hängt neue Datensätze hinten an — dort, wo ein push sie ablegt", () => {
    friereEin({ redOs: { gym: { logs: [log("b"), log("a")] } } });
    const ausIdb = [log("a"), log("b"), log("neu1"), log("neu2")];
    expect(ordneWieOriginal("gymLogs", ausIdb).map((s) => s.id))
      .toEqual(["b", "a", "neu1", "neu2"]);
  });

  it("lässt die Liste unangetastet, wenn nichts eingefroren ist", () => {
    const ausIdb = [log("a"), log("b")];
    expect(ordneWieOriginal("gymLogs", ausIdb).map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("verliert keinen Datensatz", () => {
    friereEin({ redOs: { gym: { logs: [log("c"), log("a")] } } });
    const ausIdb = [log("a"), log("b"), log("c")];
    expect(ordneWieOriginal("gymLogs", ausIdb)).toHaveLength(3);
  });
});

describe("loescheMarkerFuerEingefrorene (Master-Audit Nr. 39)", () => {
  /* Nach dem Einspielen einer Sicherung ist der zurückgespielte Stand
   * massgeblich. Bleiben die Marker stehen, überschreibt der Start-Schritt ihn
   * wieder mit dem Inhalt aus IndexedDB — die Wiederherstellung wäre wirkungslos
   * und der Nutzer sähe trotzdem die alten Daten. */
  it("entfernt genau die Marker der eingefrorenen Bereiche", () => {
    const payload = JSON.stringify({
      migrationen: { gymLogs: "kopiert", kalender: "kopiert", dokumente: "kopiert" },
      profil: { name: "X" },
    });
    const raus = JSON.parse(loescheMarkerFuerEingefrorene(payload));
    expect(raus.migrationen).toEqual({ dokumente: "kopiert" });
    expect(raus.profil.name).toBe("X"); // sonst nichts angefasst
  });

  it("lässt einen Payload ohne Marker unverändert", () => {
    const payload = JSON.stringify({ profil: { name: "X" } });
    expect(loescheMarkerFuerEingefrorene(payload)).toBe(payload);
  });

  it("verschluckt sich nicht an kaputtem JSON", () => {
    expect(loescheMarkerFuerEingefrorene("{kein json")).toBe("{kein json");
  });
});

describe("mitNachzueglern (Master-Audit Nr. 36)", () => {
  /* Zwischen „Marker gesetzt" und „Zielspeicher angemeldet" liegt ein schmales
   * Zeitfenster. Die Wissen-Ansicht schreibt dort tatsächlich — sie legt beim
   * Öffnen zwei Vorlagen und die Tagesnotiz an. Ohne diese Funktion würde das
   * Spiegeln genau diese Datensätze wegwerfen. */
  it("behält, was nur im Arbeitsspeicher steht", () => {
    const ziel = [log("a"), log("b")];
    const speicher = [log("a"), log("b"), log("frisch")];
    expect(mitNachzueglern(ziel, speicher).map((s) => s.id)).toEqual(["a", "b", "frisch"]);
  });

  it("verdoppelt nichts, was das Ziel schon kennt", () => {
    const ziel = [log("a"), log("b")];
    expect(mitNachzueglern(ziel, [log("a"), log("b")]).map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("kommt mit fehlendem oder leerem Arbeitsspeicher-Stand zurecht", () => {
    expect(mitNachzueglern([log("a")], undefined).map((s) => s.id)).toEqual(["a"]);
    expect(mitNachzueglern([log("a")], []).map((s) => s.id)).toEqual(["a"]);
  });

  it("überspringt Einträge ohne Id, statt sie mitzunehmen", () => {
    const speicher = [{ kaputt: true }, log("frisch")] as unknown as { id: string }[];
    expect(mitNachzueglern([log("a")], speicher).map((s) => s.id)).toEqual(["a", "frisch"]);
  });
});
