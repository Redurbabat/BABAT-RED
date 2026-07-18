import { describe, it, expect, vi, afterEach } from "vitest";
import {
  parseWikilinks, parseTags, parseFrontmatter, notizTyp, setzeFrontmatterFeld,
  alleTags, findeNotiz, backlinks, kalenderwoche, fuelleVorlagenVariablen,
  findeDuplikate, findeVeraltete, offeneAufgaben, isolierteNotizen, dailyStreakInfo,
} from "./WissenService";
import { iso } from "../../../../utils/date";
import type { WissenNotiz } from "../../../../database/schema";

/* WissenService trägt fast alle Editor-Features (Wikilinks, Tags, Frontmatter,
 * Vorlagen-Variablen, Duplikate, Aufgaben, Inseln). Diese Tests sichern das
 * Fundament — reine Funktionen, deterministisch. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-01-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-01-01T00:00:00.000Z",
  };
}

describe("parseWikilinks", () => {
  it("liest Ziele, entdoppelt, entfernt Alias", () => {
    expect(parseWikilinks("[[A]] Text [[B|Anzeige]] und nochmal [[A]]")).toEqual(["A", "B"]);
  });
  it("liefert leeres Array ohne Links", () => {
    expect(parseWikilinks("nur Text")).toEqual([]);
  });
  it("erkennt Abschnitts-Anker [[Notiz#Heading]] als Link auf die Notiz", () => {
    expect(parseWikilinks("siehe [[Ohmsches Gesetz#Herleitung]]")).toEqual(["Ohmsches Gesetz"]);
    expect(parseWikilinks("[[Notiz#Abschnitt|Alias]]")).toEqual(["Notiz"]);
  });
});

describe("parseTags", () => {
  it("erkennt Tags am Zeilenanfang, nach Leerzeichen und in Klammern (klein)", () => {
    expect(parseTags("#Eins und #zwei/unter am (#drei) aber wort#kein")).toEqual(["eins", "zwei/unter", "drei"]);
  });
  it("hält Markdown-Überschriften für keine Tags", () => {
    expect(parseTags("# Überschrift\nText")).toEqual([]);
  });
});

describe("parseFrontmatter / notizTyp", () => {
  it("trennt YAML-Properties vom Body", () => {
    const { props, body } = parseFrontmatter("---\ntyp: decision\nstatus: offen\n---\nBody hier");
    expect(props.typ).toBe("decision");
    expect(props.status).toBe("offen");
    expect(body).toBe("Body hier");
  });
  it("gibt ohne Frontmatter den ganzen Text als Body zurück", () => {
    expect(parseFrontmatter("Kein Frontmatter")).toEqual({ props: {}, body: "Kein Frontmatter" });
  });
  it("liefert nur gültige Notiz-Typen", () => {
    expect(notizTyp(notiz({ inhalt: "---\ntyp: decision\n---\n\nx" }))).toBe("decision");
    expect(notizTyp(notiz({ inhalt: "---\ntyp: quatsch\n---\n\nx" }))).toBeUndefined();
  });
});

describe("setzeFrontmatterFeld", () => {
  it("legt einen Frontmatter-Block an, wenn keiner existiert", () => {
    expect(setzeFrontmatterFeld("Body", "status", "aktiv")).toBe("---\nstatus: aktiv\n---\n\nBody");
  });
  it("ersetzt ein bestehendes Feld und erhält den Body", () => {
    const out = setzeFrontmatterFeld("---\nstatus: offen\n---\n\nBody", "status", "fertig");
    expect(out).toContain("status: fertig");
    expect(out).not.toContain("status: offen");
    expect(out).toContain("Body");
  });
  it("ergänzt ein neues Feld ohne die anderen zu verlieren", () => {
    const out = setzeFrontmatterFeld("---\ntyp: project\n---\n\nBody", "status", "neu");
    expect(out).toContain("typ: project");
    expect(out).toContain("status: neu");
  });
});

describe("alleTags / findeNotiz / backlinks", () => {
  it("zählt Tags über alle Notizen und sortiert absteigend", () => {
    expect(alleTags([notiz({ inhalt: "#a #b" }), notiz({ inhalt: "#a" })])).toEqual([
      { tag: "a", anzahl: 2 }, { tag: "b", anzahl: 1 },
    ]);
  });
  it("findet Notizen unabhängig von Groß/Kleinschreibung", () => {
    const notizen = [notiz({ id: "x", titel: "Mein Ziel" })];
    expect(findeNotiz(notizen, "mein ziel")?.id).toBe("x");
  });
  it("liefert Notizen, die per Wikilink verweisen", () => {
    const a = notiz({ id: "a", titel: "Quelle", inhalt: "siehe [[Ziel]]" });
    const b = notiz({ id: "b", titel: "Ziel" });
    expect(backlinks([a, b], "Ziel").map((n) => n.id)).toEqual(["a"]);
  });
});

describe("kalenderwoche / fuelleVorlagenVariablen", () => {
  it("berechnet die ISO-Woche", () => {
    expect(kalenderwoche(new Date("2026-01-05T12:00:00Z"))).toBe("2026-W02");
  });
  it("füllt {{datum}}/{{woche}}/{{zeit}} (auch groß geschrieben)", () => {
    const d = new Date("2026-03-10T08:30:00Z");
    const out = fuelleVorlagenVariablen("D {{datum}} W {{WOCHE}}", d);
    expect(out).toContain(iso(d));
    expect(out).toContain(kalenderwoche(d));
  });
});

describe("findeDuplikate / offeneAufgaben / isolierteNotizen", () => {
  it("findet Titel-Duplikate (case-insensitiv)", () => {
    const dup = findeDuplikate([notiz({ id: "a", titel: "Gleich" }), notiz({ id: "b", titel: "gleich" }), notiz({ id: "c", titel: "Anders" })]);
    expect(dup).toHaveLength(1);
    expect([dup[0][0].id, dup[0][1].id]).toEqual(["a", "b"]);
  });
  it("zieht offene Aufgaben (nur - [ ]) aus den Notizen", () => {
    const auf = offeneAufgaben([notiz({ id: "a", titel: "T", inhalt: "- [ ] Machen\n- [x] Fertig" })]);
    expect(auf.map((x) => x.text)).toEqual(["Machen"]);
  });
  it("erkennt isolierte Notizen (keine Links, keine Backlinks)", () => {
    const insel = notiz({ id: "i", titel: "Insel", inhalt: "allein" });
    const verbunden = notiz({ id: "v", titel: "Verbunden", inhalt: "[[Insel]]" });
    const ids = isolierteNotizen([insel, verbunden]).map((n) => n.id);
    expect(ids).not.toContain("i"); // wird von „Verbunden" verlinkt
    expect(ids).not.toContain("v"); // hat einen ausgehenden Link
  });
});

describe("zeitabhängig (fixe Systemzeit)", () => {
  afterEach(() => vi.useRealTimers());

  it("findet veraltete Notizen (> 90 Tage), ohne Archiv/Vorlagen", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00Z"));
    const alt = notiz({ id: "alt", titel: "Alt", geaendert: "2026-01-01T00:00:00.000Z" });
    const frisch = notiz({ id: "neu", titel: "Neu", geaendert: "2026-05-30T00:00:00.000Z" });
    const archiv = notiz({ id: "arch", titel: "Archiv", ordner: "archive", geaendert: "2026-01-01T00:00:00.000Z" });
    const ids = findeVeraltete([alt, frisch, archiv]).map((n) => n.id);
    expect(ids).toContain("alt");
    expect(ids).not.toContain("neu");
    expect(ids).not.toContain("arch");
  });

  it("zählt die Daily-Streak vom heutigen Tag rückwärts", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-10T12:00:00Z"));
    const heute = iso(new Date());
    const gestern = iso(new Date(Date.now() - 86400000));
    const vorgestern = iso(new Date(Date.now() - 2 * 86400000));
    const { streak } = dailyStreakInfo([
      notiz({ titel: `Daily ${heute}` }),
      notiz({ titel: `Daily ${gestern}` }),
      notiz({ titel: `Daily ${vorgestern}` }),
    ]);
    expect(streak).toBe(3);
  });
});
