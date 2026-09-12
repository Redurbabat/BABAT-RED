import { useSyncExternalStore } from "react";
import { getLook, setLook, useRedLook, type RedLook } from "./redLook";
import { leseAtmosphaere, setzeAtmosphaere, ATMO_EVENT, type AtmosphaereId } from "./atmosphaere";

/* ============================================================
 * 🎚️ Visuelle Intensität — EIN Regler für alle Effekt-Ebenen.
 *
 * BABAT RED hatte mehrere unabhängige Effekt-Systeme (Atmosphäre,
 * Aurora, Parallax, Signaturen, Gargantua). Sie konkurrierten um
 * Aufmerksamkeit, weil niemand sie gemeinsam schaltete.
 *
 * Diese Datei führt KEINE vierte Einstellung ein: Sie liest und
 * schreibt ausschliesslich die bestehenden Quellen (redLook +
 * atmosphaere) und übersetzt sie in drei verständliche Stufen.
 *
 *   minimal    keine Ambient-Ebene, maximale Lesbarkeit
 *   red        eine dezente Bereichs-Ebene (Standard)
 *   cinematic  volle Atmosphäre inkl. Signatur/Parallax
 *
 * prefers-reduced-motion hat immer Vorrang; das prüfen die Ebenen
 * selbst (Shell + Komponenten).
 * ============================================================ */

export type VisualIntensity = "minimal" | "red" | "cinematic";

export const INTENSITAETEN: { id: VisualIntensity; label: string; desc: string }[] = [
  { id: "minimal", label: "Minimal", desc: "Keine Hintergrund-Effekte, maximale Lesbarkeit" },
  { id: "red", label: "RED", desc: "Dezente Bereichsfarbe und leichte Tiefe (Standard)" },
  { id: "cinematic", label: "Cinematic", desc: "Volle Atmosphäre, Signaturen und Parallax" },
];

/** Aus dem gespeicherten Look + der Atmosphäre die aktive Stufe ableiten. */
export function intensitaetVon(look: RedLook, atmo: AtmosphaereId): VisualIntensity {
  const ruhig = atmo === "graphit" && look.three === "off" && !look.effekte.partikel && !look.effekte.parallax;
  if (look.anim === "off" || ruhig) return "minimal";
  const voll = look.effekte.partikel && look.effekte.parallax && (look.anim === "high" || look.anim === "ultra");
  return voll ? "cinematic" : "red";
}

export function leseIntensitaet(): VisualIntensity {
  return intensitaetVon(getLook(), leseAtmosphaere());
}

/** Setzt die Stufe, indem sie die bestehenden Schalter konsistent stellt. */
export function setzeIntensitaet(stufe: VisualIntensity): void {
  const look = getLook();
  if (stufe === "minimal") {
    setzeAtmosphaere("graphit");
    setLook({
      anim: "low",
      three: "off",
      effekte: { ...look.effekte, partikel: false, parallax: false, glow: false },
    });
    return;
  }
  if (stufe === "cinematic") {
    setLook({
      anim: "high",
      three: look.three === "off" ? "selectedSpaces" : look.three,
      effekte: { ...look.effekte, partikel: true, parallax: true, glow: true },
    });
    return;
  }
  if (leseAtmosphaere() === "graphit") setzeAtmosphaere("bereiche");
  setLook({
    anim: "medium",
    three: look.three === "off" ? "selectedSpaces" : look.three,
    effekte: { ...look.effekte, partikel: false, parallax: false, glow: true },
  });
}

function subscribeAtmo(fn: () => void): () => void {
  window.addEventListener(ATMO_EVENT, fn);
  return () => window.removeEventListener(ATMO_EVENT, fn);
}

function atmoSnapshot(): AtmosphaereId {
  return leseAtmosphaere();
}

/** Reaktive Stufe für Shell und Einstellungen. */
export function useVisualIntensity(): VisualIntensity {
  const look = useRedLook();
  const atmo = useSyncExternalStore(subscribeAtmo, atmoSnapshot, atmoSnapshot);
  return intensitaetVon(look, atmo);
}
