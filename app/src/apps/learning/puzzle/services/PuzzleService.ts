import type { DB } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import {
  leseRedOs,
  parseWikilinks,
  findeNotiz,
  findeDuplikate,
  isolierteNotizen,
  findeVeraltete,
} from "../../../../features/wissen/services/WissenService";

/* ============================================================
 * 🧩 RED Puzzle — „Das System prüft sich selbst".
 *
 * Reine Diagnose aus vorhandenen Daten (kein Speicher, nichts wird
 * verändert): Duplikate, kaputte [[Wikilinks]], isolierte Notizen
 * („Waisen"), verwaiste Karteikarten, veraltete Notizen. Jeder Befund
 * bekommt einen Sprung in den Bereich, wo man ihn beheben kann.
 * Nutzt die bestehenden WissenService-Analysen wieder — keine Doppelung.
 * ============================================================ */

export type BefundKategorie = "duplikat" | "kaputt" | "waise" | "karte" | "veraltet";

export interface Befund {
  kategorie: BefundKategorie;
  icon: string;
  titel: string;
  detail: string;
  beispiele: string[]; // bis zu 3 Beispiel-Titel
  anzahl: number;
  schwere: 1 | 2 | 3; // 1 = Hinweis, 2 = mittel, 3 = wichtig
  zielTab: TabId;
}

export interface Diagnose {
  befunde: Befund[];
  gesamt: number; // Summe aller gefundenen Probleme
  geprueft: number; // Anzahl geprüfter Objekte (Notizen + Karten)
  gesundheit: number; // 0..100 Gesundheits-Score
}

/** Kaputte Wikilinks: [[Ziel]], das auf keine existierende Notiz zeigt. */
export function kaputteWikilinks(db: DB): { quelle: string; ziel: string }[] {
  const notizen = leseRedOs(db).notizen || [];
  const echte = notizen.filter((n) => !n.vorlage);
  const out: { quelle: string; ziel: string }[] = [];
  for (const n of echte) {
    for (const link of parseWikilinks(n.inhalt)) {
      if (!findeNotiz(echte, link)) out.push({ quelle: n.titel, ziel: link });
    }
  }
  return out;
}

/** Karten ohne gültiges Fach oder mit leerer Vorder-/Rückseite. */
export function verwaisteKarten(db: DB): { front: string; grund: string }[] {
  const faecher = new Set((db.faecher || []).map((f) => f.id));
  const out: { front: string; grund: string }[] = [];
  for (const k of db.flashcards || []) {
    const leer = !k.front?.trim() || !k.back?.trim();
    const ohneFach = !k.fachId || !faecher.has(k.fachId);
    if (leer) out.push({ front: k.front?.trim() || "(leer)", grund: "leere Vorder-/Rückseite" });
    else if (ohneFach) out.push({ front: k.front.trim(), grund: "kein gültiges Fach" });
  }
  return out;
}

export function baueDiagnose(db: DB): Diagnose {
  const notizen = (leseRedOs(db).notizen || []).filter((n) => !n.vorlage);
  const karten = db.flashcards || [];
  const geprueft = notizen.length + karten.length;
  const befunde: Befund[] = [];

  // 1) Duplikate (gleicher Titel)
  const dups = findeDuplikate(notizen);
  if (dups.length) {
    befunde.push({
      kategorie: "duplikat",
      icon: "👯",
      titel: `${dups.length} doppelte${dups.length === 1 ? " Notiz" : " Notizen"}`,
      detail: "Gleicher Titel mehrfach — zusammenführen oder umbenennen.",
      beispiele: dups.slice(0, 3).map(([a]) => a.titel),
      anzahl: dups.length,
      schwere: 2,
      zielTab: "wissen",
    });
  }

  // 2) Kaputte Wikilinks
  const kaputt = kaputteWikilinks(db);
  if (kaputt.length) {
    befunde.push({
      kategorie: "kaputt",
      icon: "🔗",
      titel: `${kaputt.length} kaputte${kaputt.length === 1 ? "r Link" : " Links"}`,
      detail: "[[Verweise]] zeigen auf Notizen, die es (noch) nicht gibt.",
      beispiele: kaputt.slice(0, 3).map((k) => `${k.quelle} → [[${k.ziel}]]`),
      anzahl: kaputt.length,
      schwere: 2,
      zielTab: "wissen",
    });
  }

  // 3) Waisen (isolierte Notizen)
  const waisen = isolierteNotizen(notizen);
  if (waisen.length >= 3) {
    befunde.push({
      kategorie: "waise",
      icon: "🕸",
      titel: `${waisen.length} verwaiste Notizen`,
      detail: "Keine ein- oder ausgehenden [[Verknüpfungen]] — verbinde sie zum Netz.",
      beispiele: waisen.slice(0, 3).map((n) => n.titel),
      anzahl: waisen.length,
      schwere: 1,
      zielTab: "wissen",
    });
  }

  // 4) Verwaiste Karten
  const karteproblem = verwaisteKarten(db);
  if (karteproblem.length > 0) {
    befunde.push({
      kategorie: "karte",
      icon: "🃏",
      titel: `${karteproblem.length} Karte${karteproblem.length === 1 ? "" : "n"} mit Problem`,
      detail: "Leere Seite oder kein gültiges Fach — im Lernbereich prüfen.",
      beispiele: karteproblem.slice(0, 3).map((k) => `${k.front} — ${k.grund}`),
      anzahl: karteproblem.length,
      schwere: 2,
      zielTab: "flashcards",
    });
  }

  // 5) Veraltete Notizen (>90 Tage nicht angefasst)
  const alt = findeVeraltete(notizen, 90);
  if (alt.length >= 3) {
    befunde.push({
      kategorie: "veraltet",
      icon: "🌵",
      titel: `${alt.length} lange nicht berührte Notizen`,
      detail: "Seit über 90 Tagen unverändert — auffrischen oder archivieren.",
      beispiele: alt.slice(0, 3).map((n) => n.titel),
      anzahl: alt.length,
      schwere: 1,
      zielTab: "wissen",
    });
  }

  befunde.sort((a, b) => b.schwere - a.schwere || b.anzahl - a.anzahl);

  const gesamt = befunde.reduce((s, b) => s + b.anzahl, 0);
  const strafe = befunde.reduce((s, b) => s + b.schwere * Math.min(b.anzahl, 10), 0);
  const gesundheit = Math.max(0, Math.min(100, 100 - strafe));

  return { befunde, gesamt, geprueft, gesundheit };
}
