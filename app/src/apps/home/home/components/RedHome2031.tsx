import { useMemo, useState, type ReactNode } from "react";
import {
  CalendarClock,
  ChevronRight,
  Droplets,
  Moon,
  Move,
  Plus,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import type { SpaceId, TabId } from "../../../../app/redOsSpaces";
import {
  useHealthSnapshot,
  useKernelProfile,
  useOpenTasks,
  useTodayEvents,
} from "../../../../kernel/database/hooks/useKernelQueries";
import { todayLocalDate } from "../../../../shared/platform/dates";
import "./RedHome2031.css";

interface RedHome2031Props {
  onNavigate: (tab: TabId) => void;
  onSpace?: (space: SpaceId) => void;
}

type HomeBlock = "today" | "focus" | "status" | "insight";

const ORDER_KEY = "redOs.home2031.order";
const HIDDEN_KEY = "redOs.home2031.hidden";
const defaults: HomeBlock[] = ["today", "focus", "status", "insight"];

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
  const now = new Date();
  const today = todayLocalDate(now);
  const profile = useKernelProfile();
  const liveEvents = useTodayEvents(today);
  const openTasks = useOpenTasks(20);
  const health = useHealthSnapshot(today);

  const profileName = profile.name !== "Ich" ? profile.name : "BABAT";
  const events = useMemo(
    () => liveEvents.filter((event) => !event.completedAt).slice(0, 3),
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

  const insight = events.length >= 3
    ? `Dein Tag ist mit ${events.length} Terminen gut gefüllt. Plane zwischen den Blöcken bewusst Puffer ein.`
    : tasks.length >= 3
      ? "Drei wichtige Aufgaben sind offen. Beginne mit der Aufgabe mit hoher Priorität."
      : sleepHours !== null && sleepHours < 7
        ? "Dein letzter Schlaf liegt unter sieben Stunden. Halte den Tagesplan heute etwas ruhiger."
        : "Dein Tag hat noch Luft. Ein klarer Fokusblock bringt dich heute am weitesten.";
  const dateLabel = new Intl.DateTimeFormat("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  const persist = (nextOrder: HomeBlock[], nextHidden = hidden) => {
    setOrder(nextOrder);
    setHidden(nextHidden);
    localStorage.setItem(ORDER_KEY, JSON.stringify(nextOrder));
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(nextHidden));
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
      <section className="red-home-card red-home-today">
        <header><span>Heute</span><button onClick={() => onNavigate("kalender")}>Zeit öffnen <ChevronRight size={16} /></button></header>
        <div className="red-home-agenda">
          {events.length ? events.map((event) => (
            <button key={event.id} onClick={() => onNavigate("kalender")}>
              <time>{event.allDay ? "Ganztägig" : event.startsAt.slice(11, 16)}</time>
              <strong>{event.title}</strong>
              <small>{event.location || "Kalender"}</small>
            </button>
          )) : (
            <div className="red-home-empty">
              <CalendarClock />
              <span>Keine Termine für heute.</span>
              <button onClick={() => onNavigate("kalender")}><Plus size={16} /> Termin erstellen</button>
            </div>
          )}
        </div>
      </section>
    ),
    focus: (
      <section className="red-home-card">
        <header><span>Fokus</span><button onClick={() => onNavigate("fokus")}>Alle Aufgaben <ChevronRight size={16} /></button></header>
        <div className="red-home-focus">
          {tasks.length ? tasks.map((task, index) => (
            <button key={task.id} onClick={() => onNavigate("fokus")}>
              <i>{index + 1}</i>
              <span><strong>{task.title}</strong><small>{task.priority === "high" ? "Hohe Priorität" : "Offene Aufgabe"}</small></span>
              <ChevronRight size={16} />
            </button>
          )) : (
            <div className="red-home-empty">
              <Target />
              <span>Keine offenen Aufgaben.</span>
              <button onClick={() => onNavigate("fokus")}><Plus size={16} /> Aufgabe erstellen</button>
            </div>
          )}
        </div>
      </section>
    ),
    status: (
      <section className="red-home-card">
        <header><span>Status</span><button onClick={() => onNavigate("health")}>Körper öffnen <ChevronRight size={16} /></button></header>
        <div className="red-home-metrics">
          <button onClick={() => onNavigate("wohl")}><Moon /><span>Schlaf</span><strong>{sleepHours === null ? "–" : `${sleepHours.toFixed(1)} h`}</strong></button>
          <button onClick={() => onNavigate("gesundheit")}><Droplets /><span>Wasser</span><strong>{(health.waterMl / 1_000).toFixed(1)} L</strong></button>
          <button onClick={() => onNavigate("wohl")}><Zap /><span>Recovery</span><strong>{sleep ? `${sleep.value}/5` : "–"}</strong></button>
          <button onClick={() => onNavigate("fokus")}><Target /><span>Fokus</span><strong>{tasks.length ? `${Math.max(35, 100 - tasks.length * 12)}%` : "100%"}</strong></button>
        </div>
      </section>
    ),
    insight: (
      <section className="red-home-insight">
        <Sparkles size={19} />
        <div><span>RED Insight · lokal</span><p>{insight}</p></div>
      </section>
    ),
  };

  return (
    <main className="red-home-2031" aria-labelledby="red-home-title">
      <header className="red-home-header">
        <div><span>{greeting(now.getHours())},</span><h1 id="red-home-title">{profileName}</h1><p>{dateLabel}</p></div>
        <button aria-pressed={editing} onClick={() => setEditing((value) => !value)}><Move size={18} /> Anpassen</button>
      </header>
      <nav className="red-home-favorites" aria-label="Favoriten">
        <button onClick={() => onNavigate("kalender")}><CalendarClock /> Zeit</button>
        <button onClick={() => onNavigate("knowledge")}><Sparkles /> Wissen</button>
        <button onClick={() => onNavigate("fitness")}><Zap /> Training</button>
        <button onClick={() => onNavigate("finance")}><Target /> Finanzen</button>
      </nav>
      {editing && (
        <aside className="red-home-editor">
          <strong>Startseite anpassen</strong>
          {defaults.map((id) => (
            <div key={id}>
              <span>{({ today: "Heute", focus: "Fokus", status: "Status", insight: "Insight" })[id]}</span>
              <button disabled={!order.includes(id) || order.indexOf(id) === 0} onClick={() => move(id, -1)}>↑</button>
              <button disabled={!order.includes(id) || order.indexOf(id) === order.length - 1} onClick={() => move(id, 1)}>↓</button>
              <button onClick={() => hidden.includes(id)
                ? persist([...order, id], hidden.filter((item) => item !== id))
                : persist(order.filter((item) => item !== id), [...hidden, id])}
              >
                {hidden.includes(id) ? "Einblenden" : "Ausblenden"}
              </button>
            </div>
          ))}
        </aside>
      )}
      <div className="red-home-blocks">
        {order.filter((id) => !hidden.includes(id)).map((id) => <div key={id}>{blocks[id]}</div>)}
      </div>
      {hidden.length > 0 && !editing && (
        <button className="red-home-restore" onClick={() => persist(defaults, [])}>Versteckte Karten wiederherstellen</button>
      )}
    </main>
  );
}
