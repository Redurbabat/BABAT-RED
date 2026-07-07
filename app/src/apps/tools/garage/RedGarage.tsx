import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueAutoModell } from "./data/auto";

export function RedGarage({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueAutoModell(), []);
  return <WeltView titel="🚗 RED Garage" sub="Das Auto erkunden — Motor, Fahrwerk und Elektrik. Bauteil antippen und verstehen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
