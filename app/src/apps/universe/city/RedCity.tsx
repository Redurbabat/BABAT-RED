import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { baueStadt } from "./data/stadt";

/* ============================================================
 * 🏙 RED City — dein Wissen als Stadt (Pseudo-3D, Canvas).
 * Gebäude aus echten Datenbereichen; Antippen öffnet den Bereich.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedCity({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const modell = useMemo(() => baueStadt(db), [db]);
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🏙 RED City</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein Wissen als Stadt — Gebäude wachsen mit den Daten. Antippen und „Öffnen“ springt in den Bereich.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
