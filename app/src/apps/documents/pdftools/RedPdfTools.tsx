import { useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseSidecars } from "../../tools/sidecars/services/SidecarService";
import { PDF_OPS, pdfOp, stirlingOp } from "./services/StirlingService";

const AKZENT = "#c6c1b7";

export function RedPdfTools({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const verbunden = !!leseSidecars(db).dienste.stirling?.url;
  const [opId, setOpId] = useState(PDF_OPS[0].id);
  const [datei, setDatei] = useState<File | null>(null);
  const [extra, setExtra] = useState("");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const op = pdfOp(opId)!;

  const ausfuehren = async () => {
    if (!datei) return;
    setBusy(true); setFehler("");
    try {
      const blob = await stirlingOp(dbStore.getSnapshot(), opId, datei, extra || op.feld?.standard);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${datei.name.replace(/\.pdf$/i, "")}_${opId}.${op.ergebnis === "zip" ? "zip" : "pdf"}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("⬇️ Ergebnis heruntergeladen");
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Fehler bei der Verarbeitung.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>📄 RED Docs — PDF-Werkzeuge</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>OCR, Komprimieren, Umwandeln, Passwort entfernen — über deinen Stirling-PDF-Sidecar. Deine Datei bleibt zwischen Browser und deinem eigenen Dienst.</div>
        </div>

        {!verbunden ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.8 }}>
            Stirling-PDF ist nicht verbunden. Richte den Sidecar zuerst ein:{" "}
            <button className="wow-chip" onClick={() => onNavigate("sidecars")}>🔌 RED Sidecars</button>
          </div>
        ) : (
          <div className="wow-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <label style={{ fontSize: 12.5 }}>
              Operation
              <select value={opId} onChange={(e) => { setOpId(e.target.value); setExtra(""); }} style={{ width: "100%", marginTop: 3 }}>
                {PDF_OPS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </label>
            {op.feld && (
              <label style={{ fontSize: 12.5 }}>
                {op.feld.label}
                <input type={op.feld.typ} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={op.feld.standard || ""} style={{ width: "100%", marginTop: 3 }} />
              </label>
            )}
            <div>
              <input ref={fileRef} type="file" accept="application/pdf" onChange={(e) => setDatei(e.target.files?.[0] || null)} />
            </div>
            {fehler && <div style={{ color: "#f7a8cf", fontSize: 12.5 }}>⚠️ {fehler}</div>}
            <button className="wow-btn" onClick={ausfuehren} disabled={busy || !datei}>{busy ? "Verarbeite…" : "Ausführen & herunterladen"}</button>
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>PDFs können sensibel sein — lokale/selbst gehostete Ausführung, kein externer Upload. RED betreibt nichts.</div>
      </div>
    </div>
  );
}
