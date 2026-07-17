import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import type { Buch } from "../../../database/schema";
import { ladeCsvHerunter } from "../../../utils/portabel";
import { fmtDate } from "../../../utils/date";

/* ============================================================
 * 📋 Bücher-Tabelle (Notion-artige Datenbank-Ansicht):
 * alle Bücher in EINER sortierbaren Tabelle — Spalten Titel/Autor/
 * Status/Bewertung/Seiten/Datum, sortierbar je Spalte, Filter nach
 * Status, optionale Gruppierung nach Status (Notion „Group by") und
 * CSV-Export. Rein abgeleitet aus den übergebenen Büchern — kein
 * neuer Speicher, kein Schema (ein „Genre"-Feld existiert nicht).
 * ============================================================ */

type SortFeld = "titel" | "autor" | "status" | "bew" | "seiten" | "date";

const STATUS_LABEL: Record<Buch["status"], string> = {
  liste: "📋 Leseliste", lesen: "📖 Lese gerade", gelesen: "✅ Gelesen",
};
const STATUS_ORDER: Buch["status"][] = ["lesen", "gelesen", "liste"];
const STATUS_RANG: Record<Buch["status"], number> = { lesen: 0, gelesen: 1, liste: 2 };

export function BuecherTabelle({ buecher, onStatusChange, onDelete }: {
  buecher: Buch[];
  onStatusChange: (id: string, status: Buch["status"]) => void;
  onDelete: (id: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<"" | Buch["status"]>("");
  const [q, setQ] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("titel");
  const [asc, setAsc] = useState(true);
  const [gruppiert, setGruppiert] = useState(false);

  const gefiltert = useMemo(() => {
    const s = q.trim().toLowerCase();
    let r = buecher;
    if (statusFilter) r = r.filter((b) => b.status === statusFilter);
    if (s) r = r.filter((b) => b.titel.toLowerCase().includes(s) || b.autor.toLowerCase().includes(s));
    const dir = asc ? 1 : -1;
    return [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "bew") v = a.bew - b.bew;
      else if (sortFeld === "seiten") v = a.seiten - b.seiten;
      else if (sortFeld === "status") v = STATUS_RANG[a.status] - STATUS_RANG[b.status];
      else v = String(a[sortFeld] ?? "").localeCompare(String(b[sortFeld] ?? ""), "de");
      return v * dir;
    });
  }, [buecher, statusFilter, q, sortFeld, asc]);

  // Gruppierung nach Status (Notion „Group by")
  const gruppen = useMemo(() => {
    if (!gruppiert) return null;
    return STATUS_ORDER
      .map((st) => ({ status: st, items: gefiltert.filter((b) => b.status === st) }))
      .filter((g) => g.items.length > 0);
  }, [gefiltert, gruppiert]);

  const sortieren = (f: SortFeld) => { if (f === sortFeld) setAsc((a) => !a); else { setSortFeld(f); setAsc(f !== "bew" && f !== "seiten" && f !== "date"); } };
  const pfeil = (f: SortFeld) => (f === sortFeld ? (asc ? " ▲" : " ▼") : "");

  const exportCsv = () => ladeCsvHerunter(
    "red-buecher.csv",
    ["Titel", "Autor", "Status", "Bewertung", "Seiten", "Datum", "Notiz"],
    gefiltert.map((b) => [b.titel, b.autor, STATUS_LABEL[b.status].replace(/^\S+\s/, ""), b.bew || 0, b.seiten || 0, b.date, b.notiz]),
  );

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700, userSelect: "none" };

  const sterne = (b: Buch) => (b.bew > 0 ? <span style={{ color: "#c9a76a" }}>{"⭐".repeat(b.bew)}</span> : <span style={{ opacity: 0.4 }}>—</span>);

  const zeile = (b: Buch, imGruppe: boolean) => (
    <tr key={b.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
      <td style={{ ...z, fontWeight: 550 }}>{b.titel}</td>
      <td style={{ ...z, opacity: 0.8 }}>{b.autor || "—"}</td>
      {!imGruppe && (
        <td style={z}>
          <select value={b.status} onChange={(e) => onStatusChange(b.id, e.target.value as Buch["status"])} aria-label="Status" style={{ width: "auto", fontSize: 12 }}>
            <option value="liste">📋 Leseliste</option>
            <option value="lesen">📖 Lese gerade</option>
            <option value="gelesen">✅ Gelesen</option>
          </select>
        </td>
      )}
      <td style={z}>{sterne(b)}</td>
      <td style={{ ...z, textAlign: "right", opacity: 0.75 }}>{b.seiten ? `${b.seiten}` : "—"}</td>
      <td style={{ ...z, opacity: 0.7 }}>{b.date ? fmtDate(b.date) : "—"}</td>
      <td style={{ ...z, textAlign: "right", whiteSpace: "nowrap" }}>
        <button className="wow-chip" onClick={() => onDelete(b.id)} aria-label="Löschen" title="Löschen">🗑</button>
      </td>
    </tr>
  );

  const spalten = gruppiert ? 6 : 7; // ohne/mit Status-Spalte

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input placeholder="🔍 Suche (Titel, Autor)" aria-label="Bücher durchsuchen" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 200px", minWidth: 160 }} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "" | Buch["status"])} aria-label="Nach Status filtern" style={{ width: "auto" }}>
          <option value="">Alle Status</option>
          {STATUS_ORDER.map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
        </select>
        <button className={gruppiert ? "" : "ghost"} aria-pressed={gruppiert} onClick={() => setGruppiert((g) => !g)} title="Nach Status gruppieren">
          {gruppiert ? "▦ Gruppiert" : "▤ Gruppieren"}
        </button>
        <span style={{ fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} {gefiltert.length === 1 ? "Buch" : "Bücher"}
        </span>
        <button className="wow-chip" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>
      <div className="wow-card" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k} onClick={() => sortieren("titel")}>Titel{pfeil("titel")}</th>
              <th scope="col" style={k} onClick={() => sortieren("autor")}>Autor{pfeil("autor")}</th>
              {!gruppiert && <th scope="col" style={k} onClick={() => sortieren("status")}>Status{pfeil("status")}</th>}
              <th scope="col" style={k} onClick={() => sortieren("bew")}>Bewertung{pfeil("bew")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("seiten")}>Seiten{pfeil("seiten")}</th>
              <th scope="col" style={k} onClick={() => sortieren("date")}>Datum{pfeil("date")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Aktion</th>
            </tr>
          </thead>
          <tbody>
            {gruppiert && gruppen
              ? gruppen.map((g) => (
                <Fragment key={g.status}>
                  <tr style={{ background: "rgba(201,167,106,0.08)" }}>
                    <td colSpan={spalten} style={{ ...z, fontWeight: 700 }}>
                      {STATUS_LABEL[g.status]} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.items.length} {g.items.length === 1 ? "Buch" : "Bücher"}</span>
                    </td>
                  </tr>
                  {g.items.map((b) => zeile(b, true))}
                </Fragment>
              ))
              : gefiltert.map((b) => zeile(b, false))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
