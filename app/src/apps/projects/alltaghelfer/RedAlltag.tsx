import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { zutatenListe, zutatenAufListe, kommendeGeburtstage } from "./services/AlltagService";

/* ============================================================
 * 🧺 RED Alltag-Helfer — Rezept→Einkauf + Geburtstage.
 * ============================================================ */

const AKZENT = "#e0404d";
type Modus = "kochen" | "geburtstage";

export function RedAlltag({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [modus, setModus] = useState<Modus>("kochen");
  const rezepte = db.rezepte || [];
  const geburtstage = useMemo(() => kommendeGeburtstage(db.kontakte || []), [db]);
  const [offen, setOffen] = useState<string | null>(rezepte[0]?.id ?? null);
  const rezept = rezepte.find((r) => r.id === offen);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧺 RED Alltag-Helfer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Aus Rezepten Einkäufe machen — und keinen Geburtstag verpassen.</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {([["kochen", "🍳 Rezept → Einkauf"], ["geburtstage", "🎂 Geburtstage"]] as [Modus, string][]).map(([m, l]) => (
            <button key={m} className={modus === m ? "wow-btn" : "wow-chip"} onClick={() => setModus(m)} style={modus === m ? { fontWeight: 700 } : undefined}>{l}</button>
          ))}
        </div>

        {modus === "kochen" && (
          rezepte.length === 0 ? (
            <div className="wow-card" style={{ padding: 20, opacity: 0.8 }}>
              Noch keine Rezepte. <button className="wow-chip" onClick={() => onNavigate("rezepte")}>Rezepte anlegen →</button>
            </div>
          ) : (
            <div className="wow-card" style={{ padding: 16 }}>
              <select value={offen ?? ""} onChange={(e) => setOffen(e.target.value)} aria-label="Rezept wählen" style={{ width: "100%", marginBottom: 12 }}>
                {rezepte.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              {rezept && (
                <>
                  <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 8 }}>{zutatenListe(rezept).length} Zutaten erkannt:</div>
                  <ul style={{ margin: "0 0 12px", paddingLeft: 18, fontSize: 13.5, display: "flex", flexDirection: "column", gap: 3 }}>
                    {zutatenListe(rezept).slice(0, 12).map((z, i) => <li key={i}>{z}</li>)}
                  </ul>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="wow-btn" style={{ fontWeight: 600 }} disabled={!zutatenListe(rezept).length}
                      onClick={() => { update(zutatenAufListe(rezept)); showToast("Auf die Einkaufsliste gesetzt"); }}>
                      🛒 Auf die Einkaufsliste
                    </button>
                    <button className="wow-chip" onClick={() => onNavigate("einkaufsliste")}>Zur Liste →</button>
                  </div>
                </>
              )}
            </div>
          )
        )}

        {modus === "geburtstage" && (
          <div className="wow-card" style={{ padding: 16 }}>
            {geburtstage.length === 0 ? (
              <div style={{ opacity: 0.75, fontSize: 13.5 }}>
                Keine Geburtstage in den nächsten 90 Tagen (oder keine Geburtsdaten hinterlegt).
                <button className="wow-chip" style={{ marginLeft: 8 }} onClick={() => onNavigate("kontakte")}>Kontakte →</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {geburtstage.map((g, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 10px", borderRadius: 10, background: "var(--panel-2)" }}>
                    <span style={{ fontSize: 20 }}>🎂</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{g.name}{g.wird ? ` wird ${g.wird}` : ""}</div>
                      <div style={{ fontSize: 12, opacity: 0.65 }}>am {g.datum}</div>
                    </div>
                    <span className="wow-chip" style={{ fontSize: 12 }}>{g.inTagen === 0 ? "heute! 🎉" : g.inTagen === 1 ? "morgen" : `in ${g.inTagen} Tagen`}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
