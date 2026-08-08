import { describe, expect, it } from "vitest";
import type { DB } from "./schema";
import {
  istKopiert,
  migriereBereich,
  type BereichsMigration,
  type MigrationsUmgebung,
  type MigrationsZiel,
} from "./migrationRunner";

/* ============================================================
 * Migrations-Werkzeug (Master-Audit Nr. 28) + Abbruchtest (Nr. 27).
 *
 * Der rote Faden aller Tests: **Die Quelle bleibt unberührt.** Nach JEDEM
 * Ausgang — Erfolg wie Abbruch — wird geprüft, dass die Original-Datensätze
 * unverändert sind. Genau das macht das Verfahren jederzeit abbrechbar.
 * ============================================================ */

interface Satz { id: string; text: string }

function quelleBauen(): Satz[] {
  return [
    { id: "a", text: "erster" },
    { id: "b", text: "zweiter" },
    { id: "c", text: "dritter" },
  ];
}

/** Ziel-Attrappe: eine Map. `schreibvorgaenge` zählt jeden `put` mit, damit
 * doppeltes Schreiben sichtbar wird und nicht nur doppelte Datensätze. */
function zielAttrappe(optionen: {
  fehlerAb?: number;
  auslassen?: string;
  vorbefuellt?: Array<[string, Satz]>;
  doppeltMelden?: string;
} = {}) {
  const inhalt = new Map<string, Satz>(optionen.vorbefuellt ?? []);
  let schreibvorgaenge = 0;
  const ziel: MigrationsZiel<Satz> = {
    schreiben: async (id, satz) => {
      schreibvorgaenge += 1;
      if (optionen.fehlerAb !== undefined && schreibvorgaenge > optionen.fehlerAb) {
        throw new Error("IndexedDB-Transaktion abgebrochen.");
      }
      if (optionen.auslassen === id) return; // schweigend verloren
      inhalt.set(id, satz);
    },
    idsLesen: async () => {
      const ids = [...inhalt.keys()];
      // Ziel meldet dieselbe Id zweimal zurück (echter IndexedDB-Fehlerfall bei
      // uneindeutigem Schlüsselpfad).
      if (optionen.doppeltMelden) ids.push(optionen.doppeltMelden);
      return ids;
    },
  };
  return {
    ziel,
    inhalt,
    get schreibvorgaenge() { return schreibvorgaenge; },
  };
}

function umgebungBauen(optionen: {
  snapshotOk?: boolean;
  markerOk?: boolean;
  demo?: boolean;
  markerVorhanden?: boolean;
} = {}) {
  const db = { migrationen: optionen.markerVorhanden ? { test: "kopiert" } : {} } as unknown as DB;
  const snapshots: string[] = [];
  const umgebung: MigrationsUmgebung = {
    db: () => db,
    snapshot: async (schluessel) => {
      snapshots.push(schluessel);
      return optionen.snapshotOk !== false;
    },
    markerSetzen: (bereich) => {
      if (optionen.markerOk === false) return false;
      db.migrationen = { ...(db.migrationen ?? {}), [bereich]: "kopiert" };
      return true;
    },
    jetzt: () => "2026-08-04T10:00:00.000Z",
    demo: () => optionen.demo === true,
  };
  return { umgebung, db, snapshots };
}

function auftragBauen(quelle: Satz[], ziel: MigrationsZiel<Satz>): BereichsMigration<Satz> {
  return { name: "test", lesen: () => quelle, idVon: (s) => s.id, ziel };
}

describe("migriereBereich — der erfolgreiche Lauf", () => {
  it("kopiert alle Datensätze, prüft sie zurück und setzt den Marker", async () => {
    const quelle = quelleBauen();
    const z = zielAttrappe();
    const { umgebung, db, snapshots } = umgebungBauen();

    const ergebnis = await migriereBereich(auftragBauen(quelle, z.ziel), umgebung);

    expect(ergebnis).toEqual({ ok: true, bereich: "test", anzahl: 3, uebersprungen: false });
    expect([...z.inhalt.keys()].sort()).toEqual(["a", "b", "c"]);
    expect(istKopiert(db, "test")).toBe(true);
    expect(snapshots).toEqual(["vor-migration-test-2026-08-04T10:00:00.000Z"]);
    expect(quelle).toEqual(quelleBauen()); // Quelle unberührt
  });

  it("überspringt einen bereits markierten Bereich, ohne irgendetwas anzufassen", async () => {
    const z = zielAttrappe();
    const { umgebung, snapshots } = umgebungBauen({ markerVorhanden: true });

    const ergebnis = await migriereBereich(auftragBauen(quelleBauen(), z.ziel), umgebung);

    expect(ergebnis).toEqual({ ok: true, bereich: "test", anzahl: 0, uebersprungen: true });
    expect(z.schreibvorgaenge).toBe(0);
    expect(snapshots).toEqual([]);
  });
});

