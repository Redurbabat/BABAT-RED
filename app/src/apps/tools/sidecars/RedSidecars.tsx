import { useCallback, useEffect, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { SIDECARS, type SidecarInfo, leseSidecars, setzeSidecar, sidecarHealth } from "./services/SidecarService";
import {
  SIDECAR_INSTALL, type InstallStatus, type ContainerStatus, type DockerDiagnose,
  bridgeAdmin, dockerDiagnose, statusAlle, installiere, starte, stoppe, neustart, logs,
  mehrpfadigeHealth,
} from "./services/SidecarInstallerService";

const AKZENT = "#fb923c";
type SidecarFilter = "all" | "engine" | "platform" | "attention";
type Sichtmodus = "all" | "configured" | "enabled";
type Sortierung = "attention" | "name" | "kind";
type SchnellPreset = "all" | "issues" | "ohne-url" | "running" | "manual";
const LS_KEY = "red.sidecars.ui.v2";
type SidecarSnapshot = { id: string; enabled?: boolean; url?: string; token?: string };
type BatchUndo = { label: string; items: SidecarSnapshot[] };

/* Farbe + Text je UI-Status (7 Zustände aus dem Auftrag). */
const STATUS_UI: Record<InstallStatus, { farbe: string; text: string }> = {
  offline: { farbe: "#94a3b8", text: "⚪ offline" },
  installing: { farbe: "#fbbf24", text: "⏬ installiert…" },
  starting: { farbe: "#fbbf24", text: "🔄 startet…" },
  healthy: { farbe: "#8ef0b0", text: "🟢 läuft & gesund" },
  unhealthy: { farbe: "#f7a8cf", text: "🟠 läuft, Health rot" },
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
  kompakt: boolean;
  onChanged: () => void;
}

function DienstKarte({ info, showToast, container, bridgeOk, dockerOk, kompakt, onChanged }: KarteProps) {
  const [db, update] = useDB();
  const sidecarsState = leseSidecars(db);
  const cfg = sidecarsState.dienste[info.id] || {};
  const letzteAktion = sidecarsState.log.find((l) => l.id === info.id);
  const inst = SIDECAR_INSTALL[info.id];
  const set = (patch: Partial<typeof cfg>) => update(setzeSidecar(info.id, patch));

  const [status, setStatus] = useState<InstallStatus>("offline");
  const [busy, setBusy] = useState(false);
  const [logText, setLogText] = useState<string | null>(null);
  const [logOffen, setLogOffen] = useState(false);
  const [tokenSichtbar, setTokenSichtbar] = useState(false);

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
  const urlWert = (cfg.url || "").trim();
  const urlUngueltig = urlWert.length > 0 && !/^https?:\/\//i.test(urlWert);
  const aktionsButtonStyle = {
    minHeight: 40,
    padding: kompakt ? "10px 12px" : "8px 14px",
    flex: kompakt ? "1 1 135px" : "0 0 auto",
    textAlign: "center" as const,
  };

  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: 18 }}>{info.emoji}</span>
        <b style={{ fontSize: 14.5 }}>{info.name}</b>
        <span className="wow-chip" style={{ fontSize: 10 }}>{info.kind === "engine" ? "Engine · direkt" : "Plattform · andocken"}</span>
        <span style={{ marginLeft: "auto", minWidth: kompakt ? "100%" : undefined, textAlign: kompakt ? "left" : undefined }}><StatusBadge s={status} /></span>
      </div>
      <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>{info.rolle}</div>
      {info.warnung && <div style={{ fontSize: 11.5, color: "#f7a8cf", background: "rgba(244,114,182,.08)", borderRadius: 8, padding: "6px 9px", marginBottom: 8 }}>⚠️ {info.warnung}</div>}

      {/* ===== Installer-Steuerung ===== */}
      {inst?.auto ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
          <button className="wow-chip" style={aktionsButtonStyle} disabled={busy || !adminBereit}
            onClick={() => tuAktion("install", () => installiere(dbStore.getSnapshot(), info.id), "installing")}>⏬ Installieren</button>
          <button className="wow-chip" style={aktionsButtonStyle} disabled={busy || !adminBereit}
            onClick={() => tuAktion("start", () => starte(dbStore.getSnapshot(), info.id), "starting")}>▶ Starten</button>
          <button className="wow-chip" style={aktionsButtonStyle} disabled={busy || !adminBereit}
            onClick={() => tuAktion("stop", () => stoppe(dbStore.getSnapshot(), info.id), "offline")}>⏹ Stoppen</button>
          <button className="wow-chip" style={aktionsButtonStyle} disabled={busy || !adminBereit}
            onClick={() => tuAktion("restart", () => neustart(dbStore.getSnapshot(), info.id), "starting")}>🔄 Neustart</button>
          <button className="wow-chip" style={aktionsButtonStyle} disabled={busy || !adminBereit} onClick={logsZeigen}>📜 Logs</button>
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
                <button className="wow-chip" style={{ fontSize: 10 }} onClick={() => kopiere(c)}>📋</button>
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
          <input value={cfg.url || ""} onChange={(e) => set({ url: e.target.value })} placeholder={info.standardUrl} style={{ width: "100%", marginTop: 2, minHeight: 38, padding: "8px 10px" }} />
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          <button className="wow-chip" style={{ minHeight: 34, fontSize: 11.5 }} onClick={() => set({ url: info.standardUrl })}>Standard-URL</button>
          <button className="wow-chip" style={{ minHeight: 34, fontSize: 11.5 }} disabled={!urlWert || urlUngueltig} onClick={() => window.open(urlWert, "_blank", "noopener,noreferrer")}>URL öffnen</button>
          {urlUngueltig && <span style={{ fontSize: 11, color: "#fca5a5" }}>URL braucht http:// oder https://</span>}
        </div>
        <label style={{ fontSize: 11.5, opacity: 0.7 }}>
          Token <span style={{ opacity: 0.6 }}>· optional, nur lokal</span>
          <input type={tokenSichtbar ? "text" : "password"} value={cfg.token || ""} onChange={(e) => set({ token: e.target.value })} placeholder="leer lassen falls kein Token" autoComplete="off" spellCheck={false} style={{ width: "100%", marginTop: 2, minHeight: 38, padding: "8px 10px" }} />
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          <button className="wow-chip" style={{ minHeight: 34, fontSize: 11.5 }} onClick={() => setTokenSichtbar((v) => !v)}>{tokenSichtbar ? "Token verbergen" : "Token zeigen"}</button>
          <button className="wow-chip" style={{ minHeight: 34, fontSize: 11.5 }} disabled={!cfg.token} onClick={() => set({ token: "" })}>Token löschen</button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 2 }}>
          <label style={{ fontSize: 12, display: "flex", gap: 5, alignItems: "center" }}>
            <input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => set({ enabled: e.target.checked })} /> aktiv (Kill-Switch)
          </label>
          <button className="wow-chip" style={{ minHeight: 40, padding: kompakt ? "10px 12px" : "8px 14px" }} onClick={healthTest} disabled={busy || !cfg.url}>Health testen</button>
          <a href={`https://github.com/${info.repo}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: AKZENT, marginLeft: "auto", minWidth: kompakt ? "100%" : undefined }}>{info.repo}</a>
        </div>
        <details style={{ marginTop: 4 }}>
          <summary style={{ cursor: "pointer", fontSize: 11.5, opacity: 0.6 }}>Setup / Selbst-Hosting</summary>
          <pre style={{ fontSize: 11, opacity: 0.8, whiteSpace: "pre-wrap", marginTop: 6, background: "rgba(255,255,255,.04)", borderRadius: 8, padding: 8 }}>{info.setup}</pre>
        </details>
        {letzteAktion && (
          <div style={{ fontSize: 10.5, opacity: 0.65 }}>
            Letzte Aktion: {letzteAktion.ok ? "🟢" : "🔴"} {letzteAktion.note || info.id} · {letzteAktion.ms} ms · {new Date(letzteAktion.zeit).toLocaleTimeString("de-CH")}
          </div>
        )}
      </div>
    </div>
  );
}

export function RedSidecars({ showToast }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const sidecarsState = leseSidecars(db);
  const log = sidecarsState.log.slice(0, 8);
  const engines = SIDECARS.filter((s) => s.kind === "engine");
  const platforms = SIDECARS.filter((s) => s.kind === "platform");
  const [kompakt, setKompakt] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 860 : false));
  const [filter, setFilter] = useState<SidecarFilter>(() => {
    if (typeof window === "undefined") return "all";
    try { return (JSON.parse(localStorage.getItem(LS_KEY) || "{}").filter as SidecarFilter) || "all"; } catch { return "all"; }
  });
  const [sichtmodus, setSichtmodus] = useState<Sichtmodus>(() => {
    if (typeof window === "undefined") return "all";
    try { return (JSON.parse(localStorage.getItem(LS_KEY) || "{}").sichtmodus as Sichtmodus) || "all"; } catch { return "all"; }
  });
  const [suche, setSuche] = useState(() => {
    if (typeof window === "undefined") return "";
    try { return (JSON.parse(localStorage.getItem(LS_KEY) || "{}").suche as string) || ""; } catch { return ""; }
  });
  const [sucheDebounced, setSucheDebounced] = useState(suche);
  const [sortierung, setSortierung] = useState<Sortierung>(() => {
    if (typeof window === "undefined") return "attention";
    try { return (JSON.parse(localStorage.getItem(LS_KEY) || "{}").sortierung as Sortierung) || "attention"; } catch { return "attention"; }
  });
  const [autoRefresh, setAutoRefresh] = useState(() => {
    if (typeof window === "undefined") return false;
    try { return !!JSON.parse(localStorage.getItem(LS_KEY) || "{}").autoRefresh; } catch { return false; }
  });
  const [letztesUpdate, setLetztesUpdate] = useState<number | null>(null);
  const [busyHealthAll, setBusyHealthAll] = useState(false);
  const [healthFortschritt, setHealthFortschritt] = useState<{ done: number; total: number } | null>(null);
  const [mobilePressed, setMobilePressed] = useState<string | null>(null);
  const [enginesOffen, setEnginesOffen] = useState(() => {
    if (typeof window === "undefined") return true;
    try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}").enginesOffen !== false; } catch { return true; }
  });
  const [platformsOffen, setPlatformsOffen] = useState(() => {
    if (typeof window === "undefined") return true;
    try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}").platformsOffen !== false; } catch { return true; }
  });
  const searchRef = useRef<HTMLInputElement | null>(null);
  const sichtbareRef = useRef<SidecarInfo[]>([]);
  const [preset, setPreset] = useState<SchnellPreset>(() => {
    if (typeof window === "undefined") return "all";
    try { return (JSON.parse(localStorage.getItem(LS_KEY) || "{}").preset as SchnellPreset) || "all"; } catch { return "all"; }
  });
  const [undoBatch, setUndoBatch] = useState<BatchUndo | null>(null);

  const [diag, setDiag] = useState<DockerDiagnose | null>(null);
  const [bridgeOk, setBridgeOk] = useState<boolean | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, ContainerStatus>>({});
  const [busyAlle, setBusyAlle] = useState(false);
  const [secretGesetzt] = useState(() => !!bridgeAdmin(dbStore.getSnapshot()).secret);

  const laden = useCallback(async () => {
    try {
      try {
        const d = await dockerDiagnose(dbStore.getSnapshot());
        setDiag(d); setBridgeOk(true);
      } catch {
        setDiag(null); setBridgeOk(false);
        return;
      }
      try {
        const s = await statusAlle(dbStore.getSnapshot());
        setStatusMap(s.dienste || {});
      } catch { /* Status optional */ }
    } finally {
      setLetztesUpdate(Date.now());
    }
  }, []);

  useEffect(() => { laden(); }, [laden]);

  useEffect(() => {
    const aktualisiere = () => setKompakt(window.innerWidth < 860);
    aktualisiere();
    window.addEventListener("resize", aktualisiere);
    return () => window.removeEventListener("resize", aktualisiere);
  }, []);

  useEffect(() => {
    const payload = { filter, sichtmodus, suche, sortierung, autoRefresh, enginesOffen, platformsOffen, preset };
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  }, [filter, sichtmodus, suche, sortierung, autoRefresh, enginesOffen, platformsOffen, preset]);

  useEffect(() => {
    const id = window.setTimeout(() => setSucheDebounced(suche), 180);
    return () => window.clearTimeout(id);
  }, [suche]);

  const healthAlleSichtbar = useCallback(async () => {
    const list = sichtbareRef.current;
    if (list.length === 0) {
      showToast("Keine sichtbaren Dienste für Health-Test");
      return;
    }
    setBusyHealthAll(true);
    setHealthFortschritt({ done: 0, total: list.length });
    let ok = 0;
    let done = 0;
    for (const s of list) {
      try {
        const gesund = await sidecarHealth(dbStore.getSnapshot(), s.id);
        if (gesund) ok += 1;
      } catch {
        // ignore and continue
      }
      done += 1;
      setHealthFortschritt({ done, total: list.length });
    }
    setBusyHealthAll(false);
    setHealthFortschritt(null);
    showToast(`Health sichtbar: ${ok}/${list.length} ok`);
    laden();
  }, [showToast, laden]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "/" && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const t = ev.target as HTMLElement | null;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
        ev.preventDefault();
        searchRef.current?.focus();
      }
      if (ev.key === "Escape" && document.activeElement === searchRef.current && suche) {
        setSuche("");
      }
      if ((ev.key === "r" || ev.key === "R") && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const t = ev.target as HTMLElement | null;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
        ev.preventDefault();
        laden();
      }
      if ((ev.key === "h" || ev.key === "H") && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const t = ev.target as HTMLElement | null;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
        ev.preventDefault();
        healthAlleSichtbar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [suche, laden, healthAlleSichtbar]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => { laden(); }, 15000);
    return () => window.clearInterval(id);
  }, [autoRefresh, laden]);

  const dockerOk = diag?.zustand === "ok";

  const istAuffaellig = (s: SidecarInfo) => {
    const cfg = sidecarsState.dienste[s.id] || {};
    if (cfg.enabled === false) return false;
    const inst = SIDECAR_INSTALL[s.id];
    const c = statusMap[s.id];
    if (inst?.auto) {
      if (!c?.vorhanden || !c?.laeuft) return true;
      return !!c.state && /(unhealthy|exited|dead|restarting)/i.test(c.state);
    }
    return !cfg.url;
  };

  const passtSichtmodus = (s: SidecarInfo) => {
    const cfg = sidecarsState.dienste[s.id] || {};
    if (sichtmodus === "all") return true;
    if (sichtmodus === "configured") return !!cfg.url;
    return cfg.enabled !== false;
  };

  const passtSuche = (s: SidecarInfo) => {
    const q = sucheDebounced.trim().toLowerCase();
    if (!q) return true;
    return [s.name, s.rolle, s.repo, s.id].some((v) => v.toLowerCase().includes(q));
  };

  const passtFilter = (s: SidecarInfo) => {
    if (filter === "all") return true;
    if (filter === "engine") return s.kind === "engine";
    if (filter === "platform") return s.kind === "platform";
    return istAuffaellig(s);
  };

  const passtAlles = (s: SidecarInfo) => passtFilter(s) && passtSichtmodus(s) && passtSuche(s);

  const passtPreset = (s: SidecarInfo) => {
    const cfg = sidecarsState.dienste[s.id] || {};
    const running = !!statusMap[s.id]?.laeuft;
    const hasUrl = !!(cfg.url || "").trim();
    if (preset === "all") return true;
    if (preset === "issues") return istAuffaellig(s);
    if (preset === "ohne-url") return !hasUrl;
    if (preset === "running") return running;
    return !SIDECAR_INSTALL[s.id]?.auto;
  };

  const sortiere = (liste: SidecarInfo[]) => {
    const score = (s: SidecarInfo) => {
      const cfg = sidecarsState.dienste[s.id] || {};
      const c = statusMap[s.id];
      if (cfg.enabled === false) return 99;
      if (istAuffaellig(s)) return 0;
      if (c?.laeuft) return 1;
      if (cfg.url) return 2;
      return 3;
    };
    return [...liste].sort((a, b) => {
      if (sortierung === "name") return a.name.localeCompare(b.name, "de");
      if (sortierung === "kind") return a.kind.localeCompare(b.kind, "de") || a.name.localeCompare(b.name, "de");
      const diff = score(a) - score(b);
      return diff !== 0 ? diff : a.name.localeCompare(b.name, "de");
    });
  };

  const sichtEngines = sortiere(engines.filter((s) => passtAlles(s) && passtPreset(s)));
  const sichtPlatforms = sortiere(platforms.filter((s) => passtAlles(s) && passtPreset(s)));
  const sichtGesamt = sichtEngines.length + sichtPlatforms.length;
  const sichtbareDienste = [...sichtEngines, ...sichtPlatforms];
  sichtbareRef.current = sichtbareDienste;
  const attentionCount = SIDECARS.filter((s) => istAuffaellig(s)).length;
  const autoCount = SIDECARS.filter((s) => SIDECAR_INSTALL[s.id]?.auto).length;
  const autoRunning = SIDECARS.filter((s) => SIDECAR_INSTALL[s.id]?.auto && statusMap[s.id]?.laeuft).length;
  const manualLinked = SIDECARS.filter((s) => !SIDECAR_INSTALL[s.id]?.auto && !!(sidecarsState.dienste[s.id]?.url)).length;
  const enabledCount = SIDECARS.filter((s) => (sidecarsState.dienste[s.id]?.enabled ?? true)).length;
  const configuredCount = SIDECARS.filter((s) => !!sidecarsState.dienste[s.id]?.url).length;
  const runningCount = SIDECARS.filter((s) => !!statusMap[s.id]?.laeuft).length;
  const presetIssueCount = SIDECARS.filter((s) => istAuffaellig(s)).length;
  const presetOhneUrlCount = SIDECARS.filter((s) => !(sidecarsState.dienste[s.id]?.url || "").trim()).length;
  const presetRunningCount = SIDECARS.filter((s) => !!statusMap[s.id]?.laeuft).length;
  const presetManualCount = SIDECARS.filter((s) => !SIDECAR_INSTALL[s.id]?.auto).length;
  const visibleWithUrl = sichtbareDienste.filter((s) => !!(sidecarsState.dienste[s.id]?.url || "").trim());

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

  const mobileAction = (id: string, fn: () => void) => {
    setMobilePressed(id);
    fn();
    window.setTimeout(() => setMobilePressed((v) => (v === id ? null : v)), 170);
  };

  const mobileSearchAktion = () => {
    if (suche.trim()) {
      setSuche("");
      return;
    }
    searchRef.current?.focus();
  };

  const mobileSearchLabel = suche.trim() ? "🧹 Clear" : "🔎 Suche";
  const mobileHealthLabel = busyHealthAll && healthFortschritt
    ? `${healthFortschritt.done}/${healthFortschritt.total}`
    : "❤️ Health";

  const mobileBtnStyle = (id: string) => ({
    minHeight: 40,
    padding: "8px 6px",
    fontSize: 12,
    transform: mobilePressed === id ? "scale(0.97)" : "scale(1)",
    background: mobilePressed === id ? "rgba(255,255,255,0.22)" : undefined,
  });

  const sichtbareAktivieren = () => {
    const before = sichtbareDienste.map((s) => {
      const cfg = sidecarsState.dienste[s.id] || {};
      return { id: s.id, enabled: cfg.enabled, url: cfg.url, token: cfg.token };
    });
    update((draft) => {
      for (const s of sichtbareDienste) setzeSidecar(s.id, { enabled: true })(draft);
    });
    setUndoBatch({ label: `Aktiviert (${sichtbareDienste.length})`, items: before });
    showToast(`Aktiviert: ${sichtbareDienste.length}`);
  };

  const sichtbareDeaktivieren = () => {
    const before = sichtbareDienste.map((s) => {
      const cfg = sidecarsState.dienste[s.id] || {};
      return { id: s.id, enabled: cfg.enabled, url: cfg.url, token: cfg.token };
    });
    update((draft) => {
      for (const s of sichtbareDienste) setzeSidecar(s.id, { enabled: false })(draft);
    });
    setUndoBatch({ label: `Deaktiviert (${sichtbareDienste.length})`, items: before });
    showToast(`Deaktiviert: ${sichtbareDienste.length}`);
  };

  const standardUrlsSetzen = () => {
    const before = sichtbareDienste.map((s) => {
      const cfg = sidecarsState.dienste[s.id] || {};
      return { id: s.id, enabled: cfg.enabled, url: cfg.url, token: cfg.token };
    });
    let gesetzt = 0;
    update((draft) => {
      const ro = leseSidecars(draft);
      for (const s of sichtbareDienste) {
        const cur = ro.dienste[s.id] || {};
        if (!cur.url) {
          setzeSidecar(s.id, { url: s.standardUrl })(draft);
          gesetzt += 1;
        }
      }
    });
    setUndoBatch({ label: `Standard-URLs gesetzt (${gesetzt})`, items: before });
    showToast(gesetzt > 0 ? `Standard-URLs gesetzt: ${gesetzt}` : "Alle sichtbaren URLs bereits gesetzt");
  };

  const undoLetzteBatch = () => {
    if (!undoBatch) return;
    update((draft) => {
      for (const item of undoBatch.items) {
        setzeSidecar(item.id, { enabled: item.enabled, url: item.url, token: item.token })(draft);
      }
    });
    showToast(`Rückgängig: ${undoBatch.label}`);
    setUndoBatch(null);
  };

  const resetAnsicht = () => {
    setFilter("all");
    setSichtmodus("all");
    setSuche("");
    setSortierung("attention");
    setPreset("all");
  };

  const presetAnwenden = (p: SchnellPreset) => {
    setPreset(p);
    if (p === "all") {
      setFilter("all");
      return;
    }
    if (p === "issues") {
      setFilter("attention");
      return;
    }
    if (p === "manual") {
      setFilter("platform");
      return;
    }
    setFilter("all");
  };

  const sichtbareUrlsKopieren = () => {
    const lines = visibleWithUrl.map((s) => `${s.id}: ${(sidecarsState.dienste[s.id]?.url || "").trim()}`);
    if (lines.length === 0) {
      showToast("Keine sichtbaren URLs zum Kopieren");
      return;
    }
    navigator.clipboard?.writeText(lines.join("\n")).then(
      () => showToast(`URLs kopiert: ${lines.length}`),
      () => showToast("Kopieren nicht möglich"),
    );
  };

  const sichtbareExportieren = () => {
    const payload = sichtbareDienste.map((s) => {
      const cfg = sidecarsState.dienste[s.id] || {};
      return { id: s.id, name: s.name, kind: s.kind, enabled: cfg.enabled !== false, url: cfg.url || "", hasToken: !!cfg.token };
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `red-sidecars-sichtbar-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast(`Sichtbare exportiert: ${payload.length}`);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 1240, margin: "0 auto", padding: kompakt ? "8px 8px calc(96px + env(safe-area-inset-bottom))" : "4px 8px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: kompakt ? 22 : 26 }}>🔌 RED Sidecars</h1>
          <div style={{ fontSize: kompakt ? 12.5 : 13, opacity: 0.65, maxWidth: 980 }}>RED bleibt Browser-App und betreibt <b>keinen Server</b>. Über die lokale <b>RED Bridge</b> kann RED Docker-Dienste installieren/starten — die Bridge führt nur feste Befehle aus (localhost, Secret). Alle URLs/Token bleiben lokal.</div>
        </div>

        {/* ===== Docker/Bridge-Status + Sammelaktionen ===== */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <b style={{ fontSize: 13 }}>🐳 Docker & Bridge</b>
            {bridgeOk === null && <span style={{ fontSize: 12, opacity: 0.6 }}>prüfe…</span>}
            {bridgeOk === false && <span style={{ fontSize: 12, color: "#fca5a5" }}>🔴 Bridge nicht erreichbar</span>}
            {bridgeOk && diag && (
              <span style={{ fontSize: 12, color: dockerOk ? "#8ef0b0" : "#fbbf24" }}>
                {dockerOk ? `🟢 Docker bereit (${diag.version || ""})` : `🟡 ${diag.zustand}`}
              </span>
            )}
            <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap", width: kompakt ? "100%" : undefined }}>
              <button className="wow-chip" style={{ minHeight: 40, flex: kompakt ? "1 1 160px" : undefined }} onClick={laden}>🔄 Aktualisieren</button>
              <button className="wow-chip" style={{ minHeight: 40, flex: kompakt ? "1 1 160px" : undefined }} disabled={busyAlle || !bridgeOk || !dockerOk} onClick={alleInstallieren}>⏬ Alles installieren</button>
              <button className="wow-chip" style={{ minHeight: 40, flex: kompakt ? "1 1 160px" : undefined }} disabled={busyAlle || !bridgeOk || !dockerOk} onClick={alleStarten}>▶ Alles starten</button>
              <button className="wow-chip" style={{ minHeight: 40, flex: kompakt ? "1 1 160px" : undefined }} onClick={diagnoseExport}>📤 Diagnose exportieren</button>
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
              {!secretGesetzt && <div style={{ marginTop: 4, color: "#fbbf24" }}>⚠️ In RED ist noch kein Bridge-Secret gesetzt — die Docker-Steuerung braucht es zwingend.</div>}
            </div>
          )}
          {bridgeOk && diag && !dockerOk && diag.hinweis && (
            <div style={{ fontSize: 11.5, opacity: 0.85, marginTop: 8, background: "rgba(251,191,36,.08)", borderRadius: 8, padding: "7px 9px" }}>{diag.hinweis}</div>
          )}
        </div>

        <div className="wow-card" style={{ padding: 12, marginBottom: 12 }}>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: kompakt ? "repeat(2,minmax(0,1fr))" : "repeat(4,minmax(0,1fr))" }}>
            <div style={{ border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Dienste gesamt</div>
              <div style={{ fontSize: 19, fontWeight: 800 }}>{SIDECARS.length}</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Auto läuft</div>
              <div style={{ fontSize: 19, fontWeight: 800 }}>{autoRunning}/{autoCount}</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Manuell verknüpft</div>
              <div style={{ fontSize: 19, fontWeight: 800 }}>{manualLinked}</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Braucht Aufmerksamkeit</div>
              <div style={{ fontSize: 19, fontWeight: 800, color: attentionCount > 0 ? "#fca5a5" : "#8ef0b0" }}>{attentionCount}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            <button className={`wow-chip${filter === "all" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setFilter("all")}>Alle ({SIDECARS.length})</button>
            <button className={`wow-chip${filter === "engine" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setFilter("engine")}>Engines ({engines.length})</button>
            <button className={`wow-chip${filter === "platform" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setFilter("platform")}>Plattformen ({platforms.length})</button>
            <button className={`wow-chip${filter === "attention" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setFilter("attention")}>Attention ({attentionCount})</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            <span className="wow-chip" style={{ minHeight: 34, display: "inline-flex", alignItems: "center", opacity: 0.65 }}>Presets:</span>
            <button className={`wow-chip${preset === "all" ? " active" : ""}`} style={{ minHeight: 34 }} onClick={() => presetAnwenden("all")}>Alle ({SIDECARS.length})</button>
            <button className={`wow-chip${preset === "issues" ? " active" : ""}`} style={{ minHeight: 34 }} onClick={() => presetAnwenden("issues")}>Probleme ({presetIssueCount})</button>
            <button className={`wow-chip${preset === "ohne-url" ? " active" : ""}`} style={{ minHeight: 34 }} onClick={() => presetAnwenden("ohne-url")}>Ohne URL ({presetOhneUrlCount})</button>
            <button className={`wow-chip${preset === "running" ? " active" : ""}`} style={{ minHeight: 34 }} onClick={() => presetAnwenden("running")}>Laufend ({presetRunningCount})</button>
            <button className={`wow-chip${preset === "manual" ? " active" : ""}`} style={{ minHeight: 34 }} onClick={() => presetAnwenden("manual")}>Manuell ({presetManualCount})</button>
          </div>
          <div style={{ display: "grid", gap: 6, marginTop: 10, gridTemplateColumns: kompakt ? "1fr" : "minmax(220px,2fr) minmax(0,3fr)" }}>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                ref={searchRef}
                value={suche}
                onChange={(e) => setSuche(e.target.value)}
                placeholder="Suchen: Name, Rolle, Repo"
                style={{ width: "100%", minHeight: 40, padding: "9px 12px" }}
              />
              {suche && <button className="wow-chip" style={{ minHeight: 40 }} onClick={() => setSuche("")}>✕</button>}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              <button className={`wow-chip${sichtmodus === "all" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setSichtmodus("all")}>Alle sichtbar</button>
              <button className={`wow-chip${sichtmodus === "configured" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setSichtmodus("configured")}>Nur konfiguriert</button>
              <button className={`wow-chip${sichtmodus === "enabled" ? " active" : ""}`} style={{ minHeight: 38 }} onClick={() => setSichtmodus("enabled")}>Nur aktiv</button>
              <span className="wow-chip" style={{ minHeight: 38, display: "inline-flex", alignItems: "center", opacity: 0.8 }}>sichtbar: {sichtGesamt}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
              Sortierung
              <select value={sortierung} onChange={(e) => setSortierung(e.target.value as Sortierung)} style={{ minHeight: 36 }}>
                <option value="attention">Aufmerksamkeit zuerst</option>
                <option value="name">Name A-Z</option>
                <option value="kind">Typ</option>
              </select>
            </label>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={healthAlleSichtbar} disabled={busyHealthAll}>{busyHealthAll ? "prüfe…" : "Health sichtbar testen"}</button>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={laden}>Jetzt prüfen</button>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={sichtbareAktivieren} disabled={sichtbareDienste.length === 0}>Sichtbare aktivieren</button>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={sichtbareDeaktivieren} disabled={sichtbareDienste.length === 0}>Sichtbare deaktivieren</button>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={standardUrlsSetzen} disabled={sichtbareDienste.length === 0}>Standard-URLs setzen</button>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={resetAnsicht}>Filter zurücksetzen</button>
            <label className="wow-chip" style={{ minHeight: 38, display: "inline-flex", alignItems: "center", gap: 6 }}>
              <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} /> Auto-Refresh 15s
            </label>
            <span className="wow-chip" style={{ minHeight: 38, display: "inline-flex", alignItems: "center", opacity: 0.75 }}>
              konfiguriert {configuredCount}/{SIDECARS.length} · aktiv {enabledCount}/{SIDECARS.length}
            </span>
            <span className="wow-chip" style={{ minHeight: 38, display: "inline-flex", alignItems: "center", opacity: 0.75 }}>
              läuft {runningCount}/{SIDECARS.length}
            </span>
            <span className="wow-chip" style={{ minHeight: 38, display: "inline-flex", alignItems: "center", opacity: 0.75 }}>
              letztes Update: {letztesUpdate ? new Date(letztesUpdate).toLocaleTimeString("de-CH") : "-"}
            </span>
            <span className="wow-chip" style={{ minHeight: 38, display: "inline-flex", alignItems: "center", opacity: 0.6 }}>
              Shortcuts: / Suche · Esc leeren · R prüfen · H Health
            </span>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={sichtbareUrlsKopieren}>Sichtbare URLs kopieren</button>
            <button className="wow-chip" style={{ minHeight: 38 }} onClick={sichtbareExportieren}>Sichtbare exportieren</button>
            {undoBatch && <button className="wow-chip" style={{ minHeight: 38 }} onClick={undoLetzteBatch}>↩ Undo</button>}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0 8px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.8, color: AKZENT }}>⚡ Capability-Engines — direkt in RED nutzbar ({sichtEngines.length})</div>
          <button className="wow-chip" style={{ minHeight: 34, marginLeft: "auto" }} onClick={() => setEnginesOffen((v) => !v)}>{enginesOffen ? "Einklappen" : "Ausklappen"}</button>
        </div>
        {enginesOffen && (
          <div style={{ display: "grid", gridTemplateColumns: kompakt ? "1fr" : "repeat(auto-fill,minmax(340px,1fr))", gap: 10 }}>
            {sichtEngines.map((s) => <DienstKarte key={s.id} info={s} showToast={showToast} container={statusMap[s.id]} bridgeOk={!!bridgeOk} dockerOk={dockerOk} kompakt={kompakt} onChanged={laden} />)}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "18px 0 8px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.65 }}>🏗 Plattformen — nur andocken (eigenes Deployment) ({sichtPlatforms.length})</div>
          <button className="wow-chip" style={{ minHeight: 34, marginLeft: "auto" }} onClick={() => setPlatformsOffen((v) => !v)}>{platformsOffen ? "Einklappen" : "Ausklappen"}</button>
        </div>
        {platformsOffen && (
          <div style={{ display: "grid", gridTemplateColumns: kompakt ? "1fr" : "repeat(auto-fill,minmax(340px,1fr))", gap: 10 }}>
            {sichtPlatforms.map((s) => <DienstKarte key={s.id} info={s} showToast={showToast} container={statusMap[s.id]} bridgeOk={!!bridgeOk} dockerOk={dockerOk} kompakt={kompakt} onChanged={laden} />)}
          </div>
        )}

        {sichtGesamt === 0 && (
          <div className="wow-card" style={{ padding: 14, marginTop: 12, fontSize: 12.5, opacity: 0.9 }}>
            Keine Treffer für die aktuelle Kombination aus Suche/Filter/Sichtmodus.
            <div style={{ marginTop: 6 }}>
              <button className="wow-chip" style={{ minHeight: 36 }} onClick={resetAnsicht}>Ansicht zurücksetzen</button>
            </div>
          </div>
        )}

        {log.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.65, marginBottom: 6 }}>📜 Audit-Log (letzte Zugriffe)</div>
            <div className="wow-card" style={{ padding: 10, fontSize: 11.5, opacity: 0.8 }}>
              {log.map((l, i) => (
                <div key={i}>{l.ok ? "🟢" : "🔴"} {l.id}{l.note ? ` · ${l.note}` : ""} · {l.ms} ms · {new Date(l.zeit).toLocaleTimeString("de-CH")}</div>
              ))}
            </div>
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Auto-Install über die lokale RED Bridge (localhost, Secret, feste Befehle). Komplexe Dienste = manuell. Lizenzen beachten (AGPL/Branding).</div>
      </div>

      {kompakt && (
        <div
          style={{
            position: "fixed",
            left: 8,
            right: 8,
            bottom: "max(8px, env(safe-area-inset-bottom))",
            zIndex: 20,
            display: "grid",
            gridTemplateColumns: "repeat(4,minmax(0,1fr))",
            gap: 6,
            padding: 8,
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.16)",
            background: "linear-gradient(180deg, rgba(14,17,26,0.88), rgba(8,10,16,0.86))",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            boxShadow: "0 10px 24px -16px rgba(0,0,0,0.8)",
            transition: "opacity 0.15s ease",
          }}
        >
          <button className="wow-chip" style={mobileBtnStyle("refresh")} onClick={() => mobileAction("refresh", laden)}>🔄 Prüfen</button>
          <button className="wow-chip" style={mobileBtnStyle("health")} onClick={() => mobileAction("health", healthAlleSichtbar)} disabled={busyHealthAll}>{mobileHealthLabel}</button>
          <button className="wow-chip" style={mobileBtnStyle("search")} onClick={() => mobileAction("search", mobileSearchAktion)}>{mobileSearchLabel}</button>
          <button className="wow-chip" style={mobileBtnStyle("reset")} onClick={() => mobileAction("reset", resetAnsicht)}>↺ Reset</button>
        </div>
      )}
    </div>
  );
}
