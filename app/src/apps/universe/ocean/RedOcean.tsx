import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { baueOzeanModell } from "./data/ozean";

/* ============================================================
 * 🌊 RED Ocean — Tiefen-Explorer (Canvas). Von der Sonnenlichtzone
 * bis in die Tiefsee — Schichten ein/aus, Lebewesen antippen.
 * ============================================================ */

const AKZENT = "#38bdf8";

export function RedOcean({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const modell = useMemo(() => baueOzeanModell(), []);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌊 RED Ocean</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Der Ozean in Schichten — von der Oberfläche bis zur Tiefsee. Antippen zum Entdecken.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
