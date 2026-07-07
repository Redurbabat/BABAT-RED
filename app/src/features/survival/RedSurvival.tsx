import { useMemo } from "react";
import type { TabId } from "../../app/redOsSpaces";
import { WeltView } from "../../apps/universe/explorer3d/WeltView";
import { baueSzenarien } from "./data/szenarien";

export function RedSurvival({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueSzenarien(), []);
  return <WeltView titel="🧭 RED Survival" sub="Szenarien — Erste Hilfe, Orientierung, Wasser & Feuer. Antippen und Grundwissen lernen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
