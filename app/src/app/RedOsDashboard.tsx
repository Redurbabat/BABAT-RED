import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { AGENTS } from "../features/agenten/data/agents";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { gradeColor } from "../features/schule/services/SchuleService";
import { computeHome, greeting, timeline } from "../features/home/services/HomeService";
import { statistik as elektrikerStatistik, elDB } from "../features/elektriker/services/ElektrikerService";
import { MotionCard } from "../components/motion/MotionShell";
import { RedButton, RedPanel } from "../components/red-os/RedOsUi";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";

type DashboardProps = {
  onNavigate: (tab: TabId) => void;
  onSpace: (space: SpaceId) => void;
};

type WidgetId = "status" | "goals" | "tasks" | "timeline" | "spaces";

const WIDGET_KEY = "redOs.dashboardWidgets";
const FAVORITES_KEY = "redOs.favoriteSpaces";
const DEFAULT_WIDGETS: WidgetId[] = ["status", "goals", "tasks", "timeline", "spaces"];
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

  const statusCards = [
    {
      label: "Schule Fortschritt",
      value: avg ? avg.toFixed(2) : "Noch offen",
      detail: avg ? "Aktueller Notenschnitt" : "Fächer und Noten erfassen",
      accent: avg ? gradeColor(avg) : "#67e8f9",
      tab: "learning" as TabId,
    },
    {
      label: "Finance Überblick",
      value: `${home.monat.bilanz >= 0 ? "+" : ""}${home.monat.bilanz.toFixed(0)} CHF`,
      detail: "Monatsbilanz",
      accent: home.monat.bilanz >= 0 ? "#34d399" : "#fb7185",
      tab: "finance" as TabId,
    },
    {
      label: "Knowledge Updates",
      value: `${db.redOs?.notizen?.length ?? 0}`,
      detail: "Notizen im Brain",
      accent: "#a78bfa",
      tab: "knowledge" as TabId,
    },
    {
      label: "RED Council Status",
      value: `${AGENTS.length}`,
      detail: "Agenten bereit",
      accent: "#fb7185",
      tab: "council" as TabId,
    },
  ];

  const goals = [
    "20 Minuten fokussiert lernen",
    "Eine offene Aufgabe schließen",
    "Finanzen kurz prüfen",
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
          <p>
            Persönliches Betriebssystem für Schule, Finanzen, Wissen und Agenten.
            Ruhig, fokussiert, kontrolliert.
          </p>
        </div>
        <div className="red-boot-card" aria-label="Systemstatus">
          <span>BOOT SEQUENCE</span>
          <strong>RED OS online</strong>
          <div className="red-boot-lines">
            <i />
            <i />
            <i />
          </div>
        </div>
      </section>

      <RedPanel eyebrow="Dashboard Control" title="Widgets & Favoriten">
        <div className="red-dashboard-controls">
          {(["status", "goals", "tasks", "timeline", "spaces"] as WidgetId[]).map((widget) => (
            <button
              key={widget}
              className={visibleWidgets.includes(widget) ? "active" : ""}
              onClick={() => toggleWidget(widget)}
            >
              {widget === "status" ? "Status" : widget === "goals" ? "Ziele" : widget === "tasks" ? "Aufgaben" : widget === "timeline" ? "Timeline" : "Spaces"}
            </button>
          ))}
        </div>
      </RedPanel>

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
        {visibleWidgets.includes("goals") && <RedPanel eyebrow="Heutige Ziele">
          <div className="red-goal-list">
            {goals.map((goal, index) => (
              <div key={goal}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{goal}</p>
              </div>
            ))}
          </div>
        </RedPanel>}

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

export function LearningOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const electric = elektrikerStatistik(elDB(db));
  const avg = computeHome(db).avgNote;
  const cards = [
    { label: "Notenziel 6", value: avg ? `${avg.toFixed(2)} / 6` : "Start", detail: "Alle Fächer Richtung 6 führen" },
    { label: "Elektrotechnik", value: `${electric.themenGelernt}/${electric.themenGesamt}`, detail: "Themen im Elektriker-Modul" },
    { label: "XP / Level", value: `${db.elektriker?.xp ?? 0} XP`, detail: `${db.elektriker?.streak ?? 0} Tage Streak` },
  ];

  return (
    <div className="red-space-overview learning-space">
      <div className="red-section-heading">
        <span>Learning Space</span>
        <strong>Grade 6 trajectory</strong>
      </div>
      <div className="electric-lines" aria-hidden="true" />
      <div className="red-grid red-grid-three">
        {cards.map((card) => (
          <MotionCard key={card.label} className="red-stat-card">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.detail}</small>
          </MotionCard>
        ))}
      </div>
      <div className="red-command-row">
        <RedButton tone="primary" onClick={() => onNavigate("schule")}>Fächer öffnen</RedButton>
        <RedButton onClick={() => onNavigate("elektriker")}>Elektrotechnik</RedButton>
        <RedButton onClick={() => onNavigate("lernen")}>Lernplan</RedButton>
        <RedButton onClick={() => onNavigate("redai")}>KI-Lehrer</RedButton>
      </div>
    </div>
  );
}

