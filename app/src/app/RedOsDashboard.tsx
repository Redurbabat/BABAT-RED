import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { AGENTS, gruppiereAgenten } from "../apps/ai/agenten/data/agents";
import { leseAgenten } from "../apps/ai/agenten/services/AgentConfigService";
import { KlappGruppe } from "../components/standard/KlappGruppe";
import { AgentenAnpassen } from "../apps/ai/agenten/components/AgentenAnpassen";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { gradeColor } from "../apps/learning/schule/services/SchuleService";
import { computeHome, greeting, timeline } from "../apps/home/home/services/HomeService";
import { statistik as elektrikerStatistik, elDB } from "../apps/learning/elektriker/services/ElektrikerService";
import { fsrsFaellige } from "../apps/learning/recall/services/FsrsService";
import { LernHeatmap } from "../apps/learning/lernen/components/LernHeatmap";
import { SchnellAusgabe } from "../apps/finance/finanzen/components/SchnellAusgabe";
import { FinanzMonatsChart } from "../apps/finance/finanzen/components/FinanzMonatsChart";
import { MotionCard } from "../components/motion/MotionShell";
import { RedButton, RedPanel } from "../components/red-os/RedOsUi";
import { berechneLifeScore } from "../apps/home/lifescore/services/LifeScoreService";
import { verbindungen } from "../apps/brain/nexus/services/NexusService";
import { CeoBriefingCard } from "../apps/brain/nexus/components/CeoBriefingCard";
import { teamBefund } from "../apps/ai/agenten/services/TeamAnalyse";
import { TiltCard } from "../components/wow/TiltCard";
import { WowOverview } from "../components/wow/WowOverview";
import { HelpTerm } from "../shared/ui";
import {
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
  CircleDollarSign,
  GraduationCap,
  Landmark,
  MessageSquare,
  Network,
  NotebookTabs,
  RefreshCw,
  Route,
  ShieldCheck,
  Target,
  Trophy,
  WalletCards,
  Zap,
} from "lucide-react";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";

type DashboardProps = {
  onNavigate: (tab: TabId) => void;
  onSpace: (space: SpaceId) => void;
};

type WidgetId = "briefing" | "insights" | "status" | "goals" | "tasks" | "timeline" | "spaces";

const WIDGET_KEY = "redOs.dashboardWidgets";
const FAVORITES_KEY = "redOs.favoriteSpaces";
const DEFAULT_WIDGETS: WidgetId[] = ["briefing", "insights", "status", "goals", "tasks", "timeline", "spaces"];
const DEFAULT_FAVORITES: SpaceId[] = ["learning", "finance", "knowledge", "council"];

