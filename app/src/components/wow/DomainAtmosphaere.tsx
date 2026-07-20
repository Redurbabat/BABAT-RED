import type React from "react";
import { DOMAIN_WELTEN } from "../../settings/domainAtmos";
import "./domainAtmos.css";

/* ============================================================
 * 🎭 DomainAtmosphaere — die Hintergrund-Welt des AKTIVEN Bereichs
 * (Atmosphäre „Je Bereich", Standard seit 2026-07-20): jeder Bereich
 * bekommt seine eigene Farbwelt + eine dezente, CSS-animierte Szene
 * (Glut, Zeit-Ringe, Blueprint-Raster, Synapsen, Wellen, Puls, Sterne,
 * Scan-Linie). Gleiche Ebenen-Schichtung wie AtmosphaereHintergrund;
 * Animationen respektieren prefers-reduced-motion (CSS).
 * ============================================================ */

export function DomainAtmosphaere({ domainId }: { domainId: string }) {
  const w = DOMAIN_WELTEN[domainId] ?? DOMAIN_WELTEN.home;
  const style = {
    "--atmo-basis": w.basis,
    "--atmo-a": w.a,
    "--atmo-b": w.b,
    "--atmo-c": w.c,
  } as React.CSSProperties;
  return (
    <div
      className="wow-medienbg red-atmo red-domatmo"
      data-szene={w.szene}
      data-welt={domainId}
      style={style}
      aria-hidden="true"
      data-e2e="domain-atmo"
    >
      <div className="red-atmo-basis" />
      <div className="red-atmo-blob a" />
      <div className="red-atmo-blob b" />
      <div className="red-atmo-blob c" />
      {w.szene !== "keine" && <div className={`red-domatmo-szene ist-${w.szene}`} />}
      <div className="red-atmo-korn" />
      <div className="red-atmo-scrim" />
    </div>
  );
}
