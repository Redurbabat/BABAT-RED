import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { baueAusstellung } from "./data/ausstellung";

/* ============================================================
 * 🏛 RED Galerie — kuratiertes Wissens-Museum (Pseudo-3D, Canvas).
 * Themen-Flügel per Schichten, Exponate antippen. Ergänzt das
 * persönliche Trophäen-Museum (Bereich „museum").
 * ============================================================ */

const AKZENT = "#e8b339";

export function RedGalerie({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const modell = useMemo(() => baueAusstellung(), []);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🏛 RED Galerie</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Das Wissens-Museum — Themen-Flügel ein/aus, Exponate antippen und entdecken.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
