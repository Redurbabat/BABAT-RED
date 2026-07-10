import type { DB, Kredit } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export function kredite(db: DB): Kredit[] {
  return db.finanzenExtra.kredite || [];
}

export function addKredit(name: string, betrag: number, zinssatzProzent: number, laufzeitMonate: number, startDatum: string) {
  return (db: DB) => {
    if (!db.finanzenExtra.kredite) db.finanzenExtra.kredite = [];
    db.finanzenExtra.kredite.push({ id: uid(), name, betrag, zinssatzProzent, laufzeitMonate, startDatum });
  };
}

export function toggleArchiviert(id: string) {
  return (db: DB) => {
    const k = kredite(db).find((x) => x.id === id);
    if (k) k.archiviert = !k.archiviert;
  };
}

export function deleteKredit(id: string) {
  return (db: DB) => {
    db.finanzenExtra.kredite = kredite(db).filter((x) => x.id !== id);
  };
}

/** Annuitätenrate — bei Zinssatz 0 einfache Gleichverteilung. */
export function monatsrate(kredit: Kredit): number {
  const r = kredit.zinssatzProzent / 100 / 12;
  const n = kredit.laufzeitMonate;
  if (n <= 0) return 0;
  if (r === 0) return kredit.betrag / n;
  return (kredit.betrag * r) / (1 - Math.pow(1 + r, -n));
}

export interface TilgungsZeile {
  monat: number; // 1-basiert
  zins: number;
  tilgung: number;
  rate: number;
  restschuld: number;
}

/** Monats-Nr. (1-basiert) eines Datums relativ zum Kreditstart — für die
 * Zuordnung von Sondertilgungen im Plan. */
function monatsNr(kredit: Kredit, datum: string): number {
  const [sy, sm] = (kredit.startDatum || "").split("-").map(Number);
  const [y, m] = (datum || "").split("-").map(Number);
  if (!sy || !sm || !y || !m) return 1;
  return Math.max(1, (y - sy) * 12 + (m - sm) + 1);
}

/** Voller Tilgungsplan über die Laufzeit (Annuitätendarlehen). Sondertilgungen
 * (500er #264) werden im jeweiligen Monat zusätzlich getilgt — die Rate bleibt
 * gleich, der Kredit ist dafür früher fertig (Plan endet bei Restschuld 0). */
export function tilgungsplan(kredit: Kredit): TilgungsZeile[] {
  const rate = monatsrate(kredit);
  const r = kredit.zinssatzProzent / 100 / 12;
  const sonderProMonat = new Map<number, number>();
  for (const s of kredit.sondertilgungen || []) {
    if (!(s.betrag > 0)) continue;
    const nr = monatsNr(kredit, s.datum);
    sonderProMonat.set(nr, (sonderProMonat.get(nr) || 0) + s.betrag);
  }
  let rest = kredit.betrag;
  const out: TilgungsZeile[] = [];
  for (let m = 1; m <= kredit.laufzeitMonate && rest > 0; m++) {
    const zins = rest * r;
    let tilgung = rate - zins;
    if (m === kredit.laufzeitMonate || tilgung > rest) tilgung = rest; // letzte Rate rundet die Restschuld auf 0
    const sonder = Math.min(sonderProMonat.get(m) || 0, rest - tilgung);
    rest = Math.max(0, rest - tilgung - sonder);
    out.push({ monat: m, zins: Math.round(zins * 100) / 100, tilgung: Math.round((tilgung + sonder) * 100) / 100, rate: Math.round((zins + tilgung) * 100) / 100, restschuld: Math.round(rest * 100) / 100 });
  }
  return out;
}

/** Sondertilgung erfassen (500er #264) — der Tilgungsplan rechnet sie ab dem
 * betreffenden Monat automatisch ein. */
export function addSondertilgung(id: string, betrag: number, datum: string) {
  return (db: DB) => {
    const k = kredite(db).find((x) => x.id === id);
    if (!k || !(betrag > 0) || !datum) return;
    if (!k.sondertilgungen) k.sondertilgungen = [];
    k.sondertilgungen.push({ datum, betrag });
  };
}

export function sondertilgungSumme(kredit: Kredit): number {
  return (kredit.sondertilgungen || []).reduce((s, x) => s + (x.betrag > 0 ? x.betrag : 0), 0);
}

/** Verstrichene volle Monate seit Kreditstart, gekappt auf die Laufzeit. */
export function verstricheneMonate(kredit: Kredit, heute = new Date()): number {
  const [y, m] = (kredit.startDatum || "").split("-").map(Number);
  if (!y || !m) return 0;
  const monate = (heute.getFullYear() - y) * 12 + (heute.getMonth() + 1 - m);
  return Math.max(0, Math.min(kredit.laufzeitMonate, monate));
}

/** Aktuelle Restschuld, rein aus dem Tilgungsplan zum heutigen Monat abgeleitet. */
export function restschuldAktuell(kredit: Kredit, heute = new Date()): number {
  const plan = tilgungsplan(kredit);
  const m = verstricheneMonate(kredit, heute);
  if (m === 0) return kredit.betrag;
  return plan[m - 1]?.restschuld ?? 0;
}

export function gesamtRestschuld(alle: Kredit[], heute = new Date()): number {
  return alle.filter((k) => !k.archiviert).reduce((s, k) => s + restschuldAktuell(k, heute), 0);
}

/** Gesamtzinskosten über die Laufzeit — aus dem Tilgungsplan summiert, damit
 * Sondertilgungen die Zinskosten korrekt senken. */
export function gesamtzinsen(kredit: Kredit): number {
  return Math.round(tilgungsplan(kredit).reduce((s, z) => s + z.zins, 0) * 100) / 100;
}

/** "YYYY-MM-DD" um `months` Monate verschieben, Tag-des-Monats geklemmt auf
 * den letzten gültigen Tag des Zielmonats (z. B. 31. Jan + 1 Monat → 28./29. Feb,
 * nicht 3. März). Genutzt für Fälligkeits-/Abo-Daten (Kalender-Brücke). */
export function addMonthsClamped(datum: string, months: number): string {
  const [y, m, d] = datum.split("-").map(Number);
  const idx = (m - 1) + months;
  const zielJahr = y + Math.floor(idx / 12);
  const zielMonat = ((idx % 12) + 12) % 12; // 0-basiert
  const letzterTag = new Date(zielJahr, zielMonat + 1, 0).getDate();
  const tag = Math.min(d, letzterTag);
  return `${zielJahr}-${String(zielMonat + 1).padStart(2, "0")}-${String(tag).padStart(2, "0")}`;
}

/** Fälligkeitsdatum der Rate Nr. `ratenNr` (1-basiert). */
export function faelligkeitsdatum(kredit: Kredit, ratenNr: number): string {
  return addMonthsClamped(kredit.startDatum, ratenNr - 1);
}
