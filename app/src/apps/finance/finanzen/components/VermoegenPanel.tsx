import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { formatCHF } from "../../../../utils/format";
import { iso } from "../../../../utils/date";
import { berechneVermoegen, vermoegensVerlauf, sparquote } from "../services/VermoegenService";

/** 💎 Nettovermögen-Übersicht: eine Kachel, die Liquidität, Investitionen,
 * Sparziele, Kredit-Restschuld und private Schulden zu EINER Zahl
 * zusammenzieht — plus Cashflow-basierter 6-Monats-Verlauf und Sparquote. */
export function VermoegenPanel() {
  const [db] = useDB();
  // Verlaufs-Zeitraum (500er #263): 6 oder 12 Monate umschaltbar
  const [monate, setMonate] = useState<6 | 12>(6);
  const v = berechneVermoegen(db);
  const verlauf = vermoegensVerlauf(db, monate);
  const quote = sparquote(db, iso(new Date()).slice(0, 7));

  const min = Math.min(...verlauf.map((p) => p.netto));
  const max = Math.max(...verlauf.map((p) => p.netto));
  const spanne = Math.max(1, max - min);

  const posten: { label: string; wert: number; vorzeichen: 1 | -1 }[] = [
    { label: "Liquidität (Konten)", wert: v.liquiditaet, vorzeichen: 1 },
    { label: "Investitionen", wert: v.investitionen, vorzeichen: 1 },
    { label: "Sparziele", wert: v.sparziele, vorzeichen: 1 },
    { label: "Kredit-Restschuld", wert: v.kreditRestschuld, vorzeichen: -1 },
    { label: "Private Schulden (netto)", wert: v.privateSchuldenNetto, vorzeichen: 1 },
  ];

  return (
    <div className="panel">
      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>
        💎 Nettovermögen
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap", marginBottom: 12 }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: v.netto >= 0 ? "#3fb950" : "#e5534b" }}>
          {formatCHF(v.netto)}
        </div>
        {quote !== null && (
          <div style={{ fontSize: 13, color: "var(--muted-c)" }}>
            Sparquote diesen Monat: <strong style={{ color: quote >= 0 ? "#3fb950" : "#e5534b" }}>{quote}%</strong>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 8, marginBottom: 14 }}>
        {posten.filter((p) => p.wert !== 0).map((p) => (
          <div key={p.label} style={{ fontSize: 12 }}>
            <div style={{ fontWeight: 650, color: p.vorzeichen === -1 ? "#e5534b" : p.wert < 0 ? "#e5534b" : "var(--text-c)" }}>
              {p.vorzeichen === -1 ? "−" : p.wert < 0 ? "" : "+"}{formatCHF(Math.abs(p.wert))}
            </div>
            <div style={{ color: "var(--muted-c)" }}>{p.label}</div>
          </div>
        ))}
        {posten.every((p) => p.wert === 0) && (
          <div style={{ color: "var(--muted-c)", fontSize: 13 }}>
            Noch keine Vermögensdaten — lege Konten an (🏦 Konten) und ordne Buchungen zu.
          </div>
        )}
      </div>

      {verlauf.some((p) => p.netto !== verlauf[0].netto) && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8, flexWrap: "wrap" }}>
            <div style={{ fontSize: 11, color: "var(--muted-c)" }}>
              Verlauf ({monate} Monate, Cashflow-basiert — Kursschwankungen nicht enthalten)
            </div>
            <button
              onClick={() => setMonate(monate === 6 ? 12 : 6)}
              style={{ fontSize: 11 }}
              title="Zeitraum umschalten"
            >{monate === 6 ? "12 Monate" : "6 Monate"}</button>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 70 }}>
            {verlauf.map((p) => (
              <div key={p.ym} style={{ flex: 1, textAlign: "center" }} title={`${p.ym}: ${formatCHF(p.netto)}`}>
                <div style={{
                  height: `${8 + Math.round(((p.netto - min) / spanne) * 48)}px`,
                  background: p.netto >= 0 ? "var(--accent-c)" : "#e5534b",
                  borderRadius: "3px 3px 0 0",
                  opacity: 0.85,
                }} />
                <div style={{ fontSize: 10, color: "var(--muted-c)", marginTop: 3 }}>{p.ym.slice(5)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
