import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { badges, leseGamification, levelFuer, evolutionStufe } from "../missionen/MissionService";
import { JahresPoster } from "./JahresPoster";
import { berechneLifeScore } from "../lifescore/services/LifeScoreService";

/* ============================================================
 * 🏅 RED Erfolge — Badges, Level & LifeScore an einem Ort (reuse
 * MissionService.badges + LifeScoreService). Rein abgeleitet.
 * ============================================================ */

const AKZENT = "#facc15";

export function RedErfolge({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const gami = useMemo(() => leseGamification(db), [db]);
  const lvl = useMemo(() => levelFuer(gami.xp), [gami]);
  const evo = evolutionStufe(lvl.level);
  const alle = useMemo(() => badges(db), [db]);
  const life = useMemo(() => berechneLifeScore(db), [db]);
  const erreicht = alle.filter((b) => b.erreicht).length;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <GlowRing value={lvl.proLevel ? Math.round((lvl.imLevel / lvl.proLevel) * 100) : 0} size={58} color={AKZENT} label={`Lvl ${lvl.level}`} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🏅 RED Erfolge</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              {evo.ico} {evo.titel} · {gami.xp} XP · {erreicht}/{alle.length} Abzeichen · {gami.streak} Tage Streak
            </div>
          </div>
        </div>

        {/* LifeScore */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
            <div style={{ fontSize: 22 }}>{life.stufe.ico}</div>
            <div style={{ fontWeight: 700 }}>LifeScore: {life.score ?? "—"}{life.score != null ? "/100" : ""}</div>
            <span className="wow-chip" style={{ marginLeft: "auto", color: life.stufe.farbe }}>{life.stufe.label}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {life.teile.filter((t) => t.wert != null).map((t) => (
              <div key={t.id}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 2 }}>
                  <span>{t.ico} {t.label}</span><span style={{ opacity: 0.7 }}>{t.wert}</span>
                </div>
                <div role="progressbar" aria-valuenow={t.wert ?? 0} aria-valuemin={0} aria-valuemax={100} aria-label={t.label} style={{ height: 6, borderRadius: 999, background: "var(--panel-2)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${t.wert}%`, background: AKZENT }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 500er #360: fast erreichte Abzeichen — „noch X bis …" */}
        {(() => {
          const fast = alle
            .filter((b) => !b.erreicht && b.ziel > 1 && b.ist > 0)
            .sort((a, b) => b.ist / b.ziel - a.ist / a.ziel)
            .slice(0, 3);
          if (!fast.length) return null;
          return (
            <div className="wow-card" style={{ padding: 16, marginBottom: 14 }} data-e2e="fast-erreicht">
              <div style={{ fontWeight: 700, marginBottom: 8 }}>⏳ Fast erreicht</div>
              <div style={{ display: "grid", gap: 8 }}>
                {fast.map((b) => (
                  <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                    <span style={{ fontSize: 20 }}>{b.ico}</span>
                    <span style={{ flex: 1 }}>
                      <strong>Noch {b.ziel - b.ist}</strong> bis „{b.titel}"
                      <span role="progressbar" aria-valuenow={Math.min(99, Math.round((b.ist / b.ziel) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label={b.titel} style={{ display: "block", height: 5, borderRadius: 999, background: "var(--panel-2)", marginTop: 4, overflow: "hidden" }}>
                        <span style={{ display: "block", height: "100%", width: `${Math.min(99, Math.round((b.ist / b.ziel) * 100))}%`, background: AKZENT }} />
                      </span>
                    </span>
                    <span style={{ opacity: 0.6, fontSize: 12 }}>{b.ist}/{b.ziel}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Badges */}
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>🎖 Abzeichen</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
            {alle.map((b) => (
              <div key={b.id} style={{ padding: 12, borderRadius: 12, textAlign: "center",
                background: b.erreicht ? AKZENT + "1a" : "var(--panel-2)", opacity: b.erreicht ? 1 : 0.5,
                border: b.erreicht ? `1px solid ${AKZENT}55` : "1px solid transparent" }}>
                <div style={{ fontSize: 28, filter: b.erreicht ? "none" : "grayscale(1)" }}>{b.ico}</div>
                <div style={{ fontWeight: 600, fontSize: 13, marginTop: 4 }}>{b.titel}</div>
                <div style={{ fontSize: 11, opacity: 0.65 }}>{b.detail}</div>
                {b.erreicht && <div style={{ fontSize: 11, color: AKZENT, marginTop: 4 }}>✓ erreicht</div>}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button className="wow-chip" onClick={() => onNavigate("missionen")}>🎯 Missionen</button>
            <button className="wow-chip" onClick={() => onNavigate("wrapped")}>🎁 Wrapped</button>
          </div>
        </div>
        {/* Team-Apps-Integration (500er): Jahres-Poster zum Teilen */}
        <JahresPoster />
      </div>
    </div>
  );
}
