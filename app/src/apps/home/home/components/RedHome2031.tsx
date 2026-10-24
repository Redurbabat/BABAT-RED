import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  GraduationCap,
  Droplets,
  Moon,
  Move,
  Plus,
  Sparkles,
  Target,
  Wallet,
  Zap,
} from "lucide-react";
import type { SpaceId, TabId } from "../../../../app/redOsSpaces";
import {
  useHealthSnapshot,
  useKernelProfile,
  useOpenTasks,
  useRecentTransactions,
  useTodayEvents,
} from "../../../../kernel/database/hooks/useKernelQueries";
import { todayLocalDate } from "../../../../shared/platform/dates";
import { formatCHF } from "../../../../utils/format";
import { redInsight } from "../services/RedInsightService";
import { useDB } from "../../../../hooks/useDB";
import { openJarvis } from "../../../../app/shell/shellSlots";
import { readHomeAppearance, saveHomeAppearance, type HomeAppearance } from "../services/RedHomeAppearance";
import "./RedHome2031.css";
import "./RedHomeAppearance.css";

interface RedHome2031Props {
  onNavigate: (tab: TabId) => void;
  onSpace?: (space: SpaceId) => void;
}

type HomeBlock = "today" | "focus" | "lernen" | "status" | "money";

const ORDER_KEY = "redOs.home2031.order";
const HIDDEN_KEY = "redOs.home2031.hidden";
const defaults: HomeBlock[] = ["today", "focus", "lernen", "status", "money"];
const blockLabels: Record<HomeBlock, string> = {
  today: "Heute",
  focus: "Fokus",
  lernen: "Lernen",
  status: "Körper",
  money: "Finanzen",
};
const dayBlocks: HomeBlock[] = ["today", "focus", "lernen"];
const WATER_GOAL_ML = 2_500;

function readBlocks(key: string, fallback: HomeBlock[]): HomeBlock[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(value)
      ? value.filter((id): id is HomeBlock => defaults.includes(id as HomeBlock))
      : fallback;
  } catch {
    return fallback;
  }
}

function greeting(hour: number): string {
  return hour < 11 ? "Guten Morgen" : hour < 18 ? "Guten Tag" : "Guten Abend";
}

