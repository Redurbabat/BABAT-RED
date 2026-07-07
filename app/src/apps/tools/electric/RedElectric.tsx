import { useMemo } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { WeltView } from "../../../features/explorer3d/WeltView";
import { baueSchaltung } from "./data/schaltung";

export function RedElectric({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const modell = useMemo(() => baueSchaltung(), []);
  return <WeltView titel="⚡ RED Electric" sub="Elektronik erkunden — Quelle, Bauteile, Steuerung. Bauteil antippen und Schaltung verstehen." modell={modell} showToast={showToast} onNavigate={onNavigate} />;
}
