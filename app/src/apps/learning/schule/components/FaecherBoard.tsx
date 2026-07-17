import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { Fach } from "../../../../database/schema";
import { fachSchnitt, fachTrend, gradeColor, neededGrade } from "../services/SchuleService";

/* ============================================================
 * 📊 Fächer-Board (Notion-„Board / Group by status"):
 * gruppiert alle Fächer nach ihrem gewichteten Schnitt in Qualitäts-Spalten
 * (Gefährdet · Grenzwertig · Solide · Top · Ohne Noten). Rein abgeleitet,
 * kein Speicher, kein Schema. Zeigt sofort, welche Fächer Aufmerksamkeit
 * brauchen — genau das, was das Ziel „Note 6 in allen Fächern" verlangt.
 * ============================================================ */

interface Spalte {
  id: string;
  titel: string;
  farbe: string;
  test: (schnitt: number | null) => boolean;
}

// Schweizer Notenlogik: 4.0 = genügend. Farben aus dem RED-Standard (Ziegel/Gold/Stahl/Grün).
const SPALTEN: Spalte[] = [
  { id: "ohne", titel: "Ohne Noten", farbe: "#8d6c3c", test: (s) => s === null },
  { id: "gefahr", titel: "🔴 Gefährdet (< 4.0)", farbe: "#b5675f", test: (s) => s !== null && s < 4 },
  { id: "grenz", titel: "🟡 Grenzwertig (4.0–4.4)", farbe: "#c9a76a", test: (s) => s !== null && s >= 4 && s < 4.5 },
  { id: "solide", titel: "🔵 Solide (4.5–5.4)", farbe: "#8fa5ae", test: (s) => s !== null && s >= 4.5 && s < 5.5 },
  { id: "top", titel: "🟢 Top (≥ 5.5)", farbe: "#3fb950", test: (s) => s !== null && s >= 5.5 },
];

const TREND_PFEIL: Record<"auf" | "ab" | "gleich", string> = { auf: "↗", ab: "↘", gleich: "→" };

export function FaecherBoard({ onOpen }: { onOpen?: (fachId: string) => void } = {}) {
  const [db] = useDB();
  const faecher = (db.faecher || []).filter((f) => !f.archiviert);
  const semester = db.semester || [];
  const [semFilter, setSemFilter] = useState("");

  const sichtbar = useMemo(
    () => (semFilter ? faecher.filter((f) => f.semesterId === semFilter) : faecher),
    [faecher, semFilter],
  );

  // Jedes Fach genau einer Spalte zuordnen (erste passende).
  const proSpalte = useMemo(() => {
    const map = new Map<string, { fach: Fach; schnitt: number | null }[]>();
    for (const s of SPALTEN) map.set(s.id, []);
    for (const f of sichtbar) {
      const s = (f.noten || []).some((n) => !n.dispensiert) ? fachSchnitt(f) : null;
      const spalte = SPALTEN.find((sp) => sp.test(s)) ?? SPALTEN[0];
      map.get(spalte.id)!.push({ fach: f, schnitt: s });
    }
    // innerhalb der Spalte: schwächste zuerst (die brauchen zuerst Hilfe)
    for (const arr of map.values()) arr.sort((a, b) => (a.schnitt ?? 99) - (b.schnitt ?? 99));
    return map;
  }, [sichtbar]);

  const karte: CSSProperties = { border: "1px solid var(--border-c)", borderRadius: 10, padding: "8px 10px", background: "var(--panel-2)" };

  if (!faecher.length) {
    return <p style={{ opacity: 0.7 }}>Noch keine Fächer angelegt. Lege Fächer und Noten an — das Board sortiert sie automatisch nach Zeugnis-Stand.</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {semester.length > 1 && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} aria-label="Nach Semester filtern" style={{ width: "auto" }}>
            <option value="">Alle Semester</option>
            {semester.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <span style={{ fontSize: 12.5, color: "var(--muted-c)" }} role="status">{sichtbar.length} Fächer</span>
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 12 }}>
        {SPALTEN.map((sp) => {
          const eintraege = proSpalte.get(sp.id) || [];
          return (
            <div key={sp.id} className="wow-card" style={{ padding: 10, borderTop: `3px solid ${sp.farbe}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>{sp.titel}</strong>
                <span style={{ fontSize: 12, color: "var(--muted-c)", fontWeight: 700 }}>{eintraege.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {eintraege.length === 0 ? (
                  <span style={{ fontSize: 11.5, opacity: 0.5 }}>—</span>
                ) : eintraege.map(({ fach, schnitt }) => {
                  const t = fachTrend(fach);
                  const klickbar = !!onOpen;
                  return (
                    <div key={fach.id} style={{ ...karte, cursor: klickbar ? "pointer" : "default" }}
                      onClick={klickbar ? () => onOpen!(fach.id) : undefined}
                      role={klickbar ? "button" : undefined}
                      tabIndex={klickbar ? 0 : undefined}
                      aria-label={klickbar ? `Fach ${fach.name} öffnen` : undefined}
                      onKeyDown={klickbar ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen!(fach.id); } } : undefined}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 550, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {fach.icon ? `${fach.icon} ` : ""}{fach.name}
                        </span>
                        {schnitt !== null && (
                          <span style={{ fontSize: 13, fontWeight: 700, color: gradeColor(schnitt), whiteSpace: "nowrap" }}>
                            {schnitt.toFixed(2)}
                            {t && <span title={`Trend ${t.richtung}`} style={{ marginLeft: 3, opacity: 0.7 }}>{TREND_PFEIL[t.richtung]}</span>}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 2 }}>
                        {(fach.noten || []).filter((n) => !n.dispensiert).length} Noten
                        {schnitt !== null && (sp.id === "gefahr" || sp.id === "grenz") && (() => {
                          // 🎯 Für gefährdete Fächer: welche Note bräuchte die nächste Prüfung (Gewicht 1) für eine 6?
                          const noetig = neededGrade(fach, 6, 1);
                          return noetig !== null && noetig <= 6
                            ? <span> · 🎯 nächste ≥ <b style={{ color: "#c9a76a" }}>{noetig.toFixed(1)}</b> für 6</span>
                            : null;
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
