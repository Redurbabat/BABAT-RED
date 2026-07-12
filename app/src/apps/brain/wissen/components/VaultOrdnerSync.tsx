import { useEffect, useRef, useState } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import {
  fsUnterstuetzt,
  ladeVaultOrdner,
  leseVaultOrdner,
  synchronisiereOrdner,
  waehleVaultOrdner,
  type FSDirHandle,
} from "../services/VaultSync";
import { importiereVault } from "../services/VaultImport";

/* Ordner-Sync-Steuerung: einmal Obsidian-Vault-Ordner wählen, dann direkt die
 * aktuellen .md-Dateien auf den Laptop schreiben (nur Chromium). Dazu — überall
 * verfügbar — der Import: Obsidian-.md-Dateien/-Ordner zurück in RED holen
 * (Zwei-Wege-Sync, PDF „Obsidian als Memory Layer"). */
export function VaultOrdnerSync({ notizen, showToast }: { notizen: WissenNotiz[]; showToast: (m: string) => void }) {
  const [, update] = useDB();
  const [handle, setHandle] = useState<FSDirHandle | null>(null);
  const [busy, setBusy] = useState(false);
  const [zuletzt, setZuletzt] = useState<string | null>(null);
  const dateiInput = useRef<HTMLInputElement | null>(null);
  const unterstuetzt = fsUnterstuetzt();

  useEffect(() => {
    if (!unterstuetzt) return;
    ladeVaultOrdner().then((h) => h && setHandle(h)).catch(() => {});
  }, [unterstuetzt]);

  const waehlen = async () => {
    try {
      setHandle(await waehleVaultOrdner());
      showToast("📁 Vault-Ordner gewählt.");
    } catch { /* Nutzer hat abgebrochen */ }
  };

  const sync = async () => {
    if (!handle) return;
    setBusy(true);
    try {
      const report = await synchronisiereOrdner(handle, notizen);
      const zeit = new Date();
      setZuletzt(`${String(zeit.getHours()).padStart(2, "0")}:${String(zeit.getMinutes()).padStart(2, "0")}`);
      showToast(`📁 ${report.geschrieben} Dateien synchronisiert${report.konflikte ? ` · ${report.konflikte} Konflikte sicher übersprungen` : ""}.`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Sync fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  /* ⬇️ Direkt aus dem VERBUNDENEN Obsidian-Ordner lesen (nicht nur Datei-Picker):
   * die echten .md-Dateien werden rekursiv gelesen und duplikatsicher importiert —
   * RED-Notizen werden dabei NIE überschrieben (nur neue kommen dazu). */
  const ausOrdnerLesen = async () => {
    if (!handle) return;
    setBusy(true);
    try {
      const dateien = await leseVaultOrdner(handle);
      if (!dateien.length) { showToast(`Keine .md-Dateien in „${handle.name}" gefunden.`); return; }
      const erg = importiereVault(dateien, notizen);
      if (erg.neu) update(erg.mutator);
      const zeit = new Date();
      setZuletzt(`${String(zeit.getHours()).padStart(2, "0")}:${String(zeit.getMinutes()).padStart(2, "0")}`);
      showToast(erg.neu
        ? `⬇️ ${erg.neu} Notiz${erg.neu === 1 ? "" : "en"} aus Obsidian geholt${erg.uebersprungen ? `, ${erg.uebersprungen} schon vorhanden` : ""}.`
        : `Alles aktuell — ${erg.uebersprungen} Notiz${erg.uebersprungen === 1 ? "" : "en"} schon in RED.`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Lesen fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  const importieren = async (files: FileList | null) => {
    if (!files || !files.length) return;
    setBusy(true);
    try {
      const dateien = await Promise.all(
        Array.from(files).map(async (f) => ({
          name: (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name,
          text: await f.text(),
        })),
      );
      const erg = importiereVault(dateien, notizen);
      if (!erg.neu && !erg.uebersprungen) { showToast("Keine .md-Dateien gefunden."); return; }
      if (erg.neu) update(erg.mutator);
      showToast(`⬆️ ${erg.neu} Notiz${erg.neu === 1 ? "" : "en"} importiert${erg.uebersprungen ? `, ${erg.uebersprungen} übersprungen (Duplikat)` : ""}.`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Import fehlgeschlagen.");
    } finally {
      setBusy(false);
      if (dateiInput.current) dateiInput.current.value = "";
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      {/* Import — überall verfügbar (Datei-Auswahl, kein ZIP-Reader nötig) */}
      <input
        ref={dateiInput}
        type="file"
        multiple
        accept=".md,text/markdown"
        style={{ display: "none" }}
        onChange={(e) => importieren(e.target.files)}
        aria-label="Obsidian-Dateien importieren"
      />
      {/* Datei-Picker-Import als Fallback (auch ohne verbundenen Ordner / Nicht-Chromium) */}
      <button onClick={() => dateiInput.current?.click()} disabled={busy} title="Einzelne Obsidian-.md-Dateien/-Ordner auswählen und in RED holen">
        ⬆️ .md-Dateien wählen
      </button>

      {/* 🔗 Direkte Obsidian-Verbindung (ein Ordner, beide Richtungen) — nur Chromium */}
      {unterstuetzt ? (
        handle ? (
          <>
            <span className="red-muted" data-e2e="vault-verbunden" style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>
              🔗 Verbunden: <strong style={{ color: "var(--accent-c)" }}>{handle.name}</strong>
            </span>
            <button onClick={ausOrdnerLesen} disabled={busy} data-e2e="vault-lesen" title="Deine echten Obsidian-.md-Dateien aus dem verbundenen Ordner lesen (duplikatsicher, überschreibt RED nie)">
              {busy ? "⬇️ …" : "⬇️ Aus Obsidian lesen"}
            </button>
            <button onClick={sync} disabled={busy} data-e2e="vault-schreiben" style={{ background: "var(--accent-c)", color: "#fff" }} title="RED-Notizen als .md in den verbundenen Ordner schreiben">
              {busy ? "📁 …" : "📁 Nach Obsidian schreiben"}
            </button>
            <button onClick={waehlen} title="Anderen Ordner verbinden">↻ Ordner</button>
            {zuletzt && <span className="red-muted" style={{ fontSize: 12 }}>zuletzt {zuletzt}</span>}
          </>
        ) : (
          <button onClick={waehlen} data-e2e="vault-verbinden" style={{ background: "var(--accent-c)", color: "#fff" }}>
            🔗 Mit Obsidian-Ordner verbinden
          </button>
        )
      ) : (
        <span className="red-muted" style={{ fontSize: 12 }}>Direkte Ordner-Verbindung braucht Chrome/Edge — sonst ⬇️ Obsidian-Export/-Import per Datei.</span>
      )}
    </div>
  );
}
