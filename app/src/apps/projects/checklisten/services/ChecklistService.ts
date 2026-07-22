/* ============================================================
 * 📋 RED Checklisten — wiederverwendbare Checklisten (projects-Domäne).
 * Reine, testbare Listen-Logik + gerätelokaler Store (localStorage
 * `redOs.checklisten`). Zurücksetzen hakt alles ab → Vorlage bleibt.
 * ============================================================ */

export interface CheckItem { id: string; text: string; done: boolean; }
export interface Checkliste { id: string; name: string; emoji: string; items: CheckItem[]; }

const KEY = "redOs.checklisten";

/** Fortschritt einer Liste. */
export function fortschritt(l: Checkliste): { erledigt: number; gesamt: number; prozent: number } {
  const gesamt = l.items.length;
  const erledigt = l.items.filter((i) => i.done).length;
  return { erledigt, gesamt, prozent: gesamt ? Math.round((erledigt / gesamt) * 100) : 0 };
}

/** Item abhaken/aufheben (rein). */
export function toggleItem(l: Checkliste, itemId: string): Checkliste {
  return { ...l, items: l.items.map((i) => i.id === itemId ? { ...i, done: !i.done } : i) };
}
/** Item hinzufügen (rein). */
export function addItem(l: Checkliste, text: string, id: string): Checkliste {
  const t = text.trim();
  if (!t) return l;
  return { ...l, items: [...l.items, { id, text: t, done: false }] };
}
/** Item entfernen (rein). */
export function entferneItem(l: Checkliste, itemId: string): Checkliste {
  return { ...l, items: l.items.filter((i) => i.id !== itemId) };
}
/** Alles abhaken aufheben (Liste erneut nutzen). */
export function zuruecksetzen(l: Checkliste): Checkliste {
  return { ...l, items: l.items.map((i) => ({ ...i, done: false })) };
}

/** Liste in der Sammlung ersetzen (rein). */
export function ersetzeListe(alle: Checkliste[], l: Checkliste): Checkliste[] {
  return alle.map((x) => x.id === l.id ? l : x);
}
export function addListe(alle: Checkliste[], l: Checkliste): Checkliste[] { return [...alle, l]; }
export function entferneListe(alle: Checkliste[], id: string): Checkliste[] { return alle.filter((x) => x.id !== id); }

/** Beispiel-Vorlagen für den Erststart. */
export function beispiele(): Checkliste[] {
  return [
    { id: "cl_baustelle", name: "Baustelle vorbereiten", emoji: "🏗", items: [
      { id: "b1", text: "Werkzeug einladen", done: false }, { id: "b2", text: "Material prüfen", done: false },
      { id: "b3", text: "Schutzausrüstung (PSA)", done: false }, { id: "b4", text: "Pläne mitnehmen", done: false },
      { id: "b5", text: "Absperrung / Sicherung", done: false },
    ] },
    { id: "cl_reise", name: "Koffer packen", emoji: "🧳", items: [
      { id: "r1", text: "Ausweis / Dokumente", done: false }, { id: "r2", text: "Ladegeräte", done: false },
      { id: "r3", text: "Kleidung", done: false }, { id: "r4", text: "Kulturbeutel", done: false },
    ] },
  ];
}

// ---- gerätelokaler Store ----
export function lese(): Checkliste[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return beispiele(); // Erststart mit Vorlagen
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((l) => l && typeof l.name === "string" && Array.isArray(l.items))
      .map((l) => ({ id: String(l.id), name: String(l.name), emoji: String(l.emoji ?? "📋"),
        items: l.items.filter((i: unknown) => i && typeof (i as CheckItem).text === "string")
          .map((i: CheckItem) => ({ id: String(i.id), text: String(i.text), done: !!i.done })) }));
  } catch { return []; }
}
export function speichere(alle: Checkliste[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(alle.slice(0, 50))); } catch { /* ignore */ }
}
