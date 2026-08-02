import type React from "react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  CalendarClock,
  ChevronRight,
  Clock3,
  Command,
  Gauge,
  Landmark,
  Network,
  Orbit,
  Play,
  Search,
  ShieldCheck,
  Target,
} from "lucide-react";
import type { SpaceId, TabId } from "../../../app/redOsSpaces";
import { spaceLiveStatusAlle } from "../../../app/spaceLiveStatus";
import { leseZuletztTabs, tabNutzungDieseWoche } from "../../../app/zuletztTabs";
import { RedDomainIcon } from "../../../components/red-os/RedDomainIcon";
import { useDB } from "../../../hooks/useDB";
import { alleTabsMitMeta, DOMAINS, domainHome } from "../../../registry/navigationRegistry";
import { useRedLook } from "../../../settings/redLook";
import { browserAdaptiveSignals, isConstrainedExperience } from "../../../settings/adaptiveExperience";
import { AGENTS } from "../../ai/agenten/data/agents";
import { buildNexusSnapshot } from "./services/NexusDashboardService";
import {
  moveNexusBlock,
  normalizeNexusOrder,
  orderByWeeklyUsage,
  shiftNexusBlock,
  type NexusBlockId,
} from "./services/NexusPersonalization";
import { sichtbareEntdeckungen } from "../discover/services/DiscoverService";
import {
  GeburtstageWidget, StreaksWidget, InboxWidget, BudgetAmpelWidget, SparquoteWidget,
  DokumenteWidget, LeseWidget, EinkaufWidget, FokusAufgabenWidget, ChallengeWidget,
  HeuteGeschafftWidget, NaechsterTerminWidget, MedikamenteWidget, BlutdruckWidget, SchritteWidget,
  KinoWidget, FitnessWidget,
} from "../../../app/DashboardWidgets50";
import { DashboardTrends } from "../../../app/DashboardTrends";
import { baueTrends } from "../../../app/tagesTrends";
import { DashboardSchnellErledigen } from "../../../app/DashboardSchnellErledigen";
import type { NexusSpaceSceneItem } from "./NexusUniverse";
import "./NexusDashboard.css";

const NexusUniverse = lazy(() => import("./NexusUniverse"));

type DashboardProps = {
  onNavigate: (tab: TabId) => void;
  onSpace: (space: SpaceId) => void;
};

const SCENE_DOMAIN_IDS = new Set([
  "learning",
  "brain",
  "projects",
  "finance",
  "health",
  "documents",
  "universe",
  "ai",
  "tools",
]);

const STATUS_SPACE: Partial<Record<string, SpaceId>> = {
  home: "dashboard",
  learning: "learning",
  brain: "knowledge",
  projects: "projects",
  finance: "finance",
  health: "health",
  documents: "documents",
  universe: "atlas",
  ai: "council",
  settings: "settings",
};

function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 5) return "Gute Nacht";
  if (hour < 11) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

function useMinuteClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

/* 📂 Einklappbare Dashboard-Sektion (Welle 9) — Zustand geräte-lokal gemerkt,
 * damit der Nutzer selbst bestimmt, welche der vielen Sektionen er sieht. */
const SEKTION_KEY = "redOs.nexusSektionZu";
const ORDER_KEY = "redOs.nexusBlockOrder";
const DENSITY_KEY = "redOs.nexusDensity";
function leseSektionZu(): Record<string, boolean> {
  try { const r = JSON.parse(localStorage.getItem(SEKTION_KEY) ?? "{}"); return r && typeof r === "object" ? r : {}; }
  catch { return {}; }
}

/** Einklappbarer Sektions-Kopf: Klick auf den Titel klappt die Sektion zu/auf. */
function KlappHeader({ eyebrow, titel, id, sub, zu, onToggle }: {
  eyebrow: string; titel: string; id: string; sub: string; zu: boolean; onToggle: () => void;
}) {
  return (
    <header className="nexus-section-head">
      <button type="button" onClick={onToggle} aria-expanded={!zu}
        style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", color: "inherit", cursor: "pointer", textAlign: "left", padding: 0 }}>
        <ChevronRight size={16} aria-hidden="true" style={{ transition: "transform 0.15s ease", transform: zu ? "none" : "rotate(90deg)", flex: "none", opacity: 0.7 }} />
        <div><span>{eyebrow}</span><h2 id={id}>{titel}</h2></div>
      </button>
      <p>{zu ? "Eingeklappt — Klick zum Öffnen" : sub}</p>
    </header>
  );
}

