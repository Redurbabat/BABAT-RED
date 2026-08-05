import { useState } from "react";
import type { PaketWort } from "../services/SprachpaketeService";
import { eigeneWoerter, addEigenesWort, loescheEigenesWort } from "../services/LernwerkzeugService";
import { ladeCsvHerunter } from "../../../../utils/portabel";
import { KartenModus } from "./KartenModus";
import { sprich, ttsVerfuegbar } from "../../lexis/services/AudioService";

/* ============================================================
 * ➕ Eigene Vokabeln — eigene Wörter erfassen (Wort/Bedeutung/Beispiel),
 * üben (über KartenModus) und als CSV sichern. localStorage je Sprache.
 * ============================================================ */
export function EigeneWoerter({ code, akzent }: { code: string; akzent: string }) {
  const [liste, setListe] = useState<PaketWort[]>(() => eigeneWoerter(code));
  const [w, setW] = useState("");
  const [ue, setUe] = useState("");
  const [bsp, setBsp] = useState("");
  const [ueben, setUeben] = useState(false);

  function hinzufuegen() {
    if (!w.trim() || !ue.trim()) return;
    const wort: PaketWort = { w: w.trim(), ue: ue.split(",").map((s) => s.trim()).filter(Boolean), ...(bsp.trim() ? { bsp: { t: bsp.trim(), ue: "" } } : {}) };
    setListe(addEigenesWort(code, wort));
    setW(""); setUe(""); setBsp("");
  }
  function csv() {
    if (!liste.length) return;
    ladeCsvHerunter(`eigene-${code}.csv`, ["Wort", "Bedeutung", "Beispiel"], liste.map((x) => [x.w, x.ue.join("; "), x.bsp?.t ?? ""]));
  }

  if (ueben && liste.length >= 1) {
    return (
      <div>
        <button className="wow-chip" style={{ cursor: "pointer", marginBottom: 10 }} onClick={() => setUeben(false)}>← zurück zur Liste</button>
        <KartenModus woerter={liste} code={`eigen-${code}`} akzent={akzent} />
      </div>
    );
  }

  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>➕ Eigene Vokabeln</div>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 12 }}>Erfasse eigene Wörter — nur lokal gespeichert.</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <input value={w} onChange={(e) => setW(e.target.value)} placeholder="Wort" aria-label="Wort" style={inp} />
        <input value={ue} onChange={(e) => setUe(e.target.value)} placeholder="Bedeutung(en), Komma-getrennt" aria-label="Bedeutung" style={{ ...inp, flex: 2 }} />
        <input value={bsp} onChange={(e) => setBsp(e.target.value)} placeholder="Beispielsatz (optional)" aria-label="Beispiel" style={{ ...inp, flex: 2 }} />
        <button className="wow-btn" style={{ fontSize: 13, padding: "8px 16px" }} onClick={hinzufuegen} disabled={!w.trim() || !ue.trim()} data-e2e="eigen-add">+ Hinzufügen</button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, opacity: 0.6, alignSelf: "center" }}>{liste.length} Wörter</span>
        {liste.length >= 1 && <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setUeben(true)}>🃏 Üben</button>}
        {liste.length > 0 && <button className="wow-chip" style={{ cursor: "pointer" }} onClick={csv}>⤓ CSV</button>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {liste.length === 0 && <div style={{ opacity: 0.6, fontSize: 13 }}>Noch keine eigenen Wörter.</div>}
        {liste.map((x, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "5px 8px", borderRadius: 8, background: i % 2 ? "transparent" : "rgba(255,255,255,0.03)" }}>
            <b style={{ minWidth: 90 }}>{x.w}</b>
            <span style={{ flex: 1, fontSize: 13 }}>{x.ue.join(", ")}{x.bsp?.t ? <span style={{ opacity: 0.55 }}> · „{x.bsp.t}"</span> : null}</span>
            {ttsVerfuegbar() && <button onClick={() => sprich(x.w, code)} style={miniBtn} aria-label="vorlesen" title="vorlesen">🔊</button>}
            <button onClick={() => setListe(loescheEigenesWort(code, x.w))} style={miniBtn} aria-label="löschen" title="Löschen">🗑</button>
          </div>
        ))}
      </div>
    </div>
  );
}

const inp: React.CSSProperties = { flex: 1, minWidth: 120, fontSize: 13, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit" };
const miniBtn: React.CSSProperties = { background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 14, padding: "2px 4px", lineHeight: 1 };
