import type { ReactNode, CSSProperties } from "react";
import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { tiltErlaubt, useRedLook } from "../../settings/redLook";

/* ============================================================
 * 🪄 RED OS „Maximal Wow" — 3D-Tilt-Karte.
 * Verfolgt die Maus und kippt die Karte in 3D (rotateX/rotateY),
 * mit weicher Spring-Physik und einem wandernden Glanz-Reflex.
 * Respektiert prefers-reduced-motion (dann ruhig, ohne Kippen).
 * ============================================================ */
export function TiltCard({
  children, className = "", style, onClick, intensity = 12, glow = true,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  intensity?: number;
  glow?: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const look = useRedLook();
  // 500er #494: 3D-Tilt nur auf Geräten mit echtem Hover (Desktop-Maus) —
  // auf Touch klebte der Kipp-Zustand nach dem Tippen fest.
  const [kannHover] = useState(() => {
    try { return window.matchMedia("(hover: hover) and (pointer: fine)").matches; } catch { return true; }
  });
  const reduce = reducedMotion || !tiltErlaubt(look) || !kannHover;
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 220, damping: 20 });
  const sy = useSpring(py, { stiffness: 220, damping: 20 });

  const rotateY = useTransform(sx, [0, 1], [-intensity, intensity]);
  const rotateX = useTransform(sy, [0, 1], [intensity, -intensity]);
  const glareX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(sy, [0, 1], ["0%", "100%"]);

  function onMove(e: React.MouseEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  }
  function onLeave() { px.set(0.5); py.set(0.5); }

  if (reduce) {
    return (
      <div ref={ref} className={`wow-card ${className}`} style={style} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={`wow-card wow-tilt ${className}`}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", ...style }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={onClick}
      whileHover={{ z: 30, scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      <div className="wow-card-inner" style={{ transform: "translateZ(24px)" }}>{children}</div>
      {glow && (
        <motion.span
          className="wow-glare"
          aria-hidden="true"
          style={{ ["--gx" as string]: glareX, ["--gy" as string]: glareY }}
        />
      )}
    </motion.div>
  );
}
