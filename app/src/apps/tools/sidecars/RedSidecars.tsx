import { useCallback, useEffect, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import type { DB } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { SIDECARS, type SidecarInfo, leseSidecars, setzeSidecar, sidecarHealth } from "./services/SidecarService";
import {
  SIDECAR_INSTALL, type InstallStatus, type ContainerStatus, type DockerDiagnose,
  bridgeAdmin, dockerDiagnose, statusAlle, installiere, starte, stoppe, neustart, logs,
  mehrpfadigeHealth,
} from "./services/SidecarInstallerService";

const AKZENT = "#b18b61";

/* Farbe + Text je UI-Status (7 Zustände aus dem Auftrag). */
const STATUS_UI: Record<InstallStatus, { farbe: string; text: string }> = {
  offline: { farbe: "#94a3b8", text: "⚪ offline" },
  installing: { farbe: "#fbbf24", text: "⏬ installiert…" },
  starting: { farbe: "#fbbf24", text: "🔄 startet…" },
  healthy: { farbe: "#8ef0b0", text: "🟢 läuft & gesund" },
  unhealthy: { farbe: "#d99a8f", text: "🟠 läuft, Health rot" },
  "manual-required": { farbe: "#c4b5fd", text: "✋ manuell einrichten" },
  error: { farbe: "#fca5a5", text: "🔴 Fehler" },
};

function StatusBadge({ s }: { s: InstallStatus }) {
  const ui = STATUS_UI[s];
  return <span style={{ fontSize: 11, fontWeight: 700, color: ui.farbe }}>{ui.text}</span>;
}

interface KarteProps {
  info: SidecarInfo;
  showToast: (m: string) => void;
  container?: ContainerStatus;
  bridgeOk: boolean;
  dockerOk: boolean;
  onChanged: () => void;
}

function DienstKarte({ info, showToast, container, bridgeOk, dockerOk, onChanged }: KarteProps) {
  const [db, update] = useDB();
  const cfg = leseSidecars(db).dienste[info.id] || {};
  const inst = SIDECAR_INSTALL[info.id];
  const set = (patch: Partial<typeof cfg>) => update(setzeSidecar(info.id, patch));

  const [status, setStatus] = useState<InstallStatus>("offline");
  const [busy, setBusy] = useState(false);
  const [logText, setLogText] = useState<string | null>(null);
  const [logOffen, setLogOffen] = useState(false);

  // UI-Status aus Container-Zustand + mehrpfadigem Health ableiten.
  useEffect(() => {
    let ab = false;
    (async () => {
      if (!inst?.auto) { setStatus("manual-required"); return; }
      if (!container || !container.vorhanden || !container.laeuft) { setStatus("offline"); return; }
      const gesund = await mehrpfadigeHealth(dbStore.getSnapshot(), info.id);
      if (!ab) setStatus(gesund ? "healthy" : "unhealthy");
    })();
    return () => { ab = true; };
  }, [container, inst?.auto, info.id]);

  const tuAktion = async (
    akt: "install" | "start" | "stop" | "restart",
    fn: () => Promise<{ ok: boolean; hinweis?: string; schritte?: { code: number; err: string }[] }>,
    startBadge: InstallStatus,
  ) => {
    setBusy(true); setStatus(startBadge);
    try {
      const r = await fn();
      if (r.ok) { showToast(`🟢 ${info.name}: ${akt} ok`); }
      else {
        const detail = r.hinweis || r.schritte?.map((s) => s.err).filter(Boolean).join(" ").slice(0, 160) || "fehlgeschlagen";
        showToast(`🔴 ${info.name}: ${detail}`);
        setStatus("error");
      }
    } catch (e) {
      showToast(`🔴 ${info.name}: ${(e as Error).message}`);
      setStatus("error");
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  const healthTest = async () => {
    setBusy(true);
    const ok = await sidecarHealth(dbStore.getSnapshot(), info.id);
    setBusy(false);
    showToast(ok ? `🟢 ${info.name} erreichbar` : `🔴 ${info.name} nicht erreichbar`);
    onChanged();
  };

  const logsZeigen = async () => {
    setLogOffen(true); setLogText("…");
    try {
      const r = await logs(dbStore.getSnapshot(), info.id);
      setLogText(r.logs || r.hinweis || "(keine Logs)");
    } catch (e) {
      setLogText(`Fehler: ${(e as Error).message}`);
    }
  };

  const kopiere = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => showToast("📋 kopiert"), () => showToast("Kopieren nicht möglich"));
  };

  const adminBereit = bridgeOk && dockerOk;

  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 18 }}>{info.emoji}</span>
        <b style={{ fontSize: 14.5 }}>{info.name}</b>
        <span className="wow-chip" style={{ fontSize: 10 }}>{info.kind === "engine" ? "Engine · direkt" : "Plattform · andocken"}</span>
        <span style={{ marginLeft: "auto" }}><StatusBadge s={status} /></span>
      </div>
      <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>{info.rolle}</div>
      {info.warnung && <div style={{ fontSize: 11.5, color: "#d99a8f", background: "rgba(181,103,95,.10)", borderRadius: 8, padding: "6px 9px", marginBottom: 8 }}>⚠️ {info.warnung}</div>}

      {/* ===== Installer-Steuerung ===== */}
      {inst?.auto ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
          <button className="wow-chip" disabled={busy || !adminBereit}
            onClick={() => tuAktion("install", () => installiere(dbStore.getSnapshot(), info.id), "installing")}>⏬ Installieren</button>
          <button className="wow-chip" disabled={busy || !adminBereit}
            onClick={() => tuAktion("start", () => starte(dbStore.getSnapshot(), info.id), "starting")}>▶ Starten</button>
          <button className="wow-chip" disabled={busy || !adminBereit}
            onClick={() => tuAktion("stop", () => stoppe(dbStore.getSnapshot(), info.id), "offline")}>⏹ Stoppen</button>
          <button className="wow-chip" disabled={busy || !adminBereit}
            onClick={() => tuAktion("restart", () => neustart(dbStore.getSnapshot(), info.id), "starting")}>🔄 Neustart</button>
          <button className="wow-chip" disabled={busy || !adminBereit} onClick={logsZeigen}>📜 Logs</button>
        </div>
      ) : (
        <div style={{ fontSize: 11.5, background: "rgba(196,181,253,.09)", borderRadius: 8, padding: "7px 9px", marginBottom: 8 }}>
          <b style={{ color: "#c4b5fd" }}>✋ Manuell einrichten</b>
          <div style={{ opacity: 0.85, marginTop: 3 }}>{inst?.manualAnleitung}</div>
        </div>
      )}

      {/* Bridge-Fallback: PowerShell-Befehle zum Kopieren, falls Auto nicht möglich */}
      {inst?.auto && !adminBereit && inst.powershell && (
        <details style={{ marginBottom: 8 }}>
          <summary style={{ cursor: "pointer", fontSize: 11.5, color: AKZENT }}>Bridge/Docker nicht bereit — Befehle manuell ausführen</summary>
          <div style={{ marginTop: 6 }}>
            {inst.powershell.map((c, i) => (
              <div key={i} style={{ display: "flex", gap: 6, alignItems: "flex-start", marginBottom: 4 }}>
                <pre style={{ flex: 1, fontSize: 10.5, whiteSpace: "pre-wrap", background: "rgba(255,255,255,.05)", borderRadius: 6, padding: 6, margin: 0 }}>{c}</pre>
                <button className="wow-chip" style={{ fontSize: 10 }} aria-label="Kopieren" title="Kopieren" onClick={() => kopiere(c)}>📋</button>
              </div>
            ))}
          </div>
        </details>
      )}

      {logOffen && (
        <pre style={{ fontSize: 10.5, whiteSpace: "pre-wrap", background: "rgba(0,0,0,.25)", borderRadius: 8, padding: 8, maxHeight: 180, overflow: "auto", marginBottom: 8 }}>
          {logText}
        </pre>
      )}

      {/* ===== Andock-Konfiguration (URL/Token/Health) ===== */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={{ fontSize: 11.5, opacity: 0.7 }}>
          URL <span style={{ opacity: 0.6 }}>· dein Dienst</span>
          <input value={cfg.url || ""} onChange={(e) => set({ url: e.target.value })} placeholder={info.standardUrl} style={{ width: "100%", marginTop: 2 }} />
        </label>
        <label style={{ fontSize: 11.5, opacity: 0.7 }}>
          Token <span style={{ opacity: 0.6 }}>· optional, nur lokal</span>
          <input type="password" value={cfg.token || ""} onChange={(e) => set({ token: e.target.value })} placeholder="leer lassen falls kein Token" autoComplete="off" spellCheck={false} style={{ width: "100%", marginTop: 2 }} />
        </label>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 2 }}>
          <label style={{ fontSize: 12, display: "flex", gap: 5, alignItems: "center" }}>
            <input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => set({ enabled: e.target.checked })} /> aktiv (Kill-Switch)
          </label>
          <button className="wow-chip" onClick={healthTest} disabled={busy || !cfg.url}>Health testen</button>
          <a href={`https://github.com/${info.repo}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: AKZENT, marginLeft: "auto" }}>{info.repo}</a>
        </div>
        <details style={{ marginTop: 4 }}>
          <summary style={{ cursor: "pointer", fontSize: 11.5, opacity: 0.6 }}>Setup / Selbst-Hosting</summary>
          <pre style={{ fontSize: 11, opacity: 0.8, whiteSpace: "pre-wrap", marginTop: 6, background: "rgba(255,255,255,.04)", borderRadius: 8, padding: 8 }}>{info.setup}</pre>
        </details>
      </div>
    </div>
  );
}

export function RedSidecars({ showToast }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  // 🔍 500er #411: Audit-Log nach Dienst filtern
  const [logFilter, setLogFilter] = useState<string>("alle");
  const logAlle = leseSidecars(db).log;
  const logDienste = [...new Set(logAlle.map((l) => l.id))];
  const log = (logFilter === "alle" ? logAlle : logAlle.filter((l) => l.id === logFilter)).slice(0, 8);
  const engines = SIDECARS.filter((s) => s.kind === "engine");
  const platforms = SIDECARS.filter((s) => s.kind === "platform");

  const [diag, setDiag] = useState<DockerDiagnose | null>(null);
  const [bridgeOk, setBridgeOk] = useState<boolean | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, ContainerStatus>>({});
  const [busyAlle, setBusyAlle] = useState(false);
  const [secretGesetzt] = useState(() => !!bridgeAdmin(dbStore.getSnapshot()).secret);

  const laden = useCallback(async () => {
    try {
      const d = await dockerDiagnose(dbStore.getSnapshot());
      setDiag(d); setBridgeOk(true);
    } catch {
      setDiag(null); setBridgeOk(false); return;
    }
    try {
      const s = await statusAlle(dbStore.getSnapshot());
      setStatusMap(s.dienste || {});
    } catch { /* Status optional */ }
  }, []);

  useEffect(() => { laden(); }, [laden]);

  const dockerOk = diag?.zustand === "ok";

  const alleInstallieren = async () => {
    setBusyAlle(true);
    for (const s of SIDECARS.filter((x) => SIDECAR_INSTALL[x.id]?.auto)) {
      try { await installiere(dbStore.getSnapshot(), s.id); showToast(`⏬ ${s.name} …`); }
      catch (e) { showToast(`🔴 ${s.name}: ${(e as Error).message}`); }
    }
    setBusyAlle(false); laden();
    showToast("Alles installieren: fertig (Status prüfen)");
  };
  const alleStarten = async () => {
    setBusyAlle(true);
    for (const s of SIDECARS.filter((x) => SIDECAR_INSTALL[x.id]?.auto)) {
      try { await starte(dbStore.getSnapshot(), s.id); } catch { /* weiter */ }
    }
    setBusyAlle(false); laden();
    showToast("Alles starten: fertig");
  };
  const diagnoseExport = () => {
    // KEINE Secrets/Token — nur Zustand & öffentliche Infos.
    const daten = {
      erstellt: new Date().toISOString(),
      docker: diag,
      bridgeErreichbar: bridgeOk,
      dienste: Object.fromEntries(SIDECARS.map((s) => [s.id, {
        auto: !!SIDECAR_INSTALL[s.id]?.auto,
        container: statusMap[s.id] || null,
        urlKonfiguriert: !!leseSidecars(dbStore.getSnapshot()).dienste[s.id]?.url,
      }])),
    };
    const blob = new Blob([JSON.stringify(daten, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `red-sidecars-diagnose-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("📤 Diagnose exportiert (ohne Secrets)");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔌 RED Sidecars</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED bleibt Browser-App und betreibt <b>keinen Server</b>. Über die lokale <b>RED Bridge</b> kann RED Docker-Dienste installieren/starten — die Bridge führt nur feste Befehle aus (localhost, Secret). Alle URLs/Token bleiben lokal.</div>
        </div>

        {/* 🟢🔴 500er #410: Status-Leiste — alle KONFIGURIERTEN Dienste auf einen Blick */}
        <StatusLeiste db={db} />

        {/* ===== Docker/Bridge-Status + Sammelaktionen ===== */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <b style={{ fontSize: 13 }}>🐳 Docker & Bridge</b>
            {bridgeOk === null && <span style={{ fontSize: 12, opacity: 0.6 }}>prüfe…</span>}
            {bridgeOk === false && <span style={{ fontSize: 12, color: "#fca5a5" }}>🔴 Bridge nicht erreichbar</span>}
            {bridgeOk && diag && (
              <span style={{ fontSize: 12, color: dockerOk ? "var(--red-ink-gut)" : "var(--red-ink-warn)" }}>
                {dockerOk ? `🟢 Docker bereit (${diag.version || ""})` : `🟡 ${diag.zustand}`}
              </span>
            )}
            <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button className="wow-chip" onClick={laden}>🔄 Aktualisieren</button>
              <button className="wow-chip" disabled={busyAlle || !bridgeOk || !dockerOk} onClick={alleInstallieren}>⏬ Alles installieren</button>
              <button className="wow-chip" disabled={busyAlle || !bridgeOk || !dockerOk} onClick={alleStarten}>▶ Alles starten</button>
              <button className="wow-chip" onClick={diagnoseExport}>📤 Diagnose exportieren</button>
            </div>
          </div>
          {bridgeOk === false && (
            <div style={{ fontSize: 11.5, opacity: 0.8, marginTop: 8, background: "rgba(251,146,60,.08)", borderRadius: 8, padding: "7px 9px" }}>
              Die <b>RED Bridge</b> läuft nicht oder ohne Secret. Starte sie lokal:
              <pre style={{ fontSize: 10.5, whiteSpace: "pre-wrap", marginTop: 5, background: "rgba(255,255,255,.05)", borderRadius: 6, padding: 6 }}>{`cd local-ai-bridge
npm install
# .env mit RED_BRIDGE_SECRET=<geheim> anlegen
npm start`}</pre>
              Danach in RED AI → KI-Anbieter → Ollama die Bridge-URL (http://localhost:8787) + dasselbe Secret eintragen.
              {!secretGesetzt && <div style={{ marginTop: 4, color: "var(--red-ink-warn)" }}>⚠️ In RED ist noch kein Bridge-Secret gesetzt — die Docker-Steuerung braucht es zwingend.</div>}
            </div>
          )}
          {bridgeOk && diag && !dockerOk && diag.hinweis && (
            <div style={{ fontSize: 11.5, opacity: 0.85, marginTop: 8, background: "rgba(251,191,36,.08)", borderRadius: 8, padding: "7px 9px" }}>{diag.hinweis}</div>
          )}
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.8, margin: "6px 0 8px", color: "var(--red-text-secondary)" }}>⚡ Capability-Engines — direkt in RED nutzbar</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 10 }}>
          {engines.map((s) => <DienstKarte key={s.id} info={s} showToast={showToast} container={statusMap[s.id]} bridgeOk={!!bridgeOk} dockerOk={dockerOk} onChanged={laden} />)}
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.65, margin: "18px 0 8px" }}>🏗 Plattformen — nur andocken (eigenes Deployment)</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 10 }}>
          {platforms.map((s) => <DienstKarte key={s.id} info={s} showToast={showToast} container={statusMap[s.id]} bridgeOk={!!bridgeOk} dockerOk={dockerOk} onChanged={laden} />)}
        </div>

        {logAlle.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.65 }}>📜 Audit-Log (letzte Zugriffe)</span>
              {logDienste.length > 1 && (
                <select value={logFilter} onChange={(e) => setLogFilter(e.target.value)}
                  aria-label="Audit-Log nach Dienst filtern" style={{ width: "auto", fontSize: 11.5 }}>
                  <option value="alle">alle Dienste</option>
                  {logDienste.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              )}
            </div>
            <div className="wow-card" data-e2e="sidecar-log" style={{ padding: 10, fontSize: 11.5, opacity: 0.8 }}>
              {log.map((l, i) => (
                <div key={i}>{l.ok ? "🟢" : "🔴"} {l.id}{l.note ? ` · ${l.note}` : ""} · {l.ms} ms · {new Date(l.zeit).toLocaleTimeString("de-CH")}</div>
              ))}
            </div>
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Auto-Install über die lokale RED Bridge (localhost, Secret, feste Befehle). Komplexe Dienste = manuell. Lizenzen beachten (AGPL/Branding).</div>
      </div>
    </div>
  );
}