function readList<T extends string>(key: string, fallback: T[]): T[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(parsed) && parsed.length ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function RedOsDashboard({ onNavigate, onSpace }: DashboardProps) {
  const [db] = useDB();
  const [visibleWidgets, setVisibleWidgets] = useState<WidgetId[]>(() => readList(WIDGET_KEY, DEFAULT_WIDGETS));
  const [favoriteSpaces, setFavoriteSpaces] = useState<SpaceId[]>(() => readList(FAVORITES_KEY, DEFAULT_FAVORITES));
  const home = computeHome(db);
  const today = iso(new Date());
  const days = timeline(db).slice(0, 3);
  const avg = home.avgNote;

  const lifeScore = berechneLifeScore(db);
  const statusCards = [
    {
      label: "Life Score",
      value: lifeScore.score !== null ? `${lifeScore.score}/100` : "Noch offen",
      detail: lifeScore.score !== null ? `${lifeScore.stufe.ico} ${lifeScore.stufe.label}` : "Daten erfassen füllt den Score",
      accent: lifeScore.stufe.farbe,
      tab: "statistik" as TabId,
    },
    {
      label: "Schule Fortschritt",
      value: avg ? avg.toFixed(2) : "Noch offen",
      detail: avg ? "Aktueller Notenschnitt" : "Fächer und Noten erfassen",
      accent: avg ? gradeColor(avg) : "#8fa5ae",
      tab: "learning" as TabId,
    },
    {
      label: "Finance Überblick",
      value: `${home.monat.bilanz >= 0 ? "+" : ""}${home.monat.bilanz.toFixed(0)} CHF`,
      detail: "Monatsbilanz",
      accent: home.monat.bilanz >= 0 ? "#34d399" : "#e5534b",
      tab: "finance" as TabId,
    },
    {
      label: "Knowledge Updates",
      value: `${db.redOs?.notizen?.length ?? 0}`,
      detail: "Notizen im Brain",
      accent: "#e0404d",
      tab: "knowledge" as TabId,
    },
    {
      label: "RED Council Status",
      value: `${AGENTS.length}`,
      detail: "Agenten bereit",
      accent: "#e0404d",
      tab: "council" as TabId,
    },
  ];

  useEffect(() => {
    localStorage.setItem(WIDGET_KEY, JSON.stringify(visibleWidgets));
  }, [visibleWidgets]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteSpaces));
  }, [favoriteSpaces]);

  const toggleWidget = (widget: WidgetId) => {
    setVisibleWidgets((current) =>
      current.includes(widget) ? current.filter((item) => item !== widget) : [...current, widget]
    );
  };

  const toggleFavorite = (space: SpaceId) => {
    setFavoriteSpaces((current) =>
      current.includes(space) ? current.filter((item) => item !== space) : [...current, space]
    );
  };

  const favoriteSpaceCards = SPACES.filter((space) => favoriteSpaces.includes(space.id));

  return (
    <div className="red-dashboard">
      <section className="red-hero">
        <div>
          <p className="red-kicker">RED OS · {fmtDate(today)}</p>
          <h1>{greeting()}, {db.profil.name || "RED Operator"}</h1>
        </div>
      </section>

      <RedPanel eyebrow="Dashboard Control" title="Widgets & Favoriten">
        <div className="red-dashboard-controls">
          {(["briefing", "insights", "status", "goals", "tasks", "timeline", "spaces"] as WidgetId[]).map((widget) => (
            <button
              key={widget}
              className={visibleWidgets.includes(widget) ? "active" : ""}
              onClick={() => toggleWidget(widget)}
            >
              {widget === "briefing" ? "Briefing" : widget === "insights" ? "Zusammenhänge" : widget === "status" ? "Status" : widget === "goals" ? "Ziele" : widget === "tasks" ? "Aufgaben" : widget === "timeline" ? "Timeline" : "Spaces"}
            </button>
          ))}
        </div>
      </RedPanel>

      {visibleWidgets.includes("briefing") && <BriefingWidget onNavigate={onNavigate} />}

      {visibleWidgets.includes("insights") && <InsightsWidget onNavigate={onNavigate} />}

      {visibleWidgets.includes("status") && <section className="red-grid red-grid-four">
        {statusCards.map((card) => (
          <MotionCard key={card.label} className="red-stat-card" onClick={() => onNavigate(card.tab)}>
            <span style={{ color: card.accent }}>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.detail}</small>
          </MotionCard>
        ))}
      </section>}

      <section className="red-grid red-grid-main">
        {visibleWidgets.includes("goals") && <TagesZieleWidget />}

        {visibleWidgets.includes("tasks") && <RedPanel eyebrow="Aktuelle Aufgaben">
          {home.hausaufgaben.slice(0, 4).length ? (
            home.hausaufgaben.slice(0, 4).map((task) => (
              <button key={task.id} className="red-list-row" onClick={() => onNavigate("schule")}>
                <span>{task.fachName}</span>
                <strong>{task.titel}</strong>
              </button>
            ))
          ) : (
            <p className="red-muted">Keine offenen Hausaufgaben im Dashboard.</p>
          )}
        </RedPanel>}

        {visibleWidgets.includes("timeline") && <RedPanel eyebrow="Nächste 7 Tage">
          {days.length ? (
            days.map((day) => (
              <div key={day.date} className="red-timeline-day">
                <span>{fmtDate(day.date)}</span>
                {day.items.slice(0, 2).map((item, index) => (
                  <button key={`${item.text}-${index}`} onClick={() => onNavigate(item.tab as TabId)}>
                    {item.icon} {item.text}
                  </button>
                ))}
              </div>
            ))
          ) : (
            <p className="red-muted">Keine Termine in den nächsten Tagen.</p>
          )}
        </RedPanel>}
      </section>

      {visibleWidgets.includes("spaces") && <section>
        <div className="red-section-heading">
          <span>Favorite Spaces</span>
          <strong>Schnellzugriff</strong>
        </div>
        <div className="red-space-card-grid compact">
          {favoriteSpaceCards.map((space) => (
            <button
              key={space.id}
              className="red-space-card favorite"
              style={{ "--space-accent": space.accent } as React.CSSProperties}
              onClick={() => onSpace(space.id)}
            >
              <span>{space.icon}</span>
              <strong>{space.label}</strong>
              <small>{space.tone}</small>
            </button>
          ))}
        </div>
        <div className="red-section-heading">
          <span>All Spaces</span>
          <strong>Space Library</strong>
        </div>
        <div className="red-space-card-grid">
          {SPACES.map((space) => (
            <button
              key={space.id}
              className={`red-space-card${favoriteSpaces.includes(space.id) ? " pinned" : ""}`}
              style={{ "--space-accent": space.accent } as React.CSSProperties}
              onClick={(event) => {
                if ((event.target as HTMLElement).closest(".red-favorite-toggle")) return;
                onSpace(space.id);
              }}
            >
              <span>{space.icon}</span>
              <strong>{space.label}</strong>
              <small>{space.summary}</small>
              <span
                className="red-favorite-toggle"
                onClick={() => toggleFavorite(space.id)}
                aria-hidden="true"
              >
                {favoriteSpaces.includes(space.id) ? "★" : "☆"}
              </span>
            </button>
          ))}
        </div>
      </section>}
    </div>
  );
}