export function NexusDashboard({ onNavigate }: DashboardProps) {
  const [db] = useDB();
  const now = useMinuteClock();
  const look = useRedLook();
  const [sektionZu, setSektionZu] = useState<Record<string, boolean>>(() => leseSektionZu());
  const istSektionZu = (id: string, standard = false) => sektionZu[id] ?? standard;
  const toggleSektion = (id: string) => setSektionZu((prev) => {
    const next = { ...prev, [id]: !prev[id] };
    try { localStorage.setItem(SEKTION_KEY, JSON.stringify(next)); } catch { /* Speicher voll */ }
    return next;
  });
  const reduceMotion = useReducedMotion();
  const snapshot = useMemo(() => buildNexusSnapshot(db, now), [db, now]);
  const entdeckungen = useMemo(() => sichtbareEntdeckungen(db), [db]);
  const liveStatus = useMemo(() => spaceLiveStatusAlle(db), [db]);
  const hatTrends = useMemo(() => baueTrends(db).length > 0, [db]);
  const [activeDomainId, setActiveDomainId] = useState("learning");
  const [density, setDensity] = useState<"komfort" | "kompakt">(
    () => localStorage.getItem(DENSITY_KEY) === "kompakt" ? "kompakt" : "komfort",
  );
  const [layoutEdit, setLayoutEdit] = useState(false);
  const [dragBlock, setDragBlock] = useState<NexusBlockId | null>(null);
  const [blockOrder, setBlockOrder] = useState<NexusBlockId[]>(() => {
    try { return normalizeNexusOrder(JSON.parse(localStorage.getItem(ORDER_KEY) ?? "null")); }
    catch { return normalizeNexusOrder(null); }
  });

  const sceneSpaces = useMemo<NexusSpaceSceneItem[]>(
    () => DOMAINS.filter((domain) => SCENE_DOMAIN_IDS.has(domain.id)).map((domain) => ({
      id: domain.id,
      label: domain.shortLabel,
      accent: domain.accent,
    })),
    [],
  );

  const selectedDomain = DOMAINS.find((domain) => domain.id === activeDomainId) ?? DOMAINS[1]!;
  const selectedStatusId = STATUS_SPACE[selectedDomain.id];
  const selectedStatus = selectedStatusId ? liveStatus[selectedStatusId] : selectedDomain.tone;
  const recent = leseZuletztTabs()
    .map((tab) => ({ tab, meta: alleTabsMitMeta()[tab] }))
    .filter((item) => item.meta)
    .slice(0, 3);
  const dateLabel = new Intl.DateTimeFormat("de-CH", {
    weekday: "short",
    day: "2-digit",
    month: "long",
  }).format(now);
  const timeLabel = new Intl.DateTimeFormat("de-CH", { hour: "2-digit", minute: "2-digit" }).format(now);
  const operatorName = db.profil.name && db.profil.name !== "Ich" ? db.profil.name : "Operator";
  const showThree = look.three !== "off" && look.mode !== "lowPower" && look.mode !== "performance";
  // Auf schmalen/schwachen Geräten (iPhone) fällt das Universum sonst in eine
  // interaktive Liste, die im dekorativen Hintergrund-Slot die Intro überlappt
  // und abgeschnitten wird. Dort zeigen wir stattdessen die ruhige Deko-Kugel —
  // Bereiche sind über Dock, Domain-Grid und globale Navigation erreichbar.
  const [sceneStatic, setSceneStatic] = useState(() => isConstrainedExperience(browserAdaptiveSignals()));
  useEffect(() => {
    const pruefe = () => setSceneStatic(isConstrainedExperience(browserAdaptiveSignals()));
    window.addEventListener("resize", pruefe);
    return () => window.removeEventListener("resize", pruefe);
  }, []);
  const zeigeUniversum = showThree && !sceneStatic;
  const dayComplete = now.getHours() >= 18 && snapshot.mission.kind === "system";

  const persistOrder = (next: NexusBlockId[]) => {
    setBlockOrder(next);
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(next)); } catch { /* Speicher voll */ }
  };
  const blockStyle = (id: NexusBlockId): React.CSSProperties => ({ order: blockOrder.indexOf(id) });
  const blockLabels: Record<NexusBlockId, string> = {
    operations: "Mission und Termine",
    recent: "Zuletzt verwendet",
    signals: "Live-Signale",
    quick: "Schnell erledigen",
    discover: "Entdeckungen",
    apps: "Alle Bereiche",
    blick: "Tageshelfer",
    trends: "Trends",
  };
  const signalCards = orderByWeeklyUsage([
    { icon: <BookOpenCheck />, label: "Learning", value: snapshot.gradeAverage ? `${snapshot.gradeAverage.toFixed(2)} / 6` : `${snapshot.metrics.dueCards} fällig`, detail: `${snapshot.metrics.dueCards} Karten fällig`, accent: "#74c7d5", tab: "learning" as TabId, available: snapshot.gradeAverage !== null || snapshot.metrics.dueCards > 0 },
    { icon: <BrainCircuit />, label: "Brain", value: String(snapshot.noteCount), detail: `${snapshot.notesChangedToday} heute bearbeitet`, accent: "#a99fd0", tab: "knowledge" as TabId, available: snapshot.noteCount > 0 },
    { icon: <Landmark />, label: "Finance", value: `${snapshot.monthlyBalance >= 0 ? "+" : ""}${snapshot.monthlyBalance.toFixed(0)} CHF`, detail: "Monatsbilanz", accent: "#c7a96b", tab: "finance" as TabId, available: snapshot.monthlyBalance !== 0 },
    { icon: <Network />, label: "Council", value: String(AGENTS.length), detail: "Agenten im System", accent: "#d78996", tab: "council" as TabId, available: AGENTS.length > 0 },
  ].filter((item) => item.available), tabNutzungDieseWoche());

  const openDomain = (domainId: string) => {
    const domain = DOMAINS.find((item) => item.id === domainId);
    if (domain) onNavigate(domainHome(domain));
  };

  return (
    <div className="nexus-dashboard">
      <section className="nexus-stage" aria-labelledby="nexus-title">
        <div className="nexus-scene" aria-hidden={!zeigeUniversum}>
          {zeigeUniversum ? (
            <Suspense fallback={<div className="nexus-scene-loader"><span />3D-System wird initialisiert</div>}>
              <NexusUniverse
                spaces={sceneSpaces}
                activeId={activeDomainId}
                onActivate={(id) => id && setActiveDomainId(id)}
                onSelect={openDomain}
              />
            </Suspense>
          ) : (
            <div className="nexus-static-core"><span>R</span><i /><i /><i /></div>
          )}
        </div>
        <div className="nexus-stage-wash" aria-hidden="true" />

        <header className="nexus-stage-header">
          <div className="nexus-identity">
            <span>R</span>
            <div><strong>RED NEXUS</strong><small>Mission Control</small></div>
          </div>
          <div className="nexus-system-state">
            <span><i /> SYSTEM ONLINE</span>
            <span><ShieldCheck size={13} /> LOCAL-FIRST</span>
            <time>{timeLabel}</time>
          </div>
        </header>

        <div className="nexus-intro">
          <p className="nexus-eyebrow">{dateLabel} / Tageslage</p>
          <h1 id="nexus-title">Dein Tag.<br />Ein System.</h1>
          <p>{greeting(now)}, {operatorName}. RED verbindet deine wichtigsten Bereiche und zeigt zuerst, was jetzt wirklich zählt.</p>
          <div className="nexus-primary-actions">
            <button className="nexus-primary-button" onClick={() => onNavigate(snapshot.mission.tab)}>
              <Play size={17} fill="currentColor" />
              {snapshot.mission.action}
              <ArrowRight size={17} />
            </button>
            <button className="nexus-icon-button" title="RED durchsuchen" aria-label="RED durchsuchen" onClick={() => onNavigate("suche")}>
              <Search size={18} />
            </button>
            <button className="nexus-icon-button" title="Universe öffnen" aria-label="Universe öffnen" onClick={() => onNavigate("universe")}>
              <Orbit size={18} />
            </button>
            <button className="nexus-icon-button" title="AI Council öffnen" aria-label="AI Council öffnen" onClick={() => onNavigate("council")}>
              <Command size={18} />
            </button>
          </div>
        </div>

        <aside className="nexus-space-readout" style={{ "--nexus-accent": selectedDomain.accent } as React.CSSProperties}>
          <span className="nexus-readout-icon"><RedDomainIcon domainId={selectedDomain.id} size={20} /></span>
          <div>
            <small>AKTIVER SPACE</small>
            <strong>{selectedDomain.label}</strong>
            <p>{selectedStatus}</p>
          </div>
          <button title={`${selectedDomain.label} öffnen`} aria-label={`${selectedDomain.label} öffnen`} onClick={() => openDomain(selectedDomain.id)}>
            <ArrowRight size={16} />
          </button>
        </aside>

        <nav className="nexus-space-dock" aria-label="RED Spaces in der 3D-Karte">
          {sceneSpaces.map((item) => (
            <button
              key={item.id}
              className={activeDomainId === item.id ? "active" : ""}
              style={{ "--nexus-accent": item.accent } as React.CSSProperties}
              onMouseEnter={() => setActiveDomainId(item.id)}
              onFocus={() => setActiveDomainId(item.id)}
              onClick={() => openDomain(item.id)}
              title={item.label}
              aria-label={`${item.label} öffnen`}
            >
              <RedDomainIcon domainId={item.id} size={17} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <span className="nexus-scroll-cue" aria-hidden="true"><ArrowDown size={15} /> Lagebild</span>
      </section>

      <div className={`nexus-content${density === "kompakt" ? " nexus-density-compact" : ""}`}>
        <div className="nexus-home-controls" style={{ order: -1 }}>
          <div><strong>Home-Ansicht</strong><span>{density === "kompakt" ? "Kompakte Dichte" : "Komfortable Dichte"}</span></div>
          <button type="button" onClick={() => {
            const next = density === "kompakt" ? "komfort" : "kompakt";
            setDensity(next);
            localStorage.setItem(DENSITY_KEY, next);
          }}>{density === "kompakt" ? "Komfortabel anzeigen" : "Kompakter anzeigen"}</button>
          <button type="button" aria-expanded={layoutEdit} onClick={() => setLayoutEdit((value) => !value)}>
            {layoutEdit ? "Anordnung schließen" : "Bereiche anordnen"}
          </button>
        </div>

        {layoutEdit && (
          <div className="nexus-layout-editor" style={{ order: -1 }} aria-label="Home-Bereiche anordnen">
            <p>Ziehe einen Bereich an die gewünschte Stelle oder nutze die Pfeile.</p>
            <div>
              {blockOrder.map((id, index) => (
                <div key={id} draggable className={dragBlock === id ? "dragging" : undefined}
                  onDragStart={() => setDragBlock(id)} onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragBlock) persistOrder(moveNexusBlock(blockOrder, dragBlock, id));
                    setDragBlock(null);
                  }} onDragEnd={() => setDragBlock(null)}>
                  <span aria-hidden="true">⠿</span><strong>{blockLabels[id]}</strong>
                  <button type="button" title={`${blockLabels[id]} nach oben`} aria-label={`${blockLabels[id]} nach oben`} disabled={index === 0} onClick={() => persistOrder(shiftNexusBlock(blockOrder, id, -1))}>↑</button>
                  <button type="button" title={`${blockLabels[id]} nach unten`} aria-label={`${blockLabels[id]} nach unten`} disabled={index === blockOrder.length - 1} onClick={() => persistOrder(shiftNexusBlock(blockOrder, id, 1))}>↓</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => persistOrder(normalizeNexusOrder(null))}>Standardreihenfolge wiederherstellen</button>
          </div>
        )}

        <section className="nexus-signal-section" aria-labelledby="nexus-signals-title" style={blockStyle("signals")}>
          <header className="nexus-section-head">
            <div><span>LIVE SIGNALS</span><h2 id="nexus-signals-title">Das System auf einen Blick</h2></div>
            <p>Echte lokale Daten, keine erfundenen Kennzahlen.</p>
          </header>
          <div className="nexus-signal-grid">
            {signalCards.map((card) => <SignalCard key={card.tab} {...card} onNavigate={onNavigate} reduceMotion={!!reduceMotion} />)}
          </div>
        </section>

        {/* ⚡ 50-Funktionen Welle 6: „Schnell erledigen" — Ein-Klick-Aktionen
            (blendet sich selbst aus, wenn nichts ansteht). */}
        <div style={{ marginTop: 4, ...blockStyle("quick") }}>
          <DashboardSchnellErledigen onNavigate={onNavigate} />
        </div>

        {entdeckungen.length > 0 && (
          <section aria-labelledby="nexus-discover-title" style={{ marginTop: 4, ...blockStyle("discover") }}>
            <header className="nexus-section-head">
              <button type="button" onClick={() => toggleSektion("discover")} aria-expanded={!sektionZu.discover}
                style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", color: "inherit", cursor: "pointer", textAlign: "left", padding: 0 }}>
                <ChevronRight size={16} aria-hidden="true" style={{ transition: "transform 0.15s ease", transform: sektionZu.discover ? "none" : "rotate(90deg)", flex: "none", opacity: 0.7 }} />
                <div><span>HEUTE ENTDECKT</span><h2 id="nexus-discover-title">Was RED heute in deinen Daten fand</h2></div>
              </button>
              <button type="button" onClick={() => onNavigate("discover")}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "var(--muted-c)", cursor: "pointer", fontSize: 13 }}>
                Alle {entdeckungen.length} <ArrowRight size={15} />
              </button>
            </header>
            {!sektionZu.discover && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
              {entdeckungen.slice(0, 6).map((e, i) => (
                <button key={`${e.typ}-${i}`} type="button" onClick={() => onNavigate(e.zielTab)}
                  style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "12px 14px", borderRadius: 8, border: "1px solid var(--red-border, rgba(224,110,112,0.12))", borderLeft: "2px solid var(--red-warm-gold, #e0404d)", background: "var(--red-graphite, #111214)", color: "inherit", cursor: "pointer" }}>
                  <span style={{ fontSize: 22, lineHeight: 1, flex: "none" }}>{e.icon}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: "block", fontSize: 13.5 }}>{e.titel}</strong>
                    <small style={{ color: "var(--muted-c)", fontSize: 11.5 }}>{e.detail}</small>
                  </span>
                  <ChevronRight size={15} style={{ flex: "none", opacity: 0.6 }} />
                </button>
              ))}
            </div>
            )}
          </section>
        )}

        <section className="nexus-operations" aria-label="Heutige Mission und Zeitlinie" style={blockStyle("operations")}>
          <article className={`nexus-mission-board${dayComplete ? " is-day-close" : ""}`}>
            <header><span><Target size={15} /> {dayComplete ? "TAGESABSCHLUSS" : "MISSION / JETZT"}</span><small>{dayComplete ? "ruhig" : snapshot.mission.kind}</small></header>
            <div className="nexus-mission-copy">
              <p>{dayComplete ? "Für heute ist genug" : snapshot.mission.eyebrow}</p>
              <h2>{dayComplete ? "Dein Tag darf ruhig enden" : snapshot.mission.title}</h2>
              <span>{dayComplete ? "Keine dringende Aufgabe ist offen. Halte einen Gedanken für morgen fest oder schließe RED bewusst für heute." : snapshot.mission.detail}</span>
            </div>
            <div className="nexus-mission-footer">
              <button onClick={() => onNavigate(dayComplete ? "planung" : snapshot.mission.tab)}>{dayComplete ? "Morgen vorbereiten" : snapshot.mission.action}<ArrowRight size={16} /></button>
              <div><strong>{snapshot.lifeScore ?? 0}</strong><span>Life Score<br />{snapshot.activeLifeAreas}/{snapshot.totalLifeAreas} aktiv</span></div>
            </div>
          </article>

          <aside className="nexus-timeline-panel">
            <header><span><CalendarClock size={15} /> NÄCHSTE IMPULSE</span><button title="Kalender öffnen" aria-label="Kalender öffnen" onClick={() => onNavigate("kalender")}><ArrowRight size={15} /></button></header>
            {snapshot.upcoming.length ? snapshot.upcoming.map((entry, index) => (
              <button key={`${entry.date}-${entry.text}-${index}`} onClick={() => onNavigate(entry.tab as TabId)}>
                <time>{new Intl.DateTimeFormat("de-CH", { day: "2-digit", month: "2-digit" }).format(new Date(`${entry.date}T12:00:00`))}</time>
                <span><strong>{entry.text}</strong><small>{entry.sub || "Geplant"}</small></span>
                <ChevronRight size={15} />
              </button>
            )) : (
              <div className="nexus-empty-state"><Clock3 size={22} /><strong>Zeitfenster frei</strong><span>Keine nahen Termine oder Fristen.</span><button onClick={() => onNavigate("planung")}>Fokus planen</button></div>
            )}
          </aside>
        </section>

        <section className="nexus-space-library" aria-labelledby="nexus-library-title" style={blockStyle("apps")}>
          <KlappHeader eyebrow="RED OS APPS" titel="Alle Bereiche" id="nexus-library-title"
            sub={`${DOMAINS.length} eigenständige Apps · Wechsel dauerhaft über dein Profil.`}
            zu={istSektionZu("apps", true)} onToggle={() => toggleSektion("apps")} />
          {!istSektionZu("apps", true) && <div className="nexus-domain-grid">
            {DOMAINS.map((domain) => {
              const statusId = STATUS_SPACE[domain.id];
              const status = statusId ? liveStatus[statusId] : domain.tone;
              return (
                <button key={domain.id} style={{ "--nexus-accent": domain.accent } as React.CSSProperties} onClick={() => onNavigate(domainHome(domain))}>
                  <span><RedDomainIcon domainId={domain.id} size={19} /></span>
                  <div><strong>{domain.label}</strong><small>{status}</small></div>
                  <ChevronRight size={16} />
                </button>
              );
            })}
          </div>}
        </section>

        {/* 🧩 50-Funktionen Welle 1: „Dein Tag im Blick" — 10 Micro-Karten
            (reine Ableitung; die meisten blenden sich bei leerem Zustand aus). */}
        <section aria-labelledby="nexus-blick-title" style={{ marginTop: 4, ...blockStyle("blick") }}>
          <KlappHeader eyebrow="DEIN TAG IM BLICK" titel="Kleine Helfer, große Übersicht" id="nexus-blick-title"
            sub="Geburtstage, Serien, Budget, Aufgaben — aus deinen echten Daten." zu={istSektionZu("blick", true)} onToggle={() => toggleSektion("blick")} />
          {!istSektionZu("blick", true) && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              <HeuteGeschafftWidget onNavigate={onNavigate} />
              <NaechsterTerminWidget onNavigate={onNavigate} />
              <GeburtstageWidget onNavigate={onNavigate} />
              <FokusAufgabenWidget onNavigate={onNavigate} />
              <StreaksWidget onNavigate={onNavigate} />
              <ChallengeWidget onNavigate={onNavigate} />
              <BudgetAmpelWidget onNavigate={onNavigate} />
              <SparquoteWidget onNavigate={onNavigate} />
              <MedikamenteWidget onNavigate={onNavigate} />
              <BlutdruckWidget onNavigate={onNavigate} />
              <SchritteWidget onNavigate={onNavigate} />
              <FitnessWidget onNavigate={onNavigate} />
              <InboxWidget onNavigate={onNavigate} />
              <EinkaufWidget onNavigate={onNavigate} />
              <LeseWidget onNavigate={onNavigate} />
              <KinoWidget onNavigate={onNavigate} />
              <DokumenteWidget onNavigate={onNavigate} />
            </div>
          )}
        </section>

        {/* 📈 50-Funktionen Welle 4: „Fortschritt & Trends" — 10 rollierende Kennzahlen. */}
        {hatTrends && (
          <section aria-labelledby="nexus-trends-title" style={{ marginTop: 4, ...blockStyle("trends") }}>
            <KlappHeader eyebrow="FORTSCHRITT & TRENDS" titel="Wie es sich entwickelt" id="nexus-trends-title"
              sub="Rollierende 7- und 30-Tage-Kennzahlen aus deinen echten Daten." zu={istSektionZu("trends", true)} onToggle={() => toggleSektion("trends")} />
            {!istSektionZu("trends", true) && <DashboardTrends onNavigate={onNavigate} />}
          </section>
        )}

        <footer className="nexus-resume" style={blockStyle("recent")}>
          <div><Gauge size={16} /><span><strong>Weiterarbeiten</strong><small>Deine zuletzt geöffneten Module</small></span></div>
          <nav aria-label="Zuletzt besuchte Module">
            {recent.length ? recent.map(({ tab, meta }) => (
              <button key={tab} onClick={() => onNavigate(tab)}>{meta!.label}<ArrowRight size={14} /></button>
            )) : <button onClick={() => onNavigate("knowledge")}>Brain starten<ArrowRight size={14} /></button>}
          </nav>
        </footer>
      </div>
    </div>
  );
}

function SignalCard({
  icon,
  label,
  value,
  detail,
  accent,
  tab,
  onNavigate,
  reduceMotion,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
  accent: string;
  tab: TabId;
  onNavigate: (tab: TabId) => void;
  reduceMotion: boolean;
}) {
  return (
    <motion.button
      style={{ "--nexus-accent": accent } as React.CSSProperties}
      onClick={() => onNavigate(tab)}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      viewport={{ once: true, amount: 0.4 }}
    >
      <span>{icon}</span>
      <small>{label}</small>
      <strong>{value}</strong>
      <p>{detail}</p>
      <ArrowRight size={15} />
    </motion.button>
  );
}
