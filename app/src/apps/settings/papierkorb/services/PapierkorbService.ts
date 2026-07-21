import type { DB, LexisGraphEdge, LexisGraphNode, RedOs } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🗑 RED Papierkorb (Blueprint ARCH-010 light) — gelöschte Einträge
 * der neuen Module landen 30 Tage hier statt sofort weg zu sein.
 * Speicher: EIGENER localStorage-Key (Cap 30, nie DB/Backup).
 * Wiederherstellen: generisch zurück in die redOs-Liste des Typs.
 * BEWUSST statt Global-Undo (das müsste die ganze DB snapshotten).
 * ============================================================ */

const KEY = "redOs.papierkorb";
const CAP = 30;
const TAGE = 30;

/** Typ → redOs-Listenfeld + Label. Nur Module mit Objekt-Listen unter redOs. */
export const KORB_TYPEN = {
  inventar: { feld: "inventar", label: "📦 Inventar" },
  challenge: { feld: "challenges", label: "🏁 Challenge" },
  reise: { feld: "reisen", label: "✈️ Reise" },
  kunde: { feld: "kunden", label: "💼 Kunde" },
  prompt: { feld: "prompts", label: "📚 Prompt" },
  content: { feld: "contentIdeen", label: "🎥 Content-Idee" },
  trade: { feld: "trades", label: "📓 Trade" },
  notiz: { feld: "notizen", label: "🧠 Notiz" }, // 500er #220: endgültig gelöschte Notizen
  lexisknoten: { feld: "lexisGraph", label: "🕸 Lern-Knoten" }, // Sonderfall: nodes/edges (LX-055)
} as const;
export type KorbTyp = keyof typeof KORB_TYPEN;

export interface KorbEintrag {
  typ: KorbTyp;
  zeit: string;              // ISO des Löschens
  titel: string;             // Anzeige
  objekt: Record<string, unknown>;
}

function lese(): KorbEintrag[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    const limit = Date.now() - TAGE * 86_400_000;
    return arr.filter((e) => Date.parse(e.zeit) > limit);
  } catch {
    return [];
  }
}

function schreibe(arr: KorbEintrag[]) {
  try { localStorage.setItem(KEY, JSON.stringify(arr.slice(0, CAP))); } catch { /* verzichtbar */ }
}

/** Event, das die globale Undo-Snackbar (Welle 11 / #47) auslöst. */
export const PAPIERKORB_EVENT = "red-papierkorb-add";

/** Vor dem endgültigen Entfernen aus einem Lösch-Mutator aufrufen. */
export function inPapierkorb(typ: KorbTyp, titel: string, objekt: unknown) {
  const arr = lese();
  arr.unshift({ typ, zeit: new Date().toISOString(), titel, objekt: objekt as Record<string, unknown> });
  schreibe(arr);
  // 🗑 Undo-Snackbar benachrichtigen (der frisch hinzugefügte Eintrag ist arr[0]).
  if (typeof window !== "undefined") {
    try { window.dispatchEvent(new CustomEvent(PAPIERKORB_EVENT, { detail: { typ, titel } })); } catch { /* egal */ }
  }
}

export function lesePapierkorb(): KorbEintrag[] {
  return lese();
}

export function entferneAusKorb(idx: number) {
  const arr = lese();
  arr.splice(idx, 1);
  schreibe(arr);
}

export function leerePapierkorb() {
  try { localStorage.removeItem(KEY); } catch { /* egal */ }
}

/** Wiederherstellen: Objekt zurück in die redOs-Liste seines Typs (Mutator). */
export function stelleWiederHer(eintrag: KorbEintrag) {
  return (db: DB) => {
    // 🕸 Sonderfall Lern-Graph: Knoten + berührte Kanten zurück (LX-055)
    if (eintrag.typ === "lexisknoten") {
      const r = ros(db);
      if (!r.lexisGraph) r.lexisGraph = { nodes: [], edges: [] };
      const { node, edges } = eintrag.objekt as { node: LexisGraphNode; edges?: LexisGraphEdge[] };
      if (!node?.id) return;
      if (!r.lexisGraph.nodes.some((n) => n.id === node.id)) r.lexisGraph.nodes.push(node);
      const daIds = new Set(r.lexisGraph.nodes.map((n) => n.id));
      for (const e of edges ?? []) {
        if (!r.lexisGraph.edges.some((x) => x.id === e.id) && daIds.has(e.from) && daIds.has(e.to)) r.lexisGraph.edges.push(e);
      }
      return;
    }
    const feld = KORB_TYPEN[eintrag.typ].feld as keyof RedOs;
    const r = ros(db) as unknown as Record<string, unknown[]>;
    if (!Array.isArray(r[feld])) r[feld] = [];
    // Doppel-Restore vermeiden (gleiche id schon wieder da?)
    const id = (eintrag.objekt as { id?: string }).id;
    if (id && r[feld].some((x) => (x as { id?: string }).id === id)) return;
    r[feld].push(eintrag.objekt);
  };
}
