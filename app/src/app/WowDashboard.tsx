import type React from "react";
import { AGENTS } from "../features/agenten/data/agents";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { gradeColor } from "../features/schule/services/SchuleService";
import { computeHome, greeting, timeline } from "../features/home/services/HomeService";
import { berechneLifeScore } from "../features/lifescore/services/LifeScoreService";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { MiniUniversum } from "../components/wow/MiniUniversum";
import { TiltCard } from "../components/wow/TiltCard";
import { GlowRing } from "../components/wow/WowBits";
import { RedCeoConnectHints } from "../features/ecosystem/components/RedCeoConnectHints";
import { tageszeit } from "../features/adaptive/tageszeit";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";

/* 🪄 RED OS — Dashboard im „Maximal Wow"-Look (Pilot). Nutzt die echten
 * Daten (computeHome/LifeScore/timeline), nur die Optik ist neu: Aurora,
 * 3D-Tilt-Karten, Glow-Ring, Glas. */
export function WowDashboard({ onNavigate }: { onNavigate: (tab: TabId) => void; onSpace: (s: SpaceId) => void }) {
  const [db] = useDB();
  const home = computeHome(db);
  const today = iso(new Date());
  const days = timeline(db).slice(0, 3);
  const avg = home.avgNote;
  const life = berechneLifeScore(db);

  const stats: { label: string; value: string; detail: string; accent: string; tab: TabId; ico: string }[] = [
    { label: "Schule", value: avg ? avg.toFixed(2) : "—", detail: avg ? "Notenschnitt" : "Noten erfassen", accent: avg ? gradeColor(avg) : "#67e8f9", tab: "learning", ico: "🎓" },
    { label: "Finance", value: `${home.monat.bilanz >= 0 ? "+" : ""}${home.monat.bilanz.toFixed(0)}`, detail: "Monatsbilanz CHF", accent: home.monat.bilanz >= 0 ? "#34d399" : "#fb7185", tab: "finance", ico: "💰" },
    { label: "Brain", value: `${db.redOs?.notizen?.length ?? 0}`, detail: "Notizen vernetzt", accent: "#a78bfa", tab: "knowledge", ico: "🧠" },
    { label: "Council", value: `${AGENTS.length}`, detail: "Agenten bereit", accent: "#fb7185", tab: "council", ico: "🤖" },
  ];

  const favIds: SpaceId[] = ["learning", "finance", "knowledge", "council", "health", "atlas"];
  const favSpaces = SPACES.filter((s) => favIds.includes(s.id));

  return (
    <div className="wow-view">
      <AuroraBackground accent={life.stufe.farbe} />

      {/* Hero */}
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">RED OS · {fmtDate(today)} · {tageszeit().ico} {tageszeit().label}</p>
          <h1>{greeting()}, {db.profil.name || "Redur"}</h1>
          <p>Dein persönliches Betriebssystem — heute im Blick, in 3D. Tippe eine Kachel, um in den Bereich zu springen.</p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button className="wow-btn primary" onClick={() => onNavigate("universe")}>
              🌌 RED Universe öffnen
            </button>
            <button className="wow-btn" onClick={() => onNavigate("singularity")}>
              🧠 Singularity Core
            </button>
            <button className="wow-btn" onClick={() => onNavigate("simulator")}>
              🔮 Was-wäre-wenn
            </button>
            <button className="wow-btn" onClick={() => onNavigate("creator")}>
              🏗 Creator Studio
            </button>
            <button className="wow-btn" onClick={() => onNavigate("missionen")}>
              🏆 Missionen
            </button>
            <button className="wow-btn" onClick={() => onNavigate("autopilot")}>
              🧹 Autopilot
            </button>
          </div>
        </div>
        <div className="wow-scene">
          <TiltCard className="wow-stat" style={{ width: 172, minHeight: 172 }} intensity={16}>
            <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
              <GlowRing
                value={life.score ?? 0}
                color={life.stufe.farbe}
                size={140}
                label={life.score !== null ? String(life.score) : "—"}
                sub={life.score !== null ? life.stufe.label : "Life Score"}
              />
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Status-Kacheln in 3D */}
      <div className="wow-grid cols-3 wow-scene" style={{ marginTop: 20 }}>
        {stats.map((s) => (
          <TiltCard
            key={s.label}
            className="wow-stat"
            style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}
            onClick={() => onNavigate(s.tab)}
          >
            <span className="wow-stat-spark" aria-hidden="true">{s.ico}</span>
            <span className="wow-stat-label" style={{ color: s.accent }}>{s.label}</span>
            <span className="wow-stat-value" style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}>{s.value}</span>
            <span className="wow-stat-detail">{s.detail}</span>
          </TiltCard>
        ))}
      </div>

      {/* 🌌 Mini-Universum: das schwarze Loch direkt beim Start */}
      <div className="wow-scene" style={{ marginTop: 20 }}>
        <MiniUniversum onOeffnen={() => onNavigate("wissensgraph")} />
      </div>

      {/* Aufgaben + Timeline */}
      <div className="wow-grid cols-2 wow-scene" style={{ marginTop: 20 }}>
        <TiltCard intensity={6} glow={false}>
          <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>✅ Aktuelle Aufgaben</h3>
          {home.hausaufgaben.slice(0, 4).length ? (
            home.hausaufgaben.slice(0, 4).map((t) => (
              <button key={t.id} className="wow-row tappable" onClick={() => onNavigate("schule")} style={{ borderRadius: 12 }}>
                <span className="wow-row-ico">📘</span>
                <span className="wow-row-text"><strong>{t.titel}</strong><small>{t.fachName}</small></span>
                <span className="wow-chevron">›</span>
              </button>
            ))
          ) : <p style={{ color: "var(--wow-muted)" }}>Keine offenen Hausaufgaben. Sauber. ✨</p>}
        </TiltCard>

        <TiltCard intensity={6} glow={false}>
          <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>📅 Nächste Tage</h3>
          {days.length ? days.map((d) => (
            <div key={d.date} style={{ marginBottom: 10 }}>
              <small style={{ color: "var(--wow-muted)", fontWeight: 700 }}>{fmtDate(d.date)}</small>
              {d.items.slice(0, 2).map((it, i) => (
                <button key={`${it.text}-${i}`} className="wow-row tappable" onClick={() => onNavigate(it.tab as TabId)} style={{ borderRadius: 12, padding: "10px 12px" }}>
                  <span className="wow-row-ico">{it.icon}</span>
                  <span className="wow-row-text"><strong>{it.text}</strong></span>
                </button>
              ))}
            </div>
          )) : <p style={{ color: "var(--wow-muted)" }}>Keine Termine in den nächsten Tagen.</p>}
        </TiltCard>
      </div>

      {/* RED CEO — Ökosystem-Empfehlungen */}
      <div className="wow-scene" style={{ marginTop: 20 }}>
        <RedCeoConnectHints onOpen={() => onNavigate("ecosystem")} />
      </div>

      {/* Spaces in 3D */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🚀 Deine Bereiche</h3>
      <div className="wow-grid cols-3 wow-scene">
        {favSpaces.map((s) => (
          <TiltCard
            key={s.id}
            className="wow-space-card"
            style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}
            onClick={() => onNavigate(s.tab)}
          >
            <span className="wow-space-ico" style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}>{s.icon}</span>
            <strong>{s.label}</strong>
            <small>{s.summary}</small>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
