import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { baueGlobusModell } from "./data/globus";

/* ============================================================
 * 🌍 RED Earth — rotierender Pseudo-Globus (Canvas).
 * Kontinente, Städte und Naturwunder anfliegen.
 * ============================================================ */

const AKZENT = "#34d399";

export function RedEarth({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const modell = useMemo(() => baueGlobusModell(), []);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌍 RED Earth</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Der Globus — drehen, zoomen, Kontinente, Städte und Naturwunder antippen.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
