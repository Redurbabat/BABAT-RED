import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../../universe/explorer3d/Szene3D";
import { baueKoerperModell } from "./data/koerper";
import { calcBMI, schlafStunden } from "../gesundheit/services/GesundheitService";
import { iso } from "../../../utils/date";

/* ============================================================
 * 🧬 RED Human — digitaler Anatomie-Explorer (Pseudo-3D, Canvas).
 * Nutzt die Explorer-Engine; echte Gesundheitswerte am Herz.
 * ============================================================ */

const AKZENT = "#f472b6";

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
    // 500er #296: eigene Messwerte an weiteren Organen (Muster Herz)
    const gehirn = m.teile.find((t) => t.id === "gehirn");
    const letzterSchlaf = g?.schlaf?.length ? [...g.schlaf].sort((a, b) => b.date.localeCompare(a.date))[0] : null;
    if (gehirn?.inhalt && letzterSchlaf) {
      gehirn.inhalt.fakten = [
        ...(gehirn.inhalt.fakten ?? []),
        { label: "Dein Schlaf (letzter Eintrag)", wert: `${schlafStunden(letzterSchlaf).toFixed(1)} h · Qualität ${letzterSchlaf.qual}/5` },
      ];
    }
    const nieren = m.teile.find((t) => t.id === "nieren");
    const wasserHeute = g?.wasser?.filter((w) => w.date === iso(new Date())).reduce((s, w) => s + w.ml, 0) ?? 0;
    if (nieren?.inhalt && wasserHeute > 0) {
      nieren.inhalt.fakten = [
        ...(nieren.inhalt.fakten ?? []),
        { label: "Dein Wasser heute", wert: `${wasserHeute} ml` },
      ];
    }
    return m;
  }, [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 820, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧬 RED Human</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Die digitale Anatomie — drehen, zoomen, Schichten ein/aus, Organ antippen.</div>
        </div>
        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
