import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { SIDECARS, type SidecarInfo, leseSidecars, setzeSidecar, sidecarHealth } from "./services/SidecarService";

const AKZENT = "#fb923c";

function DienstKarte({ info, showToast }: { info: SidecarInfo; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const cfg = leseSidecars(db).dienste[info.id] || {};
  const [status, setStatus] = useState<"?" | "ok" | "weg">("?");
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<typeof cfg>) => update(setzeSidecar(info.id, patch));

  const testen = async () => {
    setBusy(true); setStatus("?");
    const ok = await sidecarHealth(dbStore.getSnapshot(), info.id);
    setStatus(ok ? "ok" : "weg"); setBusy(false);
    showToast(ok ? `🟢 ${info.name} erreichbar` : `🔴 ${info.name} nicht erreichbar`);
  };

  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 18 }}>{info.emoji}</span>
        <b style={{ fontSize: 14.5 }}>{info.name}</b>
        <span className="wow-chip" style={{ fontSize: 10 }}>{info.kind === "engine" ? "Engine · direkt" : "Plattform · andocken"}</span>
        <span style={{ marginLeft: "auto", fontSize: 11, opacity: 0.6 }}>{info.lizenz}</span>
      </div>
      <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>{info.rolle}</div>
      {info.warnung && <div style={{ fontSize: 11.5, color: "#f7a8cf", background: "rgba(244,114,182,.08)", borderRadius: 8, padding: "6px 9px", marginBottom: 8 }}>⚠️ {info.warnung}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <label style={{ fontSize: 11.5, opacity: 0.7 }}>
          URL <span style={{ opacity: 0.6 }}>· dein selbst gehosteter Dienst</span>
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
          <button className="wow-chip" onClick={testen} disabled={busy || !cfg.url}>{busy ? "…" : "Health testen"}</button>
          {status === "ok" && <span style={{ color: "#8ef0b0", fontSize: 12 }}>🟢 erreichbar</span>}
          {status === "weg" && <span style={{ color: "#f7a8cf", fontSize: 12 }}>🔴 offline</span>}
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
  const log = leseSidecars(db).log.slice(0, 8);
  const engines = SIDECARS.filter((s) => s.kind === "engine");
  const platforms = SIDECARS.filter((s) => s.kind === "platform");

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 920, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔌 RED Sidecars</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>RED bleibt Browser-App und betreibt <b>keinen Server</b>. Hier dockst du an Dienste an, die du <b>selbst hostest</b> — RED ruft nur ihre APIs (mit Token, Health-Check, Kill-Switch). Alle URLs/Token bleiben nur lokal.</div>
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.8, margin: "6px 0 8px", color: AKZENT }}>⚡ Capability-Engines — direkt in RED nutzbar</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 10 }}>
          {engines.map((s) => <DienstKarte key={s.id} info={s} showToast={showToast} />)}
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.65, margin: "18px 0 8px" }}>🏗 Plattformen — nur andocken (eigenes Deployment)</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 10 }}>
          {platforms.map((s) => <DienstKarte key={s.id} info={s} showToast={showToast} />)}
        </div>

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
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Aus der Tiefenrecherche (10 Projekte). RED dockt an, betreibt nichts. Lizenzen beachten (AGPL/Branding).</div>
      </div>
    </div>
  );
}
