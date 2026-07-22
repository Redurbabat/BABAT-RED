/* ============================================================
 * 📆 RED Datum-Rechner — Tage/Monate rechnen, Wochentag, Alter (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Prüft ein ISO-Datum "YYYY-MM-DD" grob auf Form. */
function istIso(iso: string): boolean {
  return typeof iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(iso);
}

/** Parst "YYYY-MM-DD" als lokale Mitternacht. Ungültig -> null. */
function parse(iso: string): Date | null {
  if (!istIso(iso)) return null;
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return null;
  // Roundtrip-Prüfung (fängt z. B. 2026-02-31 ab).
  if (isoOf(d) !== iso) return null;
  return d;
}

/** Formatiert ein Date lokal als "YYYY-MM-DD" (kein UTC). */
function isoOf(d: Date): string {
  const j = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const t = String(d.getDate()).padStart(2, "0");
  return `${j}-${m}-${t}`;
}

/** Addiert (oder subtrahiert) ganze Tage. Ungültig -> "". */
export function addTage(iso: string, tage: number): string {
  const d = parse(iso);
  if (!d || !Number.isFinite(tage)) return "";
  d.setDate(d.getDate() + Math.trunc(tage));
  return isoOf(d);
}

/** Addiert Monate; Monatsende wird geklemmt (31.01 + 1 Monat -> 28./29.02). Ungültig -> "". */
export function addMonate(iso: string, monate: number): string {
  const d = parse(iso);
  if (!d || !Number.isFinite(monate)) return "";
  const tag = d.getDate();
  const zielMonat = d.getMonth() + Math.trunc(monate);
  // Auf den 1. setzen, Monat verschieben, dann Tag klemmen.
  const ziel = new Date(d.getFullYear(), zielMonat, 1);
  const letzterTag = new Date(ziel.getFullYear(), ziel.getMonth() + 1, 0).getDate();
  ziel.setDate(Math.min(tag, letzterTag));
  return isoOf(ziel);
}

const WOCHENTAGE = [
  "Sonntag",
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
];

/** Deutscher Wochentag "Montag".."Sonntag". Ungültig -> "". */
export function wochentag(iso: string): string {
  const d = parse(iso);
  if (!d) return "";
  return WOCHENTAGE[d.getDay()];
}

/** Ganze Tage b - a (kann negativ sein). Ungültig -> NaN. */
export function tageZwischen(a: string, b: string): number {
  const da = parse(a);
  const db = parse(b);
  if (!da || !db) return NaN;
  const MS = 24 * 60 * 60 * 1000;
  return Math.round((db.getTime() - da.getTime()) / MS);
}

/** Arbeitstage (Mo–Fr) im Bereich [a,b] inklusiv; a<=b vorausgesetzt, sonst 0. Ungültig -> NaN. */
export function arbeitstage(a: string, b: string): number {
  const da = parse(a);
  const db = parse(b);
  if (!da || !db) return NaN;
  if (da.getTime() > db.getTime()) return 0;
  let zahl = 0;
  const cur = new Date(da.getTime());
  while (cur.getTime() <= db.getTime()) {
    const tag = cur.getDay();
    if (tag !== 0 && tag !== 6) zahl++;
    cur.setDate(cur.getDate() + 1);
  }
  return zahl;
}

/** Alter in Jahren/Monaten/Tagen. null bei geb>heute oder ungültig. */
export function alter(
  gebIso: string,
  heuteIso: string,
): { jahre: number; monate: number; tage: number } | null {
  const geb = parse(gebIso);
  const heute = parse(heuteIso);
  if (!geb || !heute) return null;
  if (geb.getTime() > heute.getTime()) return null;

  let jahre = heute.getFullYear() - geb.getFullYear();
  let monate = heute.getMonth() - geb.getMonth();
  let tage = heute.getDate() - geb.getDate();

  if (tage < 0) {
    monate -= 1;
    // Tage im vorherigen (bezogen auf heute) Monat.
    const vorMonat = new Date(heute.getFullYear(), heute.getMonth(), 0).getDate();
    tage += vorMonat;
  }
  if (monate < 0) {
    jahre -= 1;
    monate += 12;
  }
  return { jahre, monate, tage };
}

/** Nächster Geburtstag ab heute (heute zählt als 0). Ungültig -> { datum:"", inTagen:NaN }. */
export function naechsterGeburtstag(
  gebIso: string,
  heuteIso: string,
): { datum: string; inTagen: number } {
  const geb = parse(gebIso);
  const heute = parse(heuteIso);
  if (!geb || !heute) return { datum: "", inTagen: NaN };

  const gm = geb.getMonth();
  const gt = geb.getDate();

  // Kandidat im Jahr von heute.
  let kandidat = geburtstagImJahr(heute.getFullYear(), gm, gt);
  if (kandidat.getTime() < heute.getTime()) {
    kandidat = geburtstagImJahr(heute.getFullYear() + 1, gm, gt);
  }
  const MS = 24 * 60 * 60 * 1000;
  const inTagen = Math.round((kandidat.getTime() - heute.getTime()) / MS);
  return { datum: isoOf(kandidat), inTagen };
}

/** Geburtstag in einem Jahr; 29.02 in Nicht-Schaltjahren -> 28.02. */
function geburtstagImJahr(jahr: number, monat: number, tag: number): Date {
  const letzterTag = new Date(jahr, monat + 1, 0).getDate();
  return new Date(jahr, monat, Math.min(tag, letzterTag));
}
