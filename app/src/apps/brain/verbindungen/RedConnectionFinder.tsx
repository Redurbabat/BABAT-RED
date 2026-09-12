import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { findeVerbindungen, verbinde, type Verbindung } from "./services/ConnectionFinderService";

/* ============================================================
 * 🔗 RED Connection Finder — versteckte Verbindungen zwischen Notizen, die
 * (noch) nicht verlinkt sind. Ein Klick macht daraus eine echte [[Verbindung]].
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedConnectionFinder({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [n, setN] = useState(15);
  const verb = useMemo(() => findeVerbindungen(db), [db]);
  const top = verb.slice(0, n);

  const verknuepfen = (v: Verbindung) => {
    update(verbinde(v.a.id, v.b.titel));
    showToast(`🔗 „${v.a.titel}" → „${v.b.titel}" verbunden.`);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔗 Connection Finder</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Versteckte Verbindungen zwischen deinen Notizen — Ideen, die zusammengehören, aber noch nicht verlinkt sind.
          </div>
        </div>

        {verb.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.75 }}>
            Noch keine versteckten Verbindungen gefunden. Je mehr Notizen mit <code>#tags</code> und <code>[[Links]]</code>,
            desto mehr Muster erkennt RED. <button className="wow-chip" onClick={() => onNavigate("wissen")}>🧠 Zu den Notizen</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {top.map((v) => (
                <div key={`${v.a.id}|${v.b.id}`} className="wow-card" style={{ padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <button className="wow-chip" onClick={() => { showToast(`„${v.a.titel}"`); onNavigate("wissen"); }}
                      style={{ fontWeight: 650, maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {v.a.titel}
                    </button>
                    <span style={{ opacity: 0.5 }}>↔</span>
                    <button className="wow-chip" onClick={() => { showToast(`„${v.b.titel}"`); onNavigate("wissen"); }}
                      style={{ fontWeight: 650, maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {v.b.titel}
                    </button>
                    <span style={{ marginLeft: "auto", fontSize: 12, color: AKZENT, fontWeight: 800 }}>{v.staerke}%</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                    {v.gruende.map((g, k) => (
                      <span key={k} style={{ fontSize: 11, opacity: 0.7, padding: "2px 8px", borderRadius: 7, background: "rgba(255,255,255,0.05)" }}>{g}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <button className="wow-btn" style={{ fontSize: 12.5, fontWeight: 600 }} onClick={() => verknuepfen(v)}>
                      🔗 Jetzt verbinden →
                    </button>
                    <span style={{ fontSize: 10.5, opacity: 0.45, marginLeft: 8 }}>hängt „Verwandt: [[{v.b.titel}]]" an „{v.a.titel}" an</span>
                  </div>
                </div>
              ))}
            </div>
            {n < verb.length && (
              <button className="wow-chip" style={{ marginTop: 12, fontSize: 12.5 }} onClick={() => setN((v) => v + 15)}>
                Mehr anzeigen ({verb.length - n}) →
              </button>
            )}
          </>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Rein lokal aus Tags, Links und Begriffen berechnet — nichts verlässt das Gerät.
        </div>
      </div>
    </div>
  );
}