describe("migriereBereich — jede Abweichung bricht ab", () => {
  it("bricht ab, wenn ein Datensatz im Ziel fehlt — und benennt die Ursache", async () => {
    const quelle = quelleBauen();
    const z = zielAttrappe({ auslassen: "b" });
    const { umgebung, db } = umgebungBauen();

    const ergebnis = await migriereBereich(auftragBauen(quelle, z.ziel), umgebung);

    // Nicht die nackte Zahl, sondern der fehlende Datensatz.
    expect(ergebnis).toMatchObject({ ok: false, grund: "ids-fehlen-im-ziel" });
    expect(ergebnis).toMatchObject({ text: expect.stringContaining("b") });
    expect(istKopiert(db, "test")).toBe(false);
    expect(quelle).toEqual(quelleBauen());
  });

  it("bricht ab, wenn das Ziel einen Waisen ohne Gegenstück in der Quelle hat", async () => {
    // Reste eines früheren Laufs, deren Quelldatensatz inzwischen gelöscht
    // wurde — nach dem Markerwechsel wären das wiederauferstandene Einträge.
    const z = zielAttrappe({ vorbefuellt: [["alt", { id: "alt", text: "gelöscht" }]] });
    const { umgebung, db } = umgebungBauen();

    const ergebnis = await migriereBereich(auftragBauen(quelleBauen(), z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "waisen-im-ziel" });
    expect(istKopiert(db, "test")).toBe(false);
  });

  it("bricht ab, wenn das Ziel dieselbe Id mehrfach zurückmeldet", async () => {
    const z = zielAttrappe({ doppeltMelden: "a" });
    const { umgebung, db } = umgebungBauen();

    const ergebnis = await migriereBereich(auftragBauen(quelleBauen(), z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "anzahl-abweichung" });
    expect(istKopiert(db, "test")).toBe(false);
  });

  it("bricht ab, wenn die Quelle doppelte Ids enthält — vor dem ersten Schreiben", async () => {
    const quelle: Satz[] = [...quelleBauen(), { id: "a", text: "doppelt" }];
    const z = zielAttrappe();
    const { umgebung, snapshots } = umgebungBauen();

    const ergebnis = await migriereBereich(auftragBauen(quelle, z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "doppelte-ids-in-quelle" });
    expect(z.schreibvorgaenge).toBe(0);
    expect(snapshots).toEqual([]);
  });

  it("bricht ab, wenn ein Datensatz keine Id hat", async () => {
    const quelle = [{ id: "", text: "namenlos" }];
    const z = zielAttrappe();
    const { umgebung } = umgebungBauen();

    const ergebnis = await migriereBereich(auftragBauen(quelle, z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "leere-id-in-quelle" });
    expect(z.schreibvorgaenge).toBe(0);
  });

  it("kopiert nichts, wenn der Snapshot fehlschlägt", async () => {
    // Ohne Sicherheitsnetz wird nicht kopiert — auch nicht „wird schon gutgehen“.
    const z = zielAttrappe();
    const { umgebung, db } = umgebungBauen({ snapshotOk: false });

    const ergebnis = await migriereBereich(auftragBauen(quelleBauen(), z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "snapshot-fehlgeschlagen" });
    expect(z.schreibvorgaenge).toBe(0);
    expect(istKopiert(db, "test")).toBe(false);
  });

  it("setzt den Marker nicht, wenn ein anderer Tab das Rennen gewinnt", async () => {
    const z = zielAttrappe();
    const { umgebung, db } = umgebungBauen({ markerOk: false });

    const ergebnis = await migriereBereich(auftragBauen(quelleBauen(), z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "marker-abgelehnt" });
    expect(istKopiert(db, "test")).toBe(false);
    expect([...z.inhalt.keys()].sort()).toEqual(["a", "b", "c"]); // Ziel bleibt gültig
  });

  it("migriert im Demo-Modus nicht", async () => {
    const z = zielAttrappe();
    const { umgebung, snapshots } = umgebungBauen({ demo: true });

    const ergebnis = await migriereBereich(auftragBauen(quelleBauen(), z.ziel), umgebung);

    expect(ergebnis).toMatchObject({ ok: false, grund: "demo-modus" });
    expect(z.schreibvorgaenge).toBe(0);
    expect(snapshots).toEqual([]);
  });
});

