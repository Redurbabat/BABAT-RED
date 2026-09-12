import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueTwin } from "./services/CognitiveTwinService";
import { sanitizeHtml } from "../../../utils/sanitize";

/* ============================================================
 * 🪞 RED Twin — dein kognitiver Digital-Zwilling. Das Flaggschiff-Cockpit, das
 * die ganze Intelligence-Suite bündelt: wer du denkerisch bist, was heute zählt,
 * wo Risiken liegen. Alles lokal aus deinen Daten abgeleitet.
 * ============================================================ */

const AKZENT = "#f08b95";

export function RedTwin({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const t = useMemo(() => baueTwin(db), [db]);

  const fett = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 25 }}>🪞 RED Twin</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein kognitiver Zwilling — aus allem, was du weißt, willst und entscheidest. Lokal, privat, deterministisch.
          </div>
        </div>

        {/* Hero: So denkst du + Philosophie */}
        <div className="wow-card" style={{ padding: 18, marginBottom: 12, borderLeft: `3px solid ${AKZENT}` }}>
          <div style={{ fontSize: 11, letterSpacing: 1, opacity: 0.6, marginBottom: 4 }}>DEIN DENK-PROFIL</div>
          <div style={{ fontSize: 15.5, lineHeight: 1.5 }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(fett(t.profil.zusammenfassung)) }} />
          <div style={{ fontSize: 13, opacity: 0.8, marginTop: 8, fontStyle: "italic" }}>„{t.philosophie}"</div>
          <div style={{ display: "flex", gap: 14, marginTop: 10, flexWrap: "wrap", fontSize: 12, opacity: 0.7 }}>
            <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("dna")}>🧬 Knowledge DNA →</button>
            <span>🧠 {t.gesamtNotizen} Notizen</span>
            <span>🔗 {t.profil.verbindungen} Verbindungen</span>
          </div>
        </div>

        {/* Größter Hebel heute */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>⚡ Größter Hebel heute</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {t.hebel.map((h, i) => (
              <button key={i} className="wow-chip" style={{ textAlign: "left", fontSize: 13, width: "100%" }}
                onClick={() => { showToast("Los geht's →"); onNavigate(h.tab as TabId); }}>
                {h.icon} {h.text}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
          {/* Ziel-Gravitation (#21) */}
          {t.gravitation.length > 0 && (
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700 }}>🎯 Ziel-Gravitation</div>
              <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 10 }}>welche Aktionen dich wirklich ziehen</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {t.gravitation.map((g, i) => (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600 }}>
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.ziel}</span>
                      <span style={{ opacity: 0.6, flexShrink: 0 }}>{g.zug > 0 ? `${g.zug}× Zug` : "kein Zug"}</span>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
                      {g.gewohnheiten.map((h, k) => <span key={"h" + k} style={{ fontSize: 11, padding: "1px 7px", borderRadius: 6, background: "rgba(74,222,128,0.12)", color: "var(--red-ink-gut)" }}>{h}</span>)}
                      {g.notizen.map((h, k) => <span key={"n" + k} style={{ fontSize: 11, padding: "1px 7px", borderRadius: 6, background: "rgba(167,139,250,0.14)" }}>📝 {h}</span>)}
                      {g.zug === 0 && <span style={{ fontSize: 11, opacity: 0.5 }}>— noch keine ausgerichtete Aktion</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prägende Notizen */}
          {t.kern.length > 0 && (
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700 }}>🏅 Was dich trägt</div>
              <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 10 }}>deine Kern-Notizen</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {t.kern.map((e) => (
                  <button key={e.notiz.id} className="wow-chip" style={{ textAlign: "left", fontSize: 12.5, display: "flex", justifyContent: "space-between", gap: 8 }}
                    onClick={() => { showToast(`„${e.notiz.titel}"`); onNavigate("memoryrank"); }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.notiz.titel}</span>
                    <b style={{ color: AKZENT }}>{e.score}</b>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Risiken */}
          {t.risiken.length > 0 && (
            <div className="wow-card" style={{ padding: 14, borderLeft: "3px solid #e0404d" }}>
              <div style={{ fontWeight: 700 }}>⚠️ Frühwarnung</div>
              <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 10 }}>was dein Zwilling bemerkt</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, opacity: 0.85, display: "flex", flexDirection: "column", gap: 5 }}>
                {t.risiken.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          )}

          {/* Frische Verbindung */}
          {t.verbindung && (
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700 }}>🔗 Frische Verbindung</div>
              <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 10 }}>zwei Ideen, die zusammengehören</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{t.verbindung.a.titel} ↔ {t.verbindung.b.titel}</div>
              <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 4 }}>{t.verbindung.gruende[0]}</div>
              <button className="wow-chip" style={{ fontSize: 12, marginTop: 8 }} onClick={() => onNavigate("verbindungen")}>alle Verbindungen →</button>
            </div>
          )}

          {/* Offene Entscheidungen */}
          {t.entscheidungen.length > 0 && (
            <div className="wow-card" style={{ padding: 14 }}>
              <div style={{ fontWeight: 700 }}>⚖️ Offene Entscheidungen</div>
              <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 10 }}>noch nicht entschieden</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {t.entscheidungen.map((n) => (
                  <button key={n.id} className="wow-chip" style={{ textAlign: "left", fontSize: 12.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    onClick={() => { showToast(`„${n.titel}"`); onNavigate("entscheidung"); }}>
                    ⚖️ {n.titel}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Der Zwilling wächst mit jeder Notiz, jedem Ziel, jeder Entscheidung — vollständig lokal, niemals an eine KI.
        </div>
      </div>
    </div>
  );
}
