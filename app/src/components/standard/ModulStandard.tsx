import { useRef, useState, type ReactNode } from "react";
import { liesDateiAlsText } from "../../utils/portabel";

/* ============================================================
 * 🧱 RED-Standard-Baukasten (Blueprint-Regel: jedes Modul besitzt
 * Hilfe, Export, Import). Mobile-first: alles flex-wrap, große
 * Touch-Ziele. Neue Module nutzen DIESE Bausteine statt eigener.
 * ============================================================ */

/** Kopfzeile: Titel + Untertitel + ℹ️-Hilfe-Popover + Aktions-Slot. */
export function ModulKopf({ titel, untertitel, hilfe, children }: {
  titel: string;
  untertitel?: string;
  hilfe?: string;
  children?: ReactNode; // Aktions-Buttons rechts
}) {
  const [offen, setOffen] = useState(false);
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ minWidth: 200 }}>
          <h1 style={{ margin: 0, fontSize: 24, display: "flex", alignItems: "center", gap: 8 }}>
            {titel}
            {hilfe && (
              <button type="button" aria-label="Hilfe anzeigen" aria-expanded={offen} title="Hilfe anzeigen" onClick={() => setOffen(!offen)}
                style={{ background: "none", border: "1px solid rgba(255,255,255,0.25)", borderRadius: "50%", width: 22, height: 22, fontSize: 12, cursor: "pointer", color: "inherit", opacity: 0.7 }}>?</button>
            )}
          </h1>
          {untertitel && <div style={{ fontSize: 12.5, opacity: 0.65 }}>{untertitel}</div>}
        </div>
        {children && <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{children}</div>}
      </div>
      {offen && hilfe && (
        <div className="wow-card" style={{ padding: 12, marginTop: 8, fontSize: 12.5, lineHeight: 1.5, opacity: 0.9 }}>
          ℹ️ {hilfe}
        </div>
      )}
    </div>
  );
}

/** Export/Import-Leiste: JSON-Export-Button + Datei-Import mit Callback. */
export function PortabelLeiste({ onExport, onImport, showToast, kompakt }: {
  onExport: () => void;
  onImport: (text: string) => string; // gibt Erfolgsmeldung zurück, wirft bei Fehler
  showToast: (m: string) => void;
  kompakt?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const stil = kompakt ? { fontSize: 11, padding: "3px 8px" } : undefined;
  return (
    <>
      <button type="button" className="wow-btn" style={stil} onClick={onExport} aria-label="Exportieren" title="Als Datei exportieren">⬇️ Export</button>
      <button type="button" className="wow-btn" style={stil} onClick={() => fileRef.current?.click()} aria-label="Importieren" title="Aus Datei importieren">⬆️ Import</button>
      <input ref={fileRef} type="file" accept=".json,.csv,.txt" style={{ display: "none" }}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            const text = await liesDateiAlsText(f);
            showToast(onImport(text));
          } catch (err) {
            showToast("Import fehlgeschlagen: " + String(err instanceof Error ? err.message : err).slice(0, 80));
          }
        }} />
    </>
  );
}
