import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  neuesSpiel,
  wirf,
  gewinner,
  istBust,
  checkoutMoeglich,
  lese,
  speichere,
  type DartSpiel,
} from "./services/DartService";

const AKZENT = "#7686a2";

export function RedDart() {
  const [spiel, setSpiel] = useState<DartSpiel>(() => lese());
  const [p1, setP1] = useState(spiel.p1);
  const [p2, setP2] = useState(spiel.p2);
  const [start, setStart] = useState<number>(spiel.start);
  const [wurf1, setWurf1] = useState("");
  const [wurf2, setWurf2] = useState("");
  const [bust, setBust] = useState<1 | 2 | null>(null);

  const sieger = gewinner(spiel);

  function persist(neu: DartSpiel) {
    setSpiel(neu);
    speichere(neu);
  }

  function neuStarten() {
    const neu = neuesSpiel(start, p1.trim() || "Spieler 1", p2.trim() || "Spieler 2");
    setBust(null);
    setWurf1("");
    setWurf2("");
    persist(neu);
  }

  function werfe(spieler: 1 | 2) {
    if (sieger) return;
    const roh = spieler === 1 ? wurf1 : wurf2;
    const punkte = Number(roh);
    if (roh.trim() === "" || Number.isNaN(punkte) || punkte < 0 || punkte > 180) return;
    const rest = spieler === 1 ? spiel.rest1 : spiel.rest2;
    setBust(istBust(rest, punkte) ? spieler : null);
    persist(wirf(spiel, spieler, punkte));
    if (spieler === 1) setWurf1("");
    else setWurf2("");
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎯 RED Dart-Zähler</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            X01-Dartspiel (301/501) für zwei Spieler mit Bust-Erkennung — gerätelokal.
          </div>
        </div>

        {/* Setup */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
            <label style={{ fontSize: 12.5 }}>
              <div style={{ opacity: 0.7, marginBottom: 4 }}>Name Spieler 1</div>
              <input
                aria-label="Name Spieler 1"
                value={p1}
                onChange={(e) => setP1(e.target.value)}
                style={{ width: "100%", padding: "8px 10px", boxSizing: "border-box" }}
              />
            </label>
            <label style={{ fontSize: 12.5 }}>
              <div style={{ opacity: 0.7, marginBottom: 4 }}>Name Spieler 2</div>
              <input
                aria-label="Name Spieler 2"
                value={p2}
                onChange={(e) => setP2(e.target.value)}
                style={{ width: "100%", padding: "8px 10px", boxSizing: "border-box" }}
              />
            </label>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
            <label style={{ fontSize: 12.5 }}>
              <div style={{ opacity: 0.7, marginBottom: 4 }}>Startpunkte</div>
              <select
                aria-label="Startpunkte"
                value={start}
                onChange={(e) => setStart(Number(e.target.value))}
                style={{ padding: "8px 10px" }}
              >
                <option value={301}>301</option>
                <option value={501}>501</option>
              </select>
            </label>
            <button type="button" onClick={neuStarten} style={{ padding: "9px 16px" }}>
              Neues Spiel
            </button>
          </div>
        </div>

        {sieger && (
          <div
            className="wow-card"
            role="status"
            style={{ padding: 14, marginBottom: 14, textAlign: "center", borderColor: AKZENT }}
          >
            <div style={{ fontSize: 20, fontWeight: 700 }}>🏆 {sieger} gewinnt!</div>
          </div>
        )}

        {/* Spieler-Panels */}
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "1fr 1fr" }}>
          <SpielerPanel
            titel={spiel.p1}
            rest={spiel.rest1}
            wurf={wurf1}
            setWurf={setWurf1}
            onWerfen={() => werfe(1)}
            bust={bust === 1}
            gesperrt={!!sieger}
            nummer={1}
          />
          <SpielerPanel
            titel={spiel.p2}
            rest={spiel.rest2}
            wurf={wurf2}
            setWurf={setWurf2}
            onWerfen={() => werfe(2)}
            bust={bust === 2}
            gesperrt={!!sieger}
            nummer={2}
          />
        </div>
      </div>
    </div>
  );
}

function SpielerPanel({
  titel,
  rest,
  wurf,
  setWurf,
  onWerfen,
  bust,
  gesperrt,
  nummer,
}: {
  titel: string;
  rest: number;
  wurf: string;
  setWurf: (v: string) => void;
  onWerfen: () => void;
  bust: boolean;
  gesperrt: boolean;
  nummer: 1 | 2;
}) {
  const checkout = checkoutMoeglich(rest);
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 4 }}>{titel}</div>
      <div role="status" aria-live="polite" style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1, color: AKZENT }}>
        {rest}
      </div>
      <div style={{ minHeight: 22, marginTop: 4 }}>
        {checkout && rest !== 0 && (
          <span
            style={{
              fontSize: 11.5,
              padding: "2px 8px",
              borderRadius: 999,
              background: "rgba(118,134,162,0.18)",
              border: `1px solid ${AKZENT}`,
            }}
          >
            ✔ Checkout möglich
          </span>
        )}
        {bust && (
          <span style={{ fontSize: 11.5, color: "#d98a7f", fontWeight: 600 }}>✗ Bust — Wurf verfällt</span>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <label style={{ flex: 1 }}>
          <span
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              overflow: "hidden",
              clip: "rect(0 0 0 0)",
            }}
          >
            Wurfpunkte {titel}
          </span>
          <input
            aria-label={`Wurfpunkte ${titel}`}
            type="number"
            min={0}
            max={180}
            value={wurf}
            disabled={gesperrt}
            onChange={(e) => setWurf(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onWerfen();
            }}
            placeholder="0–180"
            style={{ width: "100%", padding: "8px 10px", boxSizing: "border-box" }}
          />
        </label>
        <button
          type="button"
          onClick={onWerfen}
          disabled={gesperrt}
          aria-label={`Wurf für ${titel} eintragen`}
          style={{ padding: "8px 16px" }}
        >
          Wurf
        </button>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 6 }}>Spieler {nummer}</div>
    </div>
  );
}
