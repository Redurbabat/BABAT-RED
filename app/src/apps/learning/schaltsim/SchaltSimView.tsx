import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { ALLE_SCHALTUNGEN, findeSchaltung, fortschritt, leseSchaltSim } from "./services/SchaltSimService";
import type { SchaltungDef } from "./data/typen";
import { SchaltungDetail } from "./components/SchaltungDetail";
import { SchaltEditor } from "./components/SchaltEditor";
import { FehlersucheView } from "./components/FehlersucheView";
import { ZeichenTrainer } from "./components/ZeichenTrainer";

/* ============================================================
 * ⚡ RED Schalt-Sim (Team VOLT) — Elektro-Schaltungssimulator.
 * 20 interaktive Schaltungen (animierter Stromfluss, Tutor-Lektion,
 * Prüfungs-Infobox) + Editor + Fehlersuche + Schaltzeichen-Training.
 * View-interner Router (Muster ElektrikerView) — EIN Tab `schaltsim`.
 * ============================================================ */

type Mode = "liste" | "detail" | "editor" | "fehlersuche" | "zeichen";

const GRUPPEN: { id: SchaltungDef["gruppe"]; titel: string }[] = [
  { id: "basis", titel: "💡 Basis — Lichtschaltungen & Schutz" },
  { id: "haus", titel: "🏠 Haus & Wohnen" },
  { id: "gewerbe", titel: "🏭 Motoren & Gewerbe" },
];

const SCHWIERIG = ["", "●", "●●", "●●●"];

export function SchaltSimView({ showToast }: { showToast: (msg: string) => void }) {
  const [db] = useDB();
  const [mode, setMode] = useState<Mode>("liste");
  const [aktivId, setAktivId] = useState<string | null>(null);

  const aktiv = aktivId ? findeSchaltung(aktivId) : undefined;
  const s = leseSchaltSim(db);
  const f = fortschritt(db);

  if (mode === "detail" && aktiv) {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#fbbf24" />
        <SchaltungDetail def={aktiv} showToast={showToast} onZurueck={() => setMode("liste")} />
      </div>
    );
  }
  if (mode === "editor") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#fbbf24" />
        <SchaltEditor showToast={showToast} onZurueck={() => setMode("liste")} />
      </div>
    );
  }
  if (mode === "fehlersuche") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#fbbf24" />
        <FehlersucheView showToast={showToast} onZurueck={() => setMode("liste")} />
      </div>
    );
  }
  if (mode === "zeichen") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#fbbf24" />
        <ZeichenTrainer showToast={showToast} onZurueck={() => setMode("liste")} />
      </div>
    );
  }

  return (
    <div className="wow-view">
      <AuroraBackground accent="#fbbf24" />
      <h2>⚡ RED Schalt-Sim</h2>
      <div style={{ color: "var(--muted-c)", marginBottom: 10, fontSize: 14 }}>
        {f.erkundet}/{f.gesamt} Schaltungen erkundet · 🔧 {f.fehlerGeloest} Fehler gefunden · 💾 {f.eigene} eigene Schaltungen
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        <button onClick={() => setMode("editor")} data-e2e="sim-editor">🛠️ Editor — eigene Schaltung bauen</button>
        <button onClick={() => setMode("fehlersuche")} data-e2e="sim-fehlersuche">🔧 Fehlersuche-Modus</button>
        <button onClick={() => setMode("zeichen")} data-e2e="sim-zeichen">🔤 Schaltzeichen & Aderfarben</button>
      </div>

      {GRUPPEN.map((g) => (
        <div key={g.id} style={{ marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 8px" }}>{g.titel}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
            {ALLE_SCHALTUNGEN.filter((x) => x.gruppe === g.id).map((x) => (
              <button
                key={x.id}
                data-e2e={`sim-${x.id}`}
                onClick={() => { setAktivId(x.id); setMode("detail"); }}
                style={{ textAlign: "left", padding: 10, display: "block" }}
              >
                <div style={{ fontWeight: 600 }}>
                  {x.icon} {x.titel} {s.erkundet[x.id] ? "✅" : ""}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 3 }}>
                  {x.kurz}
                </div>
                <div style={{ fontSize: 11.5, color: "#fbbf24", marginTop: 3 }}>
                  Stufe {SCHWIERIG[x.schwierigkeit]}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
