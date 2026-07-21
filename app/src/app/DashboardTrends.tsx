import { useDB } from "../hooks/useDB";
import { TiltCard } from "../components/wow/TiltCard";
import type { TabId } from "./redOsSpaces";
import { baueTrends } from "./tagesTrends";

/* ============================================================
 * 📈 DashboardTrends (50-Funktionen Welle 4) — rendert die Trend-Kacheln
 * aus baueTrends() in einem responsiven Gitter. Blendet sich komplett
 * aus, wenn (noch) keine Kennzahl genug Daten hat.
 * ============================================================ */

export function DashboardTrends({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const trends = baueTrends(db);
  if (!trends.length) return null;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
      {trends.map((t) => (
        <TiltCard key={t.icon + t.titel} intensity={5} glow={false}>
          <button
            className="wow-row tappable"
            onClick={() => onNavigate(t.zielTab)}
            style={{ borderRadius: 12, width: "100%" }}
          >
            <span className="wow-row-ico" style={{ fontSize: 22 }}>{t.icon}</span>
            <span className="wow-row-text">
              <strong style={{ color: t.gut === true ? "var(--accent-c)" : t.gut === false ? "#dda15e" : undefined }}>{t.titel}</strong>
              <small>{t.detail}</small>
            </span>
            <span className="wow-chevron">›</span>
          </button>
        </TiltCard>
      ))}
    </div>
  );
}
