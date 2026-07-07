import { useEffect, useRef, useState } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import {
  fsUnterstuetzt,
  ladeVaultOrdner,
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
      const n = await synchronisiereOrdner(handle, notizen);
      const zeit = new Date();
      setZuletzt(`${String(zeit.getHours()).padStart(2, "0")}:${String(zeit.getMinutes()).padStart(2, "0")}`);
      showToast(`📁 ${n} Dateien in „${handle.name}" geschrieben.`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Sync fehlgeschlagen.");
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
      <button onClick={() => dateiInput.current?.click()} disabled={busy} title="Obsidian-.md-Dateien/-Ordner zurück in RED holen">
        ⬆️ Aus Obsidian importieren
      </button>

      {/* Ordner-Sync (schreiben) — nur Chromium */}
      {unterstuetzt ? (
        handle ? (
          <>
            <button onClick={sync} disabled={busy} style={{ background: "var(--accent-c)", color: "#fff" }}>
              {busy ? "📁 Synchronisiert…" : `📁 In „${handle.name}" synchronisieren`}
            </button>
            <button onClick={waehlen} title="Anderen Ordner wählen">↻ Ordner</button>
            {zuletzt && <span className="red-muted" style={{ fontSize: 12 }}>zuletzt {zuletzt}</span>}
          </>
        ) : (
          <button onClick={waehlen}>📁 Obsidian-Ordner wählen (Laptop-Sync)</button>
        )
      ) : (
        <span className="red-muted" style={{ fontSize: 12 }}>Ordner-Sync (schreiben) braucht Chrome/Edge — sonst ⬇️ Obsidian-Export.</span>
      )}
    </div>
  );
}
