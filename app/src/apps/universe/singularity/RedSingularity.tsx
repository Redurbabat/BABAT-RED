import { useDB } from "../../../hooks/useDB";
import { CountUp } from "../../../components/CountUp";
import { morgenBriefing } from "../../brain/nexus/services/NexusService";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { GlowRing } from "../../../components/wow/WowBits";
import { SpeakButton } from "../../ai/voice/SpeakButton";
import { singularityLage } from "./SingularityService";
import type { TabId } from "../../../app/redOsSpaces";

/* 🧠 RED Singularity Core — das zentrale Command-Center.
 * Verbindet Life Score, alle Space-Status und die Agenten zu EINER Lage,
 * mit Tages-Briefing und konkreten Optimierungs-Vorschlägen. Alles lokal
 * berechnet (SingularityService); die Optik ist der Wow-Look. */
export function RedSingularity({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const lage = singularityLage(db);
  const brief = morgenBriefing(db);

  const trendIco = lage.trend === "steigend" ? "▲" : lage.trend === "fallend" ? "▼" : "→";
  const trendFarbe = lage.trend === "steigend" ? "#34d399" : lage.trend === "fallend" ? "#fb7185" : "var(--wow-muted)";

  return (
    <div className="wow-view">
      <AuroraBackground accent={lage.stufe.farbe} />

      {/* Hero mit Kern-Energie */}
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">🧠 RED SINGULARITY CORE</p>
          <h1>Deine Lage in einem Blick</h1>
          <p>
            Ein Gehirn, das Life Score, alle Bereiche und deine <CountUp value={lage.status.length} /> Agenten verbindet —
            und dir sagt, wo dein grösster Hebel liegt.
          </p>
          {lage.wochenSchnitt !== null && (
            <p style={{ marginTop: 8, fontSize: 13 }}>
              Wochenschnitt <strong><CountUp value={lage.wochenSchnitt} />/100</strong>{" "}
              {lage.trend && <span style={{ color: trendFarbe, fontWeight: 700 }}>{trendIco} {lage.trend}</span>}
              {lage.dringend > 0 && <span style={{ color: "#fb7185", marginLeft: 10 }}>· {lage.dringend} Baustelle{lage.dringend === 1 ? "" : "n"}</span>}
            </p>
          )}
          {/* 500er #241: Erklär-Karte — was ist das hier eigentlich? */}
          <details style={{ marginTop: 10, fontSize: 12.5 }} data-e2e="singularity-erklaerung">
            <summary style={{ cursor: "pointer", color: "var(--wow-muted)" }}>❓ Was zeigt mir Singularity?</summary>
            <div className="wow-card" style={{ marginTop: 8, padding: "10px 14px", lineHeight: 1.6 }}>
              Singularity ist die <strong>Kommandozentrale</strong>: sie rechnet aus deinen echten Daten
              (Gewohnheiten, Lernen, Finanzen, Health, Notizen) einen Life Score, zeigt den Status jedes
              Bereichs und schlägt den <strong>grössten Hebel des Tages</strong> vor. Alles wird lokal
              berechnet — keine KI nötig, nichts verlässt dein Gerät.
            </div>
          </details>
        </div>
        <div className="wow-scene">
          <TiltCard className="wow-stat" style={{ width: 176, minHeight: 176 }} intensity={16} onClick={() => onNavigate("statistik")}>
            <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
              <GlowRing
                value={lage.score ?? 0} color={lage.stufe.farbe} size={144}
                label={lage.score !== null ? String(lage.score) : "—"}
                sub={lage.score !== null ? `${lage.stufe.ico} ${lage.stufe.label}` : "Kern-Energie"}
              />
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Briefing + Optimierung */}
      <div className="wow-grid cols-2 wow-scene" style={{ marginTop: 20 }}>
        <TiltCard intensity={6} glow={false}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <h3 className="wow-section-title" style={{ margin: 0, flex: 1 }}>🌅 Tages-Briefing</h3>
            <SpeakButton
              className="wow-chip"
              label="Vorlesen"
              text={`${brief.gruss}, ${brief.name}. ${brief.zeilen.join(". ")}. ${brief.fazit}`}
            />
          </div>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>{brief.gruss}, {brief.name}.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {brief.zeilen.map((z, i) => (
              <div key={i} className="atlas-ceo-zeile" style={{ padding: "9px 11px", borderRadius: 10 }}>
                <p style={{ margin: 0 }}>{z}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 12, fontWeight: 700, color: lage.stufe.farbe }}>🎯 {brief.fazit}</p>
        </TiltCard>

        <TiltCard intensity={6} glow={false}>
          <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>🎯 Optimierungs-Vorschläge</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {lage.vorschlaege.map((v, i) => (
              <button
                key={i} className="wow-row tappable"
                style={{ borderRadius: 12, border: "1px solid var(--wow-stroke)" }}
                onClick={() => onNavigate(v.tab as TabId)}
              >
                <span className="wow-row-ico">{v.ico}</span>
                <span className="wow-row-text"><strong>{v.titel}</strong><small>{v.detail}</small></span>
                <span className="wow-chevron">›</span>
              </button>
            ))}
          </div>
        </TiltCard>
      </div>

      {/* System-Status aller Agenten/Bereiche */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🛰 System-Status · {lage.status.length} Agenten</h3>
      <div className="wow-grid cols-3 wow-scene">
        {lage.status.map((s) => (
          <TiltCard
            key={s.id} className="wow-stat"
            style={{ ["--wow-card-accent" as string]: s.dringlich ? "#fb7185" : s.farbe }}
            onClick={() => onNavigate(s.tab as TabId)}
          >
            <span className="wow-stat-spark" aria-hidden="true">{s.emoji}</span>
            <span className="wow-stat-label" style={{ color: s.dringlich ? "#fb7185" : s.farbe }}>
              {s.dringlich ? "⚠️ " : ""}{s.name}
            </span>
            <span className="wow-stat-detail" style={{ marginTop: 6 }}>{s.text}</span>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
