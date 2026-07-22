import { describe, expect, it } from "vitest";
import {
  countdownSignale, arbeitszeitSignal, geschenkeSignal, watchlistSignal,
  feiertagSignal, sortiereLage, begruessung,
} from "./MitarbeiterService";
import type { Countdown } from "../../countdowns/services/CountdownService";
import type { TagEintrag } from "../../../projects/arbeitszeit/services/ArbeitszeitService";
import type { Geschenk } from "../../geschenke/services/GeschenkService";
import type { Eintrag } from "../../watchlist/services/WatchlistService";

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
});
