import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Rezept } from "../../../../database/schema";
import { ladeCsvHerunter } from "../../../../utils/portabel";

/* ============================================================
 * 📋 Rezepte-Tabelle (Notion-artige Datenbank-Ansicht):
 * alle Rezepte sortierbar, filterbar nach Kategorie, Volltextsuche,
 * CSV-Export. Zeilen-Klick öffnet das Rezept-Detail. Rein abgeleitet.
 * ============================================================ */

type SortFeld = "name" | "kat" | "port" | "zeit";

export function RezepteTabelle({ rezepte, onOpen, onDelete }: {
  rezepte: Rezept[];
  onOpen: (r: Rezept) => void;
  onDelete: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const [katFilter, setKatFilter] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("name");
  const [asc, setAsc] = useState(true);

  const kategorien = useMemo(() => [...new Set(rezepte.map((r) => r.kat).filter(Boolean))].sort(), [rezepte]);

  const gefiltert = useMemo(() => {
    const suche = q.trim().toLowerCase();
    let r = rezepte.filter((x) =>
      (!katFilter || x.kat === katFilter) &&
      (!suche || `${x.name} ${x.kat} ${x.zutaten}`.toLowerCase().includes(suche)));
    const dir = asc ? 1 : -1;
    r = [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "port" || sortFeld === "zeit") v = (parseFloat(a[sortFeld]) || 0) - (parseFloat(b[sortFeld]) || 0);
      else v = String(a[sortFeld] ?? "").localeCompare(String(b[sortFeld] ?? ""));
      return v * dir;
    });
    return r;
  }, [rezepte, q, katFilter, sortFeld, asc]);

  const sortieren = (f: SortFeld) => { if (f === sortFeld) setAsc((a) => !a); else { setSortFeld(f); setAsc(true); } };
  const pfeil = (f: SortFeld) => (f === sortFeld ? (asc ? " ▲" : " ▼") : "");

  const exportCsv = () => ladeCsvHerunter(
    "red-rezepte.csv",
    ["Name", "Kategorie", "Portionen", "Zeit (min)", "Zutaten"],
    gefiltert.map((r) => [r.name, r.kat, r.port, r.zeit, (r.zutaten || "").replace(/\n/g, "; ")]),
  );

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700, userSelect: "none" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input placeholder="🔎 Suchen (Name, Zutat …)" aria-label="Rezepte durchsuchen" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
        {kategorien.length > 1 && (
          <select value={katFilter} onChange={(e) => setKatFilter(e.target.value)} aria-label="Nach Kategorie filtern" style={{ width: "auto" }}>
            <option value="">Alle Kategorien</option>
            {kategorien.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <span style={{ fontSize: 13, color: "var(--muted-c)" }} role="status">{gefiltert.length} Rezepte</span>
        <button className="wow-chip" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>
      <div className="wow-card" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k} onClick={() => sortieren("name")}>Name{pfeil("name")}</th>
              <th scope="col" style={k} onClick={() => sortieren("kat")}>Kategorie{pfeil("kat")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("port")}>Portionen{pfeil("port")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("zeit")}>Zeit{pfeil("zeit")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Aktion</th>
            </tr>
          </thead>
          <tbody>
            {gefiltert.map((r) => (
              <tr key={r.id} style={{ borderBottom: "1px solid var(--border-c)", cursor: "pointer" }}
                onClick={() => onOpen(r)} tabIndex={0} role="button" aria-label={`Rezept ${r.name} öffnen`}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(r); } }}>
                <td style={{ ...z, fontWeight: 550 }}>🍳 {r.name}</td>
                <td style={z}>{r.kat || "—"}</td>
                <td style={{ ...z, textAlign: "right", opacity: 0.8 }}>{r.port || "—"}</td>
                <td style={{ ...z, textAlign: "right", opacity: 0.8 }}>{r.zeit ? `${r.zeit} min` : "—"}</td>
                <td style={{ ...z, textAlign: "right" }}>
                  <button className="wow-chip" onClick={(e) => { e.stopPropagation(); onDelete(r.id); }} aria-label="Löschen" title="Löschen">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
