import type { DB, FinKonto, FinKontoTyp } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export const KONTO_ICONS: Record<FinKontoTyp, string> = {
  giro: "🏦",
  spar: "🐷",
  tagesgeld: "💰",
  kreditkarte: "💳",
  bar: "💵",
  wallet: "👛",
};

export const KONTO_LABELS: Record<FinKontoTyp, string> = {
  giro: "Girokonto",
  spar: "Sparkonto",
  tagesgeld: "Tagesgeld",
  kreditkarte: "Kreditkarte",
  bar: "Bargeld",
  wallet: "Wallet",
};

export function konten(db: DB): FinKonto[] {
  return db.finanzen.konten || [];
}

export function addKonto(name: string, typ: FinKontoTyp, startsaldo: number, waehrung = "CHF") {
  return (db: DB) => {
    if (!db.finanzen.konten) db.finanzen.konten = [];
    db.finanzen.konten.push({ id: uid(), name, typ, startsaldo, waehrung });
  };
}

export function updateKonto(id: string, patch: Partial<Pick<FinKonto, "name" | "typ" | "startsaldo" | "waehrung">>) {
  return (db: DB) => {
    const k = konten(db).find((x) => x.id === id);
    if (k) Object.assign(k, patch);
  };
}

export function toggleArchiviert(id: string) {
  return (db: DB) => {
    const k = konten(db).find((x) => x.id === id);
    if (k) k.archiviert = !k.archiviert;
  };
}

/** Löscht das Konto, aber NIE die Buchungen — sie werden konto-los statt
 * verloren zu gehen (Finance-Regel: Geld-Daten dürfen nicht verschwinden). */
export function deleteKonto(id: string) {
  return (db: DB) => {
    db.finanzen.konten = konten(db).filter((k) => k.id !== id);
    db.finanzen.eintraege.forEach((e) => {
      if (e.kontoId === id) e.kontoId = undefined;
    });
  };
}

/** Konto-Umbuchung (500er #257): EIN Vorgang, der als Buchungs-PAAR mit
 * quelle "umbuchung" gespeichert wird (Abgang + Eingang). Die Salden je Konto
 * stimmen dadurch automatisch; computeTotals/kategorienAnalyse blenden
 * quelle "umbuchung" aus — eine Umbuchung ist weder Einnahme noch Ausgabe. */
export function umbuchen(vonId: string, zuId: string, betrag: number, datum?: string) {
  return (db: DB) => {
    const von = konten(db).find((k) => k.id === vonId);
    const zu = konten(db).find((k) => k.id === zuId);
    if (!von || !zu || von.id === zu.id || !(betrag > 0)) return;
    const date = datum || iso(new Date());
    const note = `Umbuchung ${von.name} → ${zu.name}`;
    db.finanzen.eintraege.push(
      { id: uid(), betrag, typ: "aus", kat: "Umbuchung", date, note, quelle: "umbuchung", kontoId: von.id },
      { id: uid(), betrag, typ: "ein", kat: "Umbuchung", date, note, quelle: "umbuchung", kontoId: zu.id },
    );
  };
}

export interface KontoSaldo {
  konto: FinKonto;
  saldo: number;
}

/** Saldo je Konto = Startsaldo + Summe der zugeordneten Buchungen (Einnahme +, Ausgabe -). */
export function saldenJeKonto(db: DB): KontoSaldo[] {
  return konten(db).map((konto) => {
    const bewegung = db.finanzen.eintraege
      .filter((e) => e.kontoId === konto.id)
      .reduce((s, e) => s + (e.typ === "ein" ? e.betrag : -e.betrag), 0);
    return { konto, saldo: konto.startsaldo + bewegung };
  });
}

/** Summe aller nicht-archivierten Konten-Salden — Baustein für Vermögensübersicht. */
export function liquiditaet(db: DB): number {
  return saldenJeKonto(db)
    .filter((k) => !k.konto.archiviert)
    .reduce((s, k) => s + k.saldo, 0);
}

/** Buchungen ohne Konto-Zuordnung — Hinweis für den Nutzer, dass die
 * Konten-Salden unvollständig sein könnten. */
export function eintraegeOhneKonto(db: DB): number {
  return db.finanzen.eintraege.filter((e) => !e.kontoId).length;
}
