import type { CSSProperties } from "react";
import { Fragment, useMemo, useState } from "react";
import type { Ziel } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import { ladeCsvHerunter } from "../../../../utils/portabel";

/* ============================================================
 * ▦ Ziele-Tabelle (Notion-artige Datenbank-Ansicht):
 * ALLE aktiven Ziele in EINER Tabelle — sortierbar nach jeder
 * Spalte, filterbar nach Kategorie/Status, gruppierbar nach
 * Kategorie (Notion „Group by"), CSV-Export der Auswahl.
 * Rein abgeleitet aus db.ziele — kein neuer Speicher, kein
 * Schema-Feld, keine Ziele-Mutation, keine geteilten Dateien.
 * ============================================================ */

const GOLD = "#c9a76a";
const STAHL = "#8fa5ae";
const GRUEN = "#3fb950";

type ZielStatus = "offen" | "arbeit" | "erledigt";
type SortFeld = "titel" | "kat" | "pct" | "frist" | "status";
type SortRichtung = "asc" | "desc";
type Gruppierung = "keine" | "kat";

const STATUS_META: Record<ZielStatus, { label: string; farbe: string }> = {
  offen: { label: "Offen", farbe: STAHL },
  arbeit: { label: "In Arbeit", farbe: GOLD },
  erledigt: { label: "Erledigt", farbe: GRUEN },
};
const STATUS_RANG: Record<ZielStatus, number> = { offen: 0, arbeit: 1, erledigt: 2 };

const OHNE_KAT = "— Ohne Kategorie";
const SPALTEN = 5;
const kappen = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

function zielStatus(z: Ziel): ZielStatus {
  const pct = Math.min(100, z.pct || 0);
  if (z.done || pct >= 100) return "erledigt";
  if (pct > 0) return "arbeit";
  return "offen";
}

interface Zeile {
  id: string;
  txt: string;
  kat: string;
  katLabel: string;
  pct: number;
  frist: string; // ISO oder ""
  status: ZielStatus;
  warum: string;
  ziel: Ziel;
}

