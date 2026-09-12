import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { FinanzEintrag } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";
import { ladeCsvHerunter } from "../../../../utils/portabel";

/* ============================================================
 * 📋 Buchungen-Tabelle (Notion-artige Datenbank-Ansicht):
 * alle Buchungen sortierbar (Datum/Kategorie/Typ/Betrag), filterbar nach
 * Typ & Kategorie, Volltextsuche, Berechnungs-Fußzeile (Einnahmen/Ausgaben/
 * Saldo der Auswahl), CSV-Export. Rein abgeleitet, kein Speicher.
 * ============================================================ */

type SortFeld = "date" | "kat" | "typ" | "betrag";

export function BuchungenTabelle() {
  const [db] = useDB();
  const [q, setQ] = useState("");
  const [typFilter, setTypFilter] = useState<"" | "ein" | "aus">("");
  const [katFilter, setKatFilter] = useState("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("date");
  const [asc, setAsc] = useState(false);
  const [gruppiert, setGruppiert] = useState(false); // Notion „Group by Kategorie"

  // Deps auf [db]: der Store mutiert eintraege in place — die Array-Referenz taugt
  // nicht als Dep. Zugriff deshalb IM Memo über db (lint-konform + nie stale).
  const kategorien = useMemo(() => [...new Set((db.finanzen?.eintraege || []).map((e) => e.kat).filter(Boolean))].sort(), [db]);

  const gefiltert = useMemo(() => {
    const suche = q.trim().toLowerCase();
    let r = (db.finanzen?.eintraege || []).filter((e) =>
      (!typFilter || e.typ === typFilter) &&
      (!katFilter || e.kat === katFilter) &&
      (!suche || `${e.kat} ${e.note} ${e.betrag}`.toLowerCase().includes(suche)));
    const dir = asc ? 1 : -1;
    r = [...r].sort((a, b) => {
      let v = 0;
      if (sortFeld === "betrag") v = a.betrag - b.betrag;
      else if (sortFeld === "typ") v = a.typ.localeCompare(b.typ);
      else if (sortFeld === "kat") v = (a.kat || "").localeCompare(b.kat || "");
      else v = (a.date || "").localeCompare(b.date || "");
      return v * dir;
    });
    return r;
  }, [db, q, typFilter, katFilter, sortFeld, asc]);

  const summe = useMemo(() => {
    const ein = gefiltert.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
    const aus = gefiltert.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);
    return { ein, aus, saldo: ein - aus };
  }, [gefiltert]);

  // Notion „Group by Kategorie" — Gruppen mit Zwischensumme, größte Ausgaben zuerst.
  const gruppen = useMemo(() => {
    if (!gruppiert) return null;
    const map = new Map<string, FinanzEintrag[]>();
    for (const e of gefiltert) {
      const key = e.kat || "—";
      (map.get(key) || map.set(key, []).get(key)!).push(e);
    }
    return [...map.entries()]
      .map(([kat, eintr]) => {
        const ein = eintr.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
        const aus = eintr.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);
        return { kat, eintr, ein, aus, saldo: ein - aus };
      })
      .sort((a, b) => b.aus - a.aus || b.ein - a.ein);
  }, [gefiltert, gruppiert]);

  const sortieren = (f: SortFeld) => { if (f === sortFeld) setAsc((a) => !a); else { setSortFeld(f); setAsc(f === "date" ? false : true); } };
  const pfeil = (f: SortFeld) => (f === sortFeld ? (asc ? " ▲" : " ▼") : "");

  const exportCsv = () => ladeCsvHerunter(
    "red-buchungen.csv",
    ["Datum", "Kategorie", "Typ", "Betrag", "Notiz"],
    gefiltert.map((e) => [e.date, e.kat, e.typ === "ein" ? "Einnahme" : "Ausgabe", String(e.betrag), (e.note || "").replace(/\n/g, " ")]),
  );

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700, userSelect: "none" };
  const chf = (n: number) => `${Math.round(n).toLocaleString("de-CH")} CHF`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input placeholder="🔎 Suchen (Kategorie, Notiz, Betrag …)" aria-label="Buchungen durchsuchen" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
        <select value={typFilter} onChange={(e) => setTypFilter(e.target.value as "" | "ein" | "aus")} aria-label="Nach Typ filtern" style={{ width: "auto" }}>
          <option value="">Alle</option>
          <option value="ein">Einnahmen</option>
          <option value="aus">Ausgaben</option>
        </select>
        {kategorien.length > 1 && (
          <select value={katFilter} onChange={(e) => setKatFilter(e.target.value)} aria-label="Nach Kategorie filtern" style={{ width: "auto" }}>
            <option value="">Alle Kategorien</option>
            {kategorien.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
        <span style={{ fontSize: 13, color: "var(--muted-c)" }} role="status">{gefiltert.length} Buchungen</span>
        <button className={`wow-chip${gruppiert ? " active" : ""}`} aria-pressed={gruppiert} onClick={() => setGruppiert((v) => !v)} title="Nach Kategorie gruppieren">🗂 Gruppieren</button>
        <button className="wow-chip" onClick={exportCsv} title="Als CSV exportieren">⬇ CSV</button>
      </div>
      <div className="wow-card" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k} onClick={() => sortieren("date")}>Datum{pfeil("date")}</th>
              <th scope="col" style={k} onClick={() => sortieren("kat")}>Kategorie{pfeil("kat")}</th>
              <th scope="col" style={k} onClick={() => sortieren("typ")}>Typ{pfeil("typ")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("betrag")}>Betrag{pfeil("betrag")}</th>
            </tr>
          </thead>
          <tbody>
            {gruppen
              ? gruppen.map((g) => (
                <Fragment key={g.kat}>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <td colSpan={3} style={{ ...z, fontWeight: 700 }}>🗂 {g.kat} <span style={{ opacity: 0.55, fontWeight: 400 }}>· {g.eintr.length}</span></td>
                    <td style={{ ...z, textAlign: "right", fontWeight: 700, whiteSpace: "nowrap", color: g.saldo >= 0 ? "#3fb950" : "var(--red-ink-schlecht)" }}>{chf(g.saldo)}</td>
                  </tr>
                  {g.eintr.map((e) => (
                    <tr key={e.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                      <td style={{ ...z, opacity: 0.8, whiteSpace: "nowrap", paddingLeft: 22 }}>{e.date ? fmtDate(e.date) : "—"}</td>
                      <td style={z}>{e.note || "—"}</td>
                      <td style={z}>{e.typ === "ein" ? "➕ Einnahme" : "➖ Ausgabe"}</td>
                      <td style={{ ...z, textAlign: "right", fontWeight: 600, color: e.typ === "ein" ? "#3fb950" : "var(--red-ink-schlecht)", whiteSpace: "nowrap" }}>
                        {e.typ === "ein" ? "+" : "−"}{chf(e.betrag)}
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))
              : gefiltert.map((e) => (
                <tr key={e.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                  <td style={{ ...z, opacity: 0.8, whiteSpace: "nowrap" }}>{e.date ? fmtDate(e.date) : "—"}</td>
                  <td style={z}>{e.kat || "—"}{e.note ? <span style={{ opacity: 0.5, fontSize: 11 }}> · {e.note}</span> : null}</td>
                  <td style={z}>{e.typ === "ein" ? "➕ Einnahme" : "➖ Ausgabe"}</td>
                  <td style={{ ...z, textAlign: "right", fontWeight: 600, color: e.typ === "ein" ? "#3fb950" : "var(--red-ink-schlecht)", whiteSpace: "nowrap" }}>
                    {e.typ === "ein" ? "+" : "−"}{chf(e.betrag)}
                  </td>
                </tr>
              ))}
            {!gefiltert.length && <tr><td colSpan={4} style={{ ...z, textAlign: "center", opacity: 0.6 }}>Keine Buchungen für diese Auswahl.</td></tr>}
          </tbody>
          {gefiltert.length > 0 && (
            <tfoot>
              <tr style={{ borderTop: "2px solid var(--border-c)", background: "rgba(255,255,255,0.03)" }}>
                <td style={{ ...z, fontWeight: 700 }} colSpan={2}>Σ {gefiltert.length} · Einnahmen {chf(summe.ein)} · Ausgaben {chf(summe.aus)}</td>
                <td style={{ ...z, textAlign: "right", fontWeight: 700 }} colSpan={2} title="Saldo der Auswahl">
                  Saldo <span style={{ color: summe.saldo >= 0 ? "#3fb950" : "var(--red-ink-schlecht)" }}>{chf(summe.saldo)}</span>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
