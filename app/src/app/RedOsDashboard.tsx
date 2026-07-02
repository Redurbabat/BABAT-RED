import type React from "react";
import { useMemo } from "react";
import { AGENTS } from "../features/agenten/data/agents";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { gradeColor } from "../features/schule/services/SchuleService";
import { computeHome, greeting, timeline } from "../features/home/services/HomeService";
import { statistik as elektrikerStatistik, elDB } from "../features/elektriker/services/ElektrikerService";
import { MotionCard } from "../components/motion/MotionShell";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";

type DashboardProps = {
  onNavigate: (tab: TabId) => void;
  onSpace: (space: SpaceId) => void;
};

const panelStyle: React.CSSProperties = {
  background: "var(--red-panel)",
  border: "1px solid var(--red-border)",
  borderRadius: 8,
  padding: 18,
};

export function RedOsDashboard({ onNavigate, onSpace }: DashboardProps) {
  const [db] = useDB();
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

      <section className="red-grid red-grid-four">
        {statusCards.map((card) => (
          <MotionCard key={card.label} className="red-stat-card" onClick={() => onNavigate(card.tab)}>
            <span style={{ color: card.accent }}>{card.label}</span>
            <strong>{card.value}</strong>
            <small>{card.detail}</small>
          </MotionCard>
        ))}
      </section>

      <section className="red-grid red-grid-main">
        <div style={panelStyle}>
          <div className="red-panel-title">Heutige Ziele</div>
          <div className="red-goal-list">
            {goals.map((goal, index) => (
              <div key={goal}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{goal}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={panelStyle}>
          <div className="red-panel-title">Aktuelle Aufgaben</div>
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
        </div>

        <div style={panelStyle}>
          <div className="red-panel-title">Nächste 7 Tage</div>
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
        </div>
      </section>

      <section>
        <div className="red-section-heading">
          <span>Spaces</span>
          <strong>Schnellzugriff</strong>
        </div>
        <div className="red-space-card-grid">
          {SPACES.map((space) => (
            <button
              key={space.id}
              className="red-space-card"
              style={{ "--space-accent": space.accent } as React.CSSProperties}
              onClick={() => onSpace(space.id)}
            >
              <span>{space.icon}</span>
              <strong>{space.label}</strong>
              <small>{space.summary}</small>
            </button>
          ))}
        </div>
      </section>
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
        <button onClick={() => onNavigate("schule")}>Fächer öffnen</button>
        <button onClick={() => onNavigate("elektriker")}>Elektrotechnik</button>
        <button onClick={() => onNavigate("lernen")}>Lernplan</button>
        <button onClick={() => onNavigate("redai")}>KI-Lehrer</button>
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
        <button onClick={() => onNavigate("finanzen")}>Finance öffnen</button>
        <button onClick={() => onNavigate("statistik")}>Statistiken</button>
        <button onClick={() => onNavigate("redai")}>AI Analysis</button>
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
      <div style={panelStyle}>
        <p className="red-muted">{subtitle}</p>
        {children && <div className="red-command-row">{children}</div>}
      </div>
    </div>
  );
}