export function ZieleTabelle() {
  const [db] = useDB();

  const [katFilter, setKatFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | ZielStatus>("");
  const [sortFeld, setSortFeld] = useState<SortFeld>("frist");
  const [sortRichtung, setSortRichtung] = useState<SortRichtung>("asc");
  const [gruppierung, setGruppierung] = useState<Gruppierung>("keine");
  const [offen, setOffen] = useState<string>("");

  // Abhängig von `db` (NICHT db.ziele): der Store klont nur die oberste
  // Ebene, verschachtelte Arrays behalten ihre Referenz (RED-500-Lehre).
  const alleZeilen: Zeile[] = useMemo(() => {
    return db.ziele
      .filter((z) => !z.archiviert)
      .map((z) => ({
        id: z.id,
        txt: z.txt,
        kat: z.kat,
        katLabel: z.kat || OHNE_KAT,
        pct: Math.min(100, z.pct || 0),
        frist: z.frist ?? "",
        status: zielStatus(z),
        warum: z.warum ?? "",
        ziel: z,
      }));
  }, [db]);

  const kategorien = useMemo(
    () => [...new Set(alleZeilen.map((z) => z.kat).filter(Boolean))].sort(),
    [alleZeilen],
  );

  const gefiltert = useMemo(() => {
    let r = alleZeilen;
    if (katFilter) r = r.filter((z) => (katFilter === "__ohne" ? !z.kat : z.kat === katFilter));
    if (statusFilter) r = r.filter((z) => z.status === statusFilter);
    const richtung = sortRichtung === "asc" ? 1 : -1;
    const fristKey = (z: Zeile) => z.frist || "9999-12-31"; // ohne Frist ans Ende
    return [...r].sort((a, b) => {
      let v = 0;
      switch (sortFeld) {
        case "titel": v = a.txt.localeCompare(b.txt); break;
        case "kat": v = a.katLabel.localeCompare(b.katLabel); break;
        case "pct": v = a.pct - b.pct; break;
        case "status": v = STATUS_RANG[a.status] - STATUS_RANG[b.status]; break;
        default: v = fristKey(a).localeCompare(fristKey(b));
      }
      return v * richtung;
    });
  }, [alleZeilen, katFilter, statusFilter, sortFeld, sortRichtung]);

  // Notion „Group by": nach Kategorie.
  const gruppen = useMemo(() => {
    if (gruppierung === "keine") return null;
    const map = new Map<string, { label: string; zeilen: Zeile[] }>();
    for (const z of gefiltert) {
      const g = map.get(z.katLabel) ?? { label: z.katLabel, zeilen: [] };
      g.zeilen.push(z);
      map.set(z.katLabel, g);
    }
    return [...map.entries()]
      .map(([schluessel, g]) => ({ schluessel, ...g }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [gefiltert, gruppierung]);

  const sortieren = (feld: SortFeld) => {
    if (feld === sortFeld) setSortRichtung((r) => (r === "asc" ? "desc" : "asc"));
    else { setSortFeld(feld); setSortRichtung(feld === "pct" ? "desc" : "asc"); }
  };
  const pfeil = (feld: SortFeld) => (feld === sortFeld ? (sortRichtung === "asc" ? " ▲" : " ▼") : "");

  const exportCsv = () => {
    ladeCsvHerunter(
      "red-ziele.csv",
      ["Ziel", "Kategorie", "Fortschritt %", "Zieldatum", "Status"],
      gefiltert.map((z) => [
        z.txt,
        z.kat,
        z.pct,
        z.frist ? fmtDate(z.frist) : "",
        STATUS_META[z.status].label,
      ]),
    );
  };

  const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13, verticalAlign: "top" };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none", textAlign: "left" };
  const labelStil: CSSProperties = { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)" };

  const statusZelle = (z: Zeile) => {
    const m = STATUS_META[z.status];
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: m.farbe, flex: "none" }} />
        <span style={{ color: m.farbe, fontWeight: 600 }}>{m.label}</span>
      </span>
    );
  };

  const fristZelle = (z: Zeile) => {
    if (!z.frist) return <span style={{ opacity: 0.4 }}>—</span>;
    const daysLeft = Math.round((new Date(z.frist).getTime() - Date.now()) / 86400000);
    const ueberfaellig = daysLeft < 0 && z.status !== "erledigt";
    return <span style={{ color: ueberfaellig ? GOLD : undefined, fontWeight: ueberfaellig ? 700 : 400, opacity: ueberfaellig ? 1 : 0.8 }}>{fmtDate(z.frist)}</span>;
  };

  const pctZelle = (z: Zeile) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" }}>
      <span aria-hidden="true" style={{ width: 54, background: "var(--border-c, #e5e4e7)", borderRadius: 99, height: 7, flex: "none", overflow: "hidden" }}>
        <span style={{ display: "block", background: z.pct >= 100 ? GRUEN : GOLD, width: `${z.pct}%`, height: 7 }} />
      </span>
      <span style={{ fontWeight: 600, minWidth: 34 }}>{z.pct}%</span>
    </span>
  );

  const datenZeile = (z: Zeile, gruppe = "") => {
    const rk = `${gruppe}:${z.id}`;
    const auf = offen === rk;
    return (
      <Fragment key={rk}>
        <tr
          onClick={() => setOffen(auf ? "" : rk)}
          style={{ borderBottom: "1px solid var(--border-c)", cursor: "pointer", background: auf ? "rgba(201,167,106,0.06)" : undefined }}
        >
          <td style={{ ...zelleStil, fontWeight: 600, maxWidth: 260 }}>{z.status === "erledigt" ? "🏆 " : ""}{kappen(z.txt, 76)}</td>
          <td style={zelleStil}>{z.kat ? <span style={{ background: GOLD, color: "#1a1613", borderRadius: 6, padding: "1px 6px", fontSize: 11, fontWeight: 600 }}>{z.kat}</span> : <span style={{ opacity: 0.4 }}>—</span>}</td>
          <td style={zelleStil}>{pctZelle(z)}</td>
          <td style={zelleStil}>{fristZelle(z)}</td>
          <td style={zelleStil}>{statusZelle(z)}</td>
        </tr>
        {auf && (
          <tr style={{ borderBottom: "1px solid var(--border-c)", background: "var(--panel-2)" }}>
            <td colSpan={SPALTEN} style={{ padding: "12px 14px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div>
                  <span style={labelStil}>Ziel</span>
                  <div style={{ fontWeight: 600, whiteSpace: "pre-wrap" }}>{z.txt}</div>
                </div>
                {z.warum && (
                  <div>
                    <span style={labelStil}>Warum</span>
                    <div style={{ fontStyle: "italic", whiteSpace: "pre-wrap" }}>💜 {z.warum}</div>
                  </div>
                )}
                <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", fontSize: 12, opacity: 0.9 }}>
                  <span>Kategorie: {z.kat || "—"}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>Fortschritt: {pctZelle(z)}</span>
                  <span>Zieldatum: {z.frist ? fmtDate(z.frist) : "—"}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>Status: {statusZelle(z)}</span>
                </div>
                {(z.ziel.milestones ?? []).length > 0 && (
                  <div>
                    <span style={labelStil}>Meilensteine</span>
                    <div style={{ marginTop: 2 }}>
                      {(z.ziel.milestones ?? []).map((m, i) => (
                        <div key={i} style={{ fontSize: 13, opacity: m.done ? 0.55 : 1, textDecoration: m.done ? "line-through" : "none" }}>
                          {m.done ? "✅" : "▫️"} {m.txt}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </td>
          </tr>
        )}
      </Fragment>
    );
  };

  if (!alleZeilen.length) {
    return (
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "28px 16px", textAlign: "center", color: "var(--muted-c)" }}>
        Noch keine aktiven Ziele. Lege oben ein Ziel an — es erscheint dann hier als durchsuchbare Tabelle.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-e2e="ziele-tabelle">
      {/* Datenbank-Kopf: Filter, Gruppierung, CSV (Notion-artig) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {kategorien.length > 0 && (
          <select value={katFilter} onChange={(e) => setKatFilter(e.target.value)} aria-label="Nach Kategorie filtern" style={{ width: "auto" }}>
            <option value="">Alle Kategorien</option>
            {kategorien.map((k) => <option key={k} value={k}>{k}</option>)}
            {alleZeilen.some((z) => !z.kat) && <option value="__ohne">{OHNE_KAT}</option>}
          </select>
        )}
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "" | ZielStatus)} aria-label="Nach Status filtern" style={{ width: "auto" }}>
          <option value="">Alle Status</option>
          <option value="offen">Offen</option>
          <option value="arbeit">In Arbeit</option>
          <option value="erledigt">Erledigt</option>
        </select>
        <div style={{ display: "flex", gap: 4 }} role="group" aria-label="Gruppierung">
          <button className={gruppierung === "keine" ? "" : "ghost"} aria-pressed={gruppierung === "keine"} onClick={() => setGruppierung("keine")} title="Keine Gruppierung">▤ Liste</button>
          <button className={gruppierung === "kat" ? "" : "ghost"} aria-pressed={gruppierung === "kat"} onClick={() => setGruppierung("kat")} title="Nach Kategorie gruppieren">Nach Kategorie</button>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gefiltert.length} Ziel{gefiltert.length === 1 ? "" : "e"}
        </span>
        <button className="ghost" onClick={exportCsv} title="Aktuelle Auswahl als CSV exportieren">⬇ CSV</button>
      </div>

      {/* Tabelle */}
      <div className="panel" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={kopfStil} onClick={() => sortieren("titel")}>Ziel{pfeil("titel")}</th>
              <th scope="col" style={kopfStil} onClick={() => sortieren("kat")}>Kategorie{pfeil("kat")}</th>
              <th scope="col" style={kopfStil} onClick={() => sortieren("pct")}>Fortschritt{pfeil("pct")}</th>
              <th scope="col" style={kopfStil} onClick={() => sortieren("frist")}>Zieldatum{pfeil("frist")}</th>
              <th scope="col" style={kopfStil} onClick={() => sortieren("status")}>Status{pfeil("status")}</th>
            </tr>
          </thead>
          <tbody>
            {gruppen
              ? gruppen.map((g) => (
                <Fragment key={g.schluessel}>
                  <tr style={{ background: "rgba(255,255,255,0.03)" }}>
                    <td colSpan={SPALTEN} style={{ ...zelleStil, fontWeight: 700 }}>
                      <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: GOLD, marginRight: 8 }} />
                      {g.label} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {g.zeilen.length} Ziel{g.zeilen.length === 1 ? "" : "e"}</span>
                    </td>
                  </tr>
                  {g.zeilen.map((z) => datenZeile(z, g.schluessel))}
                </Fragment>
              ))
              : gefiltert.map((z) => datenZeile(z))}
            {gefiltert.length === 0 && (
              <tr>
                <td colSpan={SPALTEN} style={{ ...zelleStil, textAlign: "center", color: "var(--muted-c)", padding: "20px 0" }} role="status">
                  Keine Ziele für diese Auswahl.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