describe("Abbruchtest (Nr. 27) — Abbruch mitten im Kopieren", () => {
  it("hinterlässt einen Teilstand ohne Marker und läuft danach sauber durch", async () => {
    const quelle = quelleBauen();
    const abgebrochen = zielAttrappe({ fehlerAb: 1 });
    const erste = umgebungBauen();

    const lauf1 = await migriereBereich(auftragBauen(quelle, abgebrochen.ziel), erste.umgebung);

    expect(lauf1).toMatchObject({ ok: false, grund: "schreibfehler" });
    expect(abgebrochen.inhalt.size).toBe(1);          // Teilstand ist zulässig …
    expect(istKopiert(erste.db, "test")).toBe(false); // … weil ihn niemand liest
    expect(quelle).toEqual(quelleBauen());

    // Wiederanlauf auf demselben, halb gefüllten Ziel.
    const weiter = zielAttrappe({ vorbefuellt: [...abgebrochen.inhalt] });
    const zweite = umgebungBauen();
    const lauf2 = await migriereBereich(auftragBauen(quelle, weiter.ziel), zweite.umgebung);

    expect(lauf2).toEqual({ ok: true, bereich: "test", anzahl: 3, uebersprungen: false });
    expect(weiter.inhalt.size).toBe(3); // keine Dublette aus dem Teilstand
    expect(istKopiert(zweite.db, "test")).toBe(true);
  });

  it("legt bei einem zweiten vollständigen Lauf nichts doppelt an", async () => {
    const quelle = quelleBauen();
    const z = zielAttrappe();
    const { umgebung } = umgebungBauen();
    // Marker künstlich weglassen, um den Wiederanlauf-Fall zu erzwingen.
    const ohneMarker: MigrationsUmgebung = { ...umgebung, markerSetzen: () => true };

    await migriereBereich(auftragBauen(quelle, z.ziel), ohneMarker);
    const zweiter = await migriereBereich(auftragBauen(quelle, z.ziel), ohneMarker);

    expect(zweiter).toMatchObject({ ok: true, anzahl: 3 });
    expect(z.inhalt.size).toBe(3);
    expect(z.schreibvorgaenge).toBe(6); // 2 × 3 `put` — aber nur 3 Datensätze
  });

  it("lässt die Quelle bei jedem denkbaren Abbruch unverändert", async () => {
    // Die Zusicherung des ganzen Verfahrens, über alle Fehlerausgänge geprüft.
    // Geprüft wird DIESELBE Array-Instanz, die der Lauf bekommen hat — ein
    // Vergleich zweier frisch gebauter Quellen würde nichts beweisen.
    const faelle: Array<[string, (q: Satz[]) => Promise<unknown>]> = [
      ["snapshot", (q) => migriereBereich(auftragBauen(q, zielAttrappe().ziel),
        umgebungBauen({ snapshotOk: false }).umgebung)],
      ["schreibfehler", (q) => migriereBereich(auftragBauen(q, zielAttrappe({ fehlerAb: 2 }).ziel),
        umgebungBauen().umgebung)],
      ["anzahl", (q) => migriereBereich(auftragBauen(q, zielAttrappe({ auslassen: "c" }).ziel),
        umgebungBauen().umgebung)],
      ["marker", (q) => migriereBereich(auftragBauen(q, zielAttrappe().ziel),
        umgebungBauen({ markerOk: false }).umgebung)],
    ];
    for (const [name, fall] of faelle) {
      const quelle = quelleBauen();
      const ergebnis = await fall(quelle);
      expect(ergebnis, name).toMatchObject({ ok: false });
      expect(quelle, name).toEqual(quelleBauen());
    }
  });
});
