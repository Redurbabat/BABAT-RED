import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueMechanik } from "./data/mechanik";

export function RedEngineer({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueMechanik(), []);
  return <WeltView titel="⚙️ RED Engineer" sub="Mechanik erkunden — Zahnräder, Hebel, Hydraulik. Bauteil antippen und Prinzip lernen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
