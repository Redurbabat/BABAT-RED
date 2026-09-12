import type { UniKante, UniKnoten } from "./UniversumGraph";
import { graphHealthLabel, RELATION_LABEL, type GraphInsights } from "./GraphInsights";

type Props = {
  insights: GraphInsights;
  hiddenRelations: Set<UniKante["art"]>;
  focusDepth: number;
  onToggleRelation: (relation: UniKante["art"]) => void;
  onFocusDepth: (depth: number) => void;
  onFocusNode: (node: UniKnoten) => void;
  onOpenMaintenance: () => void;
};

const RELATIONS: UniKante["art"][] = ["struktur", "link", "tag"];

export function BrainGraphCockpit({
  insights,
  hiddenRelations,
  focusDepth,
  onToggleRelation,
  onFocusDepth,
  onFocusNode,
  onOpenMaintenance,
}: Props) {
  return (
    <section className="brain-cockpit" aria-label="Brain Graph Cockpit">
      <div className="brain-cockpit-head">
        <div>
          <span className="brain-kicker">BRAIN SIGNAL</span>
          <h2>Dein Wissensnetz in Echtzeit</h2>
        </div>
        <div className={`brain-health brain-health-${insights.health}`}>
          <span className="brain-health-ring" style={{ "--score": `${insights.score * 3.6}deg` } as React.CSSProperties}>
            <strong>{insights.score}</strong>
          </span>
          <span><small>Netz-Zustand</small>{graphHealthLabel(insights.health)}</span>
        </div>
      </div>

      <div className="brain-metric-grid">
        <Metric value={insights.averageDegree.toFixed(1)} label="Verbindungen je Knoten" detail="Durchschnitt" />
        <Metric value={`${insights.crossSpaceShare.toFixed(0)}%`} label="Space-Verbindungen" detail={`${insights.crossSpace} direkte Brücken`} />
        <Metric value={String(insights.orphans)} label="Isolierte Notizen" detail={insights.orphans ? "Verknüpfung sinnvoll" : "Alles verbunden"} warning={insights.orphans > 0} />
        <Metric value={`${insights.density.toFixed(1)}%`} label="Netzdichte" detail={`${insights.edgeMix.link + insights.edgeMix.tag} Wissensfasern`} />
      </div>

      <div className="brain-cockpit-body">
        <div className="brain-control-block">
          <span className="brain-control-label">Verbindungsebenen</span>
          <div className="brain-segments" role="group" aria-label="Verbindungsebenen filtern">
            {RELATIONS.map((relation) => (
              <button key={relation} className={!hiddenRelations.has(relation) ? "active" : ""}
                aria-pressed={!hiddenRelations.has(relation)} onClick={() => onToggleRelation(relation)}>
                <i data-relation={relation} />{RELATION_LABEL[relation]} <small>{insights.edgeMix[relation]}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="brain-control-block">
          <span className="brain-control-label">Fokus-Radius</span>
          <div className="brain-segments" role="group" aria-label="Fokus-Radius wählen">
            {[1, 2, 3].map((depth) => (
              <button key={depth} className={focusDepth === depth ? "active" : ""}
                aria-pressed={focusDepth === depth} onClick={() => onFocusDepth(depth)}>
                {depth} {depth === 1 ? "Ebene" : "Ebenen"}
              </button>
            ))}
          </div>
        </div>

        <div className="brain-insight-list">
          <span className="brain-control-label">Nächste Hebel</span>
          {insights.opportunities.map((item, index) => <p key={item}><b>0{index + 1}</b>{item}</p>)}
          <button className="brain-text-action" onClick={onOpenMaintenance}>Graph-Pflege öffnen →</button>
        </div>

        <div className="brain-topology-list">
          <span className="brain-control-label">Stärkste Signale</span>
          {insights.topNodes.map((node, index) => (
            <button key={node.id} onClick={() => onFocusNode(node)}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <i style={{ background: node.farbe }} />
              <b>{node.titel}</b>
              <small>{node.grad}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="brain-cluster-strip" aria-label="Space-Verteilung">
        {insights.hubs.map((hub) => (
          <div key={hub.id} style={{ "--hub-color": hub.color, "--hub-share": `${Math.max(4, hub.share)}%` } as React.CSSProperties}>
            <span><b>{hub.title}</b><small>{hub.nodes} Knoten · {hub.connections} Fasern</small></span>
            <i><em /></i>
          </div>
        ))}
      </div>
    </section>
  );
}

function Metric({ value, label, detail, warning = false }: { value: string; label: string; detail: string; warning?: boolean }) {
  return (
    <div className={`brain-metric${warning ? " warning" : ""}`}>
      <strong>{value}</strong>
      <span>{label}</span>
      <small>{detail}</small>
    </div>
  );
}
