import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueRoute, type Ampel } from "./services/LifeGpsService";

const AKZENT = "#34d399";
const AMPEL_FARBE: Record<Ampel, string> = { gruen: "#34d399", gelb: "#fbbf24", rot: "#f87171" };
const AMPEL_ICON: Record<Ampel, string> = { gruen: "🟢", gelb: "🟡", rot: "🔴" };

export function RedLifeGps({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const { etappen, freieFahrt } = useMemo(() => baueRoute(db), [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧭 RED Life GPS</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Deine Route aus Zielen, Prüfungen und Gewohnheiten — rein lokal berechnet, ohne KI.
          </div>
        </div>

        {etappen.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Keine Route — lege Ziele, Prüfungen oder Gewohnheiten an, dann berechnet RED deinen Weg.
          </div>
        ) : (
          <>
            <div className="wow-card" style={{ padding: 12, marginBottom: 14, borderLeft: `3px solid ${freieFahrt ? AKZENT : "#fbbf24"}` }}>
              <b style={{ fontSize: 13.5 }}>{freieFahrt ? "🟢 Freie Fahrt — alles auf Kurs." : `📍 ${etappen.length} Etappe(n) auf deiner Route — die dringendste zuerst.`}</b>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {etappen.map((e, i) => (
                <div key={e.id} style={{ display: "flex", gap: 12 }}>
                  {/* Routen-Linie */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 22 }}>
                    <div style={{ width: 12, height: 12, borderRadius: "50%", background: AMPEL_FARBE[e.ampel], marginTop: 18, boxShadow: `0 0 8px ${AMPEL_FARBE[e.ampel]}` }} />
                    {i < etappen.length - 1 && <div style={{ flex: 1, width: 2, background: "rgba(255,255,255,0.12)" }} />}
                  </div>
                  <button className="wow-card" onClick={() => onNavigate(e.sprungTab)}
                    style={{ flex: 1, padding: 12, marginBottom: 10, textAlign: "left", cursor: "pointer", display: "block" }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{e.icon} {e.titel}</div>
                    <div style={{ fontSize: 11.5, opacity: 0.65, margin: "3px 0" }}>{AMPEL_ICON[e.ampel]} {e.begruendung}</div>
                    <div style={{ fontSize: 12, color: AKZENT }}>→ {e.naechsterSchritt}</div>
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 12 }}>
          Klick auf eine Etappe springt zum Bereich. Tagebuch/Tresor/Intima fließen nie ein.
        </div>
      </div>
    </div>
  );
}
