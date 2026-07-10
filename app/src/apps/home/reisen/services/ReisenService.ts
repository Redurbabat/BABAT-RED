import type { DB, Reise } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * ✈️ RED Reisen (Blueprint SPC-016) — Reisen mit Packliste,
 * Reisebudget und Journal. Rein lokal, ohne KI.
 * Lesen über leseRedOs (Kopie), Schreiben über ros (in-place).
 * ============================================================ */

export const PACKLISTE_STARTER = [
  "Pass / ID", "Tickets", "Ladegeräte", "Medikamente", "Reiseapotheke",
  "Kleidung", "Kulturbeutel", "Reiseadapter", "Kopien wichtiger Dokumente",
];

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseReisen(db: DB): Reise[] {
  const r = leseRedOs(db);
  return Array.isArray(r.reisen) ? r.reisen : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function reisenInPlace(db: DB): Reise[] {
  const r = ros(db);
  if (!Array.isArray(r.reisen)) r.reisen = [];
  return r.reisen;
}

export interface ReiseStatus {
  r: Reise;
  ausgegeben: number;
  budgetPct: number;          // 0..100+, 0 wenn kein Budget
  packQuote: string;          // "3/9"
  tageBis: number | null;     // bis Abreise; null ohne Datum; negativ = läuft/vorbei
  laeuft: boolean;
  vorbei: boolean;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function reiseStatus(r: Reise, heute = new Date()): ReiseStatus {
  const heuteS = iso(heute);
  const ausgegeben = r.ausgaben.reduce((a, x) => a + (x.betrag || 0), 0);
  const done = r.checkliste.filter((c) => c.done).length;
  let tageBis: number | null = null;
  if (r.von) tageBis = Math.round((Date.parse(r.von + "T00:00:00Z") - Date.parse(heuteS + "T00:00:00Z")) / 86_400_000);
  return {
    r,
    ausgegeben,
    budgetPct: r.budget > 0 ? Math.round((ausgegeben / r.budget) * 100) : 0,
    packQuote: `${done}/${r.checkliste.length}`,
    tageBis,
    laeuft: !!r.von && !!r.bis && r.von <= heuteS && heuteS <= r.bis,
    vorbei: !!r.bis && r.bis < heuteS,
  };
}

export function alleReiseStatus(db: DB, heute = new Date()): ReiseStatus[] {
  return leseReisen(db)
    .map((r) => reiseStatus(r, heute))
    .sort((a, b) => (a.r.von || "9999").localeCompare(b.r.von || "9999"));
}

/* — Mutatoren — */

export function neueReise(titel: string, ziel: string, von: string, bis: string, budget: number) {
  return (db: DB) => {
    reisenInPlace(db).push({
      id: "rs_" + Math.random().toString(36).slice(2, 10),
      titel: titel.trim() || ziel.trim() || "Reise",
      ziel: ziel.trim(),
      von, bis,
      budget: budget || 0,
      ausgaben: [],
      checkliste: PACKLISTE_STARTER.map((txt) => ({ txt, done: false })),
      journal: [],
    });
  };
}

function find(db: DB, id: string): Reise | undefined {
  return reisenInPlace(db).find((x) => x.id === id);
}

export function toggleCheck(id: string, idx: number) {
  return (db: DB) => {
    const c = find(db, id)?.checkliste[idx];
    if (c) c.done = !c.done;
  };
}

export function fuegeCheckHinzu(id: string, txt: string) {
  return (db: DB) => { find(db, id)?.checkliste.push({ txt: txt.trim(), done: false }); };
}

/** 🎒 Packlisten-Vorlagen (500er #335) — 1-Klick-Ergänzung, duplikatsicher. */
export const PACKLISTEN_VORLAGEN = {
  sommer: { label: "☀️ Sommer", punkte: ["Sonnencreme", "Sonnenbrille", "Badehose/Badeanzug", "Flip-Flops", "Kappe/Hut", "Strandtuch", "Mückenspray"] },
  winter: { label: "❄️ Winter", punkte: ["Mütze & Handschuhe", "Schal", "Thermounterwäsche", "Winterjacke", "Warme Socken", "Lippenpflege", "Handcreme"] },
  baustelle: { label: "👷 Baustelle", punkte: ["Arbeitsschuhe S3", "Helm", "Arbeitshandschuhe", "Schutzbrille", "Gehörschutz", "Arbeitskleidung", "Messwerkzeug", "Znüni-Box"] },
} as const;

export function fuegePackVorlageHinzu(id: string, vorlage: keyof typeof PACKLISTEN_VORLAGEN) {
  return (db: DB) => {
    const r = find(db, id);
    if (!r) return;
    const drin = new Set(r.checkliste.map((c) => c.txt.trim().toLowerCase()));
    for (const txt of PACKLISTEN_VORLAGEN[vorlage].punkte) {
      const k = txt.toLowerCase();
      if (!drin.has(k)) { r.checkliste.push({ txt, done: false }); drin.add(k); }
    }
  };
}

export function fuegeAusgabeHinzu(id: string, label: string, betrag: number) {
  return (db: DB) => {
    find(db, id)?.ausgaben.push({ id: "ag_" + Math.random().toString(36).slice(2, 8), label: label.trim(), betrag: betrag || 0 });
  };
}

export function fuegeJournalHinzu(id: string, text: string) {
  return (db: DB) => {
    find(db, id)?.journal.unshift({ datum: new Date().toISOString().slice(0, 10), text: text.trim() });
  };
}

export function loescheReise(id: string) {
  return (db: DB) => {
    const arr = reisenInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("reise", String(arr[i].titel ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}
