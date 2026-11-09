import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { fsUnterstuetzt, type FSDirHandle } from "../../../brain/wissen/services/VaultSync";
import {
  baueDatenpaket,
  exportiereDatenpaket,
  ladeDatenpaketHerunter,
  ladeExportOrdner,
  waehleExportOrdner,
} from "../services/DatenpaketExport";
import "./DatenpaketExport.css";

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

  // 📋 500er #433: Vorschau — WAS ginge raus, mit Größe je Datei.
  const vorschau = useMemo(() => {
    const dateien = baueDatenpaket(db, { mitFinanzen, mitGesundheit });
    const gesamt = dateien.reduce((s, d) => s + d.inhalt.length, 0);
    return { dateien, gesamtKb: gesamt / 1024 };
  }, [db, mitFinanzen, mitGesundheit]);

  // 🛡 500er #397: Selbsttest — simuliert den Export und sucht nach privaten
  // Feldern (Tresor/Tagebuch/Intima/Keys). Deterministisch, rein lesend.
  const [selbsttest, setSelbsttest] = useState<string | null>(null);
  const testePrivates = () => {
    const dateien = baueDatenpaket(db, { mitFinanzen, mitGesundheit });
    const verboten = ["passwoerter", "tagebuch", "intima", "openaiKey", "anthropicKey", "supabaseKey", "masterKey", "BABAT_RED_VAULT"];
    const funde: string[] = [];
    for (const d of dateien) {
      for (const wort of verboten) {
        if (d.inhalt.includes(`"${wort}`)) funde.push(`${d.pfad} → ${wort}`);
      }
    }
    setSelbsttest(funde.length
      ? `⛔ ${funde.length} Fund(e): ${funde.slice(0, 3).join(" · ")} — NICHT exportieren, bitte melden!`
      : `🛡 Sauber — keine privaten Felder im simulierten Export (${dateien.length} Dateien geprüft).`);
  };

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
    <section className="red-data-package" style={{ marginBottom: 16 }}>
      <h3>🤖 RED-Datenpaket (für Claude / lokale KI)</h3>
      <p className="red-muted" style={{ fontSize: 12, maxWidth: 560 }}>
        Exportiert Kalender, Schule, Aufgaben, Gewohnheiten, Ziele u. v. m. als lesbare
        JSON-Dateien in einen Ordner auf diesem Gerät — dort kann Claude Code sie direkt
        lesen. <strong>Standardmässig ausgelassen:</strong> Passwort-Tresor, Tagebuch und API-Key-Felder.
        Prüfe das Paket vor der Weitergabe, denn Notizen und Kontakte können persönliche Inhalte enthalten.
      </p>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 8 }}>
        <label className="red-data-package-option" style={{ display: "flex", gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={mitFinanzen} onChange={(e) => setMitFinanzen(e.target.checked)} />
          Finanzen mitnehmen (sensibel)
        </label>
        <label className="red-data-package-option" style={{ display: "flex", gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={mitGesundheit} onChange={(e) => setMitGesundheit(e.target.checked)} />
          Gesundheit mitnehmen (sensibel)
        </label>
      </div>
      <p className="red-data-package-note">
        Beim erneuten Ordnerexport werden früher exportierte Dateien
        <code> finanzen.json</code> und <code> gesundheit.json</code> entfernt, wenn du sie abwählst.
        Falls das Entfernen scheitert, wird der Export aus Datenschutzgründen abgebrochen.
        Bereits vorhandene Kopien in anderen Ordnern werden nicht verändert.
      </p>
      {/* 🛡 500er #397: „Privates gesendet?"-Selbsttest */}
      <div style={{ marginBottom: 8 }}>
        <button onClick={testePrivates} style={{ fontSize: 12.5 }}>🛡 Selbsttest: Ist Privates im Paket?</button>
        {selbsttest && (
          <div data-e2e="privat-selbsttest" style={{ fontSize: 12, marginTop: 4, color: selbsttest.startsWith("🛡") ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
            {selbsttest}
          </div>
        )}
      </div>
      {/* 📋 500er #433: Bereichs-Checkliste mit KB je Datei */}
      <details data-e2e="datenpaket-vorschau" style={{ marginBottom: 8, fontSize: 12 }}>
        <summary style={{ cursor: "pointer" }}>
          📋 {vorschau.dateien.length} Dateien · {vorschau.gesamtKb.toFixed(0)} KB gesamt — was genau geht raus?
        </summary>
        <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 3, maxWidth: 420 }}>
          {vorschau.dateien.map((d) => (
            <div key={d.pfad} style={{ display: "flex", justifyContent: "space-between", fontFamily: "ui-monospace, monospace", fontSize: 11.5 }}>
              <span style={{ opacity: 0.8 }}>{d.pfad}</span>
              <span style={{ opacity: 0.55 }}>{(d.inhalt.length / 1024).toFixed(1)} KB</span>
            </div>
          ))}
        </div>
      </details>
      {unterstuetzt ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {handle ? (
            <>
              <button type="button" className="red-data-package-primary" onClick={exportieren} disabled={busy}>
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
        <button type="button" className="red-data-package-primary" onClick={() => {
          try {
            ladeDatenpaketHerunter(db, { mitFinanzen, mitGesundheit });
            showToast("red-datenpaket.json: Download gestartet. Datei sicher aufbewahren.");
          } catch (error) {
            showToast(error instanceof Error
              ? `Datenpaket konnte nicht heruntergeladen werden: ${error.message}`
              : "Datenpaket konnte nicht heruntergeladen werden.");
          }
        }}>
          Als JSON-Datei herunterladen (ohne Ordnerzugriff)
        </button>
      )}
    </section>
  );
}
