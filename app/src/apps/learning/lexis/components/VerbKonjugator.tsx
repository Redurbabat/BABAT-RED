import { useState } from "react";
import { KONJUGATIONEN, konjugiere } from "../data/konjugation";

/* 🔀 Verb-Konjugator (LX-050): die kuratierten Kurmancî-Verben als
 * Nachschlagewerk — Präsens (di- + Endung) und Präteritum (Ergativ bei
 * transitiven Verben). NUTZT die bestehende konjugiere()-Engine wieder. */

export function VerbKonjugator() {
  const [inf, setInf] = useState(KONJUGATIONEN[0]?.inf ?? "");
  const t = konjugiere(inf);

  return (
    <div style={{ display: "grid", gap: 12 }} data-e2e="konjugator">
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {KONJUGATIONEN.map((k) => (
          <button key={k.inf} aria-pressed={inf === k.inf} onClick={() => setInf(k.inf)} data-e2e="verb-chip"
            title={k.ue} style={{ fontSize: 13, ...(inf === k.inf ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
            {k.inf}
          </button>
        ))}
      </div>
      {t && (
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap" }}>
            <h3 style={{ margin: 0 }}>{t.inf}</h3>
            <span style={{ opacity: 0.7 }}>{t.ue}</span>
            <span className="wow-chip" style={{ fontSize: 10.5 }}>{t.transitiv ? "transitiv (Ergativ!)" : "intransitiv"}</span>
          </div>
          {t.bemerkung && <p style={{ fontSize: 12.5, opacity: 0.75, margin: "8px 0 0" }}>ℹ️ {t.bemerkung}</p>}
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginTop: 12 }}>
            {[["Präsens", t.praesens], ["Präteritum", t.praeteritum]].map(([titel, formen]) => (
              <div key={titel as string}>
                <b style={{ fontSize: 13 }}>{titel as string}</b>
                <table style={{ marginTop: 6, fontSize: 13.5, borderCollapse: "collapse" }}>
                  <tbody>
                    {(formen as { pronomen: string; form: string }[]).map((z, i) => (
                      <tr key={i}>
                        <td style={{ opacity: 0.6, paddingRight: 12, paddingBottom: 3 }}>{z.pronomen}</td>
                        <td style={{ fontWeight: 600, paddingBottom: 3 }}>{z.form}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
          {t.transitiv && (
            <p style={{ fontSize: 11.5, opacity: 0.55, margin: "10px 0 0" }}>
              Ergativ: Im Präteritum steht das Subjekt in der Obliquus-Form (min/te/wî …),
              das Verb richtet sich nach dem Objekt — „…“ steht für das Objekt.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
