import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { alltagEntdeckungen } from "./AlltagInsights";
import { baueEntdeckungen } from "./DiscoverService";

const HEUTE = "2026-07-17"; // Freitag (getDay()=5)
// calcStreak nutzt bewusst das ECHTE Datum (in der App = heute); Streak-Fixturen
// deshalb relativ zu heute bauen.
const REAL = iso(new Date());
function vorTagen(n: number): string { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); }

function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  // redOs wird in der App lazy geheilt (leseRedOs/ros); im Test explizit anlegen.
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}

describe("alltagEntdeckungen", () => {
  it("meldet Geburtstag in den nächsten 14 Tagen", () => {
    const d = db((x) => { x.kontakte = [{ id: "k1", name: "Anna", ico: "", tel: "", email: "", geb: "1995-07-20", gruppe: "", notiz: "" }]; });
    const geb = alltagEntdeckungen(d, HEUTE).find((e) => e.typ === "person" && e.icon === "🎂");
    expect(geb).toBeTruthy();
    expect(geb!.titel).toContain("Anna");
    expect(geb!.zielTab).toBe("kontakte");
  });

  it("kein Geburtstag, wenn er außerhalb von 14 Tagen liegt", () => {
    const d = db((x) => { x.kontakte = [{ id: "k1", name: "Anna", ico: "", tel: "", email: "", geb: "1995-09-20", gruppe: "", notiz: "" }]; });
    expect(alltagEntdeckungen(d, HEUTE).some((e) => e.icon === "🎂")).toBe(false);
  });

  it("meldet Reise-Countdown mit offener Packliste", () => {
    const d = db((x) => { x.redOs!.reisen = [{ id: "r1", titel: "Ferien", ziel: "Italien", von: "2026-07-24", bis: "2026-08-01", budget: 0, ausgaben: [], checkliste: [{ txt: "Pass", done: false }], journal: [] }]; });
    const reise = alltagEntdeckungen(d, HEUTE).find((e) => e.typ === "reise");
    expect(reise).toBeTruthy();
    expect(reise!.detail).toContain("offen");
  });

  it("meldet offene Business-Angebote mit Summe", () => {
    const d = db((x) => { x.redOs!.kunden = [{ id: "kd1", name: "A", firma: "", email: "", tel: "", status: "lead", notiz: "", angebote: [{ id: "an1", titel: "X", betrag: 5000, status: "offen" }] }]; });
    const biz = alltagEntdeckungen(d, HEUTE).find((e) => e.typ === "business");
    expect(biz).toBeTruthy();
    expect(biz!.detail).toContain("5");
  });

  it("meldet Streak in Gefahr (aktiv, nicht abgehakt, Streak ≥ 3)", () => {
    // Fixtur relativ zu heute (calcStreak nutzt das echte Datum); 3 Tage bis gestern, heute offen.
    const d = db((x) => { x.gewohnheiten = [{ id: "g1", name: "Sport", ico: "🏃", checks: [vorTagen(1), vorTagen(2), vorTagen(3)], tage: [0, 1, 2, 3, 4, 5, 6] }]; });
    const gefahr = alltagEntdeckungen(d, REAL).find((e) => e.icon === "🔥" && e.zielTab === "gewohnheiten");
    expect(gefahr).toBeTruthy();
    expect(gefahr!.titel).toContain("Sport");
  });

  it("meldet Reconnect bei zuletztGemeldet > 90 Tagen", () => {
    const d = db((x) => { x.kontakte = [{ id: "k1", name: "Beat", ico: "", tel: "", email: "", geb: "", gruppe: "", notiz: "", zuletztGemeldet: "2026-01-01" }]; });
    const rec = alltagEntdeckungen(d, HEUTE).find((e) => e.icon === "📞");
    expect(rec).toBeTruthy();
    expect(rec!.titel).toContain("Beat");
  });

  it("liefert nichts bei leerer DB", () => {
    expect(alltagEntdeckungen(createDefaultDB(), HEUTE)).toEqual([]);
  });
});

describe("DiscoverService Bugfix: istAktivAm", () => {
  it("zählt eine nur-Montags-Gewohnheit an einem Freitag NICHT als heute offen", () => {
    // 2026-07-17 ist ein Freitag (getDay()=5); Gewohnheit nur montags (tage:[1]).
    const d = db((x) => { x.gewohnheiten = [{ id: "g1", name: "Wäsche", ico: "🧺", checks: [], tage: [1] }]; });
    const offen = baueEntdeckungen(d, HEUTE).find((e) => e.zielTab === "gewohnheiten" && e.titel.includes("offen"));
    expect(offen).toBeUndefined();
  });

  it("zählt eine heute aktive, offene Gewohnheit als offen", () => {
    const d = db((x) => { x.gewohnheiten = [{ id: "g1", name: "Wasser", ico: "💧", checks: [], tage: [1, 2, 3, 4, 5, 6, 0] }]; });
    const offen = baueEntdeckungen(d, HEUTE).find((e) => e.zielTab === "gewohnheiten" && e.titel.includes("offen"));
    expect(offen).toBeTruthy();
  });
});
