/* 📚 RED LEXIS — Basis-Lexikon-Service (Zwei-Schichten-Architektur).
 *
 * Schicht 1 (GROSS, read-only): 11.000+ Kurmancî- und 10.000+ deutsche
 * Einträge als statisches JSON-Asset (public/lexikon/*.json, FreeDict/
 * Ferheng GPL — siehe LICENSE.md dort). Wird lazy per fetch geladen und im
 * Modul gecacht — berührt NIEMALS die localStorage-DB (5-MB-Limit!).
 *
 * Schicht 2 (KLEIN, persönlich): DB.redOs.lexis wie bisher — nur Wörter,
 * die der Nutzer wirklich lernt/favorisiert/anlegt, mit SRS-Status.
 * „Lernen"/„Übernehmen" kopiert einen Basis-Eintrag in die DB. */

import type { DB, LexisNiveau, LexisWort, LexisWortart } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { lexSprache } from "./LexisService";
import { editDistance } from "../../../../utils/text";

export type LexikonRichtung = "ku" | "de" | "tr";

export type LexikonEintrag = {
  w: string;          // Lemma
  ue: string[];       // Übersetzungen (Zielsprache)
  en?: string[];      // englische Glossen (Zusatz)
  art?: string;       // Wortart (nur wo gesichert/hergeleitet)
  gen?: string;       // Genus (deutsche Substantive: m/f/n)
  niveau?: string;    // A1–C2 (nur kuratierte Einträge)
  thema?: string;     // Thema (nur kuratierte Einträge)
  bsp?: string; bu?: string;   // Beispielsatz + Übersetzung
  aus?: string;       // Aussprache-Hinweis
  so?: string;        // Soranî-Variante
  q?: string[];       // Quellen-Marker: "starter" | "invers"
  /** 📊 LX-067: Rang in der OpenSubtitles-Häufigkeitsliste (1 = häufigstes Wort). */
  rang?: number;
};

type LexikonDatei = {
  meta: { richtung: string; anzahl: number; erzeugt: string; quellen: string };
  eintraege: LexikonEintrag[];
};

/* Modul-Cache: eine Fetch-Runde pro Session und Richtung. */
const cache: Partial<Record<LexikonRichtung, LexikonDatei>> = {};
const laufend: Partial<Record<LexikonRichtung, Promise<LexikonDatei | null>>> = {};

const DATEI: Record<LexikonRichtung, string> = {
  ku: "lexikon/kurmanci.json",
  de: "lexikon/deutsch.json",
  tr: "lexikon/tuerkisch.json",
};

/** Basis-Lexikon laden (lazy, gecacht). null bei Offline/Fehler — die
 * persönliche Schicht funktioniert dann trotzdem vollständig. */
