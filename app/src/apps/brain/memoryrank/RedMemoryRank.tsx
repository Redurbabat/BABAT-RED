import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { berechneMemoryRank, type RangEintrag } from "./services/MemoryRankService";

/* ============================================================
 * 🏅 RED MemoryRank — Notizen nach Wichtigkeit statt nach Datum.
 * PageRank über den [[Wikilink]]-Graphen × Typ × Frische × Favorit.
 * Zeigt, WELCHE Gedanken dein Denken am stärksten tragen — und warum.
 * ============================================================ */

const AKZENT = "#a78bfa";

export function RedMemoryRank({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [n, setN] = useState(20);
  const erg = useMemo(() => berechneMemoryRank(db), [db]);
  const top = erg.eintraege.slice(0, n);
  const maxHeat = erg.heatmap[0]?.gewicht || 1;

  const oeffne = (e: RangEintrag) => { showToast(`🏅 „${e.notiz.titel}" — Rang ${e.score}`); onNavigate("wissen"); };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🏅 MemoryRank</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Google hat PageRank — RED hat MemoryRank. Deine Notizen nach <b>Wichtigkeit</b> (Verbindungen ×
            Typ × Frische), nicht nach Datum. {erg.gesamt} Notizen gewertet.
          </div>
        </div>

        {erg.gesamt === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.75 }}>
            Noch keine Notizen. Lege im <button className="wow-chip" onClick={() => onNavigate("wissen")}>🧠 Wissens-Bereich</button> welche an und verlinke sie mit <code>[[Titel]]</code> — dann bewertet MemoryRank sie.
          </div>
        ) : (
          <>
            {/* Heatmap der Themen (Memory Heatmap, Vision #12) */}
            {erg.heatmap.length > 0 && (
              <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>🔥 Themen-Heatmap — was dich gerade trägt</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {erg.heatmap.map((h) => {
                    const t = h.gewicht / maxHeat; // 0..1
                    return (
                      <span key={h.tag} className="wow-chip" title={`${h.anzahl} Notizen · Gewicht ${Math.round(h.gewicht)}`}
                        style={{
                          fontSize: 12 + t * 5,
                          background: `color-mix(in srgb, ${AKZENT} ${Math.round(12 + t * 45)}%, transparent)`,
                          borderColor: `color-mix(in srgb, ${AKZENT} ${Math.round(30 + t * 50)}%, transparent)`,
                        }}>
                        #{h.tag} <b style={{ opacity: 0.7 }}>{h.anzahl}</b>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rangliste */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {top.map((e, i) => (
                <button key={e.notiz.id} className="wow-card" onClick={() => oeffne(e)}
                  style={{ padding: "11px 14px", textAlign: "left", cursor: "pointer", display: "grid", gridTemplateColumns: "34px 1fr auto", gap: 12, alignItems: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, opacity: i < 3 ? 1 : 0.5, textAlign: "center" }}>
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 650, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.notiz.titel}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 4 }}>
                      {e.gruende.map((g, k) => (
                        <span key={k} style={{ fontSize: 10.5, opacity: 0.62, padding: "1px 6px", borderRadius: 6, background: "rgba(255,255,255,0.05)" }}>{g}</span>
                      ))}
                    </div>
                    {/* Score-Balken */}
                    <div role="progressbar" aria-valuenow={Math.round(e.score)} aria-valuemin={0} aria-valuemax={100} aria-label="Relevanz" style={{ height: 4, borderRadius: 3, marginTop: 6, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${e.score}%`, background: `linear-gradient(90deg, ${AKZENT}, #f472b6)` }} />
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: AKZENT, lineHeight: 1 }}>{e.score}</div>
                    <div style={{ fontSize: 9.5, opacity: 0.5 }}>Rang</div>
                  </div>
                </button>
              ))}
            </div>

            {n < erg.eintraege.length && (
              <button className="wow-chip" style={{ marginTop: 12, fontSize: 12.5 }} onClick={() => setN((v) => v + 20)}>
                Mehr anzeigen ({erg.eintraege.length - n}) →
              </button>
            )}
          </>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Alles lokal & deterministisch aus deinen Verlinkungen berechnet — nichts verlässt das Gerät.
        </div>
      </div>
    </div>
  );
}
