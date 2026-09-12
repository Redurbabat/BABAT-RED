import type { CSSProperties } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fachSchnitt, gradeColor } from "../services/SchuleService";

/* ============================================================
 * 🎓 Zeugnis-Simulator (Notion-Formel/Rollup):
 * Prognostiziert je Fach die Zeugnisnote aus dem aktuellen
 * gewichteten Schnitt — auf Halbnoten gerundet (Schweizer Zeugnis) —
 * plus Zielabgleich (Wunschnote) und ungenügend-Warnung (< 4).
 * Rein abgeleitet aus db.faecher. KEINE offizielle Note.
 * ============================================================ */

/** Schweizer Halbnoten-Rundung (6=best … 1=schlecht, Zeugnis in 0,5-Schritten). */
const zeugnisNote = (avg: number) => Math.round(avg * 2) / 2;

export function ZeugnisSimulator() {
  const [db] = useDB();
  const faecher = (db.faecher || []).filter((f) => (f.noten || []).length > 0);
  if (!faecher.length) return null;

  const rows = faecher.map((f) => {
    const avg = fachSchnitt(f);
    const zeugnis = zeugnisNote(avg);
    const wunsch = parseFloat(f.wunschnote) || null;
    return { f, avg, zeugnis, wunsch, erreicht: wunsch === null ? null : zeugnis >= wunsch };
  });
  const gesamt = rows.reduce((s, r) => s + r.zeugnis, 0) / rows.length;
  const ungenuegend = rows.filter((r) => r.zeugnis < 4).length;

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700 };

  return (
    <div className="panel">
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <h3 style={{ margin: 0 }}>🎓 Zeugnis-Simulator</h3>
        <span style={{ fontSize: 13, color: "var(--muted-c)" }}>
          Prognose-Schnitt <strong style={{ color: gradeColor(gesamt) }}>{gesamt.toFixed(2)}</strong>
          {ungenuegend > 0 && <span style={{ color: "var(--red-ink-schlecht)", fontWeight: 700 }}> · {ungenuegend} ungenügend</span>}
        </span>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted-c)", margin: "4px 0 10px" }}>
        Aus dem aktuellen Schnitt auf Halbnoten gerundet (Schweizer Zeugnis) — keine offizielle Note.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k}>Fach</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Schnitt</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Zeugnisnote</th>
              <th scope="col" style={{ ...k, textAlign: "right" }}>Ziel</th>
              <th scope="col" style={k}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.f.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                <td style={z}>
                  <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: r.f.color, marginRight: 8 }} />
                  {r.f.icon ? `${r.f.icon} ` : ""}{r.f.name}
                </td>
                <td style={{ ...z, textAlign: "right", opacity: 0.75 }}>{r.avg.toFixed(2)}</td>
                <td style={{ ...z, textAlign: "right", fontWeight: 800, color: gradeColor(r.zeugnis) }}>{r.zeugnis.toFixed(1)}</td>
                <td style={{ ...z, textAlign: "right", opacity: 0.75 }}>{r.wunsch !== null ? r.wunsch.toFixed(1) : "—"}</td>
                <td style={z}>
                  {r.erreicht === null ? <span style={{ opacity: 0.4 }}>—</span>
                    : r.erreicht ? <span style={{ color: "#3fb950", fontWeight: 700 }}>✓ erreicht</span>
                      : <span style={{ color: "var(--red-ink-schlecht)", fontWeight: 700 }}>−{(r.wunsch! - r.zeugnis).toFixed(1)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
