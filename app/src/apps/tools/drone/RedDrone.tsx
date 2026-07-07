import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueDrohne } from "./data/drohne";

export function RedDrone({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueDrohne(), []);
  return <WeltView titel="🛸 RED Drone" sub="Die Drohne erkunden — Antrieb, Flugregler, Sensorik. Bauteil antippen und Flugphysik lernen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
