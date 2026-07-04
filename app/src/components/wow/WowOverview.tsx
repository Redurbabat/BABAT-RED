import type React from "react";
import type { ReactNode } from "react";
import { AuroraBackground } from "./AuroraBackground";
import { TiltCard } from "./TiltCard";

/* Wiederverwendbare Space-Übersicht im Wow-Look: Aurora + Hero mit
 * Gradient-Titel + Action-Buttons, darunter 3D-Tilt-Statuskacheln.
 * Vereinheitlicht alle Space-Landing-Seiten. */
export interface WowStat {
  label: string;
  value: string;
  detail: string;
  accent: string;
  ico: string;
  tab?: string;
}

export function WowOverview({
  eyebrow, title, subtitle, accent, stats, onNavigate, actions, children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: string;
  stats: WowStat[];
  onNavigate: (tab: string) => void;
  actions?: { label: string; tab: string; primary?: boolean }[];
  children?: ReactNode;
}) {
  return (
    <div className="wow-view">
      <AuroraBackground accent={accent} />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: accent }}>{eyebrow}</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          {actions && actions.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              {actions.map((a) => (
                <button key={a.tab + a.label} className={`wow-btn${a.primary ? " primary" : ""}`} onClick={() => onNavigate(a.tab)}>
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {stats.length > 0 && (
        <div className="wow-grid cols-3 wow-scene" style={{ marginTop: 20 }}>
          {stats.map((s) => (
            <TiltCard
              key={s.label}
              className="wow-stat"
              style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}
              onClick={s.tab ? () => onNavigate(s.tab as string) : undefined}
            >
              <span className="wow-stat-spark" aria-hidden="true">{s.ico}</span>
              <span className="wow-stat-label" style={{ color: s.accent }}>{s.label}</span>
              <span className="wow-stat-value" style={{ ["--wow-card-accent" as string]: s.accent } as React.CSSProperties}>{s.value}</span>
              <span className="wow-stat-detail">{s.detail}</span>
            </TiltCard>
          ))}
        </div>
      )}

      {children}
    </div>
  );
}
