import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/* Wiederverwendbare „Wow"-Bausteine: iOS-Toggle, Instagram-Sektion,
 * Einstellungs-Zeile, Glow-Ring (SVG), Chip. Bewusst klein & typisiert. */

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`wow-toggle${on ? " on" : ""}`}
      onClick={() => onChange(!on)}
    >
      <span className="wow-toggle-knob" />
    </button>
  );
}

export function WowSection({ title, icon, children }: { title: string; icon?: string; children: ReactNode }) {
  return (
    <section className="wow-section">
      {title && <h3 className="wow-section-title">{icon && <span>{icon}</span>}{title}</h3>}
      <div className="wow-section-body">{children}</div>
    </section>
  );
}

export function WowRow({
  icon, title, sub, right, onClick, danger,
}: {
  icon: string; title: string; sub?: string; right?: ReactNode; onClick?: () => void; danger?: boolean;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag className={`wow-row${onClick ? " tappable" : ""}${danger ? " danger" : ""}`} onClick={onClick}>
      <span className="wow-row-ico" aria-hidden="true">{icon}</span>
      <span className="wow-row-text">
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </span>
      <span className="wow-row-right">{right ?? (onClick ? <span className="wow-chevron">›</span> : null)}</span>
    </Tag>
  );
}

/** Glow-Ring (SVG) für Scores — mit weichem Leuchten und Fortschritts-Bogen. */
export function GlowRing({ value, max = 100, size = 128, color = "#7dd3fc", label, sub }: {
  value: number; max?: number; size?: number; color?: string; label?: string; sub?: string;
}) {
  const reduce = useReducedMotion();
  const r = (size - 16) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    // neu #35: für Screenreader als Fortschritt lesbar (Wert von max, mit Label)
    <div className="wow-ring" style={{ width: size, height: size }}
      role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max}
      aria-label={label ? `${label}${sub ? " " + sub : ""}` : `Fortschritt ${Math.round(pct * 100)}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={`wg-${label}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.6" />
          </linearGradient>
          <filter id={`wgl-${label}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={9} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={`url(#wg-${label})`} strokeWidth={9} strokeLinecap="round"
          filter={`url(#wgl-${label})`}
          strokeDasharray={c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          initial={reduce ? false : { strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: reduce ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="wow-ring-center">
        <strong style={{ color }}>{label}</strong>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}
