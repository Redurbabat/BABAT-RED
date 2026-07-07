import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fsUnterstuetzt, type FSDirHandle } from "../../../brain/wissen/services/VaultSync";
import {
  exportiereDatenpaket,
  ladeDatenpaketHerunter,
  ladeExportOrdner,
  waehleExportOrdner,
} from "../services/DatenpaketExport";

/* RED-Datenpaket (MCP-Plan Stufe M1): unverschlüsselte Bereiche als JSON in
 * einen lokalen Ordner exportieren, damit Claude Code sie lesen kann.
 * Gleiches Bedienmuster wie der Obsidian-Ordner-Sync im Wissens-Space. */
export function DatenpaketExport({ showToast }: { showToast: (msg: string) => void }) {
  const [db] = useDB();
  const [handle, setHandle] = useState<FSDirHandle | null>(null);
  const [busy, setBusy] = useState(false);
  const [zuletzt, setZuletzt] = useState<string | null>(null);
  const [mitFinanzen, setMitFinanzen] = useState(false);
  const [mitGesundheit, setMitGesundheit] = useState(false);
  const unterstuetzt = fsUnterstuetzt();

  useEffect(() => {
    if (!unterstuetzt) return;
    ladeExportOrdner().then((h) => h && setHandle(h)).catch(() => {});
  }, [unterstuetzt]);

  const waehlen = async () => {
    try {
      setHandle(await waehleExportOrdner());
      showToast("🤖 Export-Ordner gewählt.");
    } catch {
      /* Nutzer hat abgebrochen */
    }
  };

  const exportieren = async () => {
    if (!handle) return;
    setBusy(true);
    try {
      const n = await exportiereDatenpaket(handle, db, { mitFinanzen, mitGesundheit });
      const zeit = new Date();
      setZuletzt(`${String(zeit.getHours()).padStart(2, "0")}:${String(zeit.getMinutes()).padStart(2, "0")}`);
      showToast(`🤖 ${n} Dateien in „${handle.name}" geschrieben.`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Export fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section style={{ marginBottom: 16 }}>
      <h3>🤖 RED-Datenpaket (für Claude / lokale KI)</h3>
      <p className="red-muted" style={{ fontSize: 12, maxWidth: 560 }}>
        Exportiert Kalender, Schule, Aufgaben, Gewohnheiten, Ziele u. v. m. als lesbare
        JSON-Dateien in einen Ordner auf diesem Gerät — dort kann Claude Code sie direkt
        lesen. <strong>Nie enthalten:</strong> Passwort-Tresor, Tagebuch, API-Keys.
        Die Daten bleiben lokal.
      </p>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 8 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={mitFinanzen} onChange={(e) => setMitFinanzen(e.target.checked)} />
          Finanzen mitnehmen (sensibel)
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={mitGesundheit} onChange={(e) => setMitGesundheit(e.target.checked)} />
          Gesundheit mitnehmen (sensibel)
        </label>
      </div>
      {unterstuetzt ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {handle ? (
            <>
              <button onClick={exportieren} disabled={busy} style={{ background: "var(--accent-c)", color: "#fff" }}>
                {busy ? "🤖 Exportiert…" : `🤖 In „${handle.name}" exportieren`}
              </button>
              <button onClick={waehlen} title="Anderen Ordner wählen">↻ Ordner</button>
              {zuletzt && <span className="red-muted" style={{ fontSize: 12 }}>zuletzt {zuletzt}</span>}
            </>
          ) : (
            <button onClick={waehlen}>🤖 Export-Ordner wählen (z. B. „RED-Datenpaket")</button>
          )}
        </div>
      ) : (
        <button onClick={() => { ladeDatenpaketHerunter(db, { mitFinanzen, mitGesundheit }); showToast("🤖 red-datenpaket.json heruntergeladen."); }}>
          🤖 Als Datei herunterladen (dieser Browser kann keinen Ordner-Sync)
        </button>
      )}
    </section>
  );
}
