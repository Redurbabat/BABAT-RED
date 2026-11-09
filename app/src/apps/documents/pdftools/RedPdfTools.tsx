import { useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseSidecars } from "../../tools/sidecars/services/SidecarService";
import { PDF_OPS, pdfOp, stirlingOp } from "./services/StirlingService";
import "./RedPdfTools.css";

const AKZENT = "#c6c1b7";

export function RedPdfTools({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const stirling = leseSidecars(db).dienste.stirling;
  const verbunden = Boolean(stirling?.url) && stirling?.enabled !== false;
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
    <div className="red-pdf-tools">
      <AuroraBackground accent={AKZENT} />
      <div className="red-pdf-tools-content">
        <div className="red-pdf-tools-heading">
          <h1>📄 RED Docs — PDF-Werkzeuge</h1>
          <p className="red-pdf-tools-subtitle">OCR, Komprimieren, Umwandeln, Passwort entfernen — über deinen konfigurierten Stirling-PDF-Dienst.</p>
        </div>

        {!verbunden ? (
          <div className="wow-card red-pdf-tools-unavailable" role="status">
            <p>{stirling?.enabled === false ? "Stirling-PDF ist deaktiviert." : "Stirling-PDF ist nicht verbunden."} Aktiviere oder konfiguriere den Dienst unter RED Sidecars.</p>
            <button type="button" className="wow-chip" onClick={() => onNavigate("sidecars")}>RED Sidecars öffnen</button>
          </div>
        ) : (
          <div className="wow-card red-pdf-tools-form">
            <label>
              Operation
              <select value={opId} onChange={(e) => { setOpId(e.target.value); setExtra(""); }}>
                {PDF_OPS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </label>
            {op.feld && (
              <label>
                {op.feld.label}
                <input type={op.feld.typ} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder={op.feld.standard || ""} />
              </label>
            )}
            <div>
              <label>PDF-Datei auswählen
                <input ref={fileRef} type="file" accept="application/pdf,.pdf" onChange={(e) => { setDatei(e.target.files?.[0] || null); setFehler(""); }} />
              </label>
            </div>
            {fehler && <p className="red-pdf-tools-error" role="alert">{fehler}</p>}
            <button type="button" className="red-pdf-tools-primary" onClick={ausfuehren} disabled={busy || !datei}>{busy ? "Verarbeite…" : "Ausführen & herunterladen"}</button>
          </div>
        )}
        <p className="red-pdf-tools-privacy">Beim Ausführen wird deine PDF-Datei an den unter RED Sidecars konfigurierten Stirling-PDF-Dienst übertragen. Prüfe dessen Adresse und Vertrauenswürdigkeit, besonders bei externen Servern.</p>
      </div>
    </div>
  );
}
