import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../universe/explorer3d/WeltView";
import { baueSzenarien } from "./data/szenarien";
import { SurvivalChecklisten } from "./SurvivalChecklisten";

export function RedSurvival({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueSzenarien(), []);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <WeltView titel="🧭 RED Survival" sub="Szenarien — Erste Hilfe, Orientierung, Wasser & Feuer. Antippen und Grundwissen lernen." modell={modell} showToast={showToast} onNavigate={onNavigate} />
      {/* Team-Apps-Integration (500er #288): praktische, abhakbare Vorsorge-Listen unter dem Explorer */}
      <div style={{ maxWidth: "var(--red-b-weit)", margin: "0 auto", width: "100%" }}>
        <SurvivalChecklisten />
      </div>
    </div>
  );
}
