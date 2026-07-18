import { useEffect, useState } from "react";
import { zellRoh } from "../services/dbEngine";
import type { DbEditTyp, DbSpalte, DbSpaltenTyp } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbEditModal — Schnell-Editor für die skalaren Eigenschaften einer
 * Zeile. Reiche/verschachtelte Bearbeitung (Angebote, Packlisten …) bleibt
 * im jeweiligen Modul (Button „Im Modul öffnen"). Barrierefrei: aria-modal,
 * Escape schließt, Fokus auf erstes Feld.
 * ============================================================ */

const EDIT_AUS_TYP: Record<DbSpaltenTyp, DbEditTyp> = {
  text: "text", tags: "text", zahl: "zahl", geld: "zahl", fortschritt: "zahl",
  rating: "zahl", datum: "datum", select: "select", status: "select", checkbox: "checkbox",
};

export function DbEditModal<T>({
  row, spalten, titelKey, onSpeichern, onLoeschen, onSchliessen, onModul, modulLabel,
}: {
  row: T;
  spalten: DbSpalte<T>[];
  titelKey: string;
  onSpeichern: (patch: Record<string, unknown>) => void;
  onLoeschen?: () => void;
  onSchliessen: () => void;
  onModul?: () => void;
  modulLabel?: string;
}) {
  const felder = spalten.filter((s) => s.editKey);
  const [form, setForm] = useState<Record<string, unknown>>(() => {
    const f: Record<string, unknown> = {};
    for (const sp of felder) f[sp.editKey!] = zellRoh(row, sp);
    return f;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onSchliessen(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSchliessen]);

  const setzeFeld = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const speichern = () => { onSpeichern(form); onSchliessen(); };
  const titelSp = spalten.find((s) => s.key === titelKey) ?? spalten[0];
  const titel = String(zellRoh(row, titelSp) ?? "Eintrag");

  return (
    <div role="dialog" aria-modal="true" aria-label={`${titel} bearbeiten`}
      onClick={onSchliessen}
      style={{ position: "fixed", inset: 0, background: "rgba(5,6,6,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 60 }}>
      <div className="wow-card" onClick={(e) => e.stopPropagation()}
        style={{ padding: 18, width: "min(520px, 100%)", maxHeight: "86vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 18, flex: 1 }}>{titel || "Eintrag"}</h2>
          <button type="button" className="ghost" onClick={onSchliessen} aria-label="Schließen" title="Schließen">✕</button>
        </div>

        {felder.length === 0 && <p style={{ color: "var(--muted-c)", fontSize: 13 }}>Diese Sammlung wird im Modul bearbeitet.</p>}

        {felder.map((sp, i) => {
          const editTyp = sp.editTyp ?? EDIT_AUS_TYP[sp.typ];
          const k = sp.editKey!;
          const val = form[k];
          return (
            <label key={k} style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 12.5 }}>
              <span style={{ color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.04em", fontSize: 11 }}>{sp.label}{sp.suffix ? ` (${sp.suffix})` : ""}</span>
              {editTyp === "textarea" ? (
                <textarea autoFocus={i === 0} value={String(val ?? "")} onChange={(e) => setzeFeld(k, e.target.value)} style={{ minHeight: 60 }} />
              ) : editTyp === "select" ? (
                <select autoFocus={i === 0} value={String(val ?? "")} onChange={(e) => setzeFeld(k, e.target.value)}>
                  <option value="">—</option>
                  {(sp.optionen ?? []).map((o) => <option key={o.wert} value={o.wert}>{o.label}</option>)}
                </select>
              ) : editTyp === "checkbox" ? (
                <span><input type="checkbox" checked={!!val} onChange={(e) => setzeFeld(k, e.target.checked)} /> {sp.label}</span>
              ) : editTyp === "zahl" ? (
                <input autoFocus={i === 0} type="number" value={val === "" || val === undefined || val === null ? "" : Number(val)} onChange={(e) => setzeFeld(k, e.target.value === "" ? 0 : Number(e.target.value))} />
              ) : (
                <input autoFocus={i === 0} type={editTyp === "datum" ? "date" : "text"} value={String(val ?? "")} onChange={(e) => setzeFeld(k, e.target.value)} />
              )}
            </label>
          );
        })}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
          {felder.length > 0 && <button type="button" className="wow-btn" onClick={speichern}>💾 Speichern</button>}
          {onModul && <button type="button" className="ghost" onClick={onModul}>↗ {modulLabel ?? "Im Modul öffnen"}</button>}
          {onLoeschen && (
            <button type="button" className="ghost" style={{ marginLeft: "auto", color: "#e0857c" }}
              onClick={() => { if (window.confirm(`„${titel}" wirklich löschen?`)) { onLoeschen(); onSchliessen(); } }}>🗑 Löschen</button>
          )}
        </div>
      </div>
    </div>
  );
}
