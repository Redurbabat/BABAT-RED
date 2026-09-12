import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { baueSonnensystemModell } from "./data/sonnensystem";

/* ============================================================
 * 🚀 RED Space — Sonnensystem-Explorer (Pseudo-3D, Canvas).
 * Nutzt die Explorer-Engine. Planeten anfliegen, Infos + Fakten.
 * ============================================================ */

const AKZENT = "#fbbf24";

export function RedSpace({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const modell = useMemo(() => baueSonnensystemModell(), []);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🚀 RED Space</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Das Sonnensystem — drehen, zoomen, Planeten antippen und Fakten entdecken.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
