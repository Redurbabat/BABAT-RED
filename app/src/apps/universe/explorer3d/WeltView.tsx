import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "./Szene3D";
import type { SzeneModell } from "./typen";

/* ============================================================
 * 🧩 WeltView — dünner Rahmen für Explorer-Welten ohne DB-Bezug.
 * Titel + Unterzeile + Szene3D. Jede Welt liefert nur ihr baue…Modell().
 * ============================================================ */

export function WeltView({ titel, sub, modell, showToast, onNavigate }: {
  titel: string;
  sub: string;
  modell: SzeneModell;
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const akzent = modell.akzent ?? "#7dd3fc";
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={akzent} />
      <div style={{ position: "relative", maxWidth: 820, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>{titel}</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>{sub}</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
