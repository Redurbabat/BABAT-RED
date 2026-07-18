import { useMemo, useState } from "react";
import { iso } from "../../../../utils/date";
import { zellRoh, zellText } from "../services/dbEngine";
import { DB_GOLD, type DbSpalte } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbKalender — Monatsraster, das Zeilen nach einer Datums-Spalte
 * einordnet (Notion-Kalenderansicht). Für Content.datum, Ziel.frist,
 * Inventar.garantieBis, Reise.von … EIN wiederverwendbares Raster.
 * ============================================================ */

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function monatsMatrix(jahr: number, monat0: number): Date[] {
  const erster = new Date(jahr, monat0, 1);
  const versatz = (erster.getDay() + 6) % 7; // Montag = 0
  const start = new Date(jahr, monat0, 1 - versatz);
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

export function DbKalender<T>({
  zeilen, spalten, datumSpalte, titelKey, idOf, onOeffnen,
}: {
  zeilen: T[];
  spalten: DbSpalte<T>[];
  datumSpalte: DbSpalte<T>;
  titelKey: string;
  idOf: (row: T) => string;
  onOeffnen?: (row: T) => void;
}) {
  const heute = iso(new Date());
  const [anker, setAnker] = useState(() => { const d = new Date(); return { jahr: d.getFullYear(), monat: d.getMonth() }; });
  const titelSp = spalten.find((s) => s.key === titelKey) ?? spalten[0];

  const proTag = useMemo(() => {
    const map = new Map<string, T[]>();
    for (const row of zeilen) {
      const d = String(zellRoh(row, datumSpalte) ?? "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
      const arr = map.get(d) ?? [];
      arr.push(row);
      map.set(d, arr);
    }
    return map;
  }, [zeilen, datumSpalte]);

  const ohneDatum = zeilen.filter((r) => !/^\d{4}-\d{2}-\d{2}/.test(String(zellRoh(r, datumSpalte) ?? "")));
  const tage = monatsMatrix(anker.jahr, anker.monat);
  const monatsName = new Date(anker.jahr, anker.monat, 1).toLocaleDateString("de-CH", { month: "long", year: "numeric" });
  const wechsel = (delta: number) => setAnker((a) => { const d = new Date(a.jahr, a.monat + delta, 1); return { jahr: d.getFullYear(), monat: d.getMonth() }; });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }} data-e2e="db-kalender">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button type="button" className="ghost" onClick={() => wechsel(-1)} aria-label="Vorheriger Monat" title="Vorheriger Monat">←</button>
        <strong style={{ minWidth: 150, textAlign: "center", textTransform: "capitalize" }}>{monatsName}</strong>
        <button type="button" className="ghost" onClick={() => wechsel(1)} aria-label="Nächster Monat" title="Nächster Monat">→</button>
        <button type="button" className="ghost" onClick={() => { const d = new Date(); setAnker({ jahr: d.getFullYear(), monat: d.getMonth() }); }} title="Zu heute">Heute</button>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted-c)" }}>nach „{datumSpalte.label}"</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {WOCHENTAGE.map((w) => <div key={w} style={{ fontSize: 11, textAlign: "center", color: "var(--muted-c)", fontWeight: 700 }}>{w}</div>)}
        {tage.map((d) => {
          const key = iso(d);
          const imMonat = d.getMonth() === anker.monat;
          const istHeute = key === heute;
          const eintraege = proTag.get(key) ?? [];
          return (
            <div key={key} style={{
              minHeight: 66, borderRadius: 8, padding: 5,
              border: `1px solid ${istHeute ? DB_GOLD : "var(--border-c)"}`,
              background: imMonat ? "var(--panel-2)" : "transparent",
              opacity: imMonat ? 1 : 0.45, display: "flex", flexDirection: "column", gap: 3,
            }}>
              <div style={{ fontSize: 11, fontWeight: istHeute ? 700 : 400, color: istHeute ? DB_GOLD : "var(--muted-c)" }}>{d.getDate()}</div>
              {eintraege.slice(0, 3).map((row) => (
                <button key={idOf(row)} type="button" onClick={() => onOeffnen?.(row)} disabled={!onOeffnen}
                  title={zellText(row, titelSp)}
                  style={{ display: "block", textAlign: "left", background: DB_GOLD, color: "#1a1613", border: "none", borderRadius: 4, padding: "1px 5px", fontSize: 10.5, fontWeight: 600, cursor: onOeffnen ? "pointer" : "default", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {zellText(row, titelSp) || "(ohne Titel)"}
                </button>
              ))}
              {eintraege.length > 3 && <span style={{ fontSize: 10, color: "var(--muted-c)" }}>+{eintraege.length - 3}</span>}
            </div>
          );
        })}
      </div>

      {ohneDatum.length > 0 && (
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
          {ohneDatum.length} Eintr{ohneDatum.length === 1 ? "ag" : "äge"} ohne „{datumSpalte.label}" (im Kalender nicht sichtbar).
        </div>
      )}
    </div>
  );
}
