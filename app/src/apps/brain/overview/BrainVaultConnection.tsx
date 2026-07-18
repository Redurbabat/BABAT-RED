import { useCallback, useEffect, useRef, useState } from "react";
import type { WissenNotiz } from "../../../database/schema";
import { useDB } from "../../../hooks/useDB";
import { synchronisiereAusVault } from "../wissen/services/VaultImport";
import { fsUnterstuetzt, ladeVaultOrdner, leseVaultOrdner, synchronisiereOrdner, waehleVaultOrdner, type FSDirHandle, type VaultSyncReport } from "../wissen/services/VaultSync";

type SyncState = "disconnected" | "ready" | "syncing" | "ok" | "attention";
const AUTO_KEY = "redOs.brainVault.autoSync";
const SENSITIVE_PATH = /(^|\/)(?:10\s+finance|finance|bank|banking|steuer|tax|passw(?:ort|örter)|passwords?|tresor|private[-_ ]?chats?)(\/|$)/i;

export function BrainVaultConnection({ notes, showToast }: { notes: WissenNotiz[]; showToast: (message: string) => void }) {
  const [, update] = useDB();
  const updateRef = useRef(update);
  updateRef.current = update;
  const [handle, setHandle] = useState<FSDirHandle | null>(null);
  const [state, setState] = useState<SyncState>("disconnected");
  const [auto, setAuto] = useState(() => localStorage.getItem(AUTO_KEY) !== "0");
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [report, setReport] = useState<VaultSyncReport | null>(null);
  const [protectedFiles, setProtectedFiles] = useState(0);
  const busy = useRef(false);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  useEffect(() => {
    if (!fsUnterstuetzt()) return;
    ladeVaultOrdner().then((saved) => {
      if (!saved) return;
      setHandle(saved);
      setState("ready");
    }).catch(() => {});
  }, []);

  const sync = useCallback(async (manual = false) => {
    if (!handle || busy.current) return;
    busy.current = true;
    setState("syncing");
    try {
      const vaultFiles = await leseVaultOrdner(handle);
      const safeFiles = vaultFiles.filter((file) => !SENSITIVE_PATH.test(file.name.replace(/\\/g, "/")));
      setProtectedFiles(vaultFiles.length - safeFiles.length);
      const imported = synchronisiereAusVault(safeFiles, notesRef.current);
      if (imported.neu || imported.aktualisiert) updateRef.current(imported.mutator);
      const nextReport = await synchronisiereOrdner(handle, notesRef.current);
      setReport(nextReport);
      setLastSync(new Date().toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" }));
      setState(nextReport.konflikte ? "attention" : "ok");
      if (manual) showToast(
        `${handle.name}: ${imported.neu} neu, ${imported.aktualisiert} aktualisiert, ${nextReport.geschrieben} nach Obsidian geschrieben${nextReport.konflikte + imported.konflikte ? `, ${nextReport.konflikte + imported.konflikte} Konflikte sicher ausgelassen` : ""}${vaultFiles.length - safeFiles.length ? ` · ${vaultFiles.length - safeFiles.length} sensible Dateien geschützt` : ""}.`,
      );
    } catch (error) {
      setState("attention");
      if (manual) showToast(error instanceof Error ? error.message : "Obsidian-Synchronisierung fehlgeschlagen.");
    } finally {
      busy.current = false;
    }
  }, [handle, showToast]);

  useEffect(() => {
    if (!handle || !auto) return;
    const delay = window.setTimeout(() => { void sync(false); }, 1800);
    return () => window.clearTimeout(delay);
  }, [notes, handle, auto, sync]);

  useEffect(() => {
    if (!handle || !auto) return;
    const timer = window.setInterval(() => { void sync(false); }, 30000);
    return () => window.clearInterval(timer);
  }, [handle, auto, sync]);

  const connect = async () => {
    try {
      const selected = await waehleVaultOrdner();
      setHandle(selected);
      setState("ready");
      showToast(`Obsidian-Vault „${selected.name}" verbunden. Bestehende Dateien werden sicher behandelt.`);
    } catch { /* Auswahl abgebrochen */ }
  };

  const toggleAuto = () => {
    setAuto((current) => {
      localStorage.setItem(AUTO_KEY, current ? "0" : "1");
      return !current;
    });
  };

  if (!fsUnterstuetzt()) {
    return <section className="brain-vault-link unsupported"><span>OBSIDIAN LINK</span><p>Direkte Ordnerverbindung benötigt Chrome oder Edge.</p></section>;
  }

  return (
    <section className={`brain-vault-link ${state}`} aria-label="Obsidian Vault Verbindung">
      <div className="brain-vault-identity"><i /><span><b>Obsidian Memory Layer</b><small>{handle ? handle.name : "Noch kein Vault verbunden"}</small></span></div>
      {handle ? (
        <>
          <div className="brain-vault-stats">
            <span><b>{notes.length}</b><small>Brain-Dateien</small></span>
            <span><b>{report?.dateien ?? "–"}</b><small>Vault-Ziele</small></span>
            <span><b>{report?.konflikte ?? 0}</b><small>Konflikte</small></span>
            {protectedFiles > 0 && <span><b>{protectedFiles}</b><small>Geschützt</small></span>}
          </div>
          <div className="brain-vault-actions">
            <button className={auto ? "active" : ""} onClick={toggleAuto} aria-pressed={auto}>{auto ? "Auto-Sync an" : "Auto-Sync aus"}</button>
            <button onClick={() => void sync(true)} disabled={state === "syncing"}>{state === "syncing" ? "Synchronisiert …" : "Jetzt synchronisieren"}</button>
            <button onClick={connect} aria-label="Anderen Obsidian Vault verbinden" title="Anderen Obsidian Vault verbinden">···</button>
          </div>
          <small className="brain-vault-time">{lastSync ? `Zuletzt ${lastSync}` : "Bereit"}</small>
        </>
      ) : <button className="brain-vault-connect" onClick={connect}>Obsidian-Vault verbinden</button>}
    </section>
  );
}
