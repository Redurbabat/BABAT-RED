import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueKnowledgeDna, type Trend } from "./services/KnowledgeDnaService";
import { sanitizeHtml } from "../../../utils/sanitize";

/* ============================================================
 * 🧬 RED Knowledge DNA — dein abgeleitetes Denk-Profil.
 * Themen-DNA (mit Trend), Denkstile, prägende Notizen, Bücher/Personen.
 * Grundstein für den Digital Twin. Alles lokal aus deinen Notizen abgeleitet.
 * ============================================================ */

const AKZENT = "#a78bfa";
const TREND_ICON: Record<Trend, string> = { wachsend: "📈", stabil: "▬", abklingend: "📉" };
const TREND_FARBE: Record<Trend, string> = { wachsend: "#4ade80", stabil: "#94a3b8", abklingend: "#f472b6" };

export function RedKnowledgeDna({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const dna = useMemo(() => baueKnowledgeDna(db), [db]);
  const maxThema = dna.themen[0]?.gewicht || 1;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧬 Knowledge DNA</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein Denk-Profil, aus deinen Notizen abgeleitet — Grundstein für den Digital Twin.
          </div>
        </div>

        {/* So denkst du */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14, borderLeft: `3px solid ${AKZENT}` }}>
          <div style={{ fontSize: 11, letterSpacing: 1, opacity: 0.6, marginBottom: 4 }}>SO DENKST DU</div>
          <div style={{ fontSize: 15, lineHeight: 1.5 }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(fett(dna.zusammenfassung)) }} />
          <div style={{ display: "flex", gap: 14, marginTop: 10, flexWrap: "wrap", fontSize: 12, opacity: 0.7 }}>
            <span>🧠 {dna.gesamt} Notizen</span>
            <span>🔗 {dna.verbindungen} Verbindungen</span>
            <span>🕸 {dna.dichte} Ø Dichte</span>
          </div>
        </div>

        {dna.gesamt === 0 ? null : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
            {/* Themen-DNA */}
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>🧬 Themen-DNA</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {dna.themen.slice(0, 10).map((t) => (
                  <div key={t.tag}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                      <span>#{t.tag} <span style={{ color: TREND_FARBE[t.trend], fontSize: 11 }}>{TREND_ICON[t.trend]} {t.trend}</span></span>
                      <span style={{ opacity: 0.55 }}>{t.anzahl}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 4, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${Math.max(6, (t.gewicht / maxThema) * 100)}%`, background: `linear-gradient(90deg, ${AKZENT}, #f472b6)` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Denkstile */}
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>🧩 Denkstile</div>
              {dna.denkstile.length === 0 ? (
                <div style={{ fontSize: 12.5, opacity: 0.6 }}>
                  Noch keine Notiz-Typen. Setze im Notiz-Editor einen Typ (Decision/Research/Projekt …) — dann erkennt RED, wie du denkst.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {dna.denkstile.map((s) => (
                    <div key={s.typ}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                        <span>{s.label}</span><span style={{ opacity: 0.6 }}>{s.anteil} %</span>
                      </div>
                      <div role="progressbar" aria-valuenow={Math.round(s.anteil)} aria-valuemin={0} aria-valuemax={100} aria-label="Themen-Anteil" style={{ height: 6, borderRadius: 4, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${s.anteil}%`, background: AKZENT }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Prägende Notizen */}
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>🏅 Was dich prägt</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {dna.praegend.map((e, i) => (
                  <button key={e.notiz.id} className="wow-chip" onClick={() => { showToast(`„${e.notiz.titel}"`); onNavigate("wissen"); }}
                    style={{ textAlign: "left", fontSize: 12.5, display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i + 1}. {e.notiz.titel}</span>
                    <b style={{ color: AKZENT }}>{e.score}</b>
                  </button>
                ))}
              </div>
              <button className="wow-chip" style={{ marginTop: 8, fontSize: 12 }} onClick={() => onNavigate("memoryrank")}>
                Volle Rangliste → MemoryRank
              </button>
            </div>

            {/* Bücher & Personen, die dich formen */}
            {(dna.buecher.length > 0 || dna.personen.length > 0) && (
              <div className="wow-card" style={{ padding: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 10 }}>📖 Einflüsse</div>
                {dna.buecher.length > 0 && (
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 4 }}>BÜCHER</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {dna.buecher.map((b) => <span key={b.id} className="wow-chip" style={{ fontSize: 12 }}>📖 {b.titel}</span>)}
                    </div>
                  </div>
                )}
                {dna.personen.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 4 }}>PERSONEN</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {dna.personen.map((b) => <span key={b.id} className="wow-chip" style={{ fontSize: 12 }}>👤 {b.titel}</span>)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Alles lokal aus deinen Notizen abgeleitet — nichts verlässt das Gerät, nichts geht an eine KI.
        </div>
      </div>
    </div>
  );
}

/** **fett** → <b>fett</b> (nur diese eine Markierung, Eingabe ist intern erzeugt). */
function fett(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}
