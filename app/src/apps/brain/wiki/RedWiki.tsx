import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueWiki } from "./services/WikiService";

const AKZENT = "#aa9ab8";

export function RedWiki({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const alle = useMemo(() => baueWiki(db), [db]);
  const [q, setQ] = useState("");
  const artikel = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? alle.filter((a) => a.begriff.toLowerCase().includes(s) || a.definition.toLowerCase().includes(s)) : alle;
  }, [alle, q]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📖 Deine Wikipedia</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED verwandelt deine wiederkehrenden Themen in Artikel — Definition, verwandte Notizen und Verweise. Automatisch aus deinen Notizen.</div>
        </div>
        {alle.length > 0 && (
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 Artikel durchsuchen…" aria-label="Artikel durchsuchen" className="wow-card" style={{ width: "100%", padding: "10px 13px", marginBottom: 12, border: "none", outline: "none", fontSize: 14, color: "inherit", background: "rgba(255,255,255,.05)" }} />
        )}
        {artikel.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            {alle.length === 0 ? <>Noch keine Artikel. Verwende <b>#Tags</b> und <b>[[Wikilinks]]</b> in deinen Notizen — RED baut daraus deine persönliche Enzyklopädie.</> : "Kein Artikel passt zur Suche."}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 10 }}>
            {artikel.map((a) => (
              <button key={a.quelle + a.begriff} className="wow-card" onClick={() => { showToast(`„${a.begriff}"`); onNavigate("wissen"); }} style={{ padding: 14, textAlign: "left", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 15.5, color: AKZENT }}>{a.quelle === "tag" ? "#" : ""}{a.begriff}</span>
                  <span style={{ fontSize: 11, opacity: 0.55 }}>{a.anzahl}× · {a.backlinks} ↩</span>
                </div>
                <div style={{ fontSize: 12.5, opacity: 0.75, marginTop: 6, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{a.definition}</div>
                <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>{a.notizen.slice(0, 3).map((n) => n.titel).join(" · ")}</div>
              </button>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal. Tagebuch/Tresor/Intima bleiben außen vor.</div>
      </div>
    </div>
  );
}
