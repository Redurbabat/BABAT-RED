import { useState } from "react";
import { filterbareSpalten, optionFuer, werteVon } from "../services/dbEngine";
import type { DbAnsichtState, DbAnsichtTyp, DbSpalte } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbWerkzeugleiste — Notion-artige Datenbank-Kopfzeile: Ansichts-
 * Umschalter, Suche, Eigenschafts-Filter, Sortierung, Gruppierung, CSV,
 * Schnell-Anlegen. Mobile-first (flex-wrap). Barrierefrei (role/aria).
 * ============================================================ */

const ANSICHT_META: Record<DbAnsichtTyp, { label: string; icon: string }> = {
  tabelle: { label: "Tabelle", icon: "▦" },
  board: { label: "Board", icon: "🗂" },
  galerie: { label: "Galerie", icon: "🖼" },
  kalender: { label: "Kalender", icon: "📅" },
};

export function DbWerkzeugleiste<T>({
  alleRows, spalten, state, setzen, zuruecksetzen, anzahl, ansichten, onCsv, onNeu,
}: {
  alleRows: T[];
  spalten: DbSpalte<T>[];
  state: DbAnsichtState;
  setzen: (patch: Partial<DbAnsichtState>) => void;
  zuruecksetzen: () => void;
  anzahl: number;
  ansichten: DbAnsichtTyp[];
  onCsv: () => void;
  onNeu?: (titel: string) => void;
}) {
  const [neuTitel, setNeuTitel] = useState("");
  const filterSpalten = filterbareSpalten(spalten);
  const gruppierbar = filterSpalten;
  const aktiveFilter = state.filter.filter((f) => f.wert).length;
  const hatEinschraenkung = !!state.suche || aktiveFilter > 0 || !!state.sort || !!state.gruppe;

  const setzeFilter = (key: string, wert: string) => {
    const rest = state.filter.filter((f) => f.spalte !== key);
    setzen({ filter: wert ? [...rest, { spalte: key, wert }] : rest });
  };
  const filterWert = (key: string) => state.filter.find((f) => f.spalte === key)?.wert ?? "";

  const optionenFuer = (sp: DbSpalte<T>) =>
    sp.optionen
      ? sp.optionen.map((o) => ({ wert: o.wert, label: o.label }))
      : werteVon(alleRows, sp).map((w) => ({ wert: w, label: w }));

  const anlegen = () => {
    const t = neuTitel.trim();
    if (!t || !onNeu) return;
    onNeu(t);
    setNeuTitel("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* Zeile 1: Ansichts-Umschalter + Anzahl + CSV */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 4 }} role="group" aria-label="Ansicht wählen">
          {ansichten.map((a) => (
            <button key={a} type="button" className={`wow-chip${state.typ === a ? " active" : ""}`}
              aria-pressed={state.typ === a} title={ANSICHT_META[a].label} data-e2e={`db-ansicht-${a}`}
              onClick={() => setzen({ typ: a })}>
              {ANSICHT_META[a].icon} {ANSICHT_META[a].label}
            </button>
          ))}
        </div>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--muted-c)" }} role="status">
          {anzahl} Eintr{anzahl === 1 ? "ag" : "äge"}
        </span>
        <button type="button" className="ghost" onClick={onCsv} title="Aktuelle Auswahl als CSV exportieren" aria-label="Als CSV exportieren">⬇ CSV</button>
      </div>

      {/* Zeile 2: Suche + Filter + Sortierung + Gruppierung */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <input
          value={state.suche}
          onChange={(e) => setzen({ suche: e.target.value })}
          placeholder="🔎 Suchen …"
          aria-label="Datenbank durchsuchen"
          style={{ flex: "1 1 160px", minWidth: 120 }}
        />
        {filterSpalten.map((sp) => (
          <select key={sp.key} value={filterWert(sp.key)} onChange={(e) => setzeFilter(sp.key, e.target.value)}
            aria-label={`Filter: ${sp.label}`} style={{ width: "auto" }}>
            <option value="">{sp.label}: alle</option>
            {sp.typ === "checkbox" ? (
              <>
                <option value="true">✓ {sp.label}</option>
                <option value="false">○ nicht {sp.label}</option>
              </>
            ) : (
              optionenFuer(sp).map((o) => <option key={o.wert} value={o.wert}>{o.label}</option>)
            )}
          </select>
        ))}

        <select value={state.sort?.spalte ?? ""} aria-label="Sortieren nach"
          onChange={(e) => setzen({ sort: e.target.value ? { spalte: e.target.value, richtung: state.sort?.richtung ?? "asc" } : null })}
          style={{ width: "auto" }}>
          <option value="">Sortieren …</option>
          {spalten.filter((s) => s.tabelle !== false).map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        {state.sort && (
          <button type="button" className="ghost" title="Sortierrichtung umkehren" aria-label="Sortierrichtung umkehren"
            onClick={() => setzen({ sort: { spalte: state.sort!.spalte, richtung: state.sort!.richtung === "asc" ? "desc" : "asc" } })}>
            {state.sort.richtung === "asc" ? "▲" : "▼"}
          </button>
        )}

        {gruppierbar.length > 0 && (
          <select value={state.gruppe} aria-label="Gruppieren nach" onChange={(e) => setzen({ gruppe: e.target.value })} style={{ width: "auto" }}>
            <option value="">Keine Gruppen</option>
            {gruppierbar.map((s) => <option key={s.key} value={s.key}>Gruppe: {s.label}</option>)}
          </select>
        )}

        {hatEinschraenkung && (
          <button type="button" className="ghost" onClick={zuruecksetzen} title="Filter zurücksetzen" aria-label="Filter zurücksetzen">✕ Filter</button>
        )}
      </div>

      {/* Zeile 3: Schnell-Anlegen (nur wenn die Sammlung neue Zeilen erlaubt) */}
      {onNeu && (
        <div style={{ display: "flex", gap: 6 }}>
          <input value={neuTitel} onChange={(e) => setNeuTitel(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") anlegen(); }}
            placeholder="＋ Neuer Eintrag — Titel eingeben …" aria-label="Neuen Eintrag anlegen"
            style={{ flex: 1 }} data-e2e="db-neu-titel" />
          <button type="button" className="wow-btn" onClick={anlegen} disabled={!neuTitel.trim()}>Anlegen</button>
        </div>
      )}

      {/* aktive Filter als Chips (Übersicht + Einzel-Löschen) */}
      {aktiveFilter > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {state.filter.filter((f) => f.wert).map((f) => {
            const sp = spalten.find((s) => s.key === f.spalte);
            if (!sp) return null;
            const label = sp.typ === "checkbox" ? (f.wert === "true" ? sp.label : `nicht ${sp.label}`) : (optionFuer(sp, f.wert)?.label ?? f.wert);
            return (
              <button key={f.spalte} type="button" className="wow-chip active" onClick={() => setzeFilter(f.spalte, "")}
                title="Filter entfernen" style={{ fontSize: 11 }}>
                {sp.label}: {label} ✕
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