/* ===== Heutige Ziele: echte, editierbare Tagesziele (pro Tag, lokal) ===== */
type TagesZiel = { text: string; done: boolean };

const TAGESZIELE_KEY = "redOs.tagesZiele";

function leseTagesZiele(datum: string): TagesZiel[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(TAGESZIELE_KEY) || "null");
    if (parsed && parsed.datum === datum && Array.isArray(parsed.ziele)) return parsed.ziele;
  } catch { /* defekter Eintrag → leer starten */ }
  return [];
}

function TagesZieleWidget() {
  const heute = iso(new Date());
  const [ziele, setZiele] = useState<TagesZiel[]>(() => leseTagesZiele(heute));
  const [entwurf, setEntwurf] = useState("");

  useEffect(() => {
    localStorage.setItem(TAGESZIELE_KEY, JSON.stringify({ datum: heute, ziele }));
  }, [heute, ziele]);

  const hinzufuegen = () => {
    const text = entwurf.trim();
    if (!text) return;
    setZiele((current) => [...current, { text, done: false }]);
    setEntwurf("");
  };

  return (
    <RedPanel eyebrow="Heutige Ziele">
      <div className="red-goal-list">
        {ziele.map((ziel, index) => (
          <div key={`${ziel.text}-${index}`} style={ziel.done ? { opacity: 0.55 } : undefined}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <p
              style={{ cursor: "pointer", textDecoration: ziel.done ? "line-through" : "none", flex: 1 }}
              onClick={() => setZiele((current) => current.map((z, i) => (i === index ? { ...z, done: !z.done } : z)))}
            >
              {ziel.text}
            </p>
            <button
              aria-label={`Ziel entfernen: ${ziel.text}`}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", opacity: 0.6 }}
              onClick={() => setZiele((current) => current.filter((_, i) => i !== index))}
            >
              ×
            </button>
          </div>
        ))}
        {!ziele.length && <p className="red-muted">Noch keine Ziele für heute. Trag dir 1–3 kleine Ziele ein.</p>}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input
          value={entwurf}
          onChange={(event) => setEntwurf(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && hinzufuegen()}
          placeholder="Neues Tagesziel…"
          style={{ flex: 1 }}
        />
        <RedButton onClick={hinzufuegen}>+</RedButton>
      </div>
    </RedPanel>
  );
}

/* ===== RED Nexus Widgets (Briefing + Zusammenhänge) =====
 * Das CEO-Briefing lebt als gemeinsame Karte in apps/brain/nexus/components/
 * (Master-Plan R1) und wird hier UND im Council-Space verwendet. */
function BriefingWidget({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  return <CeoBriefingCard onNavigate={(tab) => onNavigate(tab as TabId)} />;
}

function InsightsWidget({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const verb = verbindungen(db);
  if (!verb.length) return null;
  return (
    <RedPanel eyebrow="Zusammenhänge" title="Was heute zusammenhängt">
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {verb.map((v, i) => (
          <button
            key={i}
            className="red-list-row"
            onClick={() => onNavigate(v.tab as TabId)}
            style={v.dringlich ? { borderColor: "#e5534b" } : undefined}
          >
            <span>{v.icon}</span>
            <strong style={v.dringlich ? { color: "#e5534b" } : undefined}>{v.text}</strong>
          </button>
        ))}
      </div>
    </RedPanel>
  );
}

export function LearningOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const electric = elektrikerStatistik(elDB(db));
  const avg = computeHome(db).avgNote;
  // 🃏 „Karten in 2 Taps" (Phase 4): Tap 1 = Learning, Tap 2 = Jetzt üben →
  // RED Recall zeigt die erste fällige Karte sofort (kein Start-Bildschirm).
  const faellig = fsrsFaellige(db.flashcards || []).length;
  return (
    <WowOverview
      eyebrow="LERNBEREICH"
      title="Heute lernen"
      subtitle="Alle Fächer Richtung Note 6 — Schule, Elektrotechnik und dein Lernplan an einem Ort."
      accent="#62b6cb"
      domainId="learning"
      statusText={`${faellig} Karten heute fällig`}
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: faellig > 0 ? `Jetzt üben · ${faellig} fällig` : "Jetzt üben", tab: "recall", primary: true, icon: RefreshCw },
        { label: "Fächer öffnen", tab: "schule" },
        { label: "Elektrotechnik", tab: "elektriker", icon: Zap },
      ]}
      stats={[
        { label: "Notenziel 6", value: avg ? `${avg.toFixed(2)} / 6` : "Start", detail: "Alle Fächer Richtung 6", accent: "#f59f00", icon: GraduationCap, tab: "schule" },
        { label: "Elektrotechnik", value: `${electric.themenGelernt}/${electric.themenGesamt}`, detail: "Themen gelernt", accent: "#3fb950", icon: Zap, tab: "elektriker" },
        { label: "XP / Streak", value: `${db.elektriker?.xp ?? 0} XP`, detail: `${db.elektriker?.streak ?? 0} Tage Streak`, accent: "#8fa5ae", icon: Trophy, tab: "lernen" },
      ]}
      modules={[
        { label: "Heute", detail: "Fällige Karten und Tagesplan", tab: "lernheute", accent: "#8fa5ae", icon: Target },
        { label: "Schule", detail: "Fächer, Noten und Prüfungen", tab: "schule", accent: "#f59f00", icon: GraduationCap },
        { label: "Elektrotechnik", detail: "Formeln, Normen und Simulation", tab: "elektriker", accent: "#3fb950", icon: Zap },
        { label: "RED Recall", detail: <>Wiederholen mit <HelpTerm term="FSRS" explanation="Ein Lernalgorithmus, der Wiederholungen zum passenden Zeitpunkt plant." /></>, tab: "recall", accent: "#e0404d", icon: RefreshCw },
        { label: "Lernpfad", detail: "Nächster sinnvoller Schritt", tab: "path", accent: "#f2a7ab", icon: Route },
        { label: "KI-Tutor", detail: "Erklären, prüfen, verbessern", tab: "tutor", accent: "#8fa5ae", icon: BrainCircuit },
      ]}
    >
      <LernHeatmap db={db} />
    </WowOverview>
  );
}

