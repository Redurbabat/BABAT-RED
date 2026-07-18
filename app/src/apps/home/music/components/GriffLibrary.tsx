import { useState } from "react";
import { STIMMUNGEN, noteAmBund } from "../services/Musiktheorie";
import { spieleNoten } from "../services/Klang";
import { GITARRE_GRIFFE, type GitarreGriff } from "../data/gitarreGriffe";

/* ============================================================
 * 🎸 Griff-Bibliothek — gängige offene Gitarrenakkorde als Diagramm.
 * Töne aus noteAmBund (Standard-Stimmung), Klick spielt den Akkord.
 * ============================================================ */
const SAITEN = STIMMUNGEN.find((s) => s.id === "gitarre")!.saiten; // tief→hoch

function griffToene(g: GitarreGriff) {
  return g.buende.map((b, i) => (b == null ? null : noteAmBund(SAITEN[i], b))).filter((n): n is NonNullable<typeof n> => n != null);
}

function Diagramm({ g, akzent }: { g: GitarreGriff; akzent: string }) {
  const maxBund = Math.max(3, ...g.buende.filter((b): b is number => b != null && b > 0));
  const reihen = Math.min(4, maxBund);
  return (
    <svg viewBox="0 0 90 110" style={{ width: 82, display: "block" }}>
      {/* Saiten */}
      {[0, 1, 2, 3, 4, 5].map((s) => <line key={`s${s}`} x1={12 + s * 13} x2={12 + s * 13} y1="22" y2={22 + reihen * 20} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />)}
      {/* Bünde */}
      {Array.from({ length: reihen + 1 }, (_, r) => <line key={`f${r}`} x1="12" x2={12 + 5 * 13} y1={22 + r * 20} y2={22 + r * 20} stroke="rgba(255,255,255,0.35)" strokeWidth={r === 0 ? 3 : 1} />)}
      {/* X / O über der Nut */}
      {g.buende.map((b, i) => (
        <text key={`o${i}`} x={12 + i * 13} y="16" textAnchor="middle" fontSize="10" fill={b == null ? "#f87171" : "rgba(255,255,255,0.7)"}>{b == null ? "✕" : b === 0 ? "○" : ""}</text>
      ))}
      {/* Punkte */}
      {g.buende.map((b, i) => (b != null && b > 0 && b <= reihen
        ? <circle key={`d${i}`} cx={12 + i * 13} cy={22 + (b - 0.5) * 20} r="5" fill={akzent} />
        : null))}
    </svg>
  );
}

export function GriffLibrary({ akzent }: { akzent: string }) {
  const [aktiv, setAktiv] = useState<string | null>(null);
  return (
    <div className="wow-card" style={{ padding: 16 }} data-e2e="griffe">
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>🎸 Griff-Bibliothek</div>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 12 }}>Gängige offene Akkorde — tippen spielt den Griff.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 10 }}>
        {GITARRE_GRIFFE.map((g) => {
          const toene = griffToene(g);
          return (
            <button key={g.symbol} onClick={() => { setAktiv(g.symbol); spieleNoten(toene, false, 3); }} data-e2e={`griff-${g.symbol}`}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: 8, borderRadius: 10, cursor: "pointer",
                background: aktiv === g.symbol ? `${akzent}22` : "rgba(255,255,255,0.03)", border: `1px solid ${aktiv === g.symbol ? akzent + "66" : "rgba(255,255,255,0.08)"}`, color: "inherit" }}>
              <b style={{ fontSize: 13 }}>{g.name}</b>
              <Diagramm g={g} akzent={akzent} />
              <span style={{ fontSize: 10.5, opacity: 0.6 }}>{[...new Set(toene)].join(" ")}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
