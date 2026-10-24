import type React from "react";
import { useMemo, useState } from "react";
import { ArrowUpRight, Bot, BrainCircuit, MessageSquare, Network, ShieldCheck } from "lucide-react";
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
import { RedPage, RedPageGrid, RedPageMetric, RedPageSection } from "../../../components/standard/RedPage";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import "./CouncilPremium.css";

export function CouncilOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const findings = useMemo(() => teamBefund(db), [db]);
  const urgent = AGENTS.filter((agent) => findings[agent.id]?.dringlich);
  const analyzed = Object.values(findings).filter(Boolean).length;
  const [spatial, setSpatial] = useState(false);

  if (!spatial) return (
    <div className="red-ai-calm">
      <RedPage variant="overview" appearance="premium" kicker="KI & JARVIS" title="Dein KI-Team"
        lead="Agenten, Empfehlungen und Freigaben in einem übersichtlichen Arbeitsbereich."
        actions={<button type="button" className="red-ai-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht</button>}>
        <RedPageSection title="Agenten im Überblick">
          <RedPageGrid min="180px">
            <RedPageMetric label="Spezialisierte Agenten" value={String(AGENTS.length)} hint="Lokal konfiguriert" onClick={() => onNavigate("redai")} />
            <RedPageMetric label="Aufmerksamkeit" value={String(urgent.length)}
              hint={urgent.length ? "Signale prüfen" : "Keine dringenden Hinweise"} onClick={() => onNavigate("rat")} />
            <RedPageMetric label="Council-Befunde" value={String(analyzed)} hint="Aktuelle Analysen" onClick={() => onNavigate("redmax")} />
          </RedPageGrid>
        </RedPageSection>
        <nav className="red-ai-shortcuts" aria-label="KI-Arbeitsbereiche">
          {([
            { tab: "redai" as const, label: "RED AI", detail: "Mit Agenten arbeiten", Icon: MessageSquare },
            { tab: "rat" as const, label: "RED Rat", detail: "Perspektiven vergleichen", Icon: Network },
            { tab: "redmax" as const, label: "RED MAX", detail: "Forschung und Analysen", Icon: BrainCircuit },
            { tab: "conductor" as const, label: "Conductor", detail: "Agenten koordinieren", Icon: Bot },
            { tab: "trust" as const, label: "Trust", detail: "Freigaben und Transparenz", Icon: ShieldCheck },
          ]).map(({ tab, label, detail, Icon }) => (
            <button type="button" key={tab} onClick={() => onNavigate(tab)}>
              <Icon size={21} aria-hidden="true" />
              <span><strong>{label}</strong><small>{detail}</small></span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </nav>
        <RedPageSection title="Dein Briefing">
          <CeoBriefingCard onNavigate={(tab) => onNavigate(tab as TabId)} />
        </RedPageSection>
        {urgent.length > 0 && (
          <RedPageSection title="Braucht Aufmerksamkeit">
            <div className="red-ai-attention" role="list" aria-label="Dringende Agentenhinweise">
              {urgent.map((agent) => (
                <button type="button" role="listitem" key={agent.id}
                  onClick={() => onNavigate((findings[agent.id]?.bereich || "redai") as TabId)}>
                  <span className="red-ai-attention-symbol" aria-hidden="true">{agent.emoji}</span>
                  <span><strong>{agent.name}</strong><small>{findings[agent.id]?.text}</small></span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              ))}
            </div>
          </RedPageSection>
        )}
        <RedDisclosure title="Agenten konfigurieren" hint="Persönliche Rollen und Einstellungen">
          <AgentenAnpassen showToast={() => {}} />
        </RedDisclosure>
        <RedDisclosure title="Vollständige Council-Ansicht" hint="Räumliche Übersicht und alle Agenten-Gruppen">
          <button type="button" className="red-ai-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht öffnen</button>
        </RedDisclosure>
      </RedPage>
    </div>
  );

  return (
    <div className="red-ai-spatial">
    <button type="button" className="red-ai-spatial-toggle" onClick={() => setSpatial(false)}>Zur KI-Übersicht</button>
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
    </div>
  );
}
