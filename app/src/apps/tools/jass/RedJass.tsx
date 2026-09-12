import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  lese,
  speichere,
  summe,
  fuehrend,
  gewinner,
  rundeHinzu,
  letzteEntferne,
  neuesSpiel,
  type JassSpiel,
} from "./services/JassService";
import { tinteAuf } from "../../../utils/kontrast";

const AKZENT = "#7686a2";
const ZIELE = [1000, 2500];

export function RedJass() {
  const [spiel, setSpiel] = useState<JassSpiel>(() => lese());
  const [t1, setT1] = useState("");
  const [t2, setT2] = useState("");

  function aktualisiere(next: JassSpiel) {
    setSpiel(next);
    speichere(next);
  }

  function eintragen() {
    const a = Number.parseInt(t1, 10);
    const b = Number.parseInt(t2, 10);
    if (!t1 && !t2) return;
    aktualisiere(rundeHinzu(spiel, a, b));
    setT1("");
    setT2("");
  }

  function benenne(team: 1 | 2, name: string) {
    aktualisiere(team === 1 ? { ...spiel, team1: name } : { ...spiel, team2: name });
  }

  function setzeZiel(ziel: number) {
    aktualisiere({ ...spiel, ziel });
  }

  const s1 = summe(spiel.runden, 1);
  const s2 = summe(spiel.runden, 2);
  const fuehrt = fuehrend(spiel);
  const sieger = gewinner(spiel);

  const summeStil = (aktiv: boolean): React.CSSProperties => ({
    flex: 1,
    padding: "14px 10px",
    borderRadius: 12,
    textAlign: "center",
    border: `1px solid ${aktiv ? AKZENT : "rgba(255,255,255,0.12)"}`,
    background: aktiv ? "rgba(118,134,162,0.16)" : "rgba(255,255,255,0.03)",
    boxShadow: aktiv ? `0 0 0 1px ${AKZENT}55` : "none",
  });

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🃏 RED Jass-Zähler</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Digitale Jasstafel: Punkte pro Team zählen bis zum Ziel — gerätelokal gespeichert.
          </div>
        </div>

        {sieger && (
          <div
            className="wow-card"
            role="status"
            style={{
              marginBottom: 14,
              padding: 16,
              textAlign: "center",
              fontSize: 18,
              fontWeight: 700,
              border: `1px solid ${AKZENT}`,
              background: "rgba(118,134,162,0.2)",
            }}
          >
            🏆 {sieger} gewinnt! (Ziel {spiel.ziel} erreicht)
          </div>
        )}

        <div className="wow-card" style={{ marginBottom: 14, padding: 14 }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
            <label style={{ flex: 1, minWidth: 140, fontSize: 12.5 }}>
              <span style={{ opacity: 0.7 }}>Team 1</span>
              <input
                type="text"
                value={spiel.team1}
                onChange={(e) => benenne(1, e.target.value)}
                aria-label="Name Team 1"
                style={eingabeStil}
              />
            </label>
            <label style={{ flex: 1, minWidth: 140, fontSize: 12.5 }}>
              <span style={{ opacity: 0.7 }}>Team 2</span>
              <input
                type="text"
                value={spiel.team2}
                onChange={(e) => benenne(2, e.target.value)}
                aria-label="Name Team 2"
                style={eingabeStil}
              />
            </label>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 12.5, opacity: 0.7 }}>Ziel:</span>
            {ZIELE.map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setzeZiel(z)}
                aria-pressed={spiel.ziel === z}
                style={{
                  ...chipStil,
                  border: `1px solid ${spiel.ziel === z ? AKZENT : "rgba(255,255,255,0.15)"}`,
                  background: spiel.ziel === z ? "rgba(118,134,162,0.2)" : "transparent",
                }}
              >
                {z}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
          <div style={summeStil(fuehrt === 1)} role="status" aria-live="polite">
            <div style={{ fontSize: 13, opacity: 0.75 }}>{spiel.team1}</div>
            <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{s1}</div>
            {fuehrt === 1 && <div style={{ fontSize: 11, color: AKZENT }}>▲ führt</div>}
          </div>
          <div style={summeStil(fuehrt === 2)} role="status" aria-live="polite">
            <div style={{ fontSize: 13, opacity: 0.75 }}>{spiel.team2}</div>
            <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{s2}</div>
            {fuehrt === 2 && <div style={{ fontSize: 11, color: AKZENT }}>▲ führt</div>}
          </div>
        </div>

        <div className="wow-card" style={{ marginBottom: 14, padding: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Runde erfassen</div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
            <label style={{ flex: 1, minWidth: 100, fontSize: 12.5 }}>
              <span style={{ opacity: 0.7 }}>{spiel.team1}</span>
              <input
                type="number"
                value={t1}
                onChange={(e) => setT1(e.target.value)}
                aria-label={`Punkte ${spiel.team1}`}
                style={eingabeStil}
              />
            </label>
            <label style={{ flex: 1, minWidth: 100, fontSize: 12.5 }}>
              <span style={{ opacity: 0.7 }}>{spiel.team2}</span>
              <input
                type="number"
                value={t2}
                onChange={(e) => setT2(e.target.value)}
                aria-label={`Punkte ${spiel.team2}`}
                style={eingabeStil}
              />
            </label>
            <button type="button" onClick={eintragen} style={{ ...knopfStil, background: "#465a77", color: tinteAuf(AKZENT) }}>
              Runde eintragen
            </button>
          </div>
        </div>

        {spiel.runden.length > 0 && (
          <div className="wow-card" style={{ marginBottom: 14, padding: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              Runden ({spiel.runden.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {spiel.runden.map((r, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    padding: "4px 6px",
                    borderRadius: 6,
                    background: i % 2 ? "rgba(255,255,255,0.03)" : "transparent",
                  }}
                >
                  <span style={{ opacity: 0.6 }}>Runde {i + 1}</span>
                  <span>
                    {r.t1} : {r.t2}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => aktualisiere(letzteEntferne(spiel))}
            disabled={spiel.runden.length === 0}
            style={{
              ...knopfStil,
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.18)",
              opacity: spiel.runden.length === 0 ? 0.4 : 1,
            }}
          >
            ↩ Letzte zurück
          </button>
          <button
            type="button"
            onClick={() => aktualisiere(neuesSpiel(spiel.team1, spiel.team2, spiel.ziel))}
            style={{
              ...knopfStil,
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.18)",
            }}
          >
            ✦ Neues Spiel
          </button>
        </div>
      </div>
    </div>
  );
}

const eingabeStil: React.CSSProperties = {
  width: "100%",
  marginTop: 4,
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.15)",
  background: "rgba(0,0,0,0.25)",
  color: "inherit",
  fontSize: 14,
  boxSizing: "border-box",
};

const knopfStil: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 9,
  border: "none",
  color: tinteAuf(AKZENT),
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
};

const chipStil: React.CSSProperties = {
  padding: "5px 12px",
  borderRadius: 20,
  color: "inherit",
  fontSize: 13,
  cursor: "pointer",
};
