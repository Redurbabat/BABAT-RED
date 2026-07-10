import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { elDB } from "../elektriker/services/ElektrikerService";
import { leseSchaltSim } from "../schaltsim/services/SchaltSimService";
import { VoltRunner } from "./VoltRunner";
import { BossRush } from "./BossRush";

/* ============================================================
 * 🕹 VOLT ARENA (Block 5, Team VOLT) — zwei Elektro-Lernspiele:
 * ⚡ Volt Runner (Canvas-Pseudo-3D-Endless-Runner mit Quiz-Toren)
 * 👾 Boss-Rush (die 14 Elektro-Themen als Gegner).
 * Beide speisen XP ins Elektriker-Konto (db.elektriker.xp).
 * Bewusst Canvas 2D statt three.js/R3F — Muster RED Realm/Arena,
 * keine neue Dependency.
 * ============================================================ */

type Spiel = "menue" | "runner" | "boss";

export function VoltArena({ showToast }: { showToast: (msg: string) => void }) {
  const [db] = useDB();
  const [spiel, setSpiel] = useState<Spiel>("menue");
  const s = leseSchaltSim(db);
  const d = elDB(db);

  if (spiel === "runner") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#f43f5e" />
        <VoltRunner showToast={showToast} onZurueck={() => setSpiel("menue")} />
      </div>
    );
  }
  if (spiel === "boss") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#a78bfa" />
        <BossRush showToast={showToast} onZurueck={() => setSpiel("menue")} />
      </div>
    );
  }

  return (
    <div className="wow-view">
      <AuroraBackground accent="#fbbf24" />
      <h2>🕹 Volt Arena</h2>
      <div style={{ color: "var(--muted-c)", marginBottom: 12, fontSize: 14 }}>
        Elektro-Wissen als Spiel — jede richtige Antwort bringt XP ins Elektriker-Konto (aktuell ⚡ {d.xp || 0} XP).
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 10 }}>
        <button onClick={() => setSpiel("runner")} style={{ textAlign: "left", padding: 14 }} data-e2e="arena-runner">
          <div style={{ fontSize: 17, fontWeight: 700 }}>⚡ Volt Runner</div>
          <div style={{ fontSize: 13, color: "var(--muted-c)", marginTop: 4 }}>
            Endless-Runner auf der Stromtrasse: Hindernissen ausweichen, an Quiz-Toren
            die Spur mit der RICHTIGEN Antwort nehmen. 3 Leben.
          </div>
          <div style={{ fontSize: 12, color: "#fbbf24", marginTop: 6 }}>
            🏆 Bestwert: {s.runnerBest ?? "—"}
          </div>
        </button>
        <button onClick={() => setSpiel("boss")} style={{ textAlign: "left", padding: 14 }} data-e2e="arena-boss">
          <div style={{ fontSize: 17, fontWeight: 700 }}>👾 Boss-Rush</div>
          <div style={{ fontSize: 13, color: "var(--muted-c)", marginTop: 4 }}>
            Die 14 Elektrotechnik-Themen als Bosse — jede richtige Antwort ist ein Treffer.
            Schaffst du alle 14 mit 3 Leben?
          </div>
          <div style={{ fontSize: 12, color: "#a78bfa", marginTop: 6 }}>
            🏆 Beste Serie: {s.bossBest ?? "—"}/14 Bosse
          </div>
        </button>
      </div>
      <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--muted-c)" }}>
        Steuerung Runner: ◀▶ Pfeiltasten oder A/D · Handy: links/rechts antippen.
      </div>
    </div>
  );
}
