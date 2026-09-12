import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso, fmtDate } from "../../../../utils/date";
import { addAbsenz, deleteAbsenz, absenzenGesamt, absenzenProFach, letzteAbsenzen } from "../services/AbsenzenService";

/* ============================================================
 * 🚪 Absenzen-Panel — verpasste Lektionen erfassen und auswerten. Nutzt den
 * AbsenzenService (Schema-Feld Fach.absenzen). Gold-Graphit-Palette.
 * ============================================================ */
export function AbsenzenPanel() {
  const [db, update] = useDB();
  const faecher = db.faecher;
  const [fachId, setFachId] = useState(faecher[0]?.id || "");
  const [datum, setDatum] = useState(iso(new Date()));
  const [grund, setGrund] = useState("");

  const gesamt = absenzenGesamt(faecher);
  const proFach = absenzenProFach(faecher);
  const letzte = letzteAbsenzen(faecher, 6);

  function handleAdd() {
    if (!fachId || !datum) return;
    update(addAbsenz(fachId, datum, grund));
    setGrund("");
  }

  return (
    <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <strong style={{ fontSize: 15 }}>🚪 Absenzen</strong>
        <span style={{ fontSize: 13, color: gesamt > 0 ? "var(--red-ink-schlecht)" : "var(--muted-c)" }}>{gesamt} verpasste Lektion{gesamt === 1 ? "" : "en"}</span>
      </div>

      {faecher.length === 0 ? (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Lege zuerst ein Fach an, um Absenzen zu erfassen.</div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select value={fachId} onChange={(e) => setFachId(e.target.value)} aria-label="Fach der Absenz">
              {faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} aria-label="Datum der Absenz" />
            <input placeholder="Grund (optional)" aria-label="Grund" value={grund} onChange={(e) => setGrund(e.target.value)} style={{ minWidth: 140, flex: 1 }} />
            <button onClick={handleAdd}>＋ Eintragen</button>
          </div>

          {proFach.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {proFach.map((f) => (
                <span key={f.fachId} style={{ fontSize: 12, padding: "3px 9px", borderRadius: 999, background: "rgba(181,103,95,0.10)", border: "1px solid var(--border-c)" }}>
                  {f.name} <strong>×{f.anzahl}</strong>
                </span>
              ))}
            </div>
          )}

          {letzte.length === 0 ? (
            <div style={{ color: "var(--muted-c)", fontSize: 12.5 }}>Noch keine Absenzen — sehr gut.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {letzte.map((a) => (
                <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, padding: "5px 8px", borderRadius: 8, background: "var(--panel-2)" }}>
                  <span style={{ whiteSpace: "nowrap" }}>{fmtDate(a.datum)}</span>
                  <span style={{ fontWeight: 600 }}>{a.fachName}</span>
                  {a.grund && <span style={{ color: "var(--muted-c)", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>· {a.grund}</span>}
                  <button className="ghost" style={{ marginLeft: "auto", padding: "0 6px" }} onClick={() => update(deleteAbsenz(a.fachId, a.id))} aria-label="Absenz löschen" title="Absenz löschen">✕</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
