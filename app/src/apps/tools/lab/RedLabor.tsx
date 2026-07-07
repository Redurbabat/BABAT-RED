import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueExperimente } from "./data/experimente";

export function RedLabor({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueExperimente(), []);
  return <WeltView titel="🧪 RED Labor" sub="Experimente erkunden — Chemie, Physik, Biologie. Experiment antippen und Erklärung lesen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
