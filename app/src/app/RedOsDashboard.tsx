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
import { dbStore } from "../database/store";
import { findAgent } from "../features/agenten/data/agents";
import { ollamaEinzelAnfrage } from "../features/agenten/services/OllamaService";
import { merkeEreignis } from "../features/agenten/services/MemoryService";
import { morgenBriefing, briefingAlsText, verbindungen } from "../features/nexus/services/NexusService";
import { teamBefund } from "../features/agenten/services/TeamAnalyse";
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

/* ===== RED Nexus Widgets (Briefing + Zusammenhänge) ===== */
function BriefingWidget({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const briefing = morgenBriefing(db);
  const ceo = findAgent("ceo");
  const [kiText, setKiText] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  const verdichten = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const text = await ollamaEinzelAnfrage(
        dbStore.getSnapshot(),
        `Du bist RED CEO, der strategische Kopf von BABAT RED. Fasse das Tages-Briefing in 3-4 motivierenden, konkreten deutschen Sätzen zusammen. Nenne die EINE wichtigste Priorität zuerst. Keine Aufzählung, keine Floskeln.`,
        briefingAlsText(briefing)
      );
      setKiText(text.trim());
      dbStore.update(merkeEreignis("RED CEO hat das Tages-Briefing verdichtet.", "nexus"));
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "KI nicht erreichbar.");
    } finally {
      setLaedt(false);
    }
  };

  return (
    <RedPanel eyebrow={`Briefing von RED CEO ${ceo?.emoji ?? ""}`} title={`${briefing.gruss}, ${briefing.name}`}>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
        <RedButton onClick={verdichten} disabled={laedt}>{laedt ? "…" : "✨ Vom CEO verdichten"}</RedButton>
      </div>
      {kiText ? (
        <p style={{ lineHeight: 1.6 }}>{kiText}</p>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {briefing.zeilen.map((z, i) => <div key={i}>{z}</div>)}
          </div>
          <p style={{ marginTop: 10, fontWeight: 600 }}>→ {briefing.fazit}</p>
        </>
      )}
      {fehler && <p className="red-muted" style={{ marginTop: 8 }}>⚠️ {fehler}</p>}
      <div style={{ marginTop: 8 }}>
        <button className="red-list-row" onClick={() => onNavigate("redai")}>
          <span>RED AI</span><strong>Mit dem CEO weiterreden</strong>
        </button>
      </div>
    </RedPanel>
  );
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
            style={v.dringlich ? { borderColor: "#fb7185" } : undefined}
          >
            <span>{v.icon}</span>
            <strong style={v.dringlich ? { color: "#fb7185" } : undefined}>{v.text}</strong>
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

export function CouncilOverview({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const [db] = useDB();
  const befunde = useMemo(() => teamBefund(db), [db]);
  const dringend = AGENTS.filter((a) => befunde[a.id]?.dringlich);

  return (
    <div className="red-space-overview">
      <div className="red-section-heading">
        <span>RED Council</span>
        <strong>Dein Team analysiert alle Bereiche</strong>
      </div>

      {dringend.length > 0 && (
        <RedPanel eyebrow="Braucht heute Aufmerksamkeit">
          {dringend.map((a) => (
            <button key={a.id} className="red-list-row" onClick={() => onNavigate((befunde[a.id]?.bereich || "redai") as TabId)} style={{ borderColor: a.farbe }}>
              <span>{a.emoji} {a.name}</span>
              <strong style={{ color: a.farbe }}>{befunde[a.id]?.text}</strong>
            </button>
          ))}
        </RedPanel>
      )}

      <div className="red-council-grid">
        {AGENTS.map((agent) => {
          const b = befunde[agent.id];
          return (
            <MotionCard
              key={agent.id}
              className="red-agent-card"
              style={{ "--agent-accent": agent.farbe, cursor: "pointer" } as React.CSSProperties}
              onClick={() => onNavigate("redai")}
            >
              <div>
                <span>{agent.emoji}</span>
                <strong>{agent.name}</strong>
              </div>
              <p>{agent.rolle.split(".")[0]}.</p>
              {b && (
                <small style={b.dringlich ? { color: agent.farbe, fontWeight: 600 } : undefined}>
                  {b.dringlich ? "⚠️ " : "📊 "}{b.text}
                </small>
              )}
            </MotionCard>
          );
        })}
      </div>
    </div>
  );
}
