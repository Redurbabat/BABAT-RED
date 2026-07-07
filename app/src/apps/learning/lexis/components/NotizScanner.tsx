import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { basisLexikonSync, ladeBasisLexikon, uebernehmeBasisWort } from "../services/LexikonService";
import type { LexikonEintrag } from "../services/LexikonService";
import { scanneNotizen } from "../services/WortScanner";

/* 📡 „In deinen Notizen entdeckt" — die Scanner-Karte im Wörterbuch-Tab.
 * Zeigt kurdische Wörter aus den Wissens-Notizen, die noch nicht im
 * persönlichen Wörterbuch sind. Rendert nichts, wenn es keine Funde gibt. */

export function NotizScanner({ onWaehle, onNotiz, showToast }: {
  onWaehle: (e: LexikonEintrag) => void;
  /** Sprung in den Wissens-Bereich (App-Navigation) — optional. */
  onNotiz?: () => void;
  showToast: ReturnType<typeof useToast>["showToast"];
}) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [, tick] = useState(0);

  // Basis-Lexikon sicherstellen (Modul-Cache — meist schon durch BasisTreffer geladen)
  useEffect(() => {
    let aktiv = true;
    ladeBasisLexikon("ku").then((d) => { if (aktiv && d) tick((t) => t + 1); });
    return () => { aktiv = false; };
  }, []);

  const basis = basisLexikonSync("ku");
  const funde = basis ? scanneNotizen(db, basis.eintraege) : [];
  if (!funde.length) return null;

  return (
    <div className="wow-card" style={{ padding: 14, border: "1px dashed rgba(245,158,11,0.45)" }}>
      <button onClick={() => setOffen(!offen)} aria-expanded={offen}
        style={{ background: "none", border: "none", cursor: "pointer", padding: 0, width: "100%", textAlign: "left", display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ fontSize: 18 }}>📡</span>
        <strong style={{ flex: 1 }}>In deinen Notizen entdeckt ({funde.length})</strong>
        <span style={{ opacity: 0.6, fontSize: 13 }}>{offen ? "▲ zuklappen" : "▼ ansehen"}</span>
      </button>
      {!offen && (
        <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.7 }}>
          RED hat kurdische Wörter in deinen Wissens-Notizen erkannt, die noch
          nicht in deinem Wörterbuch sind.
        </p>
      )}
      {offen && (
        <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
          {funde.map((f) => (
            <div key={f.eintrag.w} className="wow-card"
              style={{ padding: "8px 12px", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={() => onWaehle(f.eintrag)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0, flex: 1, minWidth: 160, textAlign: "left" }}>
                <strong>{f.eintrag.w}</strong>
                <span style={{ opacity: 0.65 }}> — {f.eintrag.ue.slice(0, 2).join(", ")}</span>
                <div style={{ fontSize: 11, opacity: 0.55 }}>📝 gefunden in „{f.notizTitel}"</div>
              </button>
              <button style={{ fontSize: 12.5, fontWeight: 600 }}
                onClick={() => {
                  update(uebernehmeBasisWort(f.eintrag, "ku"));
                  showToast(`✅ „${f.eintrag.w}" ins Wörterbuch übernommen.`);
                }}>
                ➕ lernen
              </button>
              {onNotiz && (
                <button style={{ fontSize: 12.5 }} onClick={onNotiz} title="Wissens-Bereich öffnen">
                  📝 Notiz öffnen
                </button>
              )}
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button style={{ fontWeight: 600, borderColor: "#f59e0b" }}
              onClick={() => {
                const anzahl = funde.length;
                update((d) => { for (const f of funde) uebernehmeBasisWort(f.eintrag, "ku")(d); });
                showToast(`✅ ${anzahl} Wörter aus deinen Notizen übernommen.`);
              }}>
              ➕ Alle {funde.length} übernehmen
            </button>
            <span style={{ fontSize: 11, opacity: 0.5 }}>
              Scan: nur Wissens-Notizen · Tagebuch & Tresor bleiben tabu
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
