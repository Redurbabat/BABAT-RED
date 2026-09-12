import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  BOARD_SPALTEN, SPALTE_LABEL, proSpalte,
  fuegeKarteHinzu, schiebeKarte, setzeKartenNotiz, loescheKarte,
} from "./services/BoardService";

const AKZENT = "#a88b5b";

/** 🗂 RED Projekte-Board (500er #337) — Kanban für private Vorhaben. */
export function RedBoard({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const board = useMemo(() => proSpalte(db), [db]);
  const gesamt = BOARD_SPALTEN.reduce((a, s) => a + board[s].length, 0);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-weit)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🗂 Projekte-Board</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Private Vorhaben als Kanban: Idee → Laufend → Wartet → Fertig. {gesamt} Karte{gesamt === 1 ? "" : "n"}, alles lokal.
          </div>
        </div>

        <div className="wow-card" style={{ padding: 12, marginBottom: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Neues Vorhaben (z. B. Keller ausmisten) …" aria-label="Neues Vorhaben" value={titel}
            onChange={(e) => setTitel(e.target.value)} style={{ flex: 1, minWidth: 180 }}
            onKeyDown={(e) => { if (e.key === "Enter" && titel.trim()) { update(fuegeKarteHinzu(titel)); setTitel(""); } }} />
          <button className="wow-btn" onClick={() => {
            if (!titel.trim()) { showToast("Titel fehlt"); return; }
            update(fuegeKarteHinzu(titel)); setTitel(""); showToast("Karte angelegt 🗂");
          }}>＋ Karte</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          {BOARD_SPALTEN.map((sp) => (
            <div key={sp} className="wow-card" style={{ padding: 10 }}>
              <b style={{ fontSize: 12.5 }}>{SPALTE_LABEL[sp]} ({board[sp].length})</b>
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                {board[sp].map((k) => (
                  <div key={k.id} style={{ border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: 8, fontSize: 12, opacity: sp === "fertig" ? 0.6 : 1 }}>
                    <div style={{ fontWeight: 600 }}>{k.titel}</div>
                    {k.notiz && <div style={{ fontSize: 10.5, opacity: 0.65, margin: "2px 0" }}>{k.notiz}</div>}
                    <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                      {sp !== "idee" && <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => update(schiebeKarte(k.id, -1))} aria-label="Zurück" title="Zurück">←</button>}
                      {sp !== "fertig" && <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} onClick={() => update(schiebeKarte(k.id, 1))} aria-label="Weiter" title="Weiter">→</button>}
                      <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} aria-label="Notiz" title="Notiz"
                        onClick={() => {
                          const n = window.prompt(`Notiz zu „${k.titel}":`, k.notiz || "");
                          if (n !== null) update(setzeKartenNotiz(k.id, n));
                        }}>📝</button>
                      <button className="wow-btn" style={{ fontSize: 10, padding: "2px 6px" }} aria-label="Löschen" title="Löschen"
                        onClick={() => { if (confirm(`„${k.titel}" löschen?`)) update(loescheKarte(k.id)); }}>🗑</button>
                    </div>
                  </div>
                ))}
                {board[sp].length === 0 && <div style={{ fontSize: 11, opacity: 0.4 }}>—</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
