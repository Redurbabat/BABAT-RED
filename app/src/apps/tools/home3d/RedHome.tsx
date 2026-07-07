import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueZuhause } from "./data/zuhause";

export function RedHome({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueZuhause(), []);
  return <WeltView titel="🏠 RED Home" sub="Das Zuhause erkunden — Räume, Smart Home, Energie. Raum antippen und Ideen entdecken." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
