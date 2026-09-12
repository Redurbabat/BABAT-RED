import type React from "react";
import { useMemo } from "react";
import { Bot, BrainCircuit, MessageSquare, Network, ShieldCheck } from "lucide-react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AGENTS, gruppiereAgenten } from "../agenten/data/agents";
import { leseAgenten } from "../agenten/services/AgentConfigService";
import { teamBefund } from "../agenten/services/TeamAnalyse";
import { AgentenAnpassen } from "../agenten/components/AgentenAnpassen";
import { CeoBriefingCard } from "../../brain/nexus/components/CeoBriefingCard";
import { KlappGruppe } from "../../../components/standard/KlappGruppe";
import { TiltCard } from "../../../components/wow/TiltCard";
import { WowOverview } from "../../../components/wow/WowOverview";

export function CouncilOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const findings = useMemo(() => teamBefund(db), [db]);
  const urgent = AGENTS.filter((agent) => findings[agent.id]?.dringlich);
  const analyzed = Object.values(findings).filter(Boolean).length;

  return (
    <WowOverview
      eyebrow="RED COUNCIL"
      title="Agenten koordinieren"
      subtitle={`${AGENTS.length} spezialisierte RED-Agenten koordinieren Empfehlungen, Risiken und nächste Schritte über alle Spaces.`}
      accent="#df3a3a"
      domainId="ai"
      statusText={urgent.length ? `${urgent.length} Signale brauchen Aufmerksamkeit` : "Council nominal"}
      onNavigate={(tab) => onNavigate(tab as TabId)}
      actions={[
        { label: "Agenten öffnen", tab: "redai", primary: true, icon: MessageSquare },
        { label: "RED Rat", tab: "rat", icon: Network },
        { label: "RED MAX", tab: "redmax", icon: BrainCircuit },
      ]}
      stats={[
        { label: "Agenten", value: `${AGENTS.length}`, detail: "spezialisierte Rollen", accent: "#8fa5ae", icon: Bot, tab: "redai" },
        { label: "Aufmerksamkeit", value: `${urgent.length}`, detail: urgent.length ? "heute priorisieren" : "keine kritischen Signale", accent: urgent.length ? "#b5675f" : "#34d399", icon: ShieldCheck, tab: "rat" },
        { label: "Analysen", value: `${analyzed}`, detail: "aktuelle Council-Befunde", accent: "#c4a46b", icon: Network, tab: "redmax" },
      ]}
      modules={[
        { label: "RED AI", detail: "Mit spezialisierten Agenten arbeiten", tab: "redai", accent: "#8fa5ae", icon: MessageSquare },
        { label: "RED Rat", detail: "Mehrere Perspektiven abgleichen", tab: "rat", accent: "#e0404d", icon: Network },
        { label: "RED MAX", detail: "Forschung und autonome Arbeit", tab: "redmax", accent: "#e0404d", icon: BrainCircuit },
        { label: "Conductor", detail: "Agenten und Aufgaben koordinieren", tab: "conductor", accent: "#fbbf24", icon: Bot },
        { label: "Trust", detail: "Freigaben und Nachvollziehbarkeit", tab: "trust", accent: "#34d399", icon: ShieldCheck },
      ]}
    >
      <div style={{ marginTop: 20 }}>
        <CeoBriefingCard onNavigate={(tab) => onNavigate(tab as TabId)} />
      </div>

      {urgent.length > 0 && (
        <TiltCard intensity={6} glow={false} style={{ marginTop: 16 }}>
          <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>⚠️ Braucht heute Aufmerksamkeit</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {urgent.map((agent) => (
              <button key={agent.id} className="wow-row tappable" style={{ borderRadius: 12, border: "1px solid var(--wow-stroke)" }}
                onClick={() => onNavigate((findings[agent.id]?.bereich || "redai") as TabId)}>
                <span className="wow-row-ico">{agent.emoji}</span>
                <span className="wow-row-text"><strong>{agent.name}</strong><small>{findings[agent.id]?.text}</small></span>
                <span className="wow-chevron">›</span>
              </button>
            ))}
          </div>
        </TiltCard>
      )}

      <h3 className="wow-section-title" style={{ marginTop: 24 }}>
        🛰 Dein Team · {AGENTS.length} Agenten
        {urgent.length > 0 && <small style={{ fontWeight: 500, opacity: 0.6 }}> · {urgent.length} oben unter „Aufmerksamkeit“</small>}
      </h3>
      <div className="wow-scene">
        {gruppiereAgenten(leseAgenten(db).filter((agent) => !findings[agent.id]?.dringlich)).map(({ gruppe, mitglieder }) => (
          <KlappGruppe
            key={gruppe.id}
            id={`council.${gruppe.id}`}
            titel={gruppe.titel}
            sichtbar={gruppe.sichtbar}
            weitereLabel="Agenten"
            rasterKlasse="wow-grid cols-3"
            kinder={mitglieder.map((agent) => {
              const finding = findings[agent.id];
              return (
                <TiltCard
                  key={agent.id}
                  className="wow-stat"
                  style={{ ["--wow-card-accent" as string]: finding?.dringlich ? "#b5675f" : agent.farbe } as React.CSSProperties}
                  onClick={() => onNavigate("redai")}
                >
                  <span className="wow-stat-spark" aria-hidden="true">{agent.emoji}</span>
                  <span className="wow-stat-label" style={{ color: finding?.dringlich ? "var(--red-ink-schlecht)" : agent.farbe }}>
                    {finding?.dringlich ? "⚠️ " : ""}{agent.name}
                  </span>
                  <span className="wow-stat-detail" style={{ marginTop: 6 }}>{finding ? finding.text : `${agent.rolle.split(".")[0]}.`}</span>
                </TiltCard>
              );
            })}
          />
        ))}
      </div>

      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🎨 Agenten anpassen</h3>
      <AgentenAnpassen showToast={() => {}} />
    </WowOverview>
  );
}
