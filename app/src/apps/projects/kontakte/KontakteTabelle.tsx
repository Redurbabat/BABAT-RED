import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Kontakt } from "../../../database/schema";
import { ladeCsvHerunter } from "../../../utils/portabel";
import { fmtDate } from "../../../utils/date";

/* ============================================================
 * 📋 Kontakte-Tabelle (Notion-artige Datenbank-Ansicht):
 * alle Kontakte in EINER sortierbaren Tabelle — Spalten Name/
 * Telefon/E-Mail/Gruppe/Geburtstag, sortierbar je Spalte, Filter
 * nach Gruppe, Volltextsuche, CSV-Export. Rein abgeleitet aus den
 * übergebenen Kontakten — kein neuer Speicher, kein Schema.
 * ============================================================ */

type SortFeld = "name" | "tel" | "email" | "gruppe" | "geb";

export function KontakteTabelle({ kontakte, onDelete }: {
  kontakte: Kontakt[];
  onDelete: (k: Kontakt) => void;
}) {
  const [gruppeFilter, setGruppeFilter] = useState("");
  const [q, setQ] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("name");
  const [asc, setAsc] = useState(true);

  const gruppen = useMemo(
    () => [...new Set(kontakte.map((k) => k.gruppe || "Sonstige"))].sort((a, b) => a.localeCompare(b, "de")),
    [kontakte],
  );

  const gefiltert = useMemo(() => {
    const s = q.trim().toLowerCase();
    let r = kontakte;
    if (gruppeFilter) r = r.filter((k) => (k.gruppe || "Sonstige") === gruppeFilter);
    if (s) {
      r = r.filter(
        (k) =>
          k.name.toLowerCase().includes(s) ||
          k.tel.toLowerCase().includes(s) ||
          k.email.toLowerCase().includes(s) ||
          k.gruppe.toLowerCase().includes(s),
      );
    }
    const dir = asc ? 1 : -1;
    return [...r].sort((a, b) => String(a[sortFeld] ?? "").localeCompare(String(b[sortFeld] ?? ""), "de") * dir);
  }, [kontakte, gruppeFilter, q, sortFeld, asc]);

  const sortieren = (f: SortFeld) => { if (f === sortFeld) setAsc((a) => !a); else { setSortFeld(f); setAsc(true); } };
  const pfeil = (f: SortFeld) => (f === sortFeld ? (asc ? " ▲" : " ▼") : "");

  const exportCsv = () => ladeCsvHerunter(
    "red-kontakte.csv",
    ["Name", "Telefon", "E-Mail", "Gruppe", "Geburtstag", "Notiz"],
    gefiltert.map((k) => [k.name, k.tel, k.email, k.gruppe || "Sonstige", k.geb, k.notiz]),
  );

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700, userSelect: "none" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input placeholder="🔍 Suche (Name, Telefon, E-Mail …)" aria-label="Kontakte durchsuchen" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 200px", minWidth: 160 }} />
        {gruppen.length > 1 && (
          <select value={gruppeFilter} onChange={(e) => setGruppeFilter(e.target.value)} aria-label="Nach Gruppe filtern" style={{ width: "auto" }}>
            <option value="">Alle Gruppen</option>
            {gruppen.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        )}
        <span style={{ fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Kontakt{gefiltert.length === 1 ? "" : "e"}
        </span>
        <button className="wow-chip" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>
      <div className="wow-card" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k} onClick={() => sortieren("name")}>Name{pfeil("name")}</th>
              <th scope="col" style={k} onClick={() => sortieren("tel")}>Telefon{pfeil("tel")}</th>
              <th scope="col" style={k} onClick={() => sortieren("email")}>E-Mail{pfeil("email")}</th>
              <th scope="col" style={k} onClick={() => sortieren("gruppe")}>Gruppe{pfeil("gruppe")}</th>
              <th scope="col" style={k} onClick={() => sortieren("geb")}>Geburtstag{pfeil("geb")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Aktion</th>
            </tr>
          </thead>
          <tbody>
            {gefiltert.map((it) => (
              <tr key={it.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                <td style={{ ...z, fontWeight: 550 }}>
                  {it.ico ? <span style={{ marginRight: 6 }}>{it.ico}</span> : null}{it.name}
                </td>
                <td style={z}>{it.tel ? <a href={`tel:${it.tel}`}>{it.tel}</a> : <span style={{ opacity: 0.4 }}>—</span>}</td>
                <td style={z}>{it.email ? <a href={`mailto:${it.email}`}>{it.email}</a> : <span style={{ opacity: 0.4 }}>—</span>}</td>
                <td style={{ ...z, opacity: 0.8 }}>{it.gruppe || "Sonstige"}</td>
                <td style={{ ...z, opacity: 0.75 }}>{it.geb ? `🎂 ${fmtDate(it.geb)}` : "—"}</td>
                <td style={{ ...z, textAlign: "right", whiteSpace: "nowrap" }}>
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
