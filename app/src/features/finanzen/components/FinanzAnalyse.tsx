import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { formatCHF } from "../../../utils/format";
import { fmtDate, iso } from "../../../utils/date";
import { kategorienAnalyse, monatsBericht, verfuegbareMonate } from "../services/FinanzenService";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

function monatLabel(m: string): string {
  const [y, mo] = m.split("-");
  return `${MONATE[parseInt(mo) - 1]} ${y}`;
}

export function FinanzAnalyse() {
  const [db] = useDB();
  const eintraege = db.finanzen.eintraege;
  const aktuellerMonat = iso(new Date()).slice(0, 7);
  const monate = verfuegbareMonate(eintraege);
  const [monat, setMonat] = useState(monate.includes(aktuellerMonat) ? aktuellerMonat : monate[0] || aktuellerMonat);

  const analyse = kategorienAnalyse(eintraege, monat);
  const bericht = monatsBericht(eintraege, monat);
  const budget = db.finanzen.budget || 0;

  return (
    <div className="panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          📊 Monatsbericht & Kategorien-Analyse
        </div>
        <select value={monat} onChange={(e) => setMonat(e.target.value)} style={{ width: "auto" }}>
          {(monate.length ? monate : [aktuellerMonat]).map((m) => (
            <option key={m} value={m}>{monatLabel(m)}</option>
          ))}
        </select>
      </div>

      {/* Kennzahlen des Monats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: "#3fb950" }}>+{formatCHF(bericht.einnahmen)}</div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Einnahmen</div>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: "#e5534b" }}>−{formatCHF(bericht.ausgaben)}</div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Ausgaben</div>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650, color: bericht.bilanz >= 0 ? "#3fb950" : "#e5534b" }}>
            {bericht.bilanz >= 0 ? "+" : ""}{formatCHF(bericht.bilanz)}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Bilanz</div>
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 650 }}>{bericht.anzahl}</div>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>Einträge</div>
        </div>
      </div>

      {budget > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>
            <span>Budget {formatCHF(budget)}</span>
            <span>{formatCHF(Math.max(0, budget - bericht.ausgaben))} übrig</span>
          </div>
          <div style={{ height: 6, background: "var(--panel-2)", borderRadius: 99 }}>
            <div
              style={{
                height: 6,
                width: `${Math.min(100, (bericht.ausgaben / budget) * 100)}%`,
                background: bericht.ausgaben > budget ? "#e5534b" : "var(--accent-c)",
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      )}

      {/* Kategorien-Balken */}
      {analyse.length ? (
        <div>
          {analyse.map((k) => (
            <div key={k.kat} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span>{k.kat}</span>
                <span style={{ color: "var(--muted-c)" }}>{formatCHF(k.summe)} · {k.anteil}%</span>
              </div>
              <div style={{ height: 5, background: "var(--panel-2)", borderRadius: 99 }}>
                <div style={{ height: 5, width: `${k.anteil}%`, background: "var(--accent-c)", borderRadius: 99, opacity: 0.85 }} />
              </div>
            </div>
          ))}
          {bericht.groessteAusgabe && (
            <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 10 }}>
              Größte Ausgabe: <strong style={{ color: "var(--text-c)" }}>{formatCHF(bericht.groessteAusgabe.betrag)}</strong>
              {" "}({bericht.groessteAusgabe.kat}{bericht.groessteAusgabe.note ? ` · ${bericht.groessteAusgabe.note}` : ""}, {fmtDate(bericht.groessteAusgabe.date)})
            </div>
          )}
        </div>
      ) : (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Keine Ausgaben in diesem Monat.</div>
      )}
    </div>
  );
}
