import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueBauwelt } from "./data/bauwelt";

export function RedBuilder({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueBauwelt(), []);
  return <WeltView titel="🏗 RED Builder" sub="Bauen, Materialien und Produktionskette — Erz → Stahl → Motor → Auto. Antippen und lernen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
