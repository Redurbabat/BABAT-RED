import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { LexisZiel } from "../../../../database/schema";
import { leseLexis } from "../services/LexisService";
import { erstelleZiel, leseZiele, loescheZiel, vorschlagZielWoerter, zielFortschritt } from "../services/ZieleService";

/* 🎯 Mehrfach-Ziele: Woche/Monat/Jahr, jedes mit echtem Fortschritt
 * (aktueller Lernstand minus Momentaufnahme bei Erstellung — siehe
 * ZieleService). Rein additiv zum bestehenden Tagesziel. */

const TYP_LABEL: Record<LexisZiel["typ"], string> = { woche: "🗓 Woche", monat: "📆 Monat", jahr: "🎉 Jahr" };

interface LexisZieleProps {
  showToast: (msg: string) => void;
  sprache: string;
}

export function LexisZiele({ showToast, sprache }: LexisZieleProps) {
  const [db, update] = useDB();
  const [offen, setOffen] = useState(false);
  const [typ, setTyp] = useState<LexisZiel["typ"]>("woche");
  const lexis = leseLexis(db);
  const [menge, setMenge] = useState(() => vorschlagZielWoerter("woche", lexis.tagesziel));
  const ziele = leseZiele(db, sprache);

  const wechsleTyp = (t: LexisZiel["typ"]) => {
    setTyp(t);
    setMenge(vorschlagZielWoerter(t, lexis.tagesziel));
  };

  const anlegen = () => {
    if (menge < 1) return;
    update(erstelleZiel(typ, menge, sprache));
    showToast(`🎯 ${TYP_LABEL[typ]}-Ziel angelegt: ${menge} Wörter.`);
    setOffen(false);
  };

  return (
    <div className="wow-card" style={{ padding: 12, display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <strong style={{ fontSize: 13 }}>🎯 Ziele</strong>
        <span style={{ fontSize: 11.5, opacity: 0.6, flex: 1 }}>
          Wochen-, Monats- und Jahresziel — zusätzlich zum Tagesziel.
        </span>
        <button aria-expanded={offen} onClick={() => setOffen((v) => !v)} style={{ fontSize: 12.5 }}>
          {offen ? "▲ schließen" : "＋ neues Ziel"}
        </button>
      </div>

      {offen && (
        <div style={{ display: "grid", gap: 8, padding: 8, border: "1px solid rgba(148,163,184,0.25)", borderRadius: 8 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(Object.keys(TYP_LABEL) as LexisZiel["typ"][]).map((t) => (
              <button key={t} aria-pressed={typ === t}
                style={{ fontSize: 12.5, ...(typ === t ? { outline: "2px solid #f59e0b", fontWeight: 600 } : { opacity: 0.65 }) }}
                onClick={() => wechsleTyp(t)}>
                {TYP_LABEL[t]}
              </button>
            ))}
          </div>
          <label style={{ fontSize: 12.5 }}>
            Ziel-Wortzahl{" "}
            <input type="number" min={1} value={menge} aria-label="Ziel-Wortzahl"
              onChange={(e) => setMenge(Math.max(1, Number(e.target.value)))}
              style={{ width: 80 }} />
          </label>
          <button onClick={anlegen} style={{ fontSize: 12.5, fontWeight: 600, borderColor: "#e0404d" }}>
            Ziel starten
          </button>
        </div>
      )}

      {ziele.length === 0 ? (
        <p style={{ fontSize: 12.5, opacity: 0.6, margin: 0 }}>Noch kein Ziel gesetzt.</p>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {ziele.map((z) => {
            const fs = zielFortschritt(db, z);
            const ueberfaellig = fs.tageVerbleibend < 0 && !fs.erreicht;
            return (
              <div key={z.id} style={{ display: "grid", gap: 4, padding: 8, border: "1px solid rgba(148,163,184,0.2)", borderRadius: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 12.5 }}>{TYP_LABEL[z.typ]}</strong>
                  <span style={{ fontSize: 12, opacity: 0.75 }}>
                    {fs.gelernt} / {z.zielWoerter} Wörter
                  </span>
                  {fs.erreicht && <span style={{ fontSize: 12, fontWeight: 600 }}>🎉 erreicht</span>}
                  {!fs.erreicht && (
                    <span style={{ fontSize: 11.5, opacity: 0.6 }}>
                      {ueberfaellig ? `überfällig seit ${Math.abs(fs.tageVerbleibend)} Tag(en)` : `noch ${fs.tageVerbleibend} Tag(e)`}
                    </span>
                  )}
                  <button style={{ fontSize: 11, marginLeft: "auto", opacity: 0.6 }}
                    aria-label="Ziel löschen" title="Ziel löschen"
                    onClick={() => { update(loescheZiel(z.id)); showToast("Ziel gelöscht."); }}>
                    ✕
                  </button>
                </div>
                <div role="progressbar" aria-valuenow={fs.prozent} aria-valuemin={0} aria-valuemax={100}
                  aria-label={`Fortschritt: ${fs.gelernt} von ${z.zielWoerter} Wörtern (${fs.prozent} %)`}
                  style={{ height: 6, borderRadius: 4, background: "rgba(148,163,184,0.2)", overflow: "hidden" }}>
                  <div style={{
                    height: "100%", width: `${fs.prozent}%`, borderRadius: 4,
                    background: fs.erreicht ? "#34d399" : ueberfaellig ? "#f87171" : "#e0404d",
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