export function FinanceOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const home = computeHome(db);
  const income = db.finanzen.eintraege.filter((e) => e.typ === "ein").reduce((sum, e) => sum + e.betrag, 0);
  const expenses = db.finanzen.eintraege.filter((e) => e.typ === "aus").reduce((sum, e) => sum + e.betrag, 0);
  return (
    <WowOverview
      eyebrow="FINANZEN"
      title="Finanzen steuern"
      subtitle="Monatsbilanz, Budgets und Investment-Entscheidungen in einem ruhigen, lokalen Finanzsystem."
      accent="#6fa999"
      domainId="finance"
      statusText="Finanzdaten lokal verbunden"
      onNavigate={(tab) => onNavigate(tab as TabId)}
      actions={[
        { label: "Finance öffnen", tab: "finanzen", primary: true, icon: WalletCards },
        { label: "Invest AI", tab: "investai", icon: ChartNoAxesCombined },
        { label: "Budget prüfen", tab: "budget", icon: CircleDollarSign },
      ]}
      stats={[
        { label: "Bilanz", value: `${home.monat.bilanz.toFixed(0)} CHF`, detail: "Aktueller Monat", accent: home.monat.bilanz >= 0 ? "#34d399" : "#e5534b", icon: Landmark, tab: "finanzen" },
        { label: "Einnahmen", value: `${income.toFixed(0)} CHF`, detail: "Erfasste Einnahmen", accent: "#8fa5ae", icon: ChartNoAxesCombined, tab: "finanzen" },
        { label: "Ausgaben", value: `${expenses.toFixed(0)} CHF`, detail: "Erfasste Ausgaben", accent: "#fbbf24", icon: CircleDollarSign, tab: "finanzen" },
      ]}
      modules={[
        { label: "Finanzen", detail: "Konten, Cashflow und Buchungen", tab: "finanzen", accent: "#34d399", icon: WalletCards },
        { label: "Budget", detail: "Limits und Monatsplanung", tab: "budget", accent: "#fbbf24", icon: CircleDollarSign },
        { label: "Invest AI", detail: "Portfolio und Szenarien", tab: "investai", accent: "#8fa5ae", icon: ChartNoAxesCombined },
        { label: "Trading Journal", detail: "Entscheidungen nachvollziehen", tab: "tradingjournal", accent: "#f2a7ab", icon: NotebookTabs },
      ]}
    >
      <SchnellAusgabe />
      <FinanzMonatsChart db={db} />
    </WowOverview>
  );
}

