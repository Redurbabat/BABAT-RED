import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { KATEGORIEN, kategorieVonId, umrechne, formatWert } from "./services/UmrechnerService";

/* ============================================================
 * 📐 RED Umrechner (neuer Bereich, tools-Domäne).
 * Kategorie wählen → Wert + Von-Einheit → alle Einheiten live.
 * Logik in UmrechnerService (getestet). Kein Speicher.
 * ============================================================ */

const AKZENT = "#7686a2";

export function RedUmrechner() {
  const [katId, setKatId] = useState("flaeche");
  const [wert, setWert] = useState("1");
  const kat = kategorieVonId(katId);
  const [vonId, setVonId] = useState(kat.einheiten.find((e) => e.faktor === 1)?.id ?? kat.einheiten[0].id);

  const wechsleKategorie = (id: string) => {
    const k = kategorieVonId(id);
    setKatId(id);
    setVonId(k.einheiten.find((e) => e.faktor === 1)?.id ?? k.einheiten[0].id);
  };

  const zahl = parseFloat(wert.replace(",", "."));
  const ergebnisse = useMemo(() => umrechne(katId, zahl, vonId), [katId, zahl, vonId]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📐 RED Umrechner</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Fläche, Volumen, Kochen, Datenmengen, Energie und Druck — alles lokal.</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {KATEGORIEN.map((k) => (
            <button key={k.id} onClick={() => wechsleKategorie(k.id)} aria-pressed={katId === k.id}
              style={{ fontWeight: katId === k.id ? 800 : 400, fontSize: 12.5 }}>{k.name}</button>
          ))}
        </div>

        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
            <input value={wert} onChange={(e) => setWert(e.target.value)} aria-label="Wert" inputMode="decimal" style={{ width: 140, fontSize: 16 }} />
            <select value={vonId} onChange={(e) => setVonId(e.target.value)} aria-label="Von Einheit" style={{ fontSize: 14 }}>
              {kat.einheiten.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
            </select>
          </div>
          <div role="status" aria-live="polite">
            {ergebnisse.length === 0 ? <div style={{ fontSize: 13, opacity: 0.75 }}>Bitte einen gültigen Wert eingeben.</div> : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <tbody>
                  {ergebnisse.map((e) => (
                    <tr key={e.id} style={{ borderBottom: "1px solid rgba(255,255,255,.06)", fontWeight: e.id === vonId ? 800 : 400 }}>
                      <td style={{ padding: "6px 8px", opacity: 0.85 }}>{e.label}</td>
                      <td style={{ padding: "6px 8px", textAlign: "right", fontFamily: "monospace", fontVariantNumeric: "tabular-nums" }}>{formatWert(e.wert)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div style={{ fontSize: 11.5, opacity: 0.55, marginTop: 8 }}>Datenmengen binär (1 KB = 1024 Byte). Basiseinheit dieser Kategorie: {kat.basis}.</div>
      </div>
    </div>
  );
}
