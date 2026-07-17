import { describe, it, expect } from "vitest";
import { paraVorschlag, rueckblickNotizen, relevanteWissensNotizen } from "./DenkpartnerService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Denkpartner: deterministische Helfer — PARA-Vorschlag (regelbasiert),
 * „Vor einem Jahr"-Rückblick (heute injizierbar) und BM25-Retrieval. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: false, vorlage: false,
    erstellt: p.erstellt ?? "2026-01-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-01-01T00:00:00.000Z",
  };
}
function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("paraVorschlag", () => {
  it("ordnet nach Signalwörtern in den passenden PARA-Ordner", () => {
    const n = [
      notiz({ id: "p", titel: "Sache", inhalt: "hat eine deadline morgen" }),
      notiz({ id: "a", titel: "Sache", inhalt: "meine tägliche routine pflegen" }),
      notiz({ id: "r", titel: "Sache", inhalt: "xyz ohne jedes signal" }),
    ];
    expect(paraVorschlag(n, "p").ziel).toBe("projects");
    expect(paraVorschlag(n, "a").ziel).toBe("areas");
    const neutral = paraVorschlag(n, "r");
    expect(neutral.ziel).toBe("resources");
    expect(neutral.grund).toContain("Kein klares Signal");
  });
});

describe("rueckblickNotizen", () => {
  it("holt Notizen hervor, die rund ein Jahr alt sind", () => {
    const heute = new Date("2026-03-10T12:00:00.000Z");
    const vorJahr = new Date(heute.getTime() - 365 * 86400000).toISOString();
    const r = rueckblickNotizen(db([
      notiz({ id: "alt", titel: "Alt", erstellt: vorJahr }),
      notiz({ id: "neu", titel: "Neu", erstellt: heute.toISOString() }),
    ]), heute);
    expect(r.map((x) => x.notiz.id)).toContain("alt");
    expect(r.find((x) => x.notiz.id === "alt")!.label).toBe("vor einem Jahr");
    expect(r.map((x) => x.notiz.id)).not.toContain("neu");
  });
});

describe("relevanteWissensNotizen", () => {
  it("sortiert die zur Frage passendsten Notizen nach vorn", () => {
    const r = relevanteWissensNotizen(db([
      notiz({ id: "treffer", titel: "Photosynthese", inhalt: "Pflanzen wandeln Licht in Energie." }),
      notiz({ id: "daneben", titel: "Kochrezept", inhalt: "Nudeln mit Tomaten." }),
    ]), "photosynthese pflanzen licht");
    expect(r[0].id).toBe("treffer");
  });
});