export function CouncilOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const befunde = useMemo(() => teamBefund(db), [db]);
  const dringend = AGENTS.filter((a) => befunde[a.id]?.dringlich);
  const analysiert = Object.values(befunde).filter(Boolean).length;

  return (
    <WowOverview
      eyebrow="RED COUNCIL"
      title="Agenten koordinieren"
      subtitle={`${AGENTS.length} spezialisierte RED-Agenten koordinieren Empfehlungen, Risiken und nächste Schritte über alle Spaces.`}
      accent="#df3a3a"
      domainId="ai"
      statusText={dringend.length ? `${dringend.length} Signale brauchen Aufmerksamkeit` : "Council nominal"}
      onNavigate={(tab) => onNavigate(tab as TabId)}
      actions={[
        { label: "Agenten öffnen", tab: "redai", primary: true, icon: MessageSquare },
        { label: "RED Rat", tab: "rat", icon: Network },
        { label: "RED MAX", tab: "redmax", icon: BrainCircuit },
      ]}
      stats={[
        { label: "Agenten", value: `${AGENTS.length}`, detail: "spezialisierte Rollen", accent: "#8fa5ae", icon: Bot, tab: "redai" },
        { label: "Aufmerksamkeit", value: `${dringend.length}`, detail: dringend.length ? "heute priorisieren" : "keine kritischen Signale", accent: dringend.length ? "#b5675f" : "#34d399", icon: ShieldCheck, tab: "rat" },
        { label: "Analysen", value: `${analysiert}`, detail: "aktuelle Council-Befunde", accent: "#c4a46b", icon: Network, tab: "redmax" },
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

      {dringend.length > 0 && (
        <TiltCard intensity={6} glow={false} style={{ marginTop: 16 }}>
          <h3 className="wow-section-title" style={{ margin: "0 0 12px" }}>⚠️ Braucht heute Aufmerksamkeit</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {dringend.map((a) => (
              <button key={a.id} className="wow-row tappable" style={{ borderRadius: 12, border: "1px solid var(--wow-stroke)" }}
                onClick={() => onNavigate((befunde[a.id]?.bereich || "redai") as TabId)}>
                <span className="wow-row-ico">{a.emoji}</span>
                <span className="wow-row-text"><strong>{a.name}</strong><small>{befunde[a.id]?.text}</small></span>
                <span className="wow-chevron">›</span>
              </button>
            ))}
          </div>
        </TiltCard>
      )}

      <h3 className="wow-section-title" style={{ marginTop: 24 }}>
        🛰 Dein Team · {AGENTS.length} Agenten
        {dringend.length > 0 && <small style={{ fontWeight: 500, opacity: 0.6 }}> · {dringend.length} oben unter „Aufmerksamkeit"</small>}
      </h3>
      {/* Gruppiert (Apple/Notion-Prinzip): Kern offen, Fachgruppen 2–3 + „Weitere…".
          Nachtschicht Block 1: dringliche Agenten stehen schon im Block darüber —
          hier nur der Rest, sonst erscheint dasselbe Team doppelt. */}
      <div className="wow-scene">
        {gruppiereAgenten(leseAgenten(db).filter((a) => !befunde[a.id]?.dringlich)).map(({ gruppe, mitglieder }) => (
          <KlappGruppe
            key={gruppe.id}
            id={`council.${gruppe.id}`}
            titel={gruppe.titel}
            sichtbar={gruppe.sichtbar}
            weitereLabel="Agenten"
            rasterKlasse="wow-grid cols-3"
            kinder={mitglieder.map((agent) => {
              const b = befunde[agent.id];
              return (
                <TiltCard
                  key={agent.id}
                  className="wow-stat"
                  style={{ ["--wow-card-accent" as string]: b?.dringlich ? "#b5675f" : agent.farbe } as React.CSSProperties}
                  onClick={() => onNavigate("redai")}
                >
                  <span className="wow-stat-spark" aria-hidden="true">{agent.emoji}</span>
                  <span className="wow-stat-label" style={{ color: b?.dringlich ? "var(--red-ink-schlecht)" : agent.farbe }}>
                    {b?.dringlich ? "⚠️ " : ""}{agent.name}
                  </span>
                  <span className="wow-stat-detail" style={{ marginTop: 6 }}>{b ? b.text : agent.rolle.split(".")[0] + "."}</span>
                </TiltCard>
              );
            })}
          />
        ))}
      </div>

      {/* 🎨 RED OS S9: Agenten-Personalisierung */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🎨 Agenten anpassen</h3>
      <AgentenAnpassen showToast={() => {}} />
    </WowOverview>
  );
}
