import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { sucheAlles, MEM_LABEL, type MemTyp } from "../memory/services/MemorySucheService";
import { ros, leseRedOs } from "../wissen/services/WissenService";
import type { DB } from "../../../database/schema";

/* ============================================================
 * 🔎 RED Suche — schnelle Volltextsuche über alle Bereiche + gespeicherte
 * Suchen. Reuse sucheAlles (Tresor/Tagebuch bleiben tabu).
 * ============================================================ */

const AKZENT = "#60a5fa";

function speichereSuche(q: string) {
  return (db: DB) => {
    const r = ros(db);
    const list = r.savedSearches ?? [];
    if (!q.trim() || list.includes(q.trim())) return;
    r.savedSearches = [q.trim(), ...list].slice(0, 12);
  };
}
function loescheSuche(q: string) {
  return (db: DB) => {
    const r = ros(db);
    r.savedSearches = (r.savedSearches ?? []).filter((x) => x !== q);
  };
}

export function RedSuche({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<MemTyp | null>(null);
  const erg = useMemo(() => sucheAlles(db, q, filter), [db, q, filter]);
  const gespeichert = leseRedOs(db).savedSearches ?? [];

  const typen = (Object.keys(MEM_LABEL) as MemTyp[]).filter((t) => erg.zahlen[t] > 0);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 760, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔎 RED Suche</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Volltext über alles · {erg.gesamtDurchsucht} Einträge durchsucht (Tresor & Tagebuch bleiben privat).</div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus placeholder="Suchen … (Notizen, Karten, Ziele, Kontakte, Rezepte …)"
            aria-label="Suche" style={{ flex: 1, fontSize: 15, padding: "11px 14px" }} />
          <button className="wow-chip" disabled={!q.trim()} onClick={() => update(speichereSuche(q))} title="Suche speichern">💾</button>
        </div>

        {gespeichert.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
            {/* neu #45/#49: klickbarer Chip ist tastaturbedienbar (Enter/Space);
                der innere Löschen-Button verbietet ein echtes <button> außen. */}
            {gespeichert.map((s) => (
              <span key={s} className="wow-chip" role="button" tabIndex={0}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}
                onClick={() => setQ(s)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setQ(s); } }}>
                🔖 {s}
                <button onClick={(e) => { e.stopPropagation(); update(loescheSuche(s)); }} aria-label={`Suche ${s} löschen`}
                  style={{ background: "none", border: "none", cursor: "pointer", opacity: 0.6, padding: 0 }}>×</button>
              </span>
            ))}
          </div>
        )}

        {q && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            <button className={filter === null ? "wow-btn" : "wow-chip"} onClick={() => setFilter(null)} style={{ fontSize: 12 }}>Alle ({erg.treffer.length})</button>
            {typen.map((t) => (
              <button key={t} className={filter === t ? "wow-btn" : "wow-chip"} onClick={() => setFilter(t)} style={{ fontSize: 12 }}>{MEM_LABEL[t]} ({erg.zahlen[t]})</button>
            ))}
          </div>
        )}

        {q === "" ? (
          <div className="wow-card" style={{ padding: 24, textAlign: "center", opacity: 0.7 }}>Tippe oben etwas — RED durchsucht alle Bereiche auf einmal.</div>
        ) : erg.treffer.length === 0 ? (
          <div className="wow-card" style={{ padding: 24, textAlign: "center", opacity: 0.7 }}>Kein Treffer für „{q}".</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {erg.treffer.map((m, i) => (
              <button key={i} onClick={() => onNavigate(m.zielTab)} className="wow-card"
                style={{ padding: 12, display: "flex", alignItems: "center", gap: 12, textAlign: "left", cursor: "pointer", border: "1px solid var(--panel-2)" }}>
                <span style={{ fontSize: 18 }}>{m.icon}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", fontWeight: 600, fontSize: 14 }}>{m.titel}</span>
                  {m.snippet && <span style={{ display: "block", fontSize: 12, opacity: 0.6, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.snippet}</span>}
                </span>
                <span className="wow-chip" style={{ fontSize: 11 }}>{MEM_LABEL[m.typ]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
