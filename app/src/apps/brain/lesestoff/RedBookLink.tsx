import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueBuchBezuege } from "./services/BookLinkService";

const AKZENT = "#8fa5ae";

export function RedBookLink({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const buecher = useMemo(() => baueBuchBezuege(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📚 Bücher im Netz</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED verknüpft jedes Buch automatisch mit deinem Wissen — welche Notizen und Themen zu welchem Buch passen.</div>
        </div>
        {buecher.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Buch-Verknüpfungen. Lege ein Buch (Bereich Bücher) oder eine Notiz mit <b>typ: book</b> an — RED findet die passenden Notizen dazu.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {buecher.map((b, i) => (
              <div key={i} className="wow-card" style={{ padding: 15 }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: AKZENT }}>📖 {b.titel}{b.autor ? <span style={{ opacity: 0.6, fontWeight: 400, fontSize: 12.5 }}> · {b.autor}</span> : null}</div>
                  <span style={{ fontSize: 11, opacity: 0.55 }}>{b.verwandte.length} Bezug/Bezüge</span>
                </div>
                {b.themen.length > 0 && <div style={{ marginTop: 7, display: "flex", gap: 5, flexWrap: "wrap" }}>{b.themen.map((t) => <span key={t} className="wow-chip" style={{ fontSize: 11 }}>#{t}</span>)}</div>}
                <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 3 }}>
                  {b.verwandte.map((n) => (
                    <button key={n.id} onClick={() => { showToast(`„${n.titel}"`); onNavigate("wissen"); }} style={{ background: "none", border: "none", color: "inherit", textAlign: "left", cursor: "pointer", fontSize: 12.5, opacity: 0.82, padding: "2px 0" }}>↳ {n.titel}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal aus deinen Büchern & Notizen abgeleitet.</div>
      </div>
    </div>
  );
}