export function ladeBasisLexikon(richtung: LexikonRichtung): Promise<LexikonDatei | null> {
  if (cache[richtung]) return Promise.resolve(cache[richtung]!);
  if (laufend[richtung]) return laufend[richtung]!;
  const p = fetch(DATEI[richtung])
    .then((r) => (r.ok ? r.json() : null))
    .then((d: LexikonDatei | null) => {
      if (d && Array.isArray(d.eintraege)) {
        cache[richtung] = d;
        return d;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => { delete laufend[richtung]; });
  laufend[richtung] = p;
  return p;
}

/** Synchroner Zugriff auf bereits geladene Daten (für Render-Pfade). */
export function basisLexikonSync(richtung: LexikonRichtung): LexikonDatei | null {
  return cache[richtung] ?? null;
}

const norm = (s: string) => s.toLowerCase().normalize("NFC");

/** Suche im Basis-Lexikon: Lemma-Präfix zuerst, dann Enthält-Treffer in
 * Lemma/Übersetzung/Englisch. Für 11k Einträge ohne Index schnell genug. */
export function sucheBasis(richtung: LexikonRichtung, q: string, max = 60): LexikonEintrag[] {
  const d = cache[richtung];
  if (!d) return [];
  const s = norm(q.trim());
  if (!s) return d.eintraege.slice(0, max);
  const praefix: LexikonEintrag[] = [];
  const enthaelt: LexikonEintrag[] = [];
  for (const e of d.eintraege) {
    const lw = norm(e.w);
    if (lw.startsWith(s)) {
      praefix.push(e);
    } else if (
      lw.includes(s)
      || e.ue.some((u) => norm(u).includes(s))
      || (e.en ?? []).some((u) => norm(u).includes(s))
    ) {
      enthaelt.push(e);
    }
    if (praefix.length >= max) break;
  }
  return [...praefix, ...enthaelt].slice(0, max);
}

/** 500er #54: ähnliche Lemmata im Basis-Lexikon (Levenshtein ≤ 2) — vorgefiltert
 * über gleichen Anfangsbuchstaben und Längenfenster, damit es auch über 17k
 * Einträge schnell bleibt. Rein lesend. */
export function aehnlicheBasis(richtung: LexikonRichtung, wort: string, max = 6): LexikonEintrag[] {
  const d = cache[richtung];
  if (!d) return [];
  const ziel = norm(wort.trim());
  if (ziel.length < 2) return [];
  const c0 = ziel[0];
  const out: { e: LexikonEintrag; d: number }[] = [];
  for (const e of d.eintraege) {
    const lw = norm(e.w);
    if (lw === ziel || lw[0] !== c0 || Math.abs(lw.length - ziel.length) > 2) continue;
    const dist = editDistance(lw, ziel);
    if (dist > 0 && dist <= 2) out.push({ e, d: dist });
  }
  return out.sort((a, b) => a.d - b.d).slice(0, max).map((x) => x.e);
}

const GUELTIGE_ARTEN = new Set<LexisWortart>([
  "substantiv", "verb", "adjektiv", "adverb", "phrase", "zahl", "pronomen", "partikel",
]);
const GUELTIGE_NIVEAUS = new Set<LexisNiveau>(["A1", "A2", "B1", "B2", "C1", "C2"]);

/** Basis-Eintrag → persönliches LexisWort (für die Übernahme in die DB).
 * Richtung ku/tr: Lemma ist das Zielsprachen-Wort. Richtung de: wir drehen
 * um, damit das persönliche Wörterbuch einheitlich Kurmancî-Lemmata trägt. */
export function basisZuLexisWort(e: LexikonEintrag, richtung: LexikonRichtung): Omit<LexisWort, "id"> {
  const kuWort = richtung === "de" ? e.ue[0] ?? e.w : e.w;
  const deUebersetzung = richtung === "de"
    ? e.w
    : (e.ue[0] ?? (e.en?.[0] ? `(en) ${e.en[0]}` : ""));
  return {
    wort: kuWort,
    uebers: deUebersetzung,
    en: e.en?.[0],
    art: (e.art && GUELTIGE_ARTEN.has(e.art as LexisWortart) ? e.art : "substantiv") as LexisWortart,
    niveau: (e.niveau && GUELTIGE_NIVEAUS.has(e.niveau as LexisNiveau) ? e.niveau : "A1") as LexisNiveau,
    thema: e.thema ?? "Basis-Lexikon",
    // Tatoeba-Beispiele sind Kurmancî — für Türkisch-Einträge nicht anhängen
    bsp: e.bsp ?? (richtung === "tr" ? "" : basisBeispiel(kuWort)?.s ?? ""),
    bspUebers: e.bu ?? (e.bsp || richtung === "tr" ? "" : basisBeispiel(kuWort)?.u ?? ""),
    aussprache: e.aus,
    dialekt: e.so ? { sorani: e.so } : undefined,
    favorit: false,
    notiz: "",
    quelle: "starter",
  };
}

/** Basis-Wort in die persönliche Schicht übernehmen (duplikatsicher).
 * Richtung tr landet im Türkisch-Workspace, ku/de weiterhin in Kurmancî. */
export function uebernehmeBasisWort(e: LexikonEintrag, richtung: LexikonRichtung) {
  return (db: DB): void => {
    const s = lexSprache(db, richtung === "tr" ? "tr" : "kurmanci");
    const vorlage = basisZuLexisWort(e, richtung);
    const vorhanden = s.woerter.find((w) => norm(w.wort) === norm(vorlage.wort));
    if (vorhanden) return;
    s.woerter.push({ id: uid(), ...vorlage });
  };
}

/** 📦 Türkisch-Starter: die N häufigsten Basis-Einträge MIT deutscher
 * Übersetzung in den Workspace übernehmen (duplikatsicher) — Türkisch hat
 * kein kuratiertes Starter-Paket wie Kurmancî, aber das Frequenz-Ranking
 * liefert einen ehrlichen "wichtigste zuerst"-Einstieg. */
export function importiereTopBasis(richtung: LexikonRichtung, n = 50) {
  return (db: DB): void => {
    const d = cache[richtung];
    if (!d) return;
    const sprache = richtung === "tr" ? "tr" : "kurmanci";
    const s = lexSprache(db, sprache);
    const drin = new Set(s.woerter.map((w) => norm(w.wort)));
    let uebernommen = 0;
    for (const e of d.eintraege) {
      if (uebernommen >= n) break;
      if (e.rang === undefined || !e.ue.length) continue;
      const vorlage = basisZuLexisWort(e, richtung);
      if (drin.has(norm(vorlage.wort))) continue;
      drin.add(norm(vorlage.wort));
      s.woerter.push({ id: uid(), ...vorlage });
      uebernommen++;
    }
  };
}

/** Wie viele Top-Basis-Wörter fehlen noch im Workspace? (für den Import-Hinweis) */
export function topBasisStatus(db: DB, richtung: LexikonRichtung, n = 50): number {
  const d = cache[richtung];
  if (!d) return 0;
  const sprache = richtung === "tr" ? "tr" : "kurmanci";
  const drin = new Set((db.redOs?.lexis?.sprachen[sprache]?.woerter ?? []).map((w) => norm(w.wort)));
  let fehlen = 0, geprueft = 0;
  for (const e of d.eintraege) {
    if (geprueft >= n) break;
    if (e.rang === undefined || !e.ue.length) continue;
    geprueft++;
    const lemma = richtung === "de" ? e.ue[0] ?? e.w : e.w;
    if (!drin.has(norm(lemma))) fehlen++;
  }
  return fehlen;
}

/* 💬 Tatoeba-Beispielsätze (Verbesserungsplan 2e): optionales Asset
 * lexikon/beispiele.json (per tools/lexikon/lade-beispiele-tatoeba.mjs
 * lokal erzeugt, CC-BY 2.0 FR). Fehlt die Datei, liefert alles null —
 * die App zeigt dann einfach keine Tatoeba-Sätze. */
export type BasisBeispiel = { s: string; u: string };
let beispielCache: Record<string, BasisBeispiel> | null = null;
let beispielLauf: Promise<boolean> | null = null;

export function ladeBeispiele(): Promise<boolean> {
  if (beispielCache) return Promise.resolve(true);
  if (beispielLauf) return beispielLauf;
  beispielLauf = fetch("lexikon/beispiele.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d?.beispiele) { beispielCache = d.beispiele; return true; }
      return false;
    })
    .catch(() => false)
    .finally(() => { beispielLauf = null; });
  return beispielLauf;
}

export function basisBeispiel(lemma: string): BasisBeispiel | null {
  return beispielCache?.[norm(lemma)] ?? null;
}

/** 🎛 Auto-Nachschub: fehlen für den Tagesplan neue Wörter, werden passende
 * Basis-Einträge (gemäß Lern-Konfiguration) in die persönliche Schicht
 * übernommen. Liefert einen Mutator + Anzahl (0 = nichts nötig/verfügbar). */
export async function planeNachschub(db: DB): Promise<{ mutator: (db: DB) => void; anzahl: number }> {
  const leer = { mutator: () => {}, anzahl: 0 };
  const lexis = db.redOs?.lexis;
  if (!lexis) return leer;
  if (lexis.aktiv !== "kurmanci") return leer;   // Basis-Lexikon ist (noch) Kurmancî-only
  const c = { niveaus: [] as string[], themen: [] as string[], wortarten: [] as string[], ...(lexis.lernConfig ?? {}) };
  const woerter = lexis.sprachen[lexis.aktiv]?.woerter ?? [];
  const offeneNeue = woerter.filter((w) => w.srsWdh === undefined
    && (!c.niveaus.length || c.niveaus.includes(w.niveau))
    && (!c.themen.length || c.themen.includes(w.thema))
    && (!c.wortarten.length || c.wortarten.includes(w.art))).length;
  const fehlend = Math.max(0, (lexis.tagesziel ?? 10) - offeneNeue);
  if (fehlend === 0) return leer;
  const basis = await ladeBasisLexikon("ku");
  if (!basis) return leer;
  const drin = new Set(woerter.map((w) => norm(w.wort)));
  const kandidaten: LexikonEintrag[] = [];
  for (const e of basis.eintraege) {
    if (kandidaten.length >= fehlend) break;
    if (!e.ue.length) continue;                     // ohne DE-Übersetzung nicht lernbar
    if (drin.has(norm(e.w))) continue;
    if (c.niveaus.length && !c.niveaus.includes(e.niveau ?? "ohne")) continue;
    if (c.themen.length && !c.themen.includes(e.thema ?? "")) continue;
    if (c.wortarten.length && !c.wortarten.includes(e.art ?? "")) continue;
    kandidaten.push(e);
  }
  if (!kandidaten.length) return leer;
  return {
    anzahl: kandidaten.length,
    mutator: (d: DB) => {
      const s = lexSprache(d, "kurmanci");
      const schon = new Set(s.woerter.map((w) => norm(w.wort)));
      for (const e of kandidaten) {
        if (schon.has(norm(e.w))) continue;
        s.woerter.push({ id: uid(), ...basisZuLexisWort(e, "ku") });
      }
    },
  };
}

/** 📥 Datei-Import (eigene Listen): JSON-Array, CSV oder TSV.
 * Erwartet mind. Spalten wort;uebersetzung — weitere optional.
 * Additiv & duplikatsicher; gibt die Zahl der neuen Wörter zurück. */
export function parseEigeneListe(inhalt: string): { wort: string; uebers: string; thema?: string }[] {
  const text = inhalt.trim();
  if (!text) return [];
  if (text.startsWith("[")) {
    try {
      const arr = JSON.parse(text) as Record<string, unknown>[];
      return arr
        .map((x) => ({
          wort: String(x.wort ?? x.w ?? "").trim(),
          uebers: String(x.uebers ?? x.ue ?? x.uebersetzung ?? "").trim(),
          thema: x.thema ? String(x.thema) : undefined,
        }))
        .filter((x) => x.wort && x.uebers);
    } catch {
      return [];
    }
  }
  const trenner = text.includes("\t") ? "\t" : text.includes(";") ? ";" : ",";
  return text.split(/\r?\n/)
    .map((zeile) => zeile.split(trenner).map((t) => t.trim()))
    .filter((t) => t.length >= 2 && t[0] && t[1] && !/^wort$/i.test(t[0]))
    .map((t) => ({ wort: t[0], uebers: t[1], thema: t[2] || undefined }));
}

export function importiereEigeneListe(liste: { wort: string; uebers: string; thema?: string }[]) {
  return (db: DB): void => {
    const s = lexSprache(db, "kurmanci");
    const drin = new Set(s.woerter.map((w) => norm(w.wort)));
    for (const z of liste) {
      if (drin.has(norm(z.wort))) continue;
      drin.add(norm(z.wort));
      s.woerter.push({
        id: uid(), wort: z.wort, uebers: z.uebers, art: "substantiv", niveau: "A1",
        thema: z.thema ?? "Eigene Liste", bsp: "", bspUebers: "",
        favorit: false, notiz: "", quelle: "eigen",
      });
    }
  };
}
