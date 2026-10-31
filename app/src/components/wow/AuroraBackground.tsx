import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import { tageszeit } from "../../apps/ai/adaptive/tageszeit";
import { auroraBewegt, useRedLook } from "../../settings/redLook";

/* 🌌 Animierter Aurora-/Nebel-Hintergrund für den „Maximal Wow"-Look.
 * Reine CSS/Transform-Blobs (kein WebGL, kein neues Paket) — läuft auf
 * dem Kompositor (transform/opacity), also 60fps-freundlich. Bei
 * reduzierter Bewegung stehen die Blobs still.
 * Adaptiv: der warme Blob folgt der TAGESZEIT (morgens warm → nachts tief),
 * sodass sich die ganze App über den Tag hinweg subtil verfärbt. */
export function AuroraBackground({ accent = "#e0404d", zeitAkzent }: { accent?: string; zeitAkzent?: string }) {
  const reduce = useReducedMotion();
  const look = useRedLook();
  const still = reduce || !auroraBewegt(look);
  const zeit = zeitAkzent ?? tageszeit().akzent;
  const anim = (path: { x: number[]; y: number[]; s: number[] }) =>
    still ? undefined : { x: path.x, y: path.y, scale: path.s };

  return (
    <div className="wow-aurora" aria-hidden="true" style={{ ["--wow-accent" as string]: accent, ["--wow-zeit" as string]: zeit }}>
      <motion.span
        className="wow-blob wow-blob-1"
        animate={anim({ x: [0, 60, -30, 0], y: [0, -40, 30, 0], s: [1, 1.15, 0.95, 1] })}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="wow-blob wow-blob-2"
        animate={anim({ x: [0, -50, 40, 0], y: [0, 40, -20, 0], s: [1, 0.9, 1.2, 1] })}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="wow-blob wow-blob-3"
        animate={anim({ x: [0, 40, -60, 0], y: [0, -30, -10, 0], s: [1, 1.1, 0.85, 1] })}
        transition={{ duration: 34, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="wow-grain" />
    </div>
  );
}
