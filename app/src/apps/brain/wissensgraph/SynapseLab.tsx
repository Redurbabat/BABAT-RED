import { useState } from "react";
import type { GraphPalette, GraphStil, UniKante, UniKnoten } from "./UniversumGraph";
import type { GraphInsights } from "./GraphInsights";
import { deleteGraphWorkspace, loadGraphWorkspaces, saveGraphWorkspace, type GraphWorkspace } from "./GraphWorkspaceService";

type LabTab = "signals" | "bridges" | "views";

type Props = {
  insights: GraphInsights;
  style: GraphStil;
  palette: GraphPalette;
  motion: number;
  focusDepth: number;
  hiddenRelations: Set<UniKante["art"]>;
  onFocusNode: (node: UniKnoten) => void;
  onApplyWorkspace: (workspace: GraphWorkspace) => void;
};

const PRESETS: GraphWorkspace[] = [
  { id: "preset-focus", name: "Deep Focus", style: "neuronal", palette: "mono", motion: .4, focusDepth: 1, hiddenRelations: ["struktur"], createdAt: "" },
  { id: "preset-discovery", name: "Discovery", style: "galaxy", palette: "cluster", motion: 1.8, focusDepth: 3, hiddenRelations: [], createdAt: "" },
  { id: "preset-architecture", name: "Architecture", style: "baum", palette: "standard", motion: .4, focusDepth: 2, hiddenRelations: ["tag"], createdAt: "" },
];

export function SynapseLab({
  insights,
  style,
  palette,
  motion,
  focusDepth,
  hiddenRelations,
  onFocusNode,
  onApplyWorkspace,
}: Props) {
  const [tab, setTab] = useState<LabTab>("signals");
  const [workspaces, setWorkspaces] = useState(loadGraphWorkspaces);

  const saveCurrent = () => {
    setWorkspaces(saveGraphWorkspace({
      name: `Ansicht ${workspaces.length + 1}`,
      style,
      palette,
      motion,
      focusDepth,
      hiddenRelations: [...hiddenRelations],
    }));
  };

  return (
    <section className="synapse-lab" aria-label="Synapse Lab">
      <header className="synapse-lab-head">
        <div>
          <span className="brain-kicker">SYNAPSE LAB</span>
          <h2>Verstehen, bevor du erweiterst</h2>
        </div>
        <nav aria-label="Synapse Lab Ansichten">
          <button className={tab === "signals" ? "active" : ""} onClick={() => setTab("signals")}>Signale</button>
          <button className={tab === "bridges" ? "active" : ""} onClick={() => setTab("bridges")}>Brücken</button>
          <button className={tab === "views" ? "active" : ""} onClick={() => setTab("views")}>Ansichten</button>
        </nav>
      </header>

      {tab === "signals" && (
        <div className="synapse-grid">
          <article className="synapse-radar">
            <div className="synapse-radar-core"><strong>{100 - insights.fragmentation}</strong><small>Kohärenz</small></div>
            <span className="synapse-ring synapse-ring-one" />
            <span className="synapse-ring synapse-ring-two" />
            <i className="synapse-scan" />
          </article>
          <article className="synapse-stat-stack">
            <SignalStat value={insights.components} label="Wissensinseln" detail="ohne System-Verbindungen" />
            <SignalStat value={insights.largestComponent} label="Größtes Cluster" detail="zusammenhängende Knoten" />
            <SignalStat value={`${insights.fragmentation}%`} label="Fragmentierung" detail="außerhalb des Hauptclusters" />
          </article>
          <article className="synapse-list">
            <header><span>Kritische Brückenknoten</span><small>{insights.articulationNodes.length}</small></header>
            {insights.articulationNodes.length ? insights.articulationNodes.map((node) => (
              <button key={node.id} onClick={() => onFocusNode(node)}>
                <i style={{ background: node.farbe }} /><span><b>{node.titel}</b><small>Hält Wissensbereiche zusammen</small></span><em>{node.grad}</em>
              </button>
            )) : <p>Aktuell gibt es keinen einzelnen kritischen Knoten.</p>}
          </article>
          <article className="synapse-list">
            <header><span>Letzte Signale</span><small>{insights.recentNodes.length}</small></header>
            {insights.recentNodes.length ? insights.recentNodes.map((node) => (
              <button key={node.id} onClick={() => onFocusNode(node)}>
                <i style={{ background: node.farbe }} /><span><b>{node.titel}</b><small>{new Date(node.zeit!).toLocaleDateString("de-CH")}</small></span><em>→</em>
              </button>
            )) : <p>Notizen mit Zeitstempel erscheinen hier.</p>}
          </article>
        </div>
      )}

      {tab === "bridges" && (
        <div className="bridge-grid">
          {insights.bridgeSuggestions.length ? insights.bridgeSuggestions.map((bridge) => (
            <article key={bridge.id}>
              <div className="bridge-visual">
                <i style={{ background: bridge.from.color }} /><span><em /></span><i style={{ background: bridge.to.color }} />
              </div>
              <div className="bridge-title"><b>{bridge.from.title}</b><span>↔</span><b>{bridge.to.title}</b></div>
              <p>{bridge.label}</p>
              <div className="bridge-meter" role="progressbar" aria-valuenow={Math.round(bridge.strength)} aria-valuemin={0} aria-valuemax={100} aria-label="Brücken-Stärke"><i style={{ width: `${bridge.strength}%` }} /></div>
              <small>{bridge.strength}% Verbindungspotenzial</small>
            </article>
          )) : <div className="synapse-empty">Sobald mehrere Spaces Daten enthalten, erkennt RED hier neue Brücken.</div>}
        </div>
      )}

      {tab === "views" && (
        <div className="workspace-layout">
          <div className="workspace-presets">
            <span className="brain-control-label">RED Presets</span>
            {PRESETS.map((preset) => <WorkspaceButton key={preset.id} workspace={preset} onApply={onApplyWorkspace} />)}
          </div>
          <div className="workspace-saved">
            <div className="workspace-title"><span className="brain-control-label">Meine Ansichten</span><button onClick={saveCurrent}>Aktuelle Ansicht merken</button></div>
            {workspaces.length ? workspaces.map((workspace) => (
              <div className="workspace-row" key={workspace.id}>
                <WorkspaceButton workspace={workspace} onApply={onApplyWorkspace} />
                <button className="workspace-delete" aria-label={`${workspace.name} löschen`} title={`${workspace.name} löschen`} onClick={() => setWorkspaces(deleteGraphWorkspace(workspace.id))}>×</button>
              </div>
            )) : <p className="synapse-empty">Noch keine persönliche Ansicht gespeichert.</p>}
          </div>
        </div>
      )}
    </section>
  );
}

function SignalStat({ value, label, detail }: { value: number | string; label: string; detail: string }) {
  return <div><strong>{value}</strong><span>{label}</span><small>{detail}</small></div>;
}

function WorkspaceButton({ workspace, onApply }: { workspace: GraphWorkspace; onApply: (workspace: GraphWorkspace) => void }) {
  return (
    <button className="workspace-button" onClick={() => onApply(workspace)}>
      <span><b>{workspace.name}</b><small>{workspace.style} · {workspace.palette}</small></span>
      <em>{workspace.focusDepth}E</em>
    </button>
  );
}
