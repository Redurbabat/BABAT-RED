import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../wissen/services/WissenService";
import type { TabId } from "../../../../app/redOsSpaces";
import { sucheRelevant } from "../../../../utils/textRelevanz";
import { findeLand, flaggeEmoji, landZusatz } from "../../../home/atlas/services/WeltService";
import { lese as leseKino } from "../../../home/kino/services/KinoService";

/* ============================================================
 * 🧠 RED Memory — „erinnern statt suchen".
 *
 * Eine lokale Volltext-Suche über ALLE Bereiche auf einmal. Rein lesend,
 * kein Speicher. TABU (wie überall): Passwort-Tresor und Tagebuch werden
 * NIE durchsucht — die bleiben privat.
 * ============================================================ */

export type MemTyp = "notiz" | "ziel" | "kontakt" | "buch" | "rezept" | "einkauf" | "karte" | "fach" | "gewohnheit" | "land" | "film" | "fitness";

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
  rezept: "Rezepte", einkauf: "Einkauf", karte: "Karten", fach: "Fächer", gewohnheit: "Gewohnheiten", land: "Länder", film: "Filme", fitness: "Fitness",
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
  // 🎬 RED Kino (localStorage-Store): Titel/Genre/Regie/Notiz durchsuchbar
  for (const f of leseKino()) {
    t.push({
      typ: "film", icon: f.typ === "serie" ? "📺" : "🎬", titel: f.titel,
      snippet: [f.jahr || null, f.genre || null, f.regie ? `🎬 ${f.regie}` : null, f.status === "gesehen" ? "gesehen" : "geplant"].filter(Boolean).join(" · "),
      zielTab: "kino", text: `${f.titel} ${f.genre} ${f.regie} ${f.notiz}`.toLowerCase(),
    });
  }
  // 🏋️ RED-Fitness-Rezepte (redOs.fitness, Phase 9b): Name/Kategorie/Zutaten durchsuchbar.
  // Rohe db-Reads (kein FitnessState-Import → kein Zod im Memory-Chunk); Privates unberührt.
  for (const r of db.redOs?.fitness?.recipes || []) {
    if (!r?.name) continue;
    t.push({
      typ: "fitness", icon: "🏋️", titel: r.name,
      snippet: [r.kategorie || null, r.kcal ? `${Math.round(r.kcal)} kcal` : null, r.proteinG ? `${Math.round(r.proteinG)} g Protein` : null].filter(Boolean).join(" · "),
      zielTab: "fitness", text: `${r.name} ${r.kategorie ?? ""} ${r.zutatenText ?? ""}`.toLowerCase(),
    });
  }
  // 🌍 Gelernte Atlas-Länder (AT-094): Name/Hauptstadt/Kontinent + Sprache/Währung durchsuchbar
  for (const iso3 of db.atlas?.weltGelernt || []) {
    const l = findeLand(iso3);
    if (!l) continue;
    const z = landZusatz(iso3);
    t.push({
      typ: "land", icon: "🌍", titel: `${flaggeEmoji(l.iso2)} ${l.name}`,
      snippet: [l.hauptstadt && `Hauptstadt: ${l.hauptstadt}`, l.kontinent].filter(Boolean).join(" · "),
      zielTab: "atlas",
      text: `${l.name} ${l.nameEn} ${l.hauptstadt ?? ""} ${l.kontinent} ${l.subregion} ${z ? z.sprachen.join(" ") + " " + z.waehrung + " " + z.code : ""}`.toLowerCase(),
    });
  }
  return t;
}

export interface MemErgebnis {
  treffer: MemTreffer[];
  zahlen: Record<MemTyp, number>; // Treffer je Typ (für Filter-Chips)
  gesamtDurchsucht: number;
}

/** Sucht über alle (nicht-privaten) Bereiche. Optionaler Typ-Filter.
 * Filterung bleibt AND-Substring (jedes Anfrage-Wort muss vorkommen — unverändertes,
 * präzises Recall-Verhalten), die Reihenfolge der Treffer wird aber per BM25 nach
 * Relevanz sortiert statt in Einfüge-/Typ-Reihenfolge zu bleiben — wichtig sobald mehr
 * als `limit` Treffer existieren und sonst zufällig welche abgeschnitten würden. */
export function sucheAlles(db: DB, query: string, typFilter?: MemTyp | null, limit = 80): MemErgebnis {
  const basis = alle(db);
  const q = query.trim().toLowerCase();
  const worte = q.split(/\s+/).filter(Boolean);
  const passt = (m: MemTreffer) => worte.every((w) => m.text.includes(w));
  const gefiltert = basis.filter((m) => (!q || passt(m)) && (!typFilter || m.typ === typFilter));
  const sortiert = q ? sucheRelevant(gefiltert, q, (m) => m.text) : gefiltert;

  const zahlen = {} as Record<MemTyp, number>;
  for (const m of basis.filter((x) => !q || passt(x))) zahlen[m.typ] = (zahlen[m.typ] ?? 0) + 1;

  return { treffer: sortiert.slice(0, limit), zahlen, gesamtDurchsucht: basis.length };
}