/* 🟢🔴 500er #410: kompakte Ampel je konfiguriertem Dienst (URL gesetzt).
 * Pingt beim Öffnen einmal parallel über sidecarHealth (Timeout 4 s, Audit-Log
 * greift automatisch); Klick auf 🔄 wiederholt. Nicht konfigurierte Dienste
 * erscheinen bewusst NICHT (kein Rot-Alarm für nie eingerichtete Sidecars). */
function StatusLeiste({ db }: { db: DB }) {
  const konfiguriert = SIDECARS.filter((i) => !!leseSidecars(db).dienste[i.id]?.url);
  const [status, setStatus] = useState<Record<string, boolean | null>>({});
  const pruefen = async () => {
    setStatus(Object.fromEntries(konfiguriert.map((i) => [i.id, null])));
    await Promise.all(konfiguriert.map(async (i) => {
      const ok = await sidecarHealth(db, i.id);
      setStatus((st) => ({ ...st, [i.id]: ok }));
    }));
  };
  useEffect(() => { if (konfiguriert.length) void pruefen(); /* 1× beim Öffnen */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!konfiguriert.length) return null;
  return (
    <div className="wow-card" style={{ padding: 10, marginBottom: 14, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }} data-e2e="sidecar-status">
      <b style={{ fontSize: 12.5 }}>📡 Status</b>
      {konfiguriert.map((i) => {
        const st = status[i.id];
        const cfg = leseSidecars(db).dienste[i.id];
        const label = cfg?.enabled === false ? "⏸" : st === null || st === undefined ? "…" : st ? "🟢" : "🔴";
        return (
          <span key={i.id} className="wow-chip" style={{ fontSize: 11 }}
            title={cfg?.enabled === false ? `${i.name}: Kill-Switch aktiv` : st ? `${i.name}: erreichbar` : st === false ? `${i.name}: nicht erreichbar` : `${i.name}: prüfe…`}>
            {i.emoji} {i.name} {label}
          </span>
        );
      })}
      <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 11 }} onClick={() => void pruefen()} aria-label="Sidecar-Status neu prüfen">🔄</button>
    </div>
  );
}
