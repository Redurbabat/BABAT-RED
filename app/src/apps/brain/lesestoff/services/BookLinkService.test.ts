import { describe, it, expect } from "vitest";
import { baueBuchBezuege } from "./BookLinkService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Book Integration verknüpft Bücher (typ:book + db.buecher) über Begriffs-
 * Overlap (≥2) mit den übrigen Notizen. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-01-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-01-01T00:00:00.000Z",
  };
}

function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("baueBuchBezuege", () => {
  it("liefert nichts ohne Bücher", () => {
    expect(baueBuchBezuege(db([]))).toEqual([]);
  });

  it("verknüpft ein Buch mit thematisch überlappenden Notizen", () => {
    const b = baueBuchBezuege(db([
      notiz({ id: "buch", titel: "Clean Code Handbuch", inhalt: "---\ntyp: book\n---\n\nsoftware qualitaet wartung lesbarkeit" }),
      notiz({ id: "proj", titel: "Meine Projektnotiz", inhalt: "software qualitaet team #code" }),
      notiz({ id: "kochen", titel: "Kochen", inhalt: "nudeln tomaten" }),
    ]));
    expect(b).toHaveLength(1);
    expect(b[0].titel).toBe("Clean Code Handbuch");
    expect(b[0].quelle).toBe("notiz");
    expect(b[0].verwandte.map((n) => n.titel)).toContain("Meine Projektnotiz");
    expect(b[0].themen).toContain("code");
  });

  it("lässt Bücher ohne verwandte Notiz weg", () => {
    const b = baueBuchBezuege(db([
      notiz({ id: "buch", titel: "Isoliertes Buch", inhalt: "---\ntyp: book\n---\n\nvöllig anderes vokabular hier" }),
      notiz({ id: "x", titel: "Anderes", inhalt: "keine gemeinsamen begriffe existieren" }),
    ]));
    expect(b).toEqual([]);
  });
});
