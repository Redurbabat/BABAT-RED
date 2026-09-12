import { useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import { iso } from "../../../utils/date";
import { sichereSnapshotMitRevisionJetzt } from "../../../settings/autoBackup";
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

  const exportieren = () => {
    const json = exportiereAlles(db, new Date().toISOString());
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `babat-red-backup-${iso(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Backup heruntergeladen");
  };

  const dateiGewaehlt = (f: File | undefined) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const inhalt = String(r.result || "");
      setText(inhalt);
      setBefund(pruefeImport(inhalt));
    };
    r.readAsText(f);
  };

  const pruefen = () => setBefund(pruefeImport(text));

  const anwenden = async () => {
    if (!befund?.ok || !befund.daten) return;
    // Merge und Replace können große Teile des Bestands verändern. Beide Wege
    // warten deshalb auf denselben Vorher-Snapshot, bevor der Store mutiert.
    const sicherung = await sichereSnapshotMitRevisionJetzt(
      `vor-import-${modus}-${new Date().toISOString()}-${crypto.randomUUID()}`,
    );
    if (!sicherung.ok) {
      showToast("❌ Import abgebrochen: Der Sicherheits-Snapshot konnte nicht gespeichert werden.");
      return;
    }
    const gespeichert = dbStore.updateBestaetigt(
      wendeImportAn(befund.daten, modus, { snapshot: () => undefined }),
      sicherung.revision,
    );
    if (!gespeichert) {
      showToast("❌ Import abgebrochen: Daten wurden parallel geändert oder konnten nicht dauerhaft gespeichert werden.");
      return;
    }
    showToast(modus === "ersetzen"
      ? "Daten ersetzt (Ist-Stand vorher als Snapshot gesichert)"
      : "Daten zusammengeführt (Ist-Stand vorher als Snapshot gesichert)");
    setText("");
    setBefund(null);
  };

  return (
    <div className="wow-card" style={{ padding: 16, marginTop: 16 }}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>💾 Volle Datenkontrolle</div>
      <div style={{ fontSize: 12.5, opacity: 0.7, marginBottom: 12 }}>
        Alles bleibt bei dir. Lade dein komplettes Backup als Datei — oder stelle es hier wieder her.
      </div>

      {/* Export */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
        <button className="wow-btn" style={{ fontWeight: 600 }} onClick={exportieren} aria-label="Backup exportieren">
          ⬇ Komplett-Backup (JSON)
        </button>
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>
          Enthält alles inkl. verschlüsseltem Tresor (Chiffrat) — sicher aufbewahren.
        </span>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid var(--panel-2)", margin: "14px 0" }} />

      {/* Import */}
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Wiederherstellen / Importieren</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
        <button
          type="button"
          className="wow-chip"
          onClick={() => dateiInput.current?.click()}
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
        onChange={(e) => { setText(e.target.value); setBefund(null); }}
        placeholder='{ "app": "BABAT RED", "daten": { … } }'
        aria-label="Import-JSON"
        style={{ width: "100%", minHeight: 90, fontFamily: "ui-monospace, monospace", fontSize: 12, resize: "vertical" }}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
        <button className="wow-chip" onClick={pruefen} disabled={!text.trim()}>🔍 Prüfen</button>
      </div>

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
                <select value={modus} onChange={(e) => setModus(e.target.value as ImportModus)} style={{ width: "auto" }} aria-label="Import-Modus">
                  <option value="zusammenfuehren">Zusammenführen (Bestehendes bleibt)</option>
                  <option value="ersetzen">Ersetzen (komplettes Backup einspielen)</option>
                </select>
                <button className="wow-btn" style={{ fontWeight: 600 }} onClick={anwenden}>Anwenden</button>
              </div>
              {modus === "ersetzen" && (
                <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 6, color: "var(--red-gold-ink)" }}>
                  ⚠️ „Ersetzen" überschreibt deine aktuellen Daten vollständig mit dem Backup.
                </div>
              )}
            </>
          ) : (
            <div style={{ fontSize: 13, color: "var(--red-ink-schlecht)" }}>✗ {befund.fehler}</div>
          )}
        </div>
      )}

      <div style={{ fontSize: 11, opacity: 0.45, marginTop: 12 }}>
        Export/Import laufen komplett lokal im Browser — es wird nichts hochgeladen.
      </div>
    </div>
  );
}