function metricNumber(metric: unknown, key: string): number | undefined {
  if (!metric || typeof metric !== "object") return undefined;
  const value = (metric as Record<string, unknown>)[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export default function RedHome2031({ onNavigate }: RedHome2031Props) {
  const [order, setOrder] = useState<HomeBlock[]>(() => readBlocks(ORDER_KEY, defaults));
  const [hidden, setHidden] = useState<HomeBlock[]>(() => readBlocks(HIDDEN_KEY, []));
  const [editing, setEditing] = useState(false);
  const [appearance, setAppearance] = useState<HomeAppearance>(readHomeAppearance);
  const [overview, setOverview] = useState(false);
  const [saveError, setSaveError] = useState("");
  const now = new Date();
  const today = todayLocalDate(now);
  const profile = useKernelProfile();
  /* 🎓 Fällige Lernkarten: roher Lesezugriff auf den Legacy-Store. KEIN
   * Lern-Service — der zöge FSRS und seinen Datenblock in den Startpfad
   * (Chunk-Disziplin, CLAUDE.md §7). Eine Zählung reicht hier. */
  const [db] = useDB();
  const faelligeKarten = useMemo(
    () => db.flashcards.filter((karte: { srsFaellig?: string }) => !karte.srsFaellig || karte.srsFaellig <= today).length,
    [db.flashcards, today],
  );
  const liveEvents = useTodayEvents(today);
  const openTasks = useOpenTasks(20);
  const health = useHealthSnapshot(today);
  const transactions = useRecentTransactions(80);

  const profileName = profile.name !== "Ich" ? profile.name : "BABAT";
  const events = useMemo(
    () => liveEvents.filter((event) => !event.completedAt).slice(0, 4),
    [liveEvents],
  );
  const tasks = useMemo(
    () => [...openTasks]
      .sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.priority] - { high: 0, medium: 1, low: 2 }[b.priority]))
      .slice(0, 3),
    [openTasks],
  );
  const sleep = health.sleep;
  const sleepHours = useMemo(() => {
    if (!sleep) return null;
    const startHours = metricNumber(sleep.metadata, "einH");
    const startMinutes = metricNumber(sleep.metadata, "einM");
    const endHours = metricNumber(sleep.metadata, "aufH");
    const endMinutes = metricNumber(sleep.metadata, "aufM");
    if ([startHours, startMinutes, endHours, endMinutes].some((value) => value === undefined)) return null;
    return (((endHours! * 60 + endMinutes!) - (startHours! * 60 + startMinutes!) + 1_440) % 1_440) / 60;
  }, [sleep]);

  /* Monatsausgaben aus den zuletzt gebuchten Transaktionen — exakt der
   * Legacy-Betrag, wo er vorliegt (die Rappen-Migration läuft separat). */
  const monat = useMemo(() => {
    const praefix = today.slice(0, 7);
    const imMonat = transactions.filter((entry) => entry.bookedAt.slice(0, 7) === praefix);
    const summe = (richtung: "income" | "expense") => imMonat
      .filter((entry) => entry.direction === richtung)
      .reduce((total, entry) => total + (entry.legacyAmountMajor ?? entry.amountMinor / 100), 0);
    return { ausgaben: summe("expense"), einnahmen: summe("income"), anzahl: imMonat.length };
  }, [transactions, today]);

  const insight = useMemo(() => redInsight({
    now,
    events: liveEvents.filter((event) => !event.completedAt),
    tasks: openTasks.map((task) => ({ title: task.title, priority: task.priority, dueAt: task.dueAt })),
    sleepHours,
    waterMl: health.waterMl,
    waterGoalMl: WATER_GOAL_ML,
  // now ist bewusst kein Dep: die Startseite rendert ohnehin bei jedem Datenwechsel neu.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [liveEvents, openTasks, sleepHours, health.waterMl]);

  const dateLabel = new Intl.DateTimeFormat("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  const persist = (nextOrder: HomeBlock[], nextHidden = hidden) => {
    const uniqueOrder = [...new Set(nextOrder)];
    setOrder(uniqueOrder);
    setHidden(nextHidden);
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(uniqueOrder));
      localStorage.setItem(HIDDEN_KEY, JSON.stringify(nextHidden));
      setSaveError("");
    } catch {
      setSaveError("Deine Ansicht ist für diese Sitzung angepasst. Dauerhaftes Speichern war nicht möglich.");
    }
  };

  const changeAppearance = (next: HomeAppearance) => {
    setAppearance(next);
    if (saveHomeAppearance(next)) setSaveError("");
    else setSaveError("Darstellung für diese Sitzung gewählt. Das Speichern im Browser war nicht möglich.");
  };

  const move = (id: HomeBlock, delta: -1 | 1) => {
    const index = order.indexOf(id);
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target]!, next[index]!];
    persist(next);
  };

  const blocks: Record<HomeBlock, ReactNode> = {
    today: (
      <section className="red-home-section" aria-labelledby="red-home-today">
        <header>
          <h2 id="red-home-today">Heute</h2>
          {events.length > 0 && <button type="button" onClick={() => onNavigate("kalender")}>Kalender öffnen <ChevronRight size={15} /></button>}
        </header>
        {events.length ? (
          <ul className="red-home-agenda">
            {events.map((event) => (
              <li key={event.id}>
                <button type="button" onClick={() => onNavigate("kalender")}>
                  <time dateTime={event.startsAt}>{event.allDay ? "Ganztägig" : event.startsAt.slice(11, 16)}</time>
                  <span>
                    <strong>{event.title}</strong>
                    <small>{event.location || "Kalender"}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="red-home-empty">
            <CalendarClock size={18} aria-hidden="true" />
            <p>Heute steht kein Termin im Kalender.</p>
            <button type="button" onClick={() => onNavigate("kalender")}><Plus size={15} /> Termin erstellen</button>
          </div>
        )}
      </section>
    ),
    focus: (
      <section className="red-home-section" aria-labelledby="red-home-focus">
        <header>
          <h2 id="red-home-focus">Fokus</h2>
          {tasks.length > 0 && <button type="button" onClick={() => onNavigate("fokus")}>Alle Aufgaben <ChevronRight size={15} /></button>}
        </header>
        {tasks.length ? (
          <ol className="red-home-tasks">
            {tasks.map((task, index) => (
              <li key={task.id}>
                <button type="button" onClick={() => onNavigate("fokus")}>
                  <i aria-hidden="true">{index + 1}</i>
                  <span>
                    <strong>{task.title}</strong>
                    <small data-priority={task.priority}>
                      {task.priority === "high" ? "Hohe Priorität" : task.priority === "medium" ? "Normal" : "Später"}
                      {task.dueAt ? ` · fällig ${task.dueAt.slice(8, 10)}.${task.dueAt.slice(5, 7)}.` : ""}
                    </small>
                  </span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="red-home-empty">
            <Target size={18} aria-hidden="true" />
            <p>Keine offene Aufgabe — der Tag gehört dir.</p>
            <button type="button" onClick={() => onNavigate("fokus")}><Plus size={15} /> Aufgabe erstellen</button>
          </div>
        )}
      </section>
    ),
    lernen: (
      <section className="red-home-section" aria-labelledby="red-home-lernen">
        <header>
          <h2 id="red-home-lernen">Lernen</h2>
          {faelligeKarten > 0 && <button type="button" onClick={() => onNavigate("learning")}>Lernen öffnen <ChevronRight size={15} /></button>}
        </header>
        {faelligeKarten > 0 ? (
          <div className="red-home-empty" data-gefuellt="1">
            <GraduationCap size={18} aria-hidden="true" />
            <p>{faelligeKarten === 1 ? "1 Lernkarte ist heute fällig." : `${faelligeKarten} Lernkarten sind heute fällig.`}</p>
            <button type="button" onClick={() => onNavigate("flashcards")}>Jetzt üben <ArrowRight size={15} /></button>
          </div>
        ) : (
          <div className="red-home-empty">
            <GraduationCap size={18} aria-hidden="true" />
            <p>Heute ist keine Karte fällig.</p>
            <button type="button" onClick={() => onNavigate("learning")}>Lernplan ansehen <ChevronRight size={15} /></button>
          </div>
        )}
      </section>
    ),
    status: (
      <section className="red-home-section" aria-labelledby="red-home-status">
        <header>
          <h2 id="red-home-status">Körper</h2>
          <button type="button" onClick={() => onNavigate("health")}>Körper öffnen <ChevronRight size={15} /></button>
        </header>
        <dl className="red-home-metrics">
          <div>
            <dt><Moon size={15} aria-hidden="true" /> Schlaf</dt>
            <dd>{sleepHours === null ? "–" : `${sleepHours.toFixed(1)} h`}</dd>
          </div>
          <div>
            <dt><Droplets size={15} aria-hidden="true" /> Wasser</dt>
            <dd>{(health.waterMl / 1_000).toFixed(1)} l</dd>
          </div>
          <div>
            <dt><Zap size={15} aria-hidden="true" /> Erholung</dt>
            <dd>{sleep ? `${sleep.value}/5` : "–"}</dd>
          </div>
        </dl>
        <button type="button" className="red-home-inline" onClick={() => onNavigate("gesundheit")}>
          Werte eintragen <ArrowRight size={14} aria-hidden="true" />
        </button>
      </section>
    ),
    money: (
      <section className="red-home-section" aria-labelledby="red-home-money">
        <header>
          <h2 id="red-home-money">Finanzen</h2>
          {monat.anzahl > 0 && <button type="button" onClick={() => onNavigate("finance")}>Finanzen öffnen <ChevronRight size={15} /></button>}
        </header>
        {monat.anzahl ? (
          <dl className="red-home-metrics red-home-metrics-wide">
            <div>
              <dt><Wallet size={15} aria-hidden="true" /> Ausgaben diesen Monat</dt>
              <dd>{formatCHF(monat.ausgaben)}</dd>
            </div>
            <div>
              <dt>Einnahmen</dt>
              <dd>{formatCHF(monat.einnahmen)}</dd>
            </div>
          </dl>
        ) : (
          <div className="red-home-empty">
            <Wallet size={18} aria-hidden="true" />
            <p>Diesen Monat ist noch nichts gebucht.</p>
            <button type="button" onClick={() => onNavigate("finance")}><Plus size={15} /> Buchung erfassen</button>
          </div>
        )}
      </section>
    ),
  };

  const sichtbar = order.filter((id) => !hidden.includes(id) && dayBlocks.includes(id) !== overview);

  return (
    <main className="red-home-2031" data-appearance={appearance} aria-labelledby="red-home-title">
      <header className="red-home-header">
        <div>
          <span>{greeting(now.getHours())},</span>
          <h1 id="red-home-title">{profileName}</h1>
          <p>
            {dateLabel}
            <span aria-hidden="true"> · </span>
            {events.length === 1 ? "1 Termin" : `${events.length} Termine`}
            <span aria-hidden="true"> · </span>
            {openTasks.length === 1 ? "1 offene Aufgabe" : `${openTasks.length} offene Aufgaben`}
          </p>
        </div>
        <button type="button" aria-expanded={editing} aria-controls="red-home-editor" onClick={() => setEditing((value) => !value)}>
          <Move size={16} aria-hidden="true" /> {editing ? "Fertig" : "Anpassen"}
        </button>
      </header>

      <nav className="red-home-view-switch" data-view={overview ? "overview" : "day"} aria-label="Startseitenansicht">
        <button type="button" aria-pressed={!overview} aria-controls="red-home-view" onClick={() => setOverview(false)}>Mein Tag</button>
        <button type="button" aria-pressed={overview} aria-controls="red-home-view" onClick={() => setOverview(true)}>Überblick</button>
      </nav>

      {/* Eine nächste Handlung im Tagesplan; zusätzliche Auswertungen erst auf Wunsch. */}
      {!overview && <section className="red-home-insight" data-tone={insight.tone} aria-labelledby="red-home-insight-title">
        <p className="red-home-insight-kicker"><Sparkles size={14} aria-hidden="true" /> RED Insight · lokal berechnet</p>
        <h2 id="red-home-insight-title">{insight.headline}</h2>
        <p>{insight.detail}</p>
        {insight.action && (
          <button type="button" onClick={() => onNavigate(insight.action!.tab)}>
            {insight.action.label} <ArrowRight size={15} aria-hidden="true" />
          </button>
        )}
      </section>}

      {/* ◉ Die JARVIS-Zeile aus dem Master-Auftrag §8: eine Zeile, kein Block.
        * Sie kennt das Panel nicht — sie sendet nur ein Signal an die Shell. */}
      {overview && <><button type="button" className="red-home-jarvis" onClick={() => openJarvis()}>
        <Sparkles size={16} aria-hidden="true" />
        <span>Was möchtest du machen?</span>
        <kbd>Strg J</kbd>
      </button>

      <nav className="red-home-favorites" aria-label="Schnellzugriff">
        <button type="button" onClick={() => onNavigate("kalender")}><CalendarClock size={17} aria-hidden="true" /> Zeit</button>
        <button type="button" onClick={() => onNavigate("knowledge")}><Sparkles size={17} aria-hidden="true" /> Wissen</button>
        <button type="button" onClick={() => onNavigate("fitness")}><Zap size={17} aria-hidden="true" /> Training</button>
        <button type="button" onClick={() => onNavigate("finance")}><Wallet size={17} aria-hidden="true" /> Finanzen</button>
      </nav></>}

      {editing && (
        <aside id="red-home-editor" className="red-home-editor" aria-label="Startseite anpassen">
          <strong>Startseite anpassen</strong>
          <p>Termine, Fokus und Lernen stehen unter „Mein Tag“. Körper und Finanzen findest du im „Überblick“.</p>
          <fieldset className="red-home-style-picker">
            <legend>Darstellungsstil</legend>
            <p>Beide Stile verwenden deine gewählte BABAT-RED-Farbe. Sie funktionieren auf iPhone und Desktop.</p>
            <div className="red-home-style-options">
              <label data-selected={appearance === "glas" ? "1" : undefined}>
                <input type="radio" name="red-home-appearance" value="glas"
                  checked={appearance === "glas"} onChange={() => changeAppearance("glas")} />
                <span className="red-home-style-swatch red-home-style-swatch-glass" aria-hidden="true" />
                <span><strong>Glas</strong><small>Schwebend und klar</small></span>
              </label>
              <label data-selected={appearance === "ruhig" ? "1" : undefined}>
                <input type="radio" name="red-home-appearance" value="ruhig"
                  checked={appearance === "ruhig"} onChange={() => changeAppearance("ruhig")} />
                <span className="red-home-style-swatch red-home-style-swatch-calm" aria-hidden="true" />
                <span><strong>Ruhig</strong><small>Reduziert und dicht</small></span>
              </label>
            </div>
          </fieldset>
          {defaults.map((id) => (
            <div key={id}>
              <span>{blockLabels[id]}</span>
              <button type="button" disabled={!order.includes(id) || order.indexOf(id) === 0} onClick={() => move(id, -1)} aria-label={`${blockLabels[id]} nach oben`}>↑</button>
              <button type="button" disabled={!order.includes(id) || order.indexOf(id) === order.length - 1} onClick={() => move(id, 1)} aria-label={`${blockLabels[id]} nach unten`}>↓</button>
              <button type="button" onClick={() => hidden.includes(id)
                ? persist([...order, id], hidden.filter((item) => item !== id))
                : persist(order.filter((item) => item !== id), [...hidden, id])}
              >
                {hidden.includes(id) ? "Einblenden" : "Ausblenden"}
              </button>
            </div>
          ))}
        </aside>
      )}

      {saveError && <p role="alert">{saveError}</p>}
      <div id="red-home-view" className="red-home-layout" key={overview ? "overview" : "day"} aria-label={overview ? "Überblick" : "Mein Tag"}>
        {sichtbar.map((id) => <div key={id}>{blocks[id]}</div>)}
        {!sichtbar.length && <p className="red-home-view-empty">Diese Ansicht ist ausgeblendet. Über „Anpassen“ kannst du ihre Bereiche wieder einblenden.</p>}
      </div>

      {hidden.length > 0 && !editing && (
        <button type="button" className="red-home-restore" onClick={() => persist(defaults, [])}>Versteckte Bereiche wiederherstellen</button>
      )}
    </main>
  );
}
