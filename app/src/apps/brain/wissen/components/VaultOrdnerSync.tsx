import { useEffect, useState } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import {
  fsUnterstuetzt,
  ladeVaultOrdner,
  synchronisiereOrdner,
  waehleVaultOrdner,
  type FSDirHandle,
} from "../services/VaultSync";

/* Ordner-Sync-Steuerung: einmal Obsidian-Vault-Ordner wählen, dann direkt
 * die aktuellen .md-Dateien auf den Laptop schreiben. Nur Chromium; sonst
 * dezenter Hinweis auf den ZIP-Export. */
export function VaultOrdnerSync({ notizen, showToast }: { notizen: WissenNotiz[]; showToast: (m: string) => void }) {
  const [handle, setHandle] = useState<FSDirHandle | null>(null);
  const [busy, setBusy] = useState(false);
  const [zuletzt, setZuletzt] = useState<string | null>(null);
  const unterstuetzt = fsUnterstuetzt();

  useEffect(() => {
    if (!unterstuetzt) return;
    ladeVaultOrdner().then((h) => h && setHandle(h)).catch(() => {});
  }, [unterstuetzt]);

  if (!unterstuetzt) {
    return (
      <p className="red-muted" style={{ fontSize: 12 }}>
        📁 Direkter Ordner-Sync braucht Chrome/Edge. In diesem Browser den <strong>⬇️ Obsidian</strong>-Export nutzen.
      </p>
    );
  }

  const waehlen = async () => {
    try {
      setHandle(await waehleVaultOrdner());
      showToast("📁 Vault-Ordner gewählt.");
    } catch {
      /* Nutzer hat abgebrochen */
    }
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

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      {handle ? (
        <>
          <button onClick={sync} disabled={busy} style={{ background: "var(--accent-c)", color: "#fff" }}>
            {busy ? "📁 Synchronisiert…" : `📁 In „${handle.name}" synchronisieren`}
          </button>
          <button onClick={waehlen} title="Anderen Ordner wählen">↻ Ordner</button>
          {zuletzt && <span className="red-muted" style={{ fontSize: 12 }}>zuletzt {zuletzt}</span>}
        </>
      ) : (
        <button onClick={waehlen}>📁 Obsidian-Ordner wählen (Laptop-Sync)</button>
      )}
    </div>
  );
}
