import { describe, expect, it } from "vitest";
import {
  countdownSignale, arbeitszeitSignal, geschenkeSignal, watchlistSignal,
  feiertagSignal, sortiereLage, begruessung,
  offerteSignal, checklistenSignal, verbindungsSignale, geschenkLueckenSignale, kinoSignal,
} from "./MitarbeiterService";
import type { Film } from "../../kino/services/KinoService";
import type { Countdown } from "../../countdowns/services/CountdownService";
import type { TagEintrag } from "../../../projects/arbeitszeit/services/ArbeitszeitService";
import type { Geschenk } from "../../geschenke/services/GeschenkService";
import type { Eintrag } from "../../watchlist/services/WatchlistService";
import type { Entwurf } from "../../../projects/offerte/services/OfferteService";
import type { Checkliste } from "../../../projects/checklisten/services/ChecklistService";

const H = "2026-07-22";
const cd = (id: string, datum: string): Countdown => ({ id, titel: id, datum, emoji: "🎯" });

describe("MitarbeiterService", () => {
  it("countdownSignale: nur 0–7 Tage, mit Prio nach Nähe", () => {
    const cds = [cd("heute", "2026-07-22"), cd("bald", "2026-07-25"), cd("fern", "2026-09-01"), cd("weg", "2026-07-20")];
    const sig = countdownSignale(cds, H);
    expect(sig.map((s) => s.titel)).toEqual(["heute heute", "bald in 3 Tagen"]);
    expect(sig[0].prio).toBeLessThan(sig[1].prio);
  });

  it("arbeitszeitSignal: Überzeit ab 1 h", () => {
    const woche: TagEintrag[] = [
      { tag: "Mo", start: "08:00", ende: "18:00", pauseMin: 0 }, // 10 h
      { tag: "Di", start: "08:00", ende: "18:00", pauseMin: 0 }, // 10 h
    ];
    const sig = arbeitszeitSignal(woche, 8)!; // Soll 16 h, Ist 20 h → +4 h
    expect(sig).not.toBeNull();
    expect(sig.titel).toContain("Überzeit");
    expect(arbeitszeitSignal([], 8)).toBeNull();
  });

  it("geschenkeSignal: offene mit Budget-Summe", () => {
    const list: Geschenk[] = [
      { id: "a", person: "X", idee: "Y", anlass: "Z", budget: 20, erledigt: false },
      { id: "b", person: "X", idee: "Y", anlass: "Z", budget: 30, erledigt: true },
    ];
    const sig = geschenkeSignal(list)!;
    expect(sig.titel).toContain("1 offene");
    expect(sig.detail).toContain("20");
    expect(geschenkeSignal([])).toBeNull();
  });

  it("watchlistSignal erst ab 5 geplanten", () => {
    const mk = (n: number): Eintrag[] => Array.from({ length: n }, (_, i) => ({ id: `${i}`, titel: "t", typ: "film", status: "geplant", bewertung: 0 }));
    expect(watchlistSignal(mk(4))).toBeNull();
    expect(watchlistSignal(mk(5))!.titel).toContain("5 Titel");
  });

  it("kinoSignal erst ab 5 geplanten Filmen", () => {
    const mk = (n: number): Film[] => Array.from({ length: n }, (_, i) => ({ id: `${i}`, titel: "t", jahr: 0, typ: "film", genre: "", regie: "", bewertung: 0, status: "geplant", notiz: "", gesehenAm: "" }));
    expect(kinoSignal(mk(4))).toBeNull();
    expect(kinoSignal(mk(6))!.titel).toContain("6 Filme");
    expect(kinoSignal(mk(6))!.zielTab).toBe("kino");
  });

  it("feiertagSignal: nächster in ≤21 Tagen", () => {
    const fs = [{ name: "Nationalfeiertag", datum: "2026-08-01" }, { name: "Weihnachten", datum: "2026-12-25" }];
    const sig = feiertagSignal(fs, H)!; // 1.8. = in 10 Tagen
    expect(sig.titel).toContain("Nationalfeiertag");
    expect(feiertagSignal([{ name: "Fern", datum: "2026-12-25" }], H)).toBeNull();
  });

  it("sortiereLage: nach Prio, stabil bei Gleichstand", () => {
    const a = { typ: "faellig", icon: "", titel: "A", detail: "", zielTab: "countdowns", prio: 5 } as const;
    const b = { typ: "faellig", icon: "", titel: "B", detail: "", zielTab: "countdowns", prio: 1 } as const;
    const c = { typ: "faellig", icon: "", titel: "C", detail: "", zielTab: "countdowns", prio: 5 } as const;
    expect(sortiereLage([a, b, c]).map((s) => s.titel)).toEqual(["B", "A", "C"]);
  });

  it("begruessung nach Tageszeit", () => {
    expect(begruessung(8)).toBe("Guten Morgen!");
    expect(begruessung(20)).toBe("Guten Abend!");
  });

  it("offerteSignal nur bei Positionen, mit Brutto", () => {
    const leer: Entwurf = { kunde: "", titel: "", satz: 8.1, positionen: [] };
    expect(offerteSignal(leer)).toBeNull();
    const voll: Entwurf = { kunde: "Muster AG", titel: "Küche", satz: 8.1, positionen: [{ id: "p", bezeichnung: "Arbeit", menge: 10, einzelpreis: 100 }] };
    const sig = offerteSignal(voll)!;
    expect(sig.titel).toContain("Küche");
    expect(sig.detail).toContain("Muster AG");
    expect(sig.detail).toContain("1"); // 1081.00
  });

  it("checklistenSignal wählt die am weitesten fortgeschrittene angefangene Liste", () => {
    const listen: Checkliste[] = [
      { id: "a", name: "Fertig", emoji: "✅", items: [{ id: "1", text: "x", done: true }] }, // 100% -> ignoriert
      { id: "b", name: "Baustelle", emoji: "🏗", items: [{ id: "1", text: "x", done: true }, { id: "2", text: "y", done: false }] }, // 50%
      { id: "c", name: "Leer", emoji: "📋", items: [] }, // ignoriert
    ];
    const sig = checklistenSignal(listen)!;
    expect(sig.titel).toContain("Baustelle");
    expect(sig.titel).toContain("50%");
    expect(checklistenSignal([])).toBeNull();
  });

  it("verbindungsSignale verknüpft offene Geschenkidee mit passendem Countdown", () => {
    const geschenke: Geschenk[] = [
      { id: "g1", person: "Anna", idee: "Buch", anlass: "Geburtstag", budget: 40, erledigt: false },
      { id: "g2", person: "Ben", idee: "Socken", anlass: "", budget: 10, erledigt: true }, // erledigt -> raus
    ];
    const cds: Countdown[] = [{ id: "c1", titel: "Geburtstag Anna", datum: "2026-07-25", emoji: "🎂" }];
    const sig = verbindungsSignale(geschenke, cds, H);
    expect(sig).toHaveLength(1);
    expect(sig[0].titel).toContain("Anna");
    expect(sig[0].detail).toContain("Buch");
    expect(sig[0].prio).toBeLessThanOrEqual(6);
    // ohne passenden Countdown -> nichts
    expect(verbindungsSignale(geschenke, [{ id: "x", titel: "Ferien", datum: "2026-07-25", emoji: "✈️" }], H)).toHaveLength(0);
  });

  it("geschenkLueckenSignale: Anlass naht, aber keine Idee → Vorschlag", () => {
    const cds: Countdown[] = [
      { id: "1", titel: "Geburtstag Ben", datum: "2026-07-25", emoji: "🎂" }, // Anlass, keine Idee
      { id: "2", titel: "Zahnarzt", datum: "2026-07-24", emoji: "🦷" },        // kein Anlass
    ];
    const luecke = geschenkLueckenSignale(cds, [], H);
    expect(luecke).toHaveLength(1);
    expect(luecke[0].titel).toContain("Geburtstag Ben");
    expect(luecke[0].titel).toContain("keine Geschenkidee");
    // hat schon eine Idee für Ben -> keine Lücke
    const mitIdee: Geschenk[] = [{ id: "g", person: "Ben", idee: "Buch", anlass: "", budget: 0, erledigt: false }];
    expect(geschenkLueckenSignale(cds, mitIdee, H)).toHaveLength(0);
  });
});
