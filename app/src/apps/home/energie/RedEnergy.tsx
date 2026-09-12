import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueEnergie, WOCHENTAGE } from "./services/EnergyService";

/* ============================================================
 * ⚡ RED Energy — dein Aktivitäts-Rhythmus (Stunde × Wochentag). Zeigt, wann du
 * am aktivsten bist. Rein lokal aus deinen Zeitstempeln abgeleitet.
 * ============================================================ */

const AKZENT = "#fbbf24";

export function RedEnergy({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const e = useMemo(() => baueEnergie(db), [db]);
  const maxStunde = Math.max(...e.proStunde, 1);
  const maxWt = Math.max(...e.proWochentag, 1);
  const farbe = (v: number) => v === 0 ? "rgba(255,255,255,0.04)" : `color-mix(in srgb, ${AKZENT} ${Math.round(15 + (v / e.maxZelle) * 85)}%, transparent)`;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>⚡ Energy Graph</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wann bist du produktiv? Dein Aktivitäts-Rhythmus aus Notizen, Terminen und OS-Aktivität — lokal abgeleitet.
          </div>
        </div>

        {e.gesamt === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch zu wenig Aktivität mit Zeitstempel. Arbeite ein paar Tage mit RED — dann zeichnet sich dein Rhythmus ab.
            <div style={{ marginTop: 8 }}><button className="wow-chip" onClick={() => onNavigate("wissen")}>🧠 Notiz anlegen</button></div>
          </div>
        ) : (
          <>
            {/* Kernaussage */}
            <div className="wow-card" style={{ padding: 16, marginBottom: 12, borderLeft: `3px solid ${AKZENT}` }}>
              <div style={{ fontSize: 15.5 }}>
                Du bist <b>{e.phase}</b> — am aktivsten um <b>{String(e.topStunde).padStart(2, "0")}:00 Uhr</b>, meist am <b>{WOCHENTAGE[e.topWochentag]}</b>.
              </div>
              <div style={{ fontSize: 12, opacity: 0.6, marginTop: 6 }}>{e.gesamt} Aktivitäten mit Zeitstempel ausgewertet.</div>
            </div>

            {/* Heatmap 7×24 */}
            <div className="wow-card" style={{ padding: 14, marginBottom: 12, overflowX: "auto" }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>🗓 Woche × Stunde</div>
              <div style={{ display: "grid", gridTemplateColumns: `28px repeat(24, 1fr)`, gap: 2, minWidth: 560 }}>
                <div />
                {Array.from({ length: 24 }, (_, h) => (
                  <div key={h} style={{ fontSize: 8.5, opacity: 0.5, textAlign: "center" }}>{h % 3 === 0 ? h : ""}</div>
                ))}
                {e.heat.map((reihe, w) => (
                  <FragmentRow key={w} label={WOCHENTAGE[w]} reihe={reihe} farbe={farbe} />
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
              {/* Stunden */}
              <div className="wow-card" style={{ padding: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 10 }}>🕐 Nach Uhrzeit</div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 90 }}>
                  {e.proStunde.map((v, h) => (
                    <div key={h} title={`${h}:00 — ${v}`} style={{ flex: 1, height: `${Math.max(2, (v / maxStunde) * 100)}%`, background: h === e.topStunde ? AKZENT : "rgba(251,191,36,0.35)", borderRadius: 2 }} />
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, opacity: 0.5, marginTop: 4 }}><span>0</span><span>6</span><span>12</span><span>18</span><span>23</span></div>
              </div>

              {/* Wochentage */}
              <div className="wow-card" style={{ padding: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 10 }}>📆 Nach Wochentag</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {e.proWochentag.map((v, w) => (
                    <div key={w} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 24, fontSize: 12, opacity: 0.7 }}>{WOCHENTAGE[w]}</span>
                      <div style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(v / maxWt) * 100}%`, background: w === e.topWochentag ? AKZENT : "rgba(251,191,36,0.4)" }} />
                      </div>
                      <span style={{ width: 24, fontSize: 11, opacity: 0.6, textAlign: "right" }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Alles lokal. Tagebuch, Tresor und Intima fließen NICHT in den Rhythmus ein.
        </div>
      </div>
    </div>
  );
}

function FragmentRow({ label, reihe, farbe }: { label: string; reihe: number[]; farbe: (v: number) => string }) {
  return (
    <>
      <div style={{ fontSize: 9.5, opacity: 0.6, display: "flex", alignItems: "center" }}>{label}</div>
      {reihe.map((v, h) => (
        <div key={h} title={`${label} ${h}:00 — ${v}`} style={{ aspectRatio: "1", borderRadius: 2, background: farbe(v) }} />
      ))}
    </>
  );
}
