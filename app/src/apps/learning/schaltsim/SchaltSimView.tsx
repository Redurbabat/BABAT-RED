import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import { findeSchaltung, fortschritt, leseSchaltSim } from "./services/SchaltSimService";
import { filterSchaltungen, gruppenFortschritt } from "./services/SchaltKatalog";
import type { SchaltungDef } from "./data/typen";
import { SchaltungDetail } from "./components/SchaltungDetail";
import { SchaltEditor } from "./components/SchaltEditor";
import { FehlersucheView } from "./components/FehlersucheView";
import { ZeichenTrainer } from "./components/ZeichenTrainer";
import { PruefungsPanel } from "./components/PruefungsPanel";

/* ============================================================
 * ⚡ RED Schalt-Sim (Team VOLT) — Elektro-Schaltungssimulator.
 * 20 interaktive Schaltungen (animierter Stromfluss, Tutor-Lektion,
 * Prüfungs-Infobox) + Editor + Fehlersuche + Schaltzeichen-Training.
 * View-interner Router (Muster ElektrikerView) — EIN Tab `schaltsim`.
 * ============================================================ */

type Mode = "liste" | "detail" | "editor" | "fehlersuche" | "zeichen" | "auswertung";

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
  const [suche, setSuche] = useState("");
  const [stufe, setStufe] = useState<0 | 1 | 2 | 3>(0);
  const [nurOffen, setNurOffen] = useState(false);

  const aktiv = aktivId ? findeSchaltung(aktivId) : undefined;
  const s = leseSchaltSim(db);
  const f = fortschritt(db);
  const gfort = gruppenFortschritt(s.erkundet);
  const gefiltert = filterSchaltungen({ query: suche, schwierigkeit: stufe, nurOffen }, s.erkundet);
  const filterAktiv = suche.trim() !== "" || stufe !== 0 || nurOffen;
  const filterReset = () => { setSuche(""); setStufe(0); setNurOffen(false); };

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
  if (mode === "auswertung") {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#fbbf24" />
        <PruefungsPanel
          onZurueck={() => setMode("liste")}
          onOeffnen={(id) => { setAktivId(id); setMode("detail"); }}
        />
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
        <button onClick={() => setMode("auswertung")} data-e2e="sim-auswertung">📊 Fortschritt & Prüfungsreife</button>
        <button onClick={() => setMode("editor")} data-e2e="sim-editor">🛠️ Editor — eigene Schaltung bauen</button>
        <button onClick={() => setMode("fehlersuche")} data-e2e="sim-fehlersuche">🔧 Fehlersuche-Modus</button>
        <button onClick={() => setMode("zeichen")} data-e2e="sim-zeichen">🔤 Schaltzeichen & Aderfarben</button>
      </div>

      {/* Fortschritt je Gruppe (reine Ableitung, kein neuer Speicher) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {gfort.map((gf) => {
          const kurz = (GRUPPEN.find((g) => g.id === gf.gruppe)?.titel || gf.gruppe).split(" — ")[0];
          return (
            <div key={gf.gruppe} style={{ flex: "1 1 150px", minWidth: 140, border: "1px solid var(--border-c)", borderRadius: 8, padding: "6px 10px" }}>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>{kurz}</div>
              <div style={{ fontSize: 11.5, color: "var(--muted-c)", margin: "2px 0 5px" }}>{gf.erkundet}/{gf.gesamt} erkundet</div>
              <div
                role="progressbar"
                aria-valuenow={gf.prozent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Fortschritt ${kurz}: ${gf.prozent} Prozent`}
                style={{ height: 6, borderRadius: 4, background: "rgba(255,255,255,.08)", overflow: "hidden" }}
              >
                <div style={{ width: `${gf.prozent}%`, height: "100%", background: "#fbbf24" }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Suche & Filter (additiv — leer = unveränderte Vollansicht) */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
        <input
          type="search"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="🔎 Schaltung suchen …"
          aria-label="Schaltungen durchsuchen"
          data-e2e="sim-suche"
          style={{ flex: "1 1 200px", minWidth: 150 }}
        />
        {([0, 1, 2, 3] as const).map((n) => (
          <button
            key={n}
            onClick={() => setStufe(n)}
            aria-pressed={stufe === n}
            aria-label={n === 0 ? "Alle Schwierigkeitsstufen" : `Nur Schwierigkeit Stufe ${n}`}
            style={{ padding: "4px 10px", ...(stufe === n ? { borderColor: "#fbbf24", color: "var(--red-ink-warn)" } : {}) }}
          >
            {n === 0 ? "Alle Stufen" : SCHWIERIG[n]}
          </button>
        ))}
        <button
          onClick={() => setNurOffen((v) => !v)}
          aria-pressed={nurOffen}
          aria-label="Nur noch nicht erkundete Schaltungen anzeigen"
          style={nurOffen ? { borderColor: "#fbbf24", color: "var(--red-ink-warn)" } : undefined}
        >
          {nurOffen ? "☑ nur offene" : "☐ nur offene"}
        </button>
      </div>

      {filterAktiv && (
        <div role="status" style={{ fontSize: 12.5, color: "var(--muted-c)", marginBottom: 10 }}>
          {gefiltert.length} von {f.gesamt} Schaltungen · Filter aktiv
          <button onClick={filterReset} style={{ marginLeft: 8, padding: "2px 8px" }}>Filter zurücksetzen</button>
        </div>
      )}

      {gefiltert.length === 0 && (
        <div style={{ padding: 16, textAlign: "center", color: "var(--muted-c)", border: "1px dashed var(--border-c)", borderRadius: 10 }}>
          Keine Schaltung passt zu Suche oder Filter.{" "}
          <button onClick={filterReset} style={{ padding: "2px 8px" }}>Zurücksetzen</button>
        </div>
      )}

      {GRUPPEN.map((g) => {
        const inGruppe = gefiltert.filter((x) => x.gruppe === g.id);
        if (inGruppe.length === 0) return null;
        return (
          <div key={g.id} style={{ marginBottom: 14 }}>
            <h3 style={{ margin: "0 0 8px" }}>{g.titel}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
              {inGruppe.map((x) => (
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
                  <div style={{ fontSize: 11.5, color: "var(--red-ink-warn)", marginTop: 3 }}>
                    Stufe {SCHWIERIG[x.schwierigkeit]}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
