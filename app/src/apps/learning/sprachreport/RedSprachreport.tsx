import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { lexisStats, heutePlan, leseLexis } from "../lexis/services/LexisService";

/* ============================================================
 * 📊 RED Sprachreport — Wochenüberblick der LEXIS-Sprache.
 * Rein abgeleitet (lexisStats + heutePlan). Fortschritt, Themen, Ziel.
 * ============================================================ */

const AKZENT = "#2dd4bf";

export function RedSprachreport({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const stats = useMemo(() => lexisStats(db), [db]);
  const plan = useMemo(() => heutePlan(db), [db]);
  const l = leseLexis(db);
  const prozent = stats.gesamt ? Math.round((stats.gelernt / stats.gesamt) * 100) : 0;
  const topThemen = [...stats.jeThema].sort((a, b) => b.gelernt - a.gelernt).slice(0, 6);
  const heuteOffen = plan.neu.length + plan.wdh.length;

  const kachel = (icon: string, wert: string | number, label: string, farbe: string) => (
    <div className="wow-card" style={{ padding: 14, textAlign: "center", borderTop: `3px solid ${farbe}` }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: farbe }}>{wert}</div>
      <div style={{ fontSize: 11.5, opacity: 0.7 }}>{label}</div>
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 740, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <GlowRing value={prozent} size={56} color={AKZENT} label={`${prozent}%`} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📊 RED Sprachreport</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Sprache „{l.aktiv}" · {stats.gelernt}/{stats.gesamt} Wörter gelernt · {stats.streak} Tage Streak
            </div>
          </div>
        </div>

        {stats.gesamt === 0 ? (
          <div className="wow-card" style={{ padding: 24, textAlign: "center", display: "grid", gap: 10, justifyItems: "center" }} data-e2e="report-leer">
            <span style={{ fontSize: 34 }} aria-hidden="true">📊</span>
            <strong>Noch kein Sprach-Fortschritt</strong>
            <p style={{ opacity: 0.7, fontSize: 13, margin: 0 }}>Lerne in RED Lexis erste Wörter — dann füllt sich hier dein Wochenreport (Streak, Themen, Ziele).</p>
            <button className="wow-btn" onClick={() => onNavigate("lexis")}>🗣 In RED Lexis starten</button>
          </div>
        ) : (
        <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10, marginBottom: 16 }}>
          {kachel("📚", stats.gelernt, "gelernt", "#67e8f9")}
          {kachel("💪", stats.aktiv, "sitzt gut", "#4ade80")}
          {kachel("⏰", stats.faellig, "fällig", "#e8b339")}
          {kachel("⭐", stats.favoriten, "Favoriten", "#facc15")}
          {kachel("🔥", stats.streak, "Streak", "#fb923c")}
          {kachel("✨", stats.xp, "LEXIS-XP", "#a78bfa")}
        </div>

        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 22 }}>🎯</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>Heute noch offen: {heuteOffen} Wörter</div>
              <div style={{ fontSize: 12.5, opacity: 0.65 }}>{plan.wdh.length} Wiederholung · {plan.neu.length} neu</div>
            </div>
            <button className="wow-btn" style={{ fontWeight: 600 }} onClick={() => onNavigate("lexis")}>Üben →</button>
          </div>
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>📈 Themen-Fortschritt</div>
          {topThemen.length === 0 ? (
            <div style={{ opacity: 0.65, fontSize: 13 }}>Noch keine Themen. <button className="wow-chip" onClick={() => onNavigate("lexis")}>Zu RED Lexis →</button></div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {topThemen.map((t) => {
                const p = t.anzahl ? Math.round((t.gelernt / t.anzahl) * 100) : 0;
                return (
                  <div key={t.thema}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                      <span>{t.thema}</span><span style={{ opacity: 0.7 }}>{t.gelernt}/{t.anzahl}</span>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: "var(--panel-2)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${p}%`, background: AKZENT }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}
