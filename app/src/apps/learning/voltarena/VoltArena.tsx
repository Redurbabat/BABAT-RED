import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { elDB, fragenPool } from "../elektriker/services/ElektrikerService";
import { EL_THEMEN } from "../elektriker/data/elektrikerData";
import { leseSchaltSim } from "../schaltsim/services/SchaltSimService";
import { VoltRunner } from "./VoltRunner";
import { BossRush } from "./BossRush";
import { BlitzQuiz } from "./BlitzQuiz";
import { Reaktion } from "./Reaktion";
import { arenaGenauigkeit, leseArenaVerlauf, leseReaktionBest, tagesBonusOffen } from "./services/ArenaVerlauf";

/* ============================================================
 * 🕹 VOLT ARENA — drei Elektro-Lernspiele (Arena-Ausbau 2026-07-10):
 * ⚡ Volt Runner (Canvas-Endless-Runner mit Quiz-Toren)
 * 👾 Boss-Rush (alle Themen als Gegner, inkl. 📐 Fachzeichnen)
 * ⚡ Blitz-Modus (60 s, Combo-Multiplikator, Themen-Filter)
 * Alle speisen XP ins Elektriker-Konto; Verlauf + 🏁 Tages-Bonus
 * geräte-lokal. Bewusst Canvas 2D statt three.js — keine Dependency.
 * ============================================================ */

type Spiel = "menue" | "runner" | "boss" | "blitz" | "reaktion";

const MODUS_ICO: Record<string, string> = { runner: "⚡", boss: "👾", blitz: "🕐", reaktion: "🎯" };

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
        <AuroraBackground accent="#c9a76a" />
        <BossRush showToast={showToast} onZurueck={() => setSpiel("menue")} />
      </div>
    );
  }
  if (spiel === "blitz") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#fbbf24" />
        <BlitzQuiz showToast={showToast} onZurueck={() => setSpiel("menue")} />
      </div>
    );
  }
  if (spiel === "reaktion") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#c9a76a" />
        <Reaktion showToast={showToast} onZurueck={() => setSpiel("menue")} />
      </div>
    );
  }

  const verlauf = leseArenaVerlauf();
  const quote = arenaGenauigkeit();
  const bonusOffen = tagesBonusOffen();

  return (
    <div className="wow-view">
      <AuroraBackground accent="#fbbf24" />
      <h2>🕹 Volt Arena</h2>
      <div style={{ color: "var(--muted-c)", marginBottom: 12, fontSize: 14 }}>
        Elektro-Wissen als Spiel — jede richtige Antwort bringt XP ins Elektriker-Konto (aktuell ⚡ {d.xp || 0} XP).
        {bonusOffen && <span style={{ color: "#fbbf24" }}> 🏁 Tages-Bonus offen: der erste Lauf heute bringt +15 Extra-XP!</span>}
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
            Alle {EL_THEMEN.length} Themen als Bosse — inkl. 📐 Fachzeichnen. Boss-Training:
            jeden Boss direkt anwählbar. Alle 5 Siege ein Herz zurück.
          </div>
          <div style={{ fontSize: 12, color: "#a78bfa", marginTop: 6 }}>
            🏆 Beste Serie: {s.bossBest ?? "—"}/{EL_THEMEN.length} Bosse
          </div>
        </button>
        <button onClick={() => setSpiel("blitz")} style={{ textAlign: "left", padding: 14 }} data-e2e="arena-blitz">
          <div style={{ fontSize: 17, fontWeight: 700 }}>🕐 Blitz-Modus</div>
          <div style={{ fontSize: 13, color: "var(--muted-c)", marginTop: 4 }}>
            60 Sekunden, so viele Fragen wie möglich. 🔥 Serien zählen doppelt und dreifach.
            🎯 Auch gezielt EIN Thema trainierbar.
          </div>
          <div style={{ fontSize: 12, color: "#fbbf24", marginTop: 6 }}>
            🏆 Bestwert: {s.blitzBest ?? "—"}
          </div>
        </button>
        <button onClick={() => setSpiel("reaktion")} style={{ textAlign: "left", padding: 14 }} data-e2e="arena-reaktion">
          <div style={{ fontSize: 17, fontWeight: 700 }}>🎯 Reaktion</div>
          <div style={{ fontSize: 13, color: "var(--muted-c)", marginTop: 4 }}>
            Überlebens-Blitz: jede Frage hat ihre eigene 5-Sekunden-Uhr. Je schneller die richtige
            Antwort, desto mehr Punkte. Timeout oder Fehler kostet ein Leben — 3 Leben.
          </div>
          <div style={{ fontSize: 12, color: "#c9a76a", marginTop: 6 }}>
            🏆 Bestwert: {leseReaktionBest() || "—"}
          </div>
        </button>
      </div>

      {/* 📊 Arena-Statistik (Arena-Ausbau) */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 14, fontSize: 12.5, color: "var(--muted-c)" }} data-e2e="arena-stats">
        <span>📚 Fragen-Pool: {fragenPool().length} Fragen aus {EL_THEMEN.length} Themen</span>
        {quote !== null && <span>🎯 Trefferquote (letzte Läufe): {quote} %</span>}
        <span>{bonusOffen ? "🏁 Tages-Bonus: offen" : "🏁 Tages-Bonus: heute abgeholt ✓"}</span>
      </div>

      {/* 📜 Letzte Läufe */}
      {verlauf.length > 0 && (
        <div style={{ marginTop: 10 }} data-e2e="arena-verlauf">
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.65, marginBottom: 4 }}>📜 Letzte Läufe</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, fontSize: 12.5 }}>
            {verlauf.map((l, i) => (
              <div key={i} style={{ display: "flex", gap: 10, opacity: 0.8 }}>
                <span>{MODUS_ICO[l.modus] ?? "🕹"} {l.modus}</span>
                <span style={{ fontWeight: 600 }}>{l.punkte} P.</span>
                <span style={{ opacity: 0.7 }}>{l.richtig}✓ {l.falsch}✗</span>
                <span style={{ marginLeft: "auto", opacity: 0.5 }}>{l.zeit.slice(0, 16).replace("T", " ")}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--muted-c)" }}>
        Steuerung Runner: ◀▶ Pfeiltasten oder A/D · Handy: links/rechts antippen. Boss & Blitz: Antworten auch per Taste 1–4.
      </div>
    </div>
  );
}
