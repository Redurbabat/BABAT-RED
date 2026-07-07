import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { GlowRing } from "../../../components/wow/WowBits";
import { autopilotBefunde, sauberkeitsScore } from "./AutopilotService";
import type { TabId } from "../../../app/redOsSpaces";

/* 🧹 RED Autopilot — findet Aufräum-Baustellen und bietet Ein-Klick-Fixes.
 * Löscht nur LEERE/ERLEDIGTE Einträge und nur auf Klick (nie automatisch). */
export function RedAutopilot({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const befunde = autopilotBefunde(db);
  const score = sauberkeitsScore(befunde);
  const aktionen = befunde.filter((b) => b.aktion);
  const ringFarbe = score >= 80 ? "#37b24d" : score >= 55 ? "#f59f00" : "#fb7185";

  const allesSichere = () => {
    if (!aktionen.length) return;
    aktionen.forEach((b) => b.aktion && update(b.aktion.mutator));
    showToast(`🧹 ${aktionen.length} Aufräum-Aktion(en) erledigt.`);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent={ringFarbe} />

      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: ringFarbe }}>🧹 RED AUTOPILOT</p>
          <h1>{befunde.length ? "RED räumt für dich auf" : "Alles aufgeräumt ✨"}</h1>
          <p>
            {befunde.length
              ? `${befunde.length} Baustelle(n) gefunden${aktionen.length ? ` — ${aktionen.length} davon mit einem Klick erledigt.` : "."}`
              : "Keine offenen Aufräum-Punkte. Dein RED ist blitzsauber."}
          </p>
          {aktionen.length > 0 && (
            <button className="wow-btn primary" style={{ marginTop: 14 }} onClick={allesSichere}>
              🧹 Alles Sichere aufräumen ({aktionen.length})
            </button>
          )}
        </div>
        <div className="wow-scene">
          <TiltCard className="wow-stat" style={{ width: 176, minHeight: 176 }} intensity={16}>
            <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
              <GlowRing value={score} color={ringFarbe} size={144} label={`${score}`} sub="Sauberkeit" />
            </div>
          </TiltCard>
        </div>
      </section>

      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🔍 Befunde · {befunde.length}</h3>
      {!befunde.length && <p style={{ color: "var(--wow-muted)" }}>Nichts zu tun — sauber! 🎉</p>}
      <div className="wow-grid cols-2 wow-scene">
        {befunde.map((b) => (
          <TiltCard key={b.id} intensity={6} glow={false}
            style={{ ["--wow-card-accent" as string]: b.ton === "aktion" ? "#f59f00" : "#7dd3fc" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 26 }}>{b.ico}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 15 }}>{b.titel}</strong>
                <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{b.detail}</p>
              </div>
              <span style={{ fontWeight: 800, color: "#f59f00" }}>{b.anzahl}</span>
            </div>
            <div style={{ marginTop: 12 }}>
              {b.aktion ? (
                <button className="wow-btn primary" onClick={() => { update(b.aktion!.mutator); showToast(`🧹 ${b.titel} erledigt.`); }}>
                  🧹 {b.aktion.label}
                </button>
              ) : b.tab ? (
                <button className="wow-btn" onClick={() => onNavigate(b.tab as TabId)}>Ansehen →</button>
              ) : null}
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
