import { useEffect, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseSidecars } from "../../tools/sidecars/services/SidecarService";
import { setzeVerfolgungFort } from "./services/StudioService";
import type { StudioJob } from "../../../database/schema";
import { StudioUebersicht } from "./components/StudioUebersicht";
import { StudioGenerator } from "./components/StudioGenerator";
import { StudioStoryboard } from "./components/StudioStoryboard";
import { StudioJobs } from "./components/StudioJobs";
import { StudioGalerie } from "./components/StudioGalerie";
import { StudioSystem } from "./components/StudioSystem";
import { StudioPrompts } from "./components/StudioPrompts";

/* ============================================================
 * 🎬 RED Media Studio (Team Comfy) — KI-Medienstudio über die
 * MediaEngine-Abstraktion (heute: ComfyUI-Sidecar). Der Nutzer arbeitet
 * NUR hier; ComfyUI bleibt unsichtbar im Hintergrund.
 * Doku: docs/RED_STUDIO_COMFYUI.md
 * ============================================================ */

const AKZENT = "#e879f9";
type StudioTab = "uebersicht" | "generator" | "storyboard" | "jobs" | "galerie" | "system" | "prompts";

export function RedMediaStudio({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const [tab, setTab] = useState<StudioTab>("uebersicht");
  const [vorlage, setVorlage] = useState<StudioJob | null>(null);
  const verbunden = !!leseSidecars(db).dienste.comfyui?.url;

  // Nach App-Neustart offene Jobs weiterverfolgen (Engine-History hat die Wahrheit).
  useEffect(() => {
    if (verbunden) setzeVerfolgungFort(db);
    // bewusst nur einmal beim Mount — die Watcher verwalten sich selbst
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const erneut = (job: StudioJob) => {
    setVorlage(job);
    setTab("generator");
  };

  const TABS: { id: StudioTab; label: string }[] = [
    { id: "uebersicht", label: "📊 Übersicht" },
    { id: "generator", label: "🎨 Generator" },
    { id: "storyboard", label: "🎬 Storyboard" },
    { id: "jobs", label: "📋 Warteschlange & Verlauf" },
    { id: "galerie", label: "🖼 Galerie" },
    { id: "system", label: "🖥 Modelle & GPU" },
    { id: "prompts", label: "📚 Prompts & Workflows" },
  ];

  return (
    <div style={{ position: "relative", minHeight: "60vh" }} data-mediastudio="1">
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-weit)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎬 RED Media Studio</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Bilder & Medien lokal generieren — RED steuert deine ComfyUI-Engine komplett im Hintergrund (austauschbare MediaEngine).
          </div>
        </div>

        {!verbunden ? (
          <div className="wow-card" style={{ padding: 20 }}>
            <b>ComfyUI ist noch nicht verbunden.</b>
            <div style={{ fontSize: 13, opacity: 0.75, margin: "8px 0 12px", lineHeight: 1.5 }}>
              1. Einmalig installieren: <code>bash tools/comfyui/install.sh</code> (erkennt CUDA/ROCm/CPU automatisch)<br />
              2. Starten mit Watchdog: <code>node tools/comfyui/supervisor.mjs</code> (setzt den nötigen CORS-Header)<br />
              3. Unten im Sidecars-Panel die URL eintragen (Standard <code>http://127.0.0.1:8188</code>) und den Health-Test klicken.
            </div>
            <button className="wow-btn" onClick={() => onNavigate("sidecars")}>🔌 Zu RED Sidecars</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {TABS.map((t) => (
                <button key={t.id} className="wow-chip" onClick={() => setTab(t.id)}
                  style={tab === t.id ? { outline: `1px solid ${AKZENT}`, background: "rgba(232,121,249,.12)" } : undefined}>
                  {t.label}
                </button>
              ))}
            </div>
            {tab === "uebersicht" && <StudioUebersicht showToast={showToast} aufGenerator={() => setTab("generator")} />}
            {tab === "generator" && <StudioGenerator showToast={showToast} vorlage={vorlage} vorlageVerbraucht={() => setVorlage(null)} zurQueue={() => setTab("jobs")} />}
            {tab === "storyboard" && <StudioStoryboard showToast={showToast} zurQueue={() => setTab("jobs")} />}
            {tab === "jobs" && <StudioJobs showToast={showToast} onErneut={erneut} />}
            {tab === "galerie" && <StudioGalerie showToast={showToast} />}
            {tab === "system" && <StudioSystem />}
            {tab === "prompts" && <StudioPrompts showToast={showToast} />}
          </>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          RED betreibt nichts selbst — es dockt an deine lokal gehostete Engine an (offizielle API, kein Fremdcode).
        </div>
      </div>
    </div>
  );
}
