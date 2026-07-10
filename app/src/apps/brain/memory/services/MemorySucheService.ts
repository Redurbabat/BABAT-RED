import MiniSearch from "minisearch";
import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../wissen/services/WissenService";
import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🧠 RED Memory — „erinnern statt suchen".
 *
 * Eine lokale Volltext-Suche über ALLE Bereiche auf einmal. Rein lesend,
 * kein Speicher. TABU (wie überall): Passwort-Tresor und Tagebuch werden
 * NIE durchsucht — die bleiben privat.
 * ============================================================ */

export type MemTyp = "notiz" | "ziel" | "kontakt" | "buch" | "rezept" | "einkauf" | "karte" | "fach" | "gewohnheit";

export interface MemTreffer {
  typ: MemTyp;
  icon: string;
  titel: string;
  snippet: string;
  zielTab: TabId;
  text: string; // durchsuchbarer Volltext (klein)
}

export const MEM_LABEL: Record<MemTyp, string> = {
  notiz: "Notizen", ziel: "Ziele", kontakt: "Kontakte", buch: "Bücher",
  rezept: "Rezepte", einkauf: "Einkauf", karte: "Karten", fach: "Fächer", gewohnheit: "Gewohnheiten",
};

function alle(db: DB): MemTreffer[] {
  const t: MemTreffer[] = [];
  const s = (v: unknown) => (v ? String(v) : "");

  for (const n of leseRedOs(db).notizen || []) {
    if (n.vorlage) continue;
    t.push({ typ: "notiz", icon: "□", titel: n.titel || "Notiz", snippet: s(n.inhalt).slice(0, 120), zielTab: "wissen", text: `${n.titel} ${n.inhalt}`.toLowerCase() });
  }
  for (const z of db.ziele || []) t.push({ typ: "ziel", icon: "◎", titel: z.txt, snippet: `${z.pct}%${z.done ? " · erledigt" : ""}`, zielTab: "ziele", text: `${z.txt} ${z.kat}`.toLowerCase() });
  for (const k of db.kontakte || []) t.push({ typ: "kontakt", icon: "◉", titel: k.name, snippet: [k.tel, k.email, k.notiz].filter(Boolean).join(" · "), zielTab: "kontakte", text: `${k.name} ${k.notiz} ${k.tel} ${k.email} ${k.gruppe}`.toLowerCase() });
  for (const b of db.buecher || []) t.push({ typ: "buch", icon: "📕", titel: b.titel, snippet: [b.autor, b.notiz].filter(Boolean).join(" · "), zielTab: "buecher", text: `${b.titel} ${b.autor} ${b.notiz}`.toLowerCase() });
  for (const r of db.rezepte || []) t.push({ typ: "rezept", icon: "🍳", titel: r.name, snippet: s(r.kat), zielTab: "rezepte", text: `${r.name} ${r.zutaten} ${r.anleitung} ${r.kat}`.toLowerCase() });
  for (const e of db.einkaufsliste || []) t.push({ typ: "einkauf", icon: "🛒", titel: e.name, snippet: s(e.menge), zielTab: "einkaufsliste", text: `${e.name}`.toLowerCase() });
  for (const c of db.flashcards || []) t.push({ typ: "karte", icon: "▣", titel: c.front, snippet: s(c.back), zielTab: "flashcards", text: `${c.front} ${c.back}`.toLowerCase() });
  for (const f of db.faecher || []) t.push({ typ: "fach", icon: "🎓", titel: f.name, snippet: "Fach", zielTab: "schule", text: `${f.name}`.toLowerCase() });
  for (const g of db.gewohnheiten || []) t.push({ typ: "gewohnheit", icon: "✓", titel: g.name, snippet: "Gewohnheit", zielTab: "gewohnheiten", text: `${g.name}`.toLowerCase() });
  return t;
}

export interface MemErgebnis {
  treffer: MemTreffer[];
  zahlen: Record<MemTyp, number>; // Treffer je Typ (für Filter-Chips)
  gesamtDurchsucht: number;
}

/* Scout TOP 5 #3: MiniSearch-Index für Tippfehler-Toleranz („Gewonheit" findet
 * Gewohnheiten). Cache per WeakMap auf die DB-Referenz — der Store ersetzt das
 * DB-Objekt bei jedem update(), also baut sich der Index nur nach Änderungen
 * neu, nicht bei jedem Tastendruck. Privat-Tabus stecken bereits in alle(). */
const indexCache = new WeakMap<DB, { mini: MiniSearch; docs: MemTreffer[] }>();

function indexFuer(db: DB): { mini: MiniSearch; docs: MemTreffer[] } {
  const c = indexCache.get(db);
  if (c) return c;
  const docs = alle(db);
  const mini = new MiniSearch({
    fields: ["titel", "text"],
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { titel: 2 } },
  });
  mini.addAll(docs.map((d, i) => ({ id: i, titel: d.titel, text: d.text })));
  const wert = { mini, docs };
  indexCache.set(db, wert);
  return wert;
}

/** Sucht über alle (nicht-privaten) Bereiche. Optionaler Typ-Filter.
 *  Exakte Substring-Treffer zuerst (bisheriges Verhalten), dahinter
 *  fuzzy/prefix-Treffer aus dem MiniSearch-Index. */
export function sucheAlles(db: DB, query: string, typFilter?: MemTyp | null, limit = 80): MemErgebnis {
  const { mini, docs: basis } = indexFuer(db);
  const q = query.trim().toLowerCase();
  const worte = q.split(/\s+/).filter(Boolean);
  const passt = (m: MemTreffer) => worte.every((w) => m.text.includes(w));

  const exakt = new Set<MemTreffer>(q ? basis.filter(passt) : basis);
  const alleTreffer: MemTreffer[] = [...exakt];
  if (q) {
    for (const r of mini.search(q)) {
      const doc = basis[r.id as number];
      if (doc && !exakt.has(doc)) alleTreffer.push(doc);
    }
  }

  const zahlen = {} as Record<MemTyp, number>;
  for (const m of alleTreffer) zahlen[m.typ] = (zahlen[m.typ] ?? 0) + 1;

  const gefiltert = typFilter ? alleTreffer.filter((m) => m.typ === typFilter) : alleTreffer;
  return { treffer: gefiltert.slice(0, limit), zahlen, gesamtDurchsucht: basis.length };
}
