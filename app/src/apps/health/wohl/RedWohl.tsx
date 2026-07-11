import { useMemo, useState, useEffect } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseWohl, eintragHeute, setzeWohl, verlauf, statistik, gewohnheitKorrelation } from "./services/WohlService";

/* ============================================================
 * 🌿 RED Wohl — Stimmung & Energie festhalten (privat).
 * ============================================================ */

const AKZENT = "#34d399";
const STIMMUNG = ["😞", "🙁", "😐", "🙂", "😄"];
const ENERGIE = ["🪫", "🔋", "🔋🔋", "🔋🔋🔋", "⚡"];

export function RedWohl({ showToast }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const heute = eintragHeute(db);
  const hatHeute = !!heute;
  const heuteStimmung = heute?.stimmung ?? 0;
  const heuteEnergie = heute?.energie ?? 0;
  const heuteNotiz = heute?.notiz ?? "";
  const heuteDatum = heute?.datum ?? "";
  const [stimmung, setStimmung] = useState(heute?.stimmung || 0);
  const [energie, setEnergie] = useState(heute?.energie || 0);
  const [notiz, setNotiz] = useState(heute?.notiz || "");
  useEffect(() => {
    if (!hatHeute) return;
    setStimmung(heuteStimmung);
    setEnergie(heuteEnergie);
    setNotiz(heuteNotiz);
  }, [hatHeute, heuteDatum, heuteStimmung, heuteEnergie, heuteNotiz]);

  const trend = useMemo(() => verlauf(db), [db]);
  const stat = useMemo(() => statistik(db), [db]);
  const korr = useMemo(() => gewohnheitKorrelation(db), [db]);
  const anzahl = leseWohl(db).length;

  const speichern = () => {
    if (!stimmung && !energie) { showToast("Bitte Stimmung oder Energie wählen"); return; }
    update(setzeWohl(stimmung, energie, notiz));
    showToast("Für heute gespeichert 🌿");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 680, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌿 RED Wohl</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Wie geht's dir heute? Privat — bleibt nur bei dir. {anzahl} Einträge.</div>
        </div>

        <div className="wow-card" style={{ padding: 18, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Stimmung</div>
          <div style={{ display: "flex", gap: 8 }}>
            {STIMMUNG.map((e, i) => (
              <button key={i} onClick={() => setStimmung(i + 1)} aria-label={`Stimmung ${i + 1}`}
                style={{ fontSize: 26, padding: "6px 10px", borderRadius: 12, border: stimmung === i + 1 ? `2px solid ${AKZENT}` : "1px solid var(--panel-2)", background: stimmung === i + 1 ? AKZENT + "22" : "transparent", cursor: "pointer" }}>{e}</button>
            ))}
          </div>
          <div style={{ fontWeight: 700, margin: "14px 0 8px" }}>Energie</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {ENERGIE.map((e, i) => (
              <button key={i} onClick={() => setEnergie(i + 1)} aria-label={`Energie ${i + 1}`}
                style={{ fontSize: 16, padding: "8px 10px", borderRadius: 12, border: energie === i + 1 ? `2px solid ${AKZENT}` : "1px solid var(--panel-2)", background: energie === i + 1 ? AKZENT + "22" : "transparent", cursor: "pointer" }}>{e}</button>
            ))}
          </div>
          <textarea value={notiz} onChange={(e) => setNotiz(e.target.value)} aria-label="Wohl-Notiz"
            placeholder="Optional: Was war heute los?" style={{ width: "100%", minHeight: 60, marginTop: 12 }} />
          <button className="wow-btn" style={{ fontWeight: 600, marginTop: 10 }} onClick={speichern}>Für heute speichern</button>
        </div>

        {/* Trend */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>📈 Stimmung — letzte 14 Tage (Ø {stat.schnittStimmung || "—"})</div>
          <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 90 }}>
            {trend.map((t) => (
              <div key={t.datum} title={`${t.datum}: ${t.stimmung || "—"}`} style={{ flex: 1, textAlign: "center" }}>
                <div style={{ height: `${(t.stimmung / 5) * 70}px`, minHeight: 2, borderRadius: "3px 3px 0 0",
                  background: t.stimmung ? `hsl(${t.stimmung * 28} 65% 55%)` : "var(--panel-2)" }} />
              </div>
            ))}
          </div>
        </div>

        {korr && (
          <div className="wow-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>🔗 Zusammenhang mit Gewohnheiten</div>
            <div style={{ fontSize: 13.5 }}>
              An Tagen mit abgehakter Gewohnheit: Ø Stimmung <b style={{ color: AKZENT }}>{korr.mit}</b> · sonst <b>{korr.ohne}</b>.
              {korr.mit > korr.ohne ? " Deine Routinen tun dir sichtbar gut. 💪" : ""}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
