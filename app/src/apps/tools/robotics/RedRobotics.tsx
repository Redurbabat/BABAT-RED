import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueRoboter } from "./data/roboter";

export function RedRobotics({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueRoboter(), []);
  return <WeltView titel="🤖 RED Robotics" sub="Roboter aus Modulen — Wahrnehmung, Steuerung, Bewegung. Modul antippen und verstehen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
