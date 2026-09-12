import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { Szene3D } from "../explorer3d/Szene3D";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { baueVerbunden } from "./data/kette";

/* ============================================================
 * 🌌 RED Verbunden — „alles ist verbunden" (Universe/Forge).
 * Eine kuratierte Wissenskette + „Forge": aus deinen Daten wird ein
 * abgeleiteter Ideen-/Projektvorschlag geschmiedet (rein lokal, deterministisch).
 * ============================================================ */

const AKZENT = "#e0404d";

const FORGE: { wenn: (v: number) => boolean; text: string; ziel: TabId }[] = [
  { wenn: (v) => v >= 20, text: "Du hast viele Notizen — schmiede daraus ein Projekt: bündle verwandte Notizen zu einem Thema und leite eine Lernkarten-Reihe ab.", ziel: "knowledge" },
  { wenn: (v) => v >= 5, text: "Verbinde deine Lernkarten mit einem Ziel: setze dir eine Prüfung als Meilenstein und plane die Wiederholungen dorthin.", ziel: "learning" },
  { wenn: () => true, text: "Starte klein: lege eine erste Notiz und eine Lernkarte zu einem Thema an, das dich interessiert — daraus wächst dein Netz.", ziel: "knowledge" },
];

export function RedVerbunden({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const modell = useMemo(() => baueVerbunden(), []);
  const forge = useMemo(() => {
    const r = leseRedOs(db);
    const menge = (r.notizen?.length ?? 0) + (db.flashcards?.length ?? 0);
    return FORGE.find((f) => f.wenn(menge))!;
  }, [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌌 RED Verbunden</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Alles ist verbunden — folge der Kette von der Schraube bis zur Geschichte.</div>
        </div>

        <Szene3D modell={modell} showToast={showToast} onNavigate={onNavigate} />

        <div className="wow-card" style={{ padding: 16, marginTop: 14, borderLeft: `3px solid ${AKZENT}` }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>🔥 RED Forge — aus Wissen wird eine Idee</div>
          <p style={{ fontSize: 14, opacity: 0.85, lineHeight: 1.6 }}>{forge.text}</p>
          <button className="wow-btn" style={{ fontWeight: 600 }} onClick={() => { onNavigate(forge.ziel); showToast("Los geht's — schmiede deine Idee"); }}>
            Idee schmieden →
          </button>
        </div>
      </div>
    </div>
  );
}
