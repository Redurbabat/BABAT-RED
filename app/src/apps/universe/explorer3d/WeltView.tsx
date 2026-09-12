import { useState } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "./Szene3D";
import { BildSzene } from "./BildSzene";
import type { SzeneModell } from "./typen";

/* ============================================================
 * 🧩 WeltView — dünner Rahmen für Explorer-Welten ohne DB-Bezug.
 * Titel + Unterzeile + Szene. Hat das Modell eine SVG-Illustration
 * (bildSvg), startet der Explorer im „echtes Bild"-Modus; ein Umschalter
 * führt ins drehbare 3D-Modell. Ohne Bild direkt 3D.
 * ============================================================ */

export function WeltView({ titel, sub, modell, showToast, onNavigate }: {
  titel: string;
  sub: string;
  modell: SzeneModell;
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const akzent = modell.akzent ?? "#7dd3fc";
  const hatBild = !!modell.bildSvg;
  const [modus, setModus] = useState<"bild" | "3d">(hatBild ? "bild" : "3d");

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={akzent} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>{titel}</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>{sub}</div>
        </div>
        {hatBild && modus === "bild"
          ? <BildSzene modell={modell} showToast={showToast} onNavigate={onNavigate} onModus={() => setModus("3d")} />
          : <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} onModus={hatBild ? () => setModus("bild") : undefined} />}
      </div>
    </div>
  );
}
