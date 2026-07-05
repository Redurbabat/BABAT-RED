import type { RedEffekte, RedLook } from "./redLook";

/* ============================================================
 * ⚡ Performance-Profile (RED OS Control Center, Stufe 5).
 * Ein Profil ist ein Makro über die LEISTUNGS-Regler: Animations-
 * Level, 3D-Level und die Effekt-Schalter. Design-Modus, Farb-Theme,
 * Ecken und Navigation bleiben bewusst unangetastet — dein Look
 * bleibt, nur wie viel davon "läuft" ändert sich.
 * ============================================================ */

export type PerfLook = Pick<RedLook, "anim" | "three"> & { effekte: RedEffekte };

export type PerfProfil = {
  id: string;
  label: string;
  ico: string;
  desc: string;
  look: PerfLook;
};

const ALLES_AN: RedEffekte = { hover: true, glow: true, parallax: true, partikel: true, uebergang: true };
const ALLES_AUS: RedEffekte = { hover: false, glow: false, parallax: false, partikel: false, uebergang: false };

export const PERF_PROFILE: PerfProfil[] = [
  {
    id: "battery",
    label: "Battery Saver",
    ico: "🔋",
    desc: "Minimale Bewegung, maximale Laufzeit",
    look: { anim: "low", three: "off", effekte: { ...ALLES_AUS } },
  },
  {
    id: "balanced",
    label: "Balanced",
    ico: "⚖️",
    desc: "Der Standard: flüssig und sparsam",
    look: { anim: "medium", three: "selectedSpaces", effekte: { ...ALLES_AN } },
  },
  {
    id: "high",
    label: "High Performance",
    ico: "🔥",
    desc: "Volle Effekte, 3D im ganzen System",
    look: { anim: "high", three: "fullSystem", effekte: { ...ALLES_AN } },
  },
  {
    id: "ultra",
    label: "Ultra",
    ico: "🚀",
    desc: "Alles am Anschlag (starke Geräte)",
    look: { anim: "ultra", three: "fullSystem", effekte: { ...ALLES_AN } },
  },
];

/** Ist dieses Profil gerade exakt aktiv? */
export function profilAktiv(look: RedLook, p: PerfProfil): boolean {
  return (
    look.anim === p.look.anim &&
    look.three === p.look.three &&
    (Object.keys(p.look.effekte) as (keyof RedEffekte)[]).every(
      (k) => look.effekte[k] === p.look.effekte[k],
    )
  );
}
