import type { DB } from "../database/schema";
import type { TabId } from "../app/redOsSpaces";
import { fmtDate } from "../utils/date";

/* ============================================================
 * 📦 Modul-Registry — Teil des BABAT Kernels (Vision #1 + #12).
 * EINE Quelle dafür, welche Inhalts-Module es gibt und wie sie
 * durchsucht werden. Erster Consumer: die globale Suche (Ctrl+K).
 * Wichtig: Die Such-Provider lesen NUR aus der DB (keine Service-
 * Importe) — so zieht die Registry keine Feature-Bundles in den
 * Haupt-Chunk. Tresor-Inhalte und Tagebuch-TEXTE tauchen hier
 * bewusst nie auf (Privatsphäre; Tagebuch nur als Datums-Eintrag).
 * ============================================================ */

export type SuchTreffer = { label: string; detail: string; icon: string; keywords: string; tab: TabId };

type PushFn = (label: string, detail: string, extra?: string) => void;

export interface ModulEintrag {
  id: string;
  name: string;
  icon: string;
  tab: TabId;
  kategorie: "wissen" | "alltag" | "lernen" | "finanzen" | "gesundheit" | "system";
  /** Liefert Suchtreffer aus der DB (nur lesen, keine Services). */
  suchen?: (db: DB, push: PushFn) => void;
}

export const MODULE: ModulEintrag[] = [
  {
    id: "wissen", name: "Notizen (Brain)", icon: "□", tab: "wissen", kategorie: "wissen",
    suchen: (db, push) => (db.redOs?.notizen ?? []).filter((n) => !n.vorlage)
      .forEach((n) => push(n.titel, "Notiz · Brain", n.inhalt.slice(0, 400))),
  },
  {
    id: "dokumente", name: "Dokumente", icon: "▧", tab: "dokumente", kategorie: "wissen",
    suchen: (db, push) => (db.dokumente ?? [])
      .forEach((d) => push(d.name, `Dokument · ${fmtDate(d.datum.slice(0, 10))}`, `${d.tags.join(" ")} ${d.notiz}`)),
  },
  {
    id: "todos", name: "To-Dos", icon: "✓", tab: "schule", kategorie: "alltag",
    suchen: (db, push) => (db.todos ?? []).filter((t) => !t.done)
      .forEach((t) => push(t.text, "To-Do · offen")),
  },
  {
    id: "hausaufgaben", name: "Hausaufgaben", icon: "▦", tab: "schule", kategorie: "lernen",
    suchen: (db, push) => (db.hausaufgaben ?? []).filter((h) => !h.done)
      .forEach((h) => push(h.titel, `Hausaufgabe · fällig ${fmtDate(h.faellig)}`)),
  },
  {
    id: "flashcards", name: "Lernkarten", icon: "▣", tab: "flashcards", kategorie: "lernen",
    suchen: (db, push) => (db.flashcards ?? [])
      .forEach((k) => push(k.front, "Lernkarte", k.back.slice(0, 120))),
  },
  {
    id: "lexis", name: "Lexis-Wörter", icon: "📖", tab: "lexis", kategorie: "lernen",
    suchen: (db, push) => {
      const sprachen = db.redOs?.lexis?.sprachen ?? {};
      for (const s of Object.values(sprachen)) {
        for (const w of s.woerter ?? []) push(w.wort, `Lexis · ${w.uebers}`, `${w.uebers} ${w.en ?? ""}`);
      }
    },
  },
  {
    id: "tagebuch", name: "Tagebuch", icon: "📖", tab: "tagebuch", kategorie: "gesundheit",
    // Nur Datum + Stimmung — der Text ist privat und wird NICHT indiziert.
    suchen: (db, push) => (db.tagebuch ?? [])
      .forEach((t) => push(`Tagebuch ${fmtDate(t.date)}`, `Eintrag · ${t.mood || "—"}`, `tagebuch ${t.date}`)),
  },
  {
    id: "kontakte", name: "Kontakte", icon: "◉", tab: "kontakte", kategorie: "alltag",
    suchen: (db, push) => (db.kontakte ?? []).forEach((k) => push(k.name, "Kontakt", `${k.tel} ${k.email}`)),
  },
  {
    id: "ziele", name: "Ziele", icon: "◎", tab: "ziele", kategorie: "alltag",
    suchen: (db, push) => (db.ziele ?? []).forEach((z) => push(z.txt, `Ziel · ${z.pct}%`, z.kat)),
  },
  {
    id: "kalender", name: "Kalender", icon: "◷", tab: "kalender", kategorie: "alltag",
    suchen: (db, push) => (db.kalender ?? []).forEach((e) => push(e.title, `Termin · ${e.date}`)),
  },
  {
    id: "rezepte", name: "Rezepte", icon: "▦", tab: "rezepte", kategorie: "alltag",
    suchen: (db, push) => (db.rezepte ?? []).forEach((r) => push(r.name, "Rezept", `${r.kat} ${r.zutaten}`)),
  },
  {
    id: "buecher", name: "Bücher", icon: "▤", tab: "buecher", kategorie: "alltag",
    suchen: (db, push) => (db.buecher ?? []).forEach((b) => push(b.titel, `Buch · ${b.autor}`, b.autor)),
  },
  {
    id: "einkaufsliste", name: "Einkaufsliste", icon: "▤", tab: "einkaufsliste", kategorie: "alltag",
    suchen: (db, push) => (db.einkaufsliste ?? []).filter((i) => !i.done).forEach((i) => push(i.name, "Einkaufsliste", i.kat)),
  },
];

/** Alle Suchtreffer über alle Module — Consumer: Command-Palette. */
export function sucheInhalte(db: DB): SuchTreffer[] {
  const treffer: SuchTreffer[] = [];
  for (const m of MODULE) {
    if (!m.suchen) continue;
    const push: PushFn = (label, detail, extra = "") => {
      if (label?.trim()) treffer.push({ label: label.slice(0, 80), detail, icon: m.icon, tab: m.tab, keywords: `${label} ${extra}` });
    };
    try { m.suchen(db, push); } catch (e) { console.error(`Suche in Modul ${m.id} fehlgeschlagen:`, e); }
  }
  return treffer;
}
