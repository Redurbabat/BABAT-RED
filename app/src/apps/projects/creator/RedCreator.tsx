import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  CONTENT_STATUS, STATUS_LABEL, PLATTFORMEN, proStatus,
  fuegeIdeeHinzu, schiebeIdee, setzeIdeeDatum, loescheIdee,
} from "./services/CreatorService";

const AKZENT = "#e0404d";

export function RedCreator({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [plattform, setPlattform] = useState(PLATTFORMEN[0]);
  const [pfFilter, setPfFilter] = useState(""); // 500er #347
  const rohBoard = useMemo(() => proStatus(db), [db]);
  // 500er #347: Plattform-Chips filtern das Board
  const board = useMemo(() => {
    if (!pfFilter) return rohBoard;
    const b = {} as typeof rohBoard;
    for (const s of CONTENT_STATUS) b[s] = rohBoard[s].filter((i) => i.plattform === pfFilter);
    return b;
  }, [rohBoard, pfFilter]);
  const gesamt = CONTENT_STATUS.reduce((a, s) => a + rohBoard[s].length, 0);

  // #472: EIN Anlege-Pfad für Klick und Enter
  const ideeAnlegen = () => {
    if (!titel.trim()) { showToast("Titel fehlt"); return; }
    update(fuegeIdeeHinzu(titel, plattform)); setTitel(""); showToast("Idee gespeichert 💡");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-weit)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎥 RED Creator</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Content-Pipeline: Idee → geplant → produziert → veröffentlicht. {gesamt} Beitrag/Beiträge, ohne KI.</div>
        </div>

        <div className="wow-card" style={{ padding: 12, marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Neue Content-Idee …" aria-label="Neue Content-Idee" value={titel} onChange={(e) => setTitel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ideeAnlegen()} style={{ flex: 1, minWidth: 180 }} />
          <select value={plattform} onChange={(e) => setPlattform(e.target.value)} aria-label="Plattform">
            {PLATTFORMEN.map((pf) => <option key={pf}>{pf}</option>)}
          </select>
          <button className="wow-btn" onClick={ideeAnlegen}>＋ Idee</button>
        </div>

        {/* 500er #347: Plattform-Filter-Chips */}
        {gesamt > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }} data-e2e="plattform-chips">
            <button className={`wow-chip${pfFilter === "" ? " active" : ""}`} onClick={() => setPfFilter("")}>Alle</button>
            {PLATTFORMEN.map((pf) => (
              <button key={pf} className={`wow-chip${pfFilter === pf ? " active" : ""}`} aria-pressed={pfFilter === pf}
                onClick={() => setPfFilter(pfFilter === pf ? "" : pf)}>
                {pf}
              </button>
            ))}
          </div>
        )}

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
                      {st !== "idee" && <button className="wow-btn" aria-label="Zurück" title="Zurück" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => update(schiebeIdee(i.id, -1))}>←</button>}
                      {st !== "veroeffentlicht" && <button className="wow-btn" aria-label="Weiter" title="Weiter" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => update(schiebeIdee(i.id, 1))}>→</button>}
                      <input type="date" value={i.datum} onChange={(e) => update(setzeIdeeDatum(i.id, e.target.value))} aria-label="Datum" style={{ fontSize: 10, flex: 1, minWidth: 90 }} />
                      <button className="wow-btn" aria-label="Löschen" title="Löschen" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => { if (confirm(`„${i.titel}" löschen?`)) update(loescheIdee(i.id)); }}>🗑</button>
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
