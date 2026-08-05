import { fmtDate } from "../../../../utils/date";
import type { DbFilter, DbGruppe, DbAnsichtState, DbOption, DbSpalte } from "./dbTypes";

/* ============================================================
 * 🗃 RED Datenbank — reine View-Engine (deterministisch, ohne React/DB).
 *
 * Filtern · Sortieren · Gruppieren · Formatieren · CSV. Generalisiert die
 * bisher 4× kopierte Tabellen-Logik (Inventar/Bücher/Kontakte/Ziele) zu
 * EINER getesteten Quelle. Jede Funktion arbeitet auf generischen Zeilen T
 * + Spalten-Deskriptoren — keine Kenntnis der konkreten DB.
 * ============================================================ */

/** Rohwert einer Zelle (abgeleitet über `wert` oder direkt über den key). */
export function zellRoh<T>(row: T, sp: DbSpalte<T>): unknown {
  return sp.wert ? sp.wert(row) : (row as Record<string, unknown>)[sp.key];
}

/** Passende Option für einen Wert (select/status). */
export function optionFuer<T>(sp: DbSpalte<T>, wert: unknown): DbOption | undefined {
  return sp.optionen?.find((o) => o.wert === String(wert ?? ""));
}

/** Anzeige-/Such-/CSV-Text einer Zelle — je Spaltentyp formatiert. */
export function zellText<T>(row: T, sp: DbSpalte<T>): string {
  const v = zellRoh(row, sp);
  if (v === null || v === undefined || v === "") return "";
  switch (sp.typ) {
    case "datum":
      return fmtDate(String(v));
    case "geld":
      return `${Number(v).toLocaleString("de-CH")} CHF`;
    case "checkbox":
      return v ? "Ja" : "Nein";
    case "tags":
      return Array.isArray(v) ? v.join(", ") : String(v);
    case "select":
    case "status":
      return optionFuer(sp, v)?.label ?? String(v);
    case "fortschritt":
      return `${Math.round(Number(v) || 0)}%`;
    case "rating":
      return "★".repeat(Math.max(0, Math.min(5, Math.round(Number(v) || 0))));
    default:
      return String(v);
  }
}

/** Vergleichs-/Sortierschlüssel einer Zelle (numerisch wo sinnvoll). */
export function sortWert<T>(row: T, sp: DbSpalte<T>): string | number {
  const v = zellRoh(row, sp);
  switch (sp.typ) {
    case "zahl":
    case "geld":
    case "fortschritt":
    case "rating":
      return Number(v) || 0;
    case "checkbox":
      return v ? 1 : 0;
    case "datum":
      // Leere Daten ans Ende (aufsteigend) — Muster ZieleTabelle.
      return String(v || "9999-12-31");
    case "select":
    case "status": {
      const idx = sp.optionen?.findIndex((o) => o.wert === String(v ?? "")) ?? -1;
      return idx < 0 ? 999 : idx;
    }
    case "tags":
      return Array.isArray(v) ? v.join(",").toLowerCase() : String(v ?? "").toLowerCase();
    default:
      return String(v ?? "").toLowerCase();
  }
}

/** Volltextsuche über alle sichtbaren Spalten. */
export function passtSuche<T>(row: T, spalten: DbSpalte<T>[], query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return spalten.some((sp) => zellText(row, sp).toLowerCase().includes(q));
}

/** Alle aktiven Filter (UND-verknüpft) auf eine Zeile anwenden. */
export function passtFilter<T>(row: T, spalten: DbSpalte<T>[], filter: DbFilter[]): boolean {
  return filter.every((f) => {
    if (!f.wert) return true;
    const sp = spalten.find((s) => s.key === f.spalte);
    if (!sp) return true;
    const v = zellRoh(row, sp);
    if (sp.typ === "checkbox") return String(!!v) === f.wert;
    if (sp.typ === "tags") return Array.isArray(v) && v.map(String).includes(f.wert);
    return String(v ?? "") === f.wert;
  });
}

