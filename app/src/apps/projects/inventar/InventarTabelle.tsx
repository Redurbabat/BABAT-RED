import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { InventarItem } from "../../../database/schema";
import { ladeCsvHerunter } from "../../../utils/portabel";
import { garantieStatus } from "./services/InventarService";

/* ============================================================
 * 📋 Inventar-Tabelle (Notion-artige Datenbank-Ansicht):
 * alle Gegenstände in EINER sortierbaren Tabelle — Filter nach
 * Kategorie, gewichteter Wert-Summe der Auswahl, CSV-Export.
 * Rein abgeleitet aus den übergebenen Items, kein Speicher.
 * ============================================================ */

type SortFeld = "name" | "kategorie" | "ort" | "wert" | "gekauft" | "garantie";

const STATUS_KURZ: Record<ReturnType<typeof garantieStatus>, string> = {
  aktiv: "🟢 aktiv", "laeuft-ab": "🟡 läuft ab", abgelaufen: "🔴 abgelaufen", ohne: "—",
};

export function InventarTabelle({ items, onEdit, onDelete }: {
  items: InventarItem[];
  onEdit: (it: InventarItem) => void;
  onDelete: (it: InventarItem) => void;
}) {
  const [katFilter, setKatFilter] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("name");
  const [asc, setAsc] = useState(true);

  const kategorien = useMemo(() => [...new Set(items.map((i) => i.kategorie).filter(Boolean))].sort(), [items]);

  const gefiltert = useMemo(() => {
    let r = katFilter ? items.filter((i) => i.kategorie === katFilter) : items;
    const dir = asc ? 1 : -1;
    r = [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "wert") v = (a.wert || 0) - (b.wert || 0);
      else if (sortFeld === "garantie") v = garantieStatus(a).localeCompare(garantieStatus(b));
      else v = String(a[sortFeld] ?? "").localeCompare(String(b[sortFeld] ?? ""));
      return v * dir;
    });
    return r;
  }, [items, katFilter, sortFeld, asc]);

  const summe = gefiltert.reduce((s, i) => s + (i.wert || 0), 0);

  const sortieren = (f: SortFeld) => { if (f === sortFeld) setAsc((a) => !a); else { setSortFeld(f); setAsc(f !== "wert"); } };
  const pfeil = (f: SortFeld) => (f === sortFeld ? (asc ? " ▲" : " ▼") : "");

  const exportCsv = () => ladeCsvHerunter(
    "red-inventar.csv",
    ["Name", "Kategorie", "Ort", "Wert CHF", "Gekauft", "Garantie bis", "Status", "Seriennummer"],
    gefiltert.map((i) => [i.name, i.kategorie, i.ort, i.wert || 0, i.gekauft, i.garantieBis, garantieStatus(i), i.seriennummer]),
  );

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700, userSelect: "none" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {kategorien.length > 1 && (
          <select value={katFilter} onChange={(e) => setKatFilter(e.target.value)} aria-label="Nach Kategorie filtern" style={{ width: "auto" }}>
            <option value="">Alle Kategorien</option>
            {kategorien.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Dinge · <strong style={{ color: "var(--text-c)" }}>{summe.toLocaleString("de-CH")} CHF</strong>
        </span>
        <button className="wow-chip" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>
      <div className="wow-card" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k} onClick={() => sortieren("name")}>Name{pfeil("name")}</th>
              <th scope="col" style={k} onClick={() => sortieren("kategorie")}>Kategorie{pfeil("kategorie")}</th>
              <th scope="col" style={k} onClick={() => sortieren("ort")}>Ort{pfeil("ort")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("wert")}>Wert{pfeil("wert")}</th>
              <th scope="col" style={k} onClick={() => sortieren("gekauft")}>Gekauft{pfeil("gekauft")}</th>
              <th scope="col" style={k} onClick={() => sortieren("garantie")}>Garantie{pfeil("garantie")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Aktion</th>
            </tr>
          </thead>
          <tbody>
            {gefiltert.map((it) => (
              <tr key={it.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                <td style={{ ...z, fontWeight: 550 }}>{it.name}</td>
                <td style={z}>{it.kategorie}</td>
                <td style={{ ...z, opacity: 0.75 }}>{it.ort || "—"}</td>
                <td style={{ ...z, textAlign: "right", opacity: 0.85 }}>{it.wert ? `${it.wert.toLocaleString("de-CH")}` : "—"}</td>
                <td style={{ ...z, opacity: 0.7 }}>{it.gekauft || "—"}</td>
                <td style={{ ...z, fontSize: 12 }}>{STATUS_KURZ[garantieStatus(it)]}{it.garantieBis ? <span style={{ opacity: 0.6 }}> · {it.garantieBis}</span> : null}</td>
                <td style={{ ...z, textAlign: "right", whiteSpace: "nowrap" }}>
                  <button className="wow-chip" onClick={() => onEdit(it)} aria-label="Bearbeiten" title="Bearbeiten">✏️</button>{" "}
                  <button className="wow-chip" onClick={() => onDelete(it)} aria-label="Löschen" title="Löschen">🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
