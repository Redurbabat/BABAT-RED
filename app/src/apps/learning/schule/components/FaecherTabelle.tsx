import { useState, useMemo, type CSSProperties } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fachSchnitt, fachTrend, gradeColor } from "../services/SchuleService";
import { prognoseNaechste } from "../services/NotenAnalyse";
import type { Fach } from "../../../../database/schema";

/* ============================================================
 * 🏆 Fächer-Tabelle — Notion-artige Datenbankansicht über die Fächer:
 * sortierbarer Vergleich (Schnitt, Trend, Anzahl Noten, Prognose, Wunsch).
 * Ergänzt Board (FaecherBoard) und Noten-Tabelle. Nutzt fachSchnitt/fachTrend.
 * ============================================================ */

type Feld = "name" | "schnitt" | "noten" | "prognose";

const trendPfeil = (f: Fach) => {
  const t = fachTrend(f);
  if (!t) return { txt: "—", farbe: "var(--muted-c)" };
  if (t.richtung === "auf") return { txt: "▲", farbe: "#3fb950" };
  if (t.richtung === "ab") return { txt: "▼", farbe: "#b5675f" };
  return { txt: "▬", farbe: "#8fa5ae" };
};

export function FaecherTabelle() {
  const [db] = useDB();
  const [feld, setFeld] = useState<Feld>("schnitt");
  const [richtung, setRichtung] = useState<"auf" | "ab">("ab");

  const zeilen = useMemo(() => {
    const mit = db.faecher.filter((f) => f.noten.some((n) => !n.dispensiert));
    const faktor = richtung === "auf" ? 1 : -1;
    return [...mit].sort((a, b) => {
      let v = 0;
      if (feld === "name") v = a.name.localeCompare(b.name);
      else if (feld === "noten") v = a.noten.length - b.noten.length;
      else if (feld === "prognose") v = prognoseNaechste(a) - prognoseNaechste(b);
      else v = fachSchnitt(a) - fachSchnitt(b);
      return v * faktor;
    });
  }, [db.faecher, feld, richtung]);

  const sortieren = (f: Feld) => {
    if (f === feld) setRichtung((r) => (r === "auf" ? "ab" : "auf"));
    else { setFeld(f); setRichtung(f === "name" ? "auf" : "ab"); }
  };
  const pfeil = (f: Feld) => (f === feld ? (richtung === "auf" ? " ▲" : " ▼") : "");
  const ariaSort = (f: Feld): "ascending" | "descending" | "none" =>
    f === feld ? (richtung === "auf" ? "ascending" : "descending") : "none";

  const zelle: CSSProperties = { padding: "8px 10px", fontSize: 13 };
  const kopf: CSSProperties = { ...zelle, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none", textAlign: "left" };
  const sortKopf = (f: Feld, label: string, rechts = false) => (
    <th scope="col" aria-sort={ariaSort(f)} tabIndex={0} style={rechts ? { ...kopf, textAlign: "right" } : kopf}
      onClick={() => sortieren(f)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortieren(f); } }}
      title={`Nach ${label} sortieren`}>
      {label}{pfeil(f)}
    </th>
  );

  if (!zeilen.length) {
    return (
      <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 16, color: "var(--muted-c)" }}>
        🏆 Noch keine benoteten Fächer für den Vergleich.
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 12 }}>
      <strong style={{ fontSize: 15, display: "block", marginBottom: 8 }}>🏆 Fächer-Vergleich</strong>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
          <thead>
            <tr>
              {sortKopf("name", "Fach")}
              {sortKopf("schnitt", "Ø", true)}
              <th scope="col" style={{ ...kopf, cursor: "default", textAlign: "center" }}>Trend</th>
              {sortKopf("noten", "Noten", true)}
              {sortKopf("prognose", "Prognose", true)}
              <th scope="col" style={{ ...kopf, cursor: "default", textAlign: "right" }}>Wunsch</th>
            </tr>
          </thead>
          <tbody>
            {zeilen.map((f) => {
              const s = fachSchnitt(f);
              const tp = trendPfeil(f);
              return (
                <tr key={f.id} style={{ borderTop: "1px solid var(--border-c)" }}>
                  <td style={{ ...zelle, fontWeight: 600 }}>
                    <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: f.color, marginRight: 7 }} aria-hidden="true" />
                    {f.icon ? f.icon + " " : ""}{f.name}
                  </td>
                  <td style={{ ...zelle, textAlign: "right", fontWeight: 700, color: gradeColor(s) }}>{s.toFixed(2)}</td>
                  <td style={{ ...zelle, textAlign: "center", color: tp.farbe, fontWeight: 700 }}>{tp.txt}</td>
                  <td style={{ ...zelle, textAlign: "right", color: "var(--muted-c)" }}>{f.noten.length}</td>
                  <td style={{ ...zelle, textAlign: "right" }}>{prognoseNaechste(f).toFixed(1)}</td>
                  <td style={{ ...zelle, textAlign: "right", color: "var(--muted-c)" }}>{f.wunschnote || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
