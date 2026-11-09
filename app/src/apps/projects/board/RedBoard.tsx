import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  BOARD_SPALTEN, SPALTE_LABEL, proSpalte,
  fuegeKarteHinzu, schiebeKarte, setzeKartenNotiz, loescheKarte,
} from "./services/BoardService";
import "./RedBoard.css";

const AKZENT = "#a88b5b";

/** 🗂 RED Projekte-Board (500er #337) — Kanban für private Vorhaben. */
export function RedBoard({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const board = useMemo(() => proSpalte(db), [db]);
  const gesamt = BOARD_SPALTEN.reduce((a, s) => a + board[s].length, 0);

  return (
    <div className="red-projects-board" style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div className="red-projects-board-frame">
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🗂 Projekte-Board</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Private Vorhaben als Kanban: Idee → Laufend → Wartet → Fertig. {gesamt} Karte{gesamt === 1 ? "" : "n"}, alles lokal.
          </div>
        </div>

        <div className="wow-card red-projects-board-create">
          <input placeholder="Neues Vorhaben (z. B. Keller ausmisten) …" aria-label="Neues Vorhaben" value={titel}
            onChange={(e) => setTitel(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && titel.trim()) { update(fuegeKarteHinzu(titel)); setTitel(""); } }} />
          <button type="button" className="wow-btn" onClick={() => {
            if (!titel.trim()) { showToast("Titel fehlt"); return; }
            update(fuegeKarteHinzu(titel)); setTitel(""); showToast("Karte angelegt 🗂");
          }}>＋ Karte</button>
        </div>

        <div className="red-projects-board-columns">
          {BOARD_SPALTEN.map((sp) => (
            <div key={sp} className="wow-card red-projects-board-column">
              <b style={{ fontSize: 12.5 }}>{SPALTE_LABEL[sp]} ({board[sp].length})</b>
              <div className="red-projects-board-cards">
                {board[sp].map((k) => (
                  <div key={k.id} className="red-projects-board-card" data-status={sp}>
                    <div className="red-projects-board-card-title">{k.titel}</div>
                    {k.notiz && <div className="red-projects-board-card-note">{k.notiz}</div>}
                    <div className="red-projects-board-card-actions">
                      {sp !== "idee" && <button type="button" className="wow-btn" onClick={() => update(schiebeKarte(k.id, -1))} aria-label={`Karte „${k.titel}“ zurück verschieben`} title="Zurück verschieben">←</button>}
                      {sp !== "fertig" && <button type="button" className="wow-btn" onClick={() => update(schiebeKarte(k.id, 1))} aria-label={`Karte „${k.titel}“ weiter verschieben`} title="Weiter verschieben">→</button>}
                      <button type="button" className="wow-btn" aria-label={`Notiz zu „${k.titel}“ bearbeiten`} title="Notiz bearbeiten"
                        onClick={() => {
                          const n = window.prompt(`Notiz zu „${k.titel}":`, k.notiz || "");
                          if (n !== null) update(setzeKartenNotiz(k.id, n));
                        }}>📝</button>
                      <button type="button" className="wow-btn" aria-label={`Karte „${k.titel}“ löschen`} title="Karte löschen"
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
