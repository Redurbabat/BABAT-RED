import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { formatCHF } from "../../../../utils/format";
import { saldenJeKonto } from "../services/KontenService";

/** 💵 Bargeld-Zählhilfe (500er #268): Münzen/Noten zählen → Summe, plus
 * Abgleich mit dem Saldo des Bargeld-Kontos (falls eines existiert).
 * Rein lokal, speichert nichts. */
const STUECKE: { wert: number; label: string; art: "Note" | "Münze" }[] = [
  { wert: 1000, label: "1000er", art: "Note" },
  { wert: 200, label: "200er", art: "Note" },
  { wert: 100, label: "100er", art: "Note" },
  { wert: 50, label: "50er", art: "Note" },
  { wert: 20, label: "20er", art: "Note" },
  { wert: 10, label: "10er", art: "Note" },
  { wert: 5, label: "5 Fr.", art: "Münze" },
  { wert: 2, label: "2 Fr.", art: "Münze" },
  { wert: 1, label: "1 Fr.", art: "Münze" },
  { wert: 0.5, label: "50 Rp.", art: "Münze" },
  { wert: 0.2, label: "20 Rp.", art: "Münze" },
  { wert: 0.1, label: "10 Rp.", art: "Münze" },
  { wert: 0.05, label: "5 Rp.", art: "Münze" },
];

export function BargeldZaehler() {
  const [db] = useDB();
  const [offen, setOffen] = useState(false);
  const [anzahl, setAnzahl] = useState<Record<number, string>>({});

  const summe = STUECKE.reduce((s, st) => s + st.wert * (parseInt(anzahl[st.wert] || "0", 10) || 0), 0);
  const barKonten = saldenJeKonto(db).filter((k) => k.konto.typ === "bar" && !k.konto.archiviert);
  const barSaldo = barKonten.length ? barKonten.reduce((s, k) => s + k.saldo, 0) : null;
  const diff = barSaldo !== null ? summe - barSaldo : null;

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          💵 Bargeld-Zählhilfe
        </div>
        <button onClick={() => setOffen(!offen)} aria-expanded={offen}>{offen ? "Schließen" : "Öffnen"}</button>
      </div>

      {offen && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(105px, 1fr))", gap: 8 }}>
            {STUECKE.map((st) => (
              <label key={st.wert} style={{ fontSize: 12 }}>
                <span style={{ color: "var(--muted-c)" }}>{st.art === "Note" ? "💶" : "🪙"} {st.label}</span>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  placeholder="0"
                  value={anzahl[st.wert] || ""}
                  onChange={(e) => setAnzahl({ ...anzahl, [st.wert]: e.target.value })}
                  style={{ width: "100%" }}
                  aria-label={`Anzahl ${st.label}`}
                />
              </label>
            ))}
          </div>
          <div style={{ marginTop: 10, fontSize: 14 }}>
            Gezählt: <strong>{formatCHF(summe)}</strong>
            {barSaldo !== null && (
              <span style={{ marginLeft: 10, fontSize: 12.5, color: "var(--muted-c)" }}>
                Bargeld-Konto: {formatCHF(barSaldo)}
                {diff !== null && Math.abs(diff) >= 0.05 && (
                  <strong style={{ color: diff > 0 ? "#3fb950" : "#e5534b", marginLeft: 6 }}>
                    ({diff > 0 ? "+" : ""}{formatCHF(diff)} Differenz)
                  </strong>
                )}
                {diff !== null && Math.abs(diff) < 0.05 && <strong style={{ color: "#3fb950", marginLeft: 6 }}>✓ stimmt überein</strong>}
              </span>
            )}
          </div>
          {summe > 0 && (
            <button onClick={() => setAnzahl({})} style={{ marginTop: 8, fontSize: 12 }}>Zurücksetzen</button>
          )}
        </div>
      )}
    </div>
  );
}
