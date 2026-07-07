import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueWerkstatt } from "./data/werkstatt";

export function RedWorkshop({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueWerkstatt(), []);
  return <WeltView titel="🔧 RED Workshop" sub="Werkzeuge erkunden — Schichten ein/aus, Werkzeug antippen und Funktion lernen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
