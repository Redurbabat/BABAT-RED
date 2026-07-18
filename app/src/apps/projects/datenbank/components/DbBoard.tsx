import { useState } from "react";
import { DbZelle } from "./DbZelle";
import { werteVon, zellRoh, zellText } from "../services/dbEngine";
import { DB_GOLD, type DbSpalte } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbBoard — generisches Kanban nach einer Status-/Select-Spalte.
 * Verschieben per ←/→ (Nachbarspalte) ODER HTML5-Drag&Drop in jede Spalte
 * (dependency-frei). Ersetzt die 2× fast identischen Boards (Board/Creator).
 * ============================================================ */

export function DbBoard<T>({
  zeilen, spalten, boardSpalte, titelKey, idOf, onOeffnen, onMove,
}: {
  zeilen: T[];
  spalten: DbSpalte<T>[];
  boardSpalte: DbSpalte<T>;
  titelKey: string;
  idOf: (row: T) => string;
  onOeffnen?: (row: T) => void;
  onMove?: (row: T, wert: string) => void;
}) {
  const [zieh, setZieh] = useState<string | null>(null);
  const titelSp = spalten.find((s) => s.key === titelKey) ?? spalten[0];
  // Meta-Spalten der Karte: ein paar aussagekräftige, nicht Titel/Status.
  const metaSp = spalten
    .filter((s) => s.key !== titelKey && s.key !== boardSpalte.key && s.tabelle !== false)
    .slice(0, 3);

  // Spalten = definierte Optionen + tatsächlich vorkommende Werte (nichts verstecken).
  const basis = boardSpalte.optionen?.map((o) => ({ wert: o.wert, label: o.label, farbe: o.farbe })) ?? [];
  const bekannt = new Set(basis.map((o) => o.wert));
  const extra = werteVon(zeilen, boardSpalte)
    .filter((w) => w && !bekannt.has(w))
    .map((w) => ({ wert: w, label: w, farbe: undefined as string | undefined }));
  const optionen = [...basis, ...extra];

  const proSpalte = (wert: string) => zeilen.filter((r) => String(zellRoh(r, boardSpalte) ?? "") === wert);

  const verschiebe = (row: T, delta: 1 | -1) => {
    if (!onMove) return;
    const idx = optionen.findIndex((o) => o.wert === String(zellRoh(row, boardSpalte) ?? ""));
    const ziel = optionen[idx + delta];
    if (ziel) onMove(row, ziel.wert);
  };

  return (
    <div className="wow-grid" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(220px, 1fr))`, gap: 10, alignItems: "start" }} data-e2e="db-board">
      {optionen.map((o) => {
        const karten = proSpalte(o.wert);
        return (
          <div key={o.wert} className="wow-card"
            onDragOver={(e) => { if (onMove) e.preventDefault(); }}
            onDrop={() => { if (onMove && zieh) { const row = zeilen.find((r) => idOf(r) === zieh); if (row) onMove(row, o.wert); } setZieh(null); }}
            style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8, minHeight: 90 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: 13 }}>
              <span style={{ width: 9, height: 9, borderRadius: 999, background: o.farbe ?? DB_GOLD, flex: "none" }} />
              {o.label}
              <span style={{ marginLeft: "auto", opacity: 0.6, fontWeight: 400 }}>{karten.length}</span>
            </div>
            {karten.length === 0 && <div style={{ fontSize: 12, color: "var(--muted-c)", padding: "6px 0" }}>—</div>}
            {karten.map((row) => {
              const idx = optionen.findIndex((x) => x.wert === o.wert);
              return (
                <div key={idOf(row)}
                  draggable={!!onMove}
                  onDragStart={() => setZieh(idOf(row))}
                  onDragEnd={() => setZieh(null)}
                  style={{ background: "var(--panel-2)", border: "1px solid var(--border-c)", borderRadius: 8, padding: "8px 10px", cursor: onMove ? "grab" : "default" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                    <button type="button" onClick={() => onOeffnen?.(row)} disabled={!onOeffnen}
                      aria-label="Öffnen" title={onOeffnen ? "Öffnen" : undefined}
                      style={{ background: "none", border: "none", padding: 0, textAlign: "left", cursor: onOeffnen ? "pointer" : "default", fontWeight: 600, fontSize: 13, color: "inherit", flex: 1 }}>
                      {zellText(row, titelSp) || "(ohne Titel)"}
                    </button>
                  </div>
                  {metaSp.length > 0 && (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 5, fontSize: 11.5, alignItems: "center", color: "var(--muted-c)" }}>
                      {metaSp.map((sp) => {
                        const txt = zellText(row, sp);
                        if (!txt) return null;
                        return <span key={sp.key} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><DbZelle row={row} sp={sp} /></span>;
                      })}
                    </div>
                  )}
                  {onMove && (
                    <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                      <button type="button" className="ghost" style={miniBtn} disabled={idx <= 0} onClick={() => verschiebe(row, -1)} aria-label="Nach links" title="Eine Spalte zurück">←</button>
                      <button type="button" className="ghost" style={miniBtn} disabled={idx >= optionen.length - 1} onClick={() => verschiebe(row, 1)} aria-label="Nach rechts" title="Eine Spalte weiter">→</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

const miniBtn = { fontSize: 12, padding: "2px 8px" } as const;