/** Filter + Suche + Sortierung — die vollständige Zeilen-Pipeline. */
export function wendeAn<T>(rows: T[], spalten: DbSpalte<T>[], state: DbAnsichtState): T[] {
  let r = rows.filter(
    (row) => passtSuche(row, spalten, state.suche) && passtFilter(row, spalten, state.filter),
  );
  if (state.sort) {
    const sp = spalten.find((s) => s.key === state.sort!.spalte);
    if (sp) {
      const dir = state.sort.richtung === "asc" ? 1 : -1;
      r = [...r].sort((a, b) => {
        const va = sortWert(a, sp);
        const vb = sortWert(b, sp);
        const v =
          typeof va === "number" && typeof vb === "number"
            ? va - vb
            : String(va).localeCompare(String(vb));
        return v * dir;
      });
    }
  }
  return r;
}

/** Notion „Group by" — nach einer Spalte (null = keine Gruppierung). */
export function gruppiere<T>(rows: T[], sp: DbSpalte<T> | undefined): DbGruppe<T>[] | null {
  if (!sp) return null;
  const map = new Map<string, DbGruppe<T>>();
  for (const row of rows) {
    const raw = zellRoh(row, sp);
    const keys =
      sp.typ === "tags" && Array.isArray(raw)
        ? raw.length
          ? raw.map(String)
          : [""]
        : [String(raw ?? "")];
    for (const k of keys) {
      const opt = optionFuer(sp, k);
      const label = k === "" ? "— Ohne" : opt?.label ?? k;
      const g = map.get(k) ?? { key: k, label, farbe: opt?.farbe, zeilen: [] };
      g.zeilen.push(row);
      map.set(k, g);
    }
  }
  const arr = [...map.values()];
  if (sp.optionen) {
    const order = new Map(sp.optionen.map((o, i) => [o.wert, i]));
    arr.sort(
      (a, b) => (order.get(a.key) ?? 998) - (order.get(b.key) ?? 998) || a.label.localeCompare(b.label),
    );
  } else {
    arr.sort((a, b) => (a.key === "" ? 1 : b.key === "" ? -1 : a.label.localeCompare(b.label)));
  }
  return arr;
}

/** Spalten, nach denen sinnvoll gefiltert/gruppiert werden kann. */
export function filterbareSpalten<T>(spalten: DbSpalte<T>[]): DbSpalte<T>[] {
  return spalten.filter(
    (s) => s.typ === "select" || s.typ === "status" || s.typ === "checkbox" || s.typ === "tags",
  );
}

/** Status-/Select-Spalten (Board-Achsen). */
export function statusSpalten<T>(spalten: DbSpalte<T>[]): DbSpalte<T>[] {
  return spalten.filter((s) => s.typ === "status" || s.typ === "select");
}

/** Datums-Spalten (Kalender-Achsen). */
export function datumSpalten<T>(spalten: DbSpalte<T>[]): DbSpalte<T>[] {
  return spalten.filter((s) => s.typ === "datum");
}

/** CSV-Kopfzeile aus den sichtbaren Spalten. */
export function csvKopf<T>(spalten: DbSpalte<T>[]): string[] {
  return spalten.filter((s) => s.tabelle !== false).map((s) => s.label);
}

/** CSV-Datenzeilen (formatierte Zell-Texte). */
export function csvZeilen<T>(rows: T[], spalten: DbSpalte<T>[]): string[][] {
  const cols = spalten.filter((s) => s.tabelle !== false);
  return rows.map((row) => cols.map((sp) => zellText(row, sp)));
}

/** Werte-Verteilung einer Spalte (für Filter-Dropdown-Optionen ohne feste optionen). */
export function werteVon<T>(rows: T[], sp: DbSpalte<T>): string[] {
  const set = new Set<string>();
  for (const row of rows) {
    const raw = zellRoh(row, sp);
    if (sp.typ === "tags" && Array.isArray(raw)) raw.forEach((t) => set.add(String(t)));
    else if (raw !== null && raw !== undefined && raw !== "") set.add(String(raw));
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}
