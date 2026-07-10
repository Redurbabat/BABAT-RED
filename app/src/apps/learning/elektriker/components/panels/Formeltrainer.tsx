import { useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { neueFormelAufgabe, pruefeFormelAntwort, bumpBerechnung, type FormelAufgabe } from "../../services/ElektrikerService";

export function Formeltrainer({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [aufgabe, setAufgabe] = useState<FormelAufgabe>(() => neueFormelAufgabe());
  const [eingabe, setEingabe] = useState("");
  const [ergebnis, setErgebnis] = useState<"richtig" | "falsch" | null>(null);
  const [runde, setRunde] = useState({ richtig: 0, gesamt: 0 });

  const pruefen = () => {
    if (ergebnis !== null || eingabe.trim() === "") return;
    const ok = pruefeFormelAntwort(aufgabe, parseFloat(eingabe.replace(",", ".")));
    setErgebnis(ok ? "richtig" : "falsch");
    setRunde((r) => ({ richtig: r.richtig + (ok ? 1 : 0), gesamt: r.gesamt + 1 }));
    update(bumpBerechnung());
  };

  const naechste = () => {
    setAufgabe(neueFormelAufgabe());
    setEingabe("");
    setErgebnis(null);
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🏋️ Formeltrainer</h2>
      <p style={{ color: "var(--muted-c)", fontSize: 13 }}>
        Rechne die Aufgabe und trage dein Ergebnis ein (1 % Toleranz). Runde: {runde.richtig}/{runde.gesamt} richtig.
      </p>
      <div style={{ padding: 14, border: "1px solid var(--border-c)", borderRadius: 10 }}>
        <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>{aufgabe.thema}</div>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>{aufgabe.frage}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            value={eingabe}
            onChange={(e) => setEingabe(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (ergebnis === null ? pruefen() : naechste())}
            placeholder="Dein Ergebnis…"
            aria-label={`Ergebnis in ${aufgabe.einheit}`}
            disabled={ergebnis !== null}
            style={{ width: 160 }}
          />
          <span style={{ color: "var(--muted-c)" }}>{aufgabe.einheit}</span>
          {ergebnis === null
            ? <button onClick={pruefen}>Prüfen</button>
            : <button onClick={naechste}>Nächste Aufgabe →</button>}
        </div>
        {ergebnis !== null && (
          <div role="status" aria-live="polite" style={{ marginTop: 10, color: ergebnis === "richtig" ? "#16a34a" : "#dc2626" }}>
            {ergebnis === "richtig" ? "✅ Richtig!" : `❌ Nicht ganz — richtig wäre ${Number(aufgabe.loesung.toFixed(3))} ${aufgabe.einheit}.`}
            <div style={{ color: "var(--muted-c)", marginTop: 4 }}>Lösungsweg: {aufgabe.weg}</div>
          </div>
        )}
      </div>
    </div>
  );
}
