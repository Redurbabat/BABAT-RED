import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../../universe/explorer3d/Szene3D";
import { baueKoerperModell } from "./data/koerper";
import { calcBMI } from "../gesundheit/services/GesundheitService";

/* ============================================================
 * 🧬 RED Human — digitaler Anatomie-Explorer (Pseudo-3D, Canvas).
 * Nutzt die Explorer-Engine; echte Gesundheitswerte am Herz.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedHuman({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const modell = useMemo(() => {
    const m = baueKoerperModell();
    // Echte Werte am Herz ergänzen, falls vorhanden
    const g = db.gesundheit;
    const letzterBd = g?.blutdruck?.[g.blutdruck.length - 1];
    const letztesGewicht = g?.gewicht?.[g.gewicht.length - 1]?.kg;
    const bmi = g?.groesse && letztesGewicht ? calcBMI(g.groesse, letztesGewicht) : null;
    const herz = m.teile.find((t) => t.id === "herz");
    if (herz?.inhalt) {
      const extra = [...(herz.inhalt.fakten ?? [])];
      if (letzterBd) extra.push({ label: "Dein Blutdruck", wert: `${letzterBd.sys}/${letzterBd.dia}` });
      if (bmi) extra.push({ label: "Dein BMI", wert: `${bmi.bmi} (${bmi.kategorie})` });
      herz.inhalt.fakten = extra;
    }
    return m;
  }, [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧬 RED Human</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Die digitale Anatomie — drehen, zoomen, Schichten ein/aus, Organ antippen.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
