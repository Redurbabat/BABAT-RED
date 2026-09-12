import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { sichtbareEntdeckungen } from "./services/DiscoverService";
import { verwerfe } from "./services/discoverVerworfen";

/* ============================================================
 * ✨ RED Discover — deine täglichen Entdeckungen.
 * Zeigt, was RED heute in deinen Daten gefunden hat — jede Zeile mit
 * Sprung in den passenden Bereich. Reine Ableitung (DiscoverService).
 * ============================================================ */

const AKZENT = "#e8b339";

export function RedDiscover({ onNavigate, showToast }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [, setTick] = useState(0); // Re-Render nach Verwerfen (localStorage-Filter)
  const entdeckungen = sichtbareEntdeckungen(db);
  const heute = new Date().toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <GlowRing value={Math.min(100, entdeckungen.length * 14)} size={54} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>✨ RED Discover</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Was RED heute für dich entdeckt hat · {heute}
            </div>
          </div>
        </div>

        {entdeckungen.length === 0 ? (
          <div className="wow-card" style={{ padding: 28, textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 40 }}>🌱</div>
            <h2 style={{ marginTop: 8 }}>Noch nichts zu entdecken</h2>
            <p style={{ opacity: 0.7, fontSize: 14 }}>
              Sobald du Karten, Fächer, Ziele oder Notizen anlegst, findet RED hier täglich neue Zusammenhänge.
            </p>
            <button onClick={() => onNavigate("dashboard")} style={{ fontWeight: 600 }}>Zum Dashboard</button>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, opacity: 0.7, margin: "14px 0 12px" }}>
              {entdeckungen.length} Entdeckung{entdeckungen.length === 1 ? "" : "en"} — das Wichtigste zuerst.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {entdeckungen.map((e, i) => (
                <div key={`${e.typ}-${i}`} className="wow-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ fontSize: 24, lineHeight: 1 }}>{e.icon}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{e.titel}</div>
                    <div style={{ fontSize: 12.5, opacity: 0.65, marginTop: 2 }}>{e.detail}</div>
                  </div>
                  <button onClick={() => onNavigate(e.zielTab)} style={{ fontWeight: 600, whiteSpace: "nowrap" }}>Ansehen →</button>
                  <button
                    onClick={() => { verwerfe(e.typ, e.titel); setTick((t) => t + 1); showToast("Für heute ausgeblendet"); }}
                    aria-label={`„${e.titel}" für heute ausblenden`}
                    title="Für heute ausblenden"
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted-c)", fontSize: 18, lineHeight: 1, padding: "2px 4px", flex: "none" }}
                  >×</button>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
              RED Discover leitet alles aus deinen lokalen Daten ab — es speichert nichts Eigenes.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
