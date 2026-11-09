import { useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import { iso } from "../../../utils/date";
import { sichereSnapshotMitRevisionJetzt } from "../../../settings/autoBackup";
import "./DatenKontrolle.css";
import {
  exportiereAlles,
  pruefeImport,
  wendeImportAn,
  type ImportBefund,
  type ImportModus,
} from "./services/DatenkontrolleService";

/* ============================================================
 * 💾 Datenkontrolle — Export/Import-Sektion (im Datenschutz-Center).
 * Voller lokaler Export als JSON-Download; Import per Zusammenführen oder
 * Ersetzen mit Vorschau. Nichts verlässt das Gerät, nichts wird automatisch
 * überschrieben — der Nutzer bestätigt jeden Schritt.
 * ============================================================ */

export function DatenKontrolle({ showToast }: { showToast: (msg: string) => void }) {
  const [db] = useDB();
  const dateiInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [befund, setBefund] = useState<ImportBefund | null>(null);
  const [modus, setModus] = useState<ImportModus>("zusammenfuehren");
  const [ersetzenBestaetigt, setErsetzenBestaetigt] = useState(false);
  const [importLaeuft, setImportLaeuft] = useState(false);
  const [dateiWirdGelesen, setDateiWirdGelesen] = useState(false);
  const [exportBestaetigt, setExportBestaetigt] = useState(false);
  const importSperre = useRef(false);
  // An earlier FileReader must never overwrite JSON edited or selected later.
  const dateiLeseVersion = useRef(0);
  const importFreigegeben = Boolean(befund?.ok && befund.daten) &&
    !dateiWirdGelesen && !importLaeuft && !importSperre.current &&
    (modus !== "ersetzen" || ersetzenBestaetigt);

  const exportieren = () => {
    // A full unencrypted JSON backup includes secrets and private records.
    // Recheck consent inside the handler, not only on the disabled button.
    if (!exportBestaetigt || importSperre.current) return;
    let objectUrl: string | null = null;
    let link: HTMLAnchorElement | null = null;
    try {
      const json = exportiereAlles(db, new Date().toISOString());
      const blob = new Blob([json], { type: "application/json" });
      objectUrl = URL.createObjectURL(blob);
      link = document.createElement("a");
      link.href = objectUrl;
      link.download = `babat-red-backup-${iso(new Date())}.json`;
      document.body.appendChild(link);
      link.click();
      // Mobile Safari may consume the blob after click returns. Immediate
      // revokeObjectURL can cancel the download before it starts.
      const urlForCleanup = objectUrl;
      window.setTimeout(() => URL.revokeObjectURL(urlForCleanup), 60_000);
      objectUrl = null;
      showToast("Backup-Download gestartet. Bewahre die Datei sicher auf.");
    } catch {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      showToast("Backup konnte nicht für den Download vorbereitet werden.");
    } finally {
      link?.remove();
      setExportBestaetigt(false);
    }
  };

  const dateiGewaehlt = (f: File | undefined) => {
    if (!f || importSperre.current) return;
    const lesung = ++dateiLeseVersion.current;
    // Stale JSON must not remain executable while the next file is pending.
    setText("");
    setBefund(null);
    setErsetzenBestaetigt(false);
    setDateiWirdGelesen(true);
    const r = new FileReader();
    r.onload = () => {
      if (lesung !== dateiLeseVersion.current || importSperre.current) return;
      setDateiWirdGelesen(false);
      const inhalt = String(r.result || "");
      setText(inhalt);
      setBefund(pruefeImport(inhalt));
    };
    r.onerror = () => {
      if (lesung !== dateiLeseVersion.current) return;
      setDateiWirdGelesen(false);
      setBefund(null);
      showToast("Die ausgewählte Backup-Datei konnte nicht gelesen werden.");
    };
    try {
      r.readAsText(f);
    } catch {
      if (lesung !== dateiLeseVersion.current) return;
      setDateiWirdGelesen(false);
      showToast("Die ausgewählte Backup-Datei konnte nicht geöffnet werden.");
    }
  };

  const pruefen = () => {
    if (dateiWirdGelesen || importSperre.current) return;
    setErsetzenBestaetigt(false);
    setBefund(pruefeImport(text));
  };

  const anwenden = async () => {
    // Never replace data without an explicit user acknowledgement, even if a
    // programmatic handler bypasses the disabled button. Ref blocks double
    // submission before React can render the async loading state.
    if (importSperre.current || dateiWirdGelesen || !befund?.ok || !befund.daten ||
      (modus === "ersetzen" && !ersetzenBestaetigt)) return;
    importSperre.current = true;
    setImportLaeuft(true);
    try {
      // Merge and Replace both require a persisted pre-import snapshot
      // before the optimistically revision-guarded store mutation.
      const sicherung = await sichereSnapshotMitRevisionJetzt(
        `vor-import-${modus}-${new Date().toISOString()}-${crypto.randomUUID()}`,
      );
      if (!sicherung.ok) {
        showToast("Import abgebrochen: Der Sicherheits-Snapshot konnte nicht gespeichert werden.");
        return;
      }
      const gespeichert = dbStore.updateBestaetigt(
        wendeImportAn(befund.daten, modus, { snapshot: () => undefined }),
        sicherung.revision,
      );
      if (!gespeichert) {
        showToast("Import abgebrochen: Daten wurden parallel geändert oder konnten nicht dauerhaft gespeichert werden.");
        return;
      }
      showToast(modus === "ersetzen"
        ? "Daten ersetzt (Ist-Stand vorher als Snapshot gesichert)"
        : "Daten zusammengeführt (Ist-Stand vorher als Snapshot gesichert)");
      ++dateiLeseVersion.current;
      setDateiWirdGelesen(false);
      setText("");
      setBefund(null);
      setErsetzenBestaetigt(false);
    } catch {
      showToast("Import abgebrochen: Der Sicherheits-Snapshot oder das Anwenden ist fehlgeschlagen.");
    } finally {
      importSperre.current = false;
      setImportLaeuft(false);
    }
  };

  return (
    <section className="wow-card red-data-control" aria-labelledby="red-data-control-title">
      <h2 id="red-data-control-title" className="red-data-control-title">Volle Datenkontrolle</h2>
      <div style={{ fontSize: 12.5, opacity: 0.7, marginBottom: 12 }}>
        Du kannst deine lokalen App-Daten als JSON-Datei sichern oder ein geprüftes Backup wiederherstellen.
      </div>

      {/* Export — explicit acknowledgement for potentially plaintext secrets. */}
      <p id="red-data-control-export-warning" className="red-data-control-note">
        Achtung: Das vollständige JSON-Backup enthält persönliche Daten und kann
        API-Schlüssel sowie Sync-Zugangsdaten im Klartext enthalten. Nur die
        bereits verschlüsselten Tresoreinträge bleiben als Chiffrat gespeichert.
        Gib die Datei nicht an andere weiter und lade sie nicht öffentlich hoch.
      </p>
      <label className="red-data-control-confirm red-data-control-export-confirm">
        <input type="checkbox" checked={exportBestaetigt}
          onChange={(e) => setExportBestaetigt(e.target.checked)}
          disabled={importLaeuft} aria-describedby="red-data-control-export-warning" />
        <span>Ich habe verstanden, dass dieses vollständige Backup sensible Daten und Zugangsschlüssel enthalten kann.</span>
      </label>
      <div className="red-data-control-export-actions">
        <button type="button" className="wow-btn" onClick={exportieren}
          aria-label="Vollständiges Backup exportieren" disabled={!exportBestaetigt || importLaeuft}>
          Komplett-Backup herunterladen (JSON)
        </button>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid var(--panel-2)", margin: "14px 0" }} />

      {/* Import */}
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Wiederherstellen / Importieren</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
        <button
          type="button"
          className="wow-chip"
          onClick={() => dateiInput.current?.click()}
          disabled={importLaeuft}
        >
          📂 Datei wählen
        </button>
        <input
          ref={dateiInput}
          type="file"
          accept="application/json,.json"
          hidden
          tabIndex={-1}
          onChange={(e) => {
            dateiGewaehlt(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>… oder JSON unten einfügen.</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => {
          if (importSperre.current) return;
          ++dateiLeseVersion.current;
          setDateiWirdGelesen(false);
          setText(e.target.value);
          setBefund(null);
          setErsetzenBestaetigt(false);
        }}
        disabled={importLaeuft}
        placeholder='{ "app": "BABAT RED", "daten": { … } }'
        aria-label="Import-JSON"
        className="red-data-control-json"
        style={{ fontFamily: "ui-monospace, monospace", resize: "vertical" }}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
        <button type="button" className="wow-chip" onClick={pruefen} disabled={!text.trim() || dateiWirdGelesen || importLaeuft}>Backup prüfen</button>
      </div>

      {dateiWirdGelesen && <p role="status" className="red-data-control-note">Backup-Datei wird gelesen…</p>}
      {importLaeuft && <p role="status" className="red-data-control-note">Sicherheits-Snapshot und Import werden verarbeitet…</p>}
      {befund && (
        <div style={{ marginTop: 10, padding: 12, borderRadius: 12, background: "var(--panel-2)" }}>
          {befund.ok ? (
            <>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#4ade80" }}>✓ Gültiges RED-Backup</div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>
                {befund.version ? `Version ${befund.version}` : "Version unbekannt"}
                {befund.exportiert ? ` · ${new Date(befund.exportiert).toLocaleDateString("de-CH")}` : ""}
              </div>
              {befund.bereiche && befund.bereiche.length > 0 && (
                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>
                  {befund.bereiche.map((b) => `${b.anzahl} ${b.name}`).join(" · ")}
                </div>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
                <select value={modus} onChange={(e) => {
                  setModus(e.target.value as ImportModus);
                  setErsetzenBestaetigt(false);
                }} disabled={importLaeuft} aria-label="Import-Modus">
                  <option value="zusammenfuehren">Zusammenführen (Bestehendes bleibt)</option>
                  <option value="ersetzen">Ersetzen (komplettes Backup einspielen)</option>
                </select>
                <button type="button" className="wow-btn red-data-control-apply" onClick={anwenden} disabled={!importFreigegeben}>
                  {importLaeuft ? "Import läuft…" : "Anwenden"}
                </button>
              </div>
              {modus === "ersetzen" && (
                <label className="red-data-control-confirm">
                  <input type="checkbox" checked={ersetzenBestaetigt}
                    onChange={(e) => setErsetzenBestaetigt(e.target.checked)}
                    disabled={importLaeuft} />
                  <span>Ich bestätige, dass meine aktuellen Daten vollständig durch dieses Backup ersetzt werden. Vorher wird ein Sicherheits-Snapshot gespeichert.</span>
                </label>
              )}
            </>
          ) : (
            <div role="alert" style={{ fontSize: 13, color: "var(--red-ink-schlecht)" }}>✗ {befund.fehler}</div>
          )}
        </div>
      )}

      <p className="red-data-control-note">
        Dieser JSON-Export und -Import läuft lokal im Browser. Die heruntergeladene Backup-Datei kann persönliche Daten enthalten: bewahre sie sicher auf.
      </p>
    </section>
  );
}
