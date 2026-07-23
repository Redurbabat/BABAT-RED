/* ============================================================
 * 🧾 RED Kosten-Teiler — Ausgaben unter Personen aufteilen (tools-Domäne).
 * Reine, testbare Funktionen (kein Speicher). Salden + minimaler
 * Ausgleich („wer schuldet wem"). In Rappen gerechnet → keine Float-Drift.
 * ============================================================ */

export interface Person { id: string; name: string; }
export interface Ausgabe { id: string; titel: string; betrag: number; zahlerId: string; beteiligte: string[]; }
export interface Saldo { personId: string; name: string; bezahlt: number; anteil: number; saldo: number; }
export interface Zahlung { von: string; an: string; betrag: number; }

const rappen = (chf: number) => Math.round(chf * 100);
const chf = (rp: number) => rp / 100;

/** Salden je Person: bezahlt, Anteil, Saldo (>0 = bekommt zurück). */
export function berechneSalden(personen: Person[], ausgaben: Ausgabe[]): Saldo[] {
  const bezahlt = new Map<string, number>();
  const anteil = new Map<string, number>();
  for (const p of personen) { bezahlt.set(p.id, 0); anteil.set(p.id, 0); }

  for (const a of ausgaben) {
    if (!(a.betrag > 0) || !bezahlt.has(a.zahlerId)) continue;
    const betragRp = rappen(a.betrag);
    bezahlt.set(a.zahlerId, (bezahlt.get(a.zahlerId) ?? 0) + betragRp);
    // Beteiligte: angegebene (nur gültige) oder alle Personen.
    const ids = (a.beteiligte.length ? a.beteiligte.filter((id) => anteil.has(id)) : personen.map((p) => p.id));
    if (!ids.length) continue;
    // Gleichmäßig teilen, Restrappen auf die ersten verteilen.
    const basis = Math.floor(betragRp / ids.length);
    const rest = betragRp - basis * ids.length;
    ids.forEach((id, i) => anteil.set(id, (anteil.get(id) ?? 0) + basis + (i < rest ? 1 : 0)));
  }

  return personen.map((p) => {
    const b = bezahlt.get(p.id) ?? 0, an = anteil.get(p.id) ?? 0;
    return { personId: p.id, name: p.name, bezahlt: chf(b), anteil: chf(an), saldo: chf(b - an) };
  });
}

/** Minimaler Ausgleich: wenige Zahlungen von Schuldnern an Gläubiger. */
export function settleUp(salden: Saldo[]): Zahlung[] {
  const schuldner = salden.filter((s) => rappen(s.saldo) < 0).map((s) => ({ name: s.name, rp: rappen(s.saldo) }));
  const glaeubiger = salden.filter((s) => rappen(s.saldo) > 0).map((s) => ({ name: s.name, rp: rappen(s.saldo) }));
  // Größte zuerst (deterministisch: Betrag, dann Name).
  schuldner.sort((a, b) => a.rp - b.rp || a.name.localeCompare(b.name, "de"));
  glaeubiger.sort((a, b) => b.rp - a.rp || a.name.localeCompare(b.name, "de"));

  const zahlungen: Zahlung[] = [];
  let i = 0, j = 0;
  while (i < schuldner.length && j < glaeubiger.length) {
    const schuld = -schuldner[i].rp;      // positiv
    const forderung = glaeubiger[j].rp;   // positiv
    const betrag = Math.min(schuld, forderung);
    if (betrag > 0) zahlungen.push({ von: schuldner[i].name, an: glaeubiger[j].name, betrag: chf(betrag) });
    schuldner[i].rp += betrag;
    glaeubiger[j].rp -= betrag;
    if (schuldner[i].rp === 0) i++;
    if (glaeubiger[j].rp === 0) j++;
  }
  return zahlungen;
}

/** Kurz-Zusammenfassung (Gesamtausgaben + Pro-Kopf bei Gleichteilung). */
export function zusammenfassung(personen: Person[], ausgaben: Ausgabe[]): { gesamt: number; proKopf: number } {
  const gesamt = ausgaben.reduce((a, x) => a + (x.betrag > 0 ? x.betrag : 0), 0);
  return { gesamt, proKopf: personen.length ? gesamt / personen.length : 0 };
}
