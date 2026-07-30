import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Ziel } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";

/* ============================================================
 * 🗂 Ziele-Board (Notion-artiges Kanban nach Status):
 * Spalten = Status, ABGELEITET aus vorhandenen Feldern (pct/done) —
 * „Offen" (pct = 0), „In Arbeit" (0 < pct < 100), „Erledigt"
 * (done oder pct ≥ 100). Karten mit Titel / Fortschrittsbalken /
 * Kategorie, Spalten-Zähler. Kein Verschieben nötig — der Status
 * folgt dem Fortschritt (kein Drag, kein neues Schema-Feld).
 * Rein additiv, keine Ziele-Mutation, keine geteilten Dateien.
 * ============================================================ */

const GOLD = "#e0404d";
const STAHL = "#8fa5ae";
const GRUEN = "#3fb950";

type ZielStatus = "offen" | "arbeit" | "erledigt";

const STATUS_META: Record<ZielStatus, { label: string; farbe: string }> = {
  offen: { label: "Offen", farbe: STAHL },
  arbeit: { label: "In Arbeit", farbe: GOLD },
  erledigt: { label: "Erledigt", farbe: GRUEN },
};
const STATUS_REIHENFOLGE: ZielStatus[] = ["offen", "arbeit", "erledigt"];

const OHNE_KAT = "— Ohne Kategorie";
const kappen = (s: string, n: number) => (s.length > n ? s.slice(0, n) + "…" : s);

function zielStatus(z: Ziel): ZielStatus {
  const pct = Math.min(100, z.pct || 0);
  if (z.done || pct >= 100) return "erledigt";
  if (pct > 0) return "arbeit";
  return "offen";
}

export function ZieleBoard() {
  const [db] = useDB();
  const [katFilter, setKatFilter] = useState("");

  // Abhängig von `db` (NICHT db.ziele): der Store klont nur die oberste
  // Ebene — verschachtelte Arrays behalten ihre Referenz (RED-500-Lehre).
  const aktiv = useMemo(() => db.ziele.filter((z) => !z.archiviert), [db]);
  const kategorien = useMemo(
    () => [...new Set(aktiv.map((z) => z.kat).filter(Boolean))].sort(),
    [aktiv],
  );

  const spalten = useMemo(() => {
    let r = aktiv;
    if (katFilter) r = r.filter((z) => (katFilter === "__ohne" ? !z.kat : z.kat === katFilter));
    const map: Record<ZielStatus, Ziel[]> = { offen: [], arbeit: [], erledigt: [] };
    for (const z of r) map[zielStatus(z)].push(z);
    return map;
  }, [aktiv, katFilter]);

  const gesamt = STATUS_REIHENFOLGE.reduce((s, st) => s + spalten[st].length, 0);

  if (!aktiv.length) {
    return (
      <div style={{ border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: "28px 16px", textAlign: "center", color: "var(--muted-c)" }}>
        Noch keine aktiven Ziele. Lege oben ein Ziel an — es erscheint dann hier nach Status sortiert.
      </div>
    );
  }

  const spaltenStil: CSSProperties = {
    flex: "1 1 220px", minWidth: 220, display: "flex", flexDirection: "column", gap: 8,
    border: "1px solid var(--border-c)", borderRadius: 14, padding: 10, background: "var(--panel-2)",
  };

  const kachel = (z: Ziel) => {
    const pctVal = Math.min(100, z.pct || 0);
    const daysLeft = z.frist ? Math.round((new Date(z.frist).getTime() - Date.now()) / 86400000) : null;
    return (
      <div
        key={z.id}
        style={{
          border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 10, padding: "8px 10px",
          background: "var(--panel)", opacity: z.done ? 0.85 : 1,
        }}
      >
        <div style={{ fontWeight: 600, fontSize: 13 }}>{z.done ? "🏆 " : ""}{kappen(z.txt, 70)}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted-c)", marginTop: 4 }}>
          <span>Fortschritt</span>
          <span style={{ fontWeight: 700 }}>{pctVal}%</span>
        </div>
        <div role="progressbar" aria-valuenow={pctVal} aria-valuemin={0} aria-valuemax={100} aria-label={`Fortschritt: ${pctVal}%`}
          style={{ background: "var(--border-c, #e5e4e7)", borderRadius: 99, height: 7, marginTop: 3 }}>
          <div style={{ background: pctVal >= 100 ? GRUEN : GOLD, width: `${pctVal}%`, height: 7, borderRadius: 99 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 11, color: "var(--muted-c)", flexWrap: "wrap" }}>
          {z.kat && (
            <span style={{ background: GOLD, color: "#1a1613", borderRadius: 6, padding: "1px 6px", fontWeight: 600 }}>{z.kat}</span>
          )}
          {daysLeft !== null && (
            <span style={{ marginLeft: "auto" }}>
              {daysLeft > 0 ? `⏳ ${daysLeft} T` : daysLeft === 0 ? "📅 Heute" : "⌛ Überfällig"} · {fmtDate(z.frist!)}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-e2e="ziele-board">
      {/* Filter-Leiste */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {kategorien.length > 0 && (
          <select value={katFilter} onChange={(e) => setKatFilter(e.target.value)} aria-label="Nach Kategorie filtern" style={{ width: "auto" }}>
            <option value="">Alle Kategorien</option>
            {kategorien.map((k) => <option key={k} value={k}>{k}</option>)}
            {aktiv.some((z) => !z.kat) && <option value="__ohne">{OHNE_KAT}</option>}
          </select>
        )}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {gesamt} Ziel{gesamt === 1 ? "" : "e"}
        </span>
      </div>

      {/* Kanban-Spalten (rein visuell, Status folgt dem Fortschritt) */}
      <div style={{ display: "flex", gap: 12, overflowX: "auto", alignItems: "flex-start", paddingBottom: 4 }}>
        {STATUS_REIHENFOLGE.map((st) => {
          const meta = STATUS_META[st];
          const liste = spalten[st];
          return (
            <div key={st} style={spaltenStil}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 2px 6px", borderBottom: `2px solid ${meta.farbe}` }}>
                <span style={{ width: 9, height: 9, borderRadius: 999, background: meta.farbe, flex: "none" }} />
                <span style={{ fontWeight: 700, fontSize: 13, color: meta.farbe }}>{meta.label}</span>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted-c)" }} data-e2e="board-zaehler">{liste.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {liste.map((z) => kachel(z))}
                {liste.length === 0 && (
                  <div style={{ fontSize: 12, color: "var(--muted-c)", opacity: 0.7, padding: "8px 2px" }}>— leer —</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
