import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  CONTENT_STATUS, STATUS_LABEL, PLATTFORMEN, proStatus,
  fuegeIdeeHinzu, schiebeIdee, setzeIdeeDatum, loescheIdee,
} from "./services/CreatorService";

const AKZENT = "#f472b6";

export function RedCreator({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [plattform, setPlattform] = useState(PLATTFORMEN[0]);
  // Plattform-Filter (500er #347): null = alle
  const [filter, setFilter] = useState<string | null>(null);
  const boardVoll = useMemo(() => proStatus(db), [db]);
  const board = useMemo(() => {
    if (!filter) return boardVoll;
    const out = {} as typeof boardVoll;
    for (const st of CONTENT_STATUS) out[st] = boardVoll[st].filter((i) => i.plattform === filter);
    return out;
  }, [boardVoll, filter]);
  const gesamt = CONTENT_STATUS.reduce((a, s) => a + board[s].length, 0);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 1100, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎥 RED Creator</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Content-Pipeline: Idee → geplant → produziert → veröffentlicht. {gesamt} Beitrag/Beiträge, ohne KI.</div>
        </div>

        <div className="wow-card" style={{ padding: 12, marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Neue Content-Idee …" value={titel} onChange={(e) => setTitel(e.target.value)} style={{ flex: 1, minWidth: 180 }} />
          <select value={plattform} onChange={(e) => setPlattform(e.target.value)}>
            {PLATTFORMEN.map((pf) => <option key={pf}>{pf}</option>)}
          </select>
          <button className="wow-btn" onClick={() => {
            if (!titel.trim()) { showToast("Titel fehlt"); return; }
            update(fuegeIdeeHinzu(titel, plattform)); setTitel(""); showToast("Idee gespeichert 💡");
          }}>＋ Idee</button>
        </div>

        {/* Plattform-Chips (500er #347) */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }} data-e2e="plattform-filter">
          <button className="wow-chip" aria-pressed={filter === null}
            style={filter === null ? { outline: `2px solid ${AKZENT}`, fontWeight: 700 } : undefined}
            onClick={() => setFilter(null)}>Alle</button>
          {PLATTFORMEN.map((pf) => (
            <button key={pf} className="wow-chip" aria-pressed={filter === pf}
              style={filter === pf ? { outline: `2px solid ${AKZENT}`, fontWeight: 700 } : undefined}
              onClick={() => setFilter(filter === pf ? null : pf)}>{pf}</button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 10 }}>
          {CONTENT_STATUS.map((st) => (
            <div key={st} className="wow-card" style={{ padding: 10 }}>
              <b style={{ fontSize: 12.5 }}>{STATUS_LABEL[st]} ({board[st].length})</b>
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                {board[st].map((i) => (
                  <div key={i.id} style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: 8, fontSize: 12 }}>
                    <div style={{ fontWeight: 600 }}>{i.titel}</div>
                    <div style={{ fontSize: 10.5, opacity: 0.6, margin: "2px 0 6px" }}>{i.plattform}{i.datum ? ` · 📅 ${i.datum}` : ""}</div>
                    <div style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
                      {st !== "idee" && <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => update(schiebeIdee(i.id, -1))}>←</button>}
                      {st !== "veroeffentlicht" && <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => update(schiebeIdee(i.id, 1))}>→</button>}
                      <input type="date" value={i.datum} onChange={(e) => update(setzeIdeeDatum(i.id, e.target.value))} style={{ fontSize: 10, flex: 1, minWidth: 90 }} />
                      <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => { if (confirm(`„${i.titel}" löschen?`)) update(loescheIdee(i.id)); }}>🗑</button>
                    </div>
                  </div>
                ))}
                {board[st].length === 0 && <div style={{ fontSize: 11, opacity: 0.4 }}>—</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