export function FinanceOsOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const home = computeHome(db);
  const income = db.finanzen.eintraege.filter((e) => e.typ === "ein").reduce((sum, e) => sum + e.betrag, 0);
  const expenses = db.finanzen.eintraege.filter((e) => e.typ === "aus").reduce((sum, e) => sum + e.betrag, 0);
  const cards = [
    { label: "Bilanz", value: `${home.monat.bilanz.toFixed(0)} CHF`, detail: "Aktueller Monat" },
    { label: "Einnahmen", value: `${income.toFixed(0)} CHF`, detail: "Erfasste Einnahmen" },
    { label: "Ausgaben", value: `${expenses.toFixed(0)} CHF`, detail: "Erfasste Ausgaben" },
  ];

  return (
    <div className="red-space-overview finance-space">
      <div className="red-section-heading">
        <span>Finance Space</span>
        <strong>Cashflow cockpit</strong>
      </div>
      <div className="red-grid red-grid-three">
        {cards.map((card) => (
          <MotionCard key={card.label} className="red-stat-card count-up">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.detail}</small>
          </MotionCard>
        ))}
      </div>
      <div className="red-command-row">
        <RedButton tone="primary" onClick={() => onNavigate("finanzen")}>Finance öffnen</RedButton>
        <RedButton onClick={() => onNavigate("statistik")}>Statistiken</RedButton>
        <RedButton onClick={() => onNavigate("redai")}>AI Analysis</RedButton>
      </div>
    </div>
  );
}

export function CouncilOverview() {
  const council = useMemo(
    () =>
      AGENTS.filter((agent) =>
        ["ceo", "cto", "developer", "teacher", "designer", "finance", "security", "research", "pm"].includes(agent.id)
      ),
    []
  );

  return (
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>RED Council</span>
        <strong>Agent command layer</strong>
      </div>
      <div className="red-council-grid">
        {council.map((agent) => (
          <MotionCard key={agent.id} className="red-agent-card" style={{ "--agent-accent": agent.farbe } as React.CSSProperties}>
            <div>
              <span>{agent.emoji}</span>
              <strong>{agent.name}</strong>
            </div>
            <p>{agent.rolle}</p>
            <small>Status: bereit · Aufgabe: {agent.ziele[0]} · Empfehlung: {agent.regeln[0]}</small>
          </MotionCard>
        ))}
      </div>
    </div>
  );
}

export function MockSpaceOverview({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
  return (
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>RED OS Space</span>
        <strong>{title}</strong>
      </div>
      <RedPanel>
        <p className="red-muted">{subtitle}</p>
        {children && <div className="red-command-row">{children}</div>}
      </RedPanel>
    </div>
  );
}
