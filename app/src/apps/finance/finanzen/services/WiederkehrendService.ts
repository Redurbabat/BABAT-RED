import type { DB, FinWiederkehrend } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { emit } from "../../../../core/kernel";

/* ============================================================
 * 🔁 Wiederkehrende Buchungen — geplante Fixposten (Miete, Lohn, Abo).
 * KEIN Automatismus: RED zeigt Fälliges an, gebucht wird per Klick;
 * eine Monats-Sperre (letzteBuchungYm) verhindert Doppel-Buchungen.
 * ============================================================ */

/** Robust lesen — das Feld existierte als untypisiertes Array; fremde/alte
 * Einträge ohne unsere Pflichtfelder werden ignoriert, nie gelöscht. */
export function wiederkehrende(db: DB): FinWiederkehrend[] {
  return (db.finanzenExtra.wiederkehrend || []).filter(
    (w): w is FinWiederkehrend => !!w && typeof w === "object" && typeof (w as FinWiederkehrend).betrag === "number" && typeof (w as FinWiederkehrend).tagImMonat === "number"
  );
}

export function addWiederkehrend(input: Omit<FinWiederkehrend, "id" | "aktiv" | "letzteBuchungYm">) {
  return (db: DB) => {
    if (!db.finanzenExtra.wiederkehrend) db.finanzenExtra.wiederkehrend = [];
    db.finanzenExtra.wiederkehrend.push({
      ...input,
      id: uid(),
      aktiv: true,
      tagImMonat: Math.min(31, Math.max(1, Math.round(input.tagImMonat))),
    });
  };
}

export function toggleWiederkehrend(id: string) {
  return (db: DB) => {
    const w = wiederkehrende(db).find((x) => x.id === id);
    if (w) w.aktiv = !w.aktiv;
  };
}

export function deleteWiederkehrend(id: string) {
  return (db: DB) => {
    db.finanzenExtra.wiederkehrend = (db.finanzenExtra.wiederkehrend || []).filter(
      (w) => (w as FinWiederkehrend)?.id !== id
    );
  };
}

/** Fällig = aktiv, in diesem Monat noch nicht gebucht, Fälligkeitstag erreicht
 * (Tag wird aufs Monatsende geklemmt — 31. gilt im Februar am 28./29.). */
export function faelligeWiederkehrende(db: DB, heute = new Date()): FinWiederkehrend[] {
  const ym = iso(heute).slice(0, 7);
  const letzterTag = new Date(heute.getFullYear(), heute.getMonth() + 1, 0).getDate();
  return wiederkehrende(db).filter((w) => {
    if (!w.aktiv || w.letzteBuchungYm === ym) return false;
    return heute.getDate() >= Math.min(w.tagImMonat, letzterTag);
  });
}

/** Fällige Buchung per Klick verbuchen — schreibt einen echten FinanzEintrag
 * und stempelt den Monat (Doppel-Buchungs-Sperre). */
export function bucheWiederkehrend(id: string, heute = new Date()) {
  return (db: DB) => {
    const w = wiederkehrende(db).find((x) => x.id === id);
    if (!w) return;
    const ym = iso(heute).slice(0, 7);
    if (w.letzteBuchungYm === ym) return; // Doppel-Klick-Schutz
    const letzterTag = new Date(heute.getFullYear(), heute.getMonth() + 1, 0).getDate();
    const tag = Math.min(w.tagImMonat, letzterTag);
    db.finanzen.eintraege.push({
      id: uid(),
      betrag: w.betrag,
      typ: w.typ,
      kat: w.kat,
      date: `${ym}-${String(tag).padStart(2, "0")}`,
      note: w.name,
      quelle: "wiederkehrend",
      kontoId: w.kontoId || undefined,
    });
    w.letzteBuchungYm = ym;
    emit("buchung.neu", `${w.typ} CHF ${w.betrag} · ${w.kat} (wiederkehrend)`);
  };
}

/** "Diesen Monat überspringen" (500er #254): stempelt den Monat OHNE zu buchen —
 * der Posten gilt als erledigt und taucht erst nächsten Monat wieder auf. */
export function ueberspringeWiederkehrend(id: string, heute = new Date()) {
  return (db: DB) => {
    const w = wiederkehrende(db).find((x) => x.id === id);
    if (!w) return;
    w.letzteBuchungYm = iso(heute).slice(0, 7);
  };
}

/** Abo-Radar (500er #262): Kündigungsfrist-Datum setzen/entfernen. */
export function setzeKuendigung(id: string, datum: string) {
  return (db: DB) => {
    const w = wiederkehrende(db).find((x) => x.id === id);
    if (w) w.kuendigungBis = datum || undefined;
  };
}

/** Posten, deren Kündigungsfrist in ≤ `tage` Tagen abläuft (und noch nicht vorbei ist). */
export function kuendigungenBald(db: DB, tage = 30, heute = new Date()): FinWiederkehrend[] {
  const heuteIso = iso(heute);
  const limit = iso(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + tage));
  return wiederkehrende(db).filter(
    (w) => w.aktiv && w.kuendigungBis && w.kuendigungBis >= heuteIso && w.kuendigungBis <= limit
  );
}

/** Monatssumme der aktiven geplanten Posten (Ausgaben minus Einnahmen). */
export function wiederkehrendMonatssumme(db: DB): { ein: number; aus: number } {
  let ein = 0, aus = 0;
  for (const w of wiederkehrende(db)) {
    if (!w.aktiv) continue;
    if (w.typ === "ein") ein += w.betrag; else aus += w.betrag;
  }
  return { ein: Math.round(ein), aus: Math.round(aus) };
}
