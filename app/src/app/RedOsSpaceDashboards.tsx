import { useEffect, useRef, useState } from "react";
import { useDB } from "../hooks/useDB";
import { fmtDate, iso } from "../utils/date";
import { RedButton, RedPanel } from "../components/red-os/RedOsUi";
import { WowOverview } from "../components/wow/WowOverview";
import { RedPage, RedPageGrid, RedPageMetric, RedPageSection } from "../components/standard/RedPage";
import { RedDisclosure } from "../components/standard/RedDisclosure";
import "./shell/red-domain-views.css";
import "./shell/red-tools-universe-premium.css";
import "./shell/red-alltag-premium.css";
import { berechneHealthOs } from "../apps/health/gesundheit/services/HealthOsService";
import { RedGym } from "../apps/health/gym/RedGym";
import { dokumenteStatistik, formatSize } from "../apps/documents/dokumente/services/DokumenteService";
import { useDokumenteMeta } from "../apps/documents/dokumente/services/useDokumenteMeta";
import { DocumentsOverview } from "../apps/documents/dokumente/components/DocumentsOverview";
import { SettingsOverview } from "../apps/settings/overview/SettingsOverview";
import { SettingsSpatialOverview } from "../apps/settings/overview/SettingsSpatialOverview";
import type { TabId } from "./redOsSpaces";
import {
  Activity,
  ArrowUpRight,
  ArrowLeft,
  Bell,
  BookOpen,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChartNoAxesCombined,
  CircuitBoard,
  Code2,
  Contact,
  Cpu,
  Droplets,
  Dumbbell,
  FileText,
  FolderKanban,
  Goal,
  HeartPulse,
  House,
  LockKeyhole,
  Map,
  Moon,
  Network,
  NotebookText,
  Orbit,
  PlugZap,
  RadioTower,
  Scale,
  ScanLine,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Target,
  Utensils,
  Waves,
  Wrench,
  type LucideIcon,
} from "lucide-react";

type SpaceDashboardProps = {
  onNavigate: (tab: TabId) => void;
  showToast?: (message: string) => void;
};

const HEALTH_CARD_ICONS: Record<string, LucideIcon> = {
  hydration: Droplets,
  sleep: Moon,
  biometrics: Scale,
  recovery: HeartPulse,
  bloodpressure: Activity,
  challenges: Target,
  goals: Goal,
  analytics: ChartNoAxesCombined,
  coach: BrainCircuit,
  knowledge: BookOpen,
};

function WowListe({ title, icon, rows, onNavigate }: {
  title: string; icon: LucideIcon; rows: { sub: string; main: string; tab: TabId }[]; onNavigate: (t: TabId) => void;
}) {
  const Icon = icon;
  return (
    <section className="space-data-list">
      <header><span><Icon size={15} aria-hidden="true" />{title}</span><small>{rows.length} Einträge</small></header>
      {rows.length ? (
        <div>
          {rows.map((r, i) => (
            <button key={`${r.tab}-${i}`} type="button" onClick={() => onNavigate(r.tab)}>
              <span className="space-data-index">{String(i + 1).padStart(2, "0")}</span>
              <span className="wow-row-text"><strong>{r.main}</strong><small>{r.sub}</small></span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : <p role="status" className="space-specific-empty">Für „{title}“ liegen noch keine lokalen Einträge vor.</p>}
    </section>
  );
}

export function DocumentsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db, update] = useDB();
  const quelle = useDokumenteMeta(db, update);
  const [spatial, setSpatial] = useState(false);
  const docs = quelle.docs;
  const stat = dokumenteStatistik(docs);
  const tagged = docs.filter((doc) => doc.tags.length > 0).length;
  const latest = [...docs].sort((a, b) => b.datum.localeCompare(a.datum)).slice(0, 4);

  if (!spatial) return <DocumentsOverview docs={docs} loading={quelle.laedt} error={quelle.migrationsFehler} onNavigate={onNavigate} onSpatial={() => setSpatial(true)} />;

  return (
    <div className="red-documents-spatial">
    <button type="button" onClick={() => setSpatial(false)}>Zur Dokumentübersicht</button>
    <WowOverview
      eyebrow="DOKUMENTE" title="Dokumente ordnen" accent="#c0b8a4"
      subtitle="PDFs, Rechnungen, Verträge und Scans — lokal, getaggt und mit deinem Brain verknüpfbar."
      domainId="documents"
      statusText={`${docs.length} Dokumente lokal indexiert`}
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: "Dokumente öffnen", tab: "dokumente", primary: true, icon: FileText },
        { label: "PDF-Werkzeuge", tab: "pdftools", icon: ScanLine },
        { label: "Datenschutz", tab: "datenschutz", icon: ShieldCheck },
      ]}
      stats={[
        { label: "Dokumente", value: `${docs.length}`, detail: "gespeicherte Dateien", accent: "#a3a3a3", icon: FileText, tab: "dokumente" },
        { label: "Getaggt", value: `${tagged}`, detail: "mit Tags organisiert", accent: "#c6c1b7", icon: Tag, tab: "dokumente" },
        { label: "Speicher", value: formatSize(stat.gesamtGroesse), detail: "lokal erfasst", accent: "#e0404d", icon: LockKeyhole },
      ]}
      modules={[
        { label: "Bibliothek", detail: "Dateien ansehen und organisieren", tab: "dokumente", accent: "#a3a3a3", icon: FileText },
        { label: "PDF Lab", detail: "Konvertieren, teilen und prüfen", tab: "pdftools", accent: "#c6c1b7", icon: ScanLine },
        { label: "Datenschutz", detail: "Freigaben und lokale Kontrolle", tab: "datenschutz", accent: "#34d399", icon: ShieldCheck },
        { label: "Brain Notes", detail: "Dokumentwissen weiterdenken", tab: "wissen", accent: "#e0404d", icon: BrainCircuit },
      ]}
    >
      <WowListe title="Letzte Dokumente" icon={NotebookText} onNavigate={(t) => onNavigate(t as TabId)}
        rows={latest.map((doc) => ({ main: doc.name, sub: `${doc.mime || "Datei"} · ${fmtDate(doc.datum.slice(0, 10))}`, tab: "dokumente" as TabId }))} />
    </WowOverview>
    </div>
  );
}

export function ProjectsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const [spatial, setSpatial] = useState(false);
  const activeGoals = db.ziele.filter((goal) => !goal.done);
  const doneGoals = db.ziele.filter((goal) => goal.done);
  const upcoming = db.kalender.filter((event) => event.date >= iso(new Date())).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);

  if (!spatial) return (
    <div className="red-domain-calm red-projects-calm">
      <RedPage variant="overview" appearance="premium" kicker="Projekte & Planung" title="Deine Projekte"
        lead="Vorhaben organisieren, Fortschritt sehen und den nächsten Schritt planen."
        actions={<button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht</button>}>
        <RedPageSection title="Projektüberblick">
          <RedPageGrid min="180px">
            <RedPageMetric label="Aktive Ziele" value={String(activeGoals.length)}
              hint="Offene Vorhaben" onClick={() => onNavigate("ziele")} />
            <RedPageMetric label="Erledigte Ziele" value={String(doneGoals.length)}
              hint="Abgeschlossene Vorhaben" onClick={() => onNavigate("ziele")} />
            <RedPageMetric label="Nächste Termine" value={String(upcoming.length)}
              hint="Maximal vier angezeigt" onClick={() => onNavigate("kalender")} />
          </RedPageGrid>
        </RedPageSection>
        <nav className="red-domain-shortcuts" aria-label="Projektbereiche">
          {([
            { tab: "ziele" as const, label: "Ziele", info: "Meilensteine und Fortschritt", Icon: Goal },
            { tab: "board" as const, label: "Projektboard", info: "Aufgaben und Planung", Icon: FolderKanban },
            { tab: "kalender" as const, label: "Kalender", info: "Termine und Zeit", Icon: CalendarDays },
            { tab: "baustelle" as const, label: "Baustelle", info: "Material und Ausführung", Icon: BriefcaseBusiness },
            { tab: "fokus" as const, label: "Fokus", info: "Konzentriert weiterarbeiten", Icon: Target },
            { tab: "business" as const, label: "Business", info: "Ideen und nächste Schritte", Icon: BriefcaseBusiness },
          ]).map(({ tab, label, info, Icon }) => (
            <button key={tab} type="button" onClick={() => onNavigate(tab)}>
              <Icon size={21} aria-hidden="true" />
              <span><strong>{label}</strong><small>{info}</small></span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </nav>
        <div className="red-domain-columns">
          <RedPageSection title="Aktive Vorhaben">
            <div className="red-domain-recent-list">
              {activeGoals.length ? activeGoals.slice(0, 4).map((goal) => (
                <button type="button" key={goal.id} onClick={() => onNavigate("ziele")}>
                  <span><strong>{goal.txt}</strong><small>{goal.kat || "Projekt"} · {goal.pct}% erreicht</small></span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              )) : <p role="status">Noch keine aktiven Vorhaben. Erstelle dein erstes Ziel.</p>}
            </div>
          </RedPageSection>
          <RedPageSection title="Anstehende Termine">
            <div className="red-domain-recent-list">
              {upcoming.length ? upcoming.map((event) => (
                <button type="button" key={event.id} onClick={() => onNavigate("kalender")}>
                  <span><strong>{event.title}</strong><small>{fmtDate(event.date)}{event.time ? ` · ${event.time}` : ""}</small></span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              )) : <p role="status">Keine bevorstehenden Termine erfasst.</p>}
            </div>
          </RedPageSection>
        </div>
        <RedDisclosure title="Weitere Planung" hint="Zum räumlichen Projektboard und vollständigen Überblick wechseln">
          <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht öffnen</button>
        </RedDisclosure>
      </RedPage>
    </div>
  );

  return (
    <div className="red-domain-spatial">
    <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(false)}>Zur Projektübersicht</button>
    <WowOverview
      eyebrow="PROJEKTE" title="Vorhaben steuern" accent="#c57c53"
      subtitle="Ziele, Kalender und Baustelle — deine Vorhaben in Meilensteinen und Terminen."
      domainId="projects"
      statusText={`${activeGoals.length} Vorhaben aktiv`}
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: "Ziele öffnen", tab: "ziele", primary: true, icon: Goal },
        { label: "Projektboard", tab: "board", icon: FolderKanban },
        { label: "Kalender", tab: "kalender", icon: CalendarDays },
      ]}
      stats={[
        { label: "Aktive Ziele", value: `${activeGoals.length}`, detail: "offene Vorhaben", accent: "#a88b5b", icon: Target, tab: "ziele" },
        { label: "Erledigt", value: `${doneGoals.length}`, detail: "abgeschlossene Ziele", accent: "#34d399", icon: CheckCircle2, tab: "ziele" },
        { label: "Termine", value: `${upcoming.length}`, detail: "nächste Einträge", accent: "#f2a7ab", icon: CalendarDays, tab: "kalender" },
      ]}
      modules={[
        { label: "Ziele", detail: "Fortschritt und Meilensteine", tab: "ziele", accent: "#a88b5b", icon: Goal },
        { label: "Projektboard", detail: "Vorhaben visuell steuern", tab: "board", accent: "#e0404d", icon: FolderKanban },
        { label: "Kalender", detail: "Termine und freie Zeit", tab: "kalender", accent: "#f2a7ab", icon: CalendarDays },
        { label: "Baustelle", detail: "Material und Ausführung", tab: "baustelle", accent: "#fbbf24", icon: BriefcaseBusiness },
        { label: "Fokus", detail: "Deep Work und Pomodoro", tab: "fokus", accent: "#34d399", icon: Target },
        { label: "Business", detail: "Ideen und nächste Schritte", tab: "business", accent: "#e0404d", icon: BriefcaseBusiness },
      ]}
    >
      <div className="space-data-grid">
        <WowListe title="Projekt-Fokus" icon={Target} onNavigate={(t) => onNavigate(t as TabId)}
          rows={activeGoals.slice(0, 4).map((g) => ({ main: g.txt, sub: `${g.kat || "Projekt"} · ${g.pct}%`, tab: "ziele" as TabId }))} />
        <WowListe title="Nächste Termine" icon={CalendarDays} onNavigate={(t) => onNavigate(t as TabId)}
          rows={upcoming.map((e) => ({ main: e.title, sub: `${fmtDate(e.date)}${e.time ? ` · ${e.time}` : ""}`, tab: "kalender" as TabId }))} />
      </div>
    </WowOverview>
    </div>
  );
}

/** RED Universe: data-first dashboard by default; existing 3D world is opt-in. */
export function UniverseSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const [spatial, setSpatial] = useState(false);
  const notes = db.redOs?.notizen?.filter((note) => !note.vorlage).length ?? 0;
  const goals = db.ziele.filter((goal) => !goal.done).length;
  const localRecords = notes + (db.dokumente?.length ?? 0) + db.kontakte.length;

  if (!spatial) return (
    <div className="red-domain-calm red-universe-calm">
      <RedPage variant="overview" appearance="premium" kicker="RED Universe"
        title="Dein Universe"
        lead="Welten, Digital Twin und Zusammenhänge direkt erkunden. Deine lokalen Daten bleiben bei dir."
        actions={<button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht</button>}>
        <RedPageSection title="Dein lokales Universum">
          <RedPageGrid min="180px">
            <RedPageMetric label="Notizen" value={String(notes)} hint="Vorhandene Brain-Notizen" onClick={() => onNavigate("knowledge")} />
            <RedPageMetric label="Aktive Ziele" value={String(goals)} hint="Offene Vorhaben" onClick={() => onNavigate("ziele")} />
            <RedPageMetric label="Lokale Datensätze" value={String(localRecords)}
              hint="Notizen, Dokumente und Kontakte" onClick={() => onNavigate("verbunden")} />
          </RedPageGrid>
        </RedPageSection>
        <nav className="red-domain-shortcuts red-domain-universe-shortcuts" aria-label="Universe-Bereiche">
          {([
            { tab: "universe" as const, label: "Universe", detail: "Interaktive Welten", Icon: Orbit },
            { tab: "verbunden" as const, label: "Connected", detail: "Daten und Beziehungen", Icon: Network },
            { tab: "digitaltwin" as const, label: "Digital Twin", detail: "Dein persönliches Modell", Icon: BrainCircuit },
            { tab: "space" as const, label: "Space", detail: "Sonnensystem erkunden", Icon: Orbit },
            { tab: "earth" as const, label: "Earth", detail: "Erde und Regionen", Icon: Map },
            { tab: "ocean" as const, label: "Ocean", detail: "Unterwasserwelten", Icon: Waves },
            { tab: "realm" as const, label: "Realm", detail: "Eigene Welten gestalten", Icon: Building2 },
            { tab: "city" as const, label: "RED City", detail: "Daten als Stadt erleben", Icon: Building2 },
          ]).map(({ tab, label, detail, Icon }) => (
            <button type="button" key={tab} onClick={() => onNavigate(tab)}>
              <Icon size={21} aria-hidden="true" />
              <span><strong>{label}</strong><small>{detail}</small></span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </nav>
        <RedDisclosure title="Räumliche Übersicht" hint="Die bisherige interaktive Universe-Startseite öffnen">
          <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht öffnen</button>
        </RedDisclosure>
      </RedPage>
    </div>
  );

  return (
    <div className="red-domain-spatial red-universe-spatial">
      <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(false)}>Zur Universe-Übersicht</button>
      <WowOverview
        eyebrow="RED UNIVERSE"
        title="Welten erkunden"
        subtitle="Erkundbare Welten, dein Digital Twin und verbundene Daten als räumliche RED-OS-Erfahrung."
        accent="#7d6fc9"
        domainId="universe"
        statusText={`${localRecords} lokale Datensätze`}
        onNavigate={(tab) => onNavigate(tab as TabId)}
        actions={[
          { label: "Universe öffnen", tab: "universe", primary: true, icon: Orbit },
          { label: "Digital Twin", tab: "digitaltwin", icon: Network },
          { label: "Earth", tab: "earth", icon: Map },
        ]}
        stats={[
          { label: "Knowledge Nodes", value: `${notes}`, detail: "Brain-Notizen im System", accent: "#e0404d", icon: BrainCircuit, tab: "knowledge" },
          { label: "Aktive Missionen", value: `${goals}`, detail: "offene Ziele", accent: "#fbbf24", icon: Target, tab: "ziele" },
          { label: "Lokale Datensätze", value: `${localRecords}`, detail: "Notizen, Dokumente und Kontakte", accent: "#8fa5ae", icon: Network, tab: "verbunden" },
        ]}
        modules={[
          { label: "Universe", detail: "Interaktive Space-Navigation", tab: "universe", accent: "#e0404d", icon: Orbit },
          { label: "Connected", detail: "Zusammenhänge zwischen Spaces", tab: "verbunden", accent: "#8fa5ae", icon: Network },
          { label: "Digital Twin", detail: "Persönliches Systemmodell", tab: "digitaltwin", accent: "#f2a7ab", icon: BrainCircuit },
          { label: "Space", detail: "Sonnensystem und Missionen", tab: "space", accent: "#e0404d", icon: Orbit },
          { label: "Earth", detail: "Globus und reale Orte", tab: "earth", accent: "#34d399", icon: Map },
          { label: "Ocean", detail: "Tiefe, Daten und Entdeckung", tab: "ocean", accent: "#8fa5ae", icon: Waves },
          { label: "Realm", detail: "Eigene Welten strukturieren", tab: "realm", accent: "#fbbf24", icon: Building2 },
          { label: "RED City", detail: "Systeme als Stadt verstehen", tab: "city", accent: "#e0404d", icon: Building2 },
        ]}
      />
    </div>
  );
}

/** Tools: quiet working overview. Secure context != connected local bridge. */
export function ToolsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [spatial, setSpatial] = useState(false);
  const secureContext = typeof window !== "undefined" &&
    (window.isSecureContext || window.location.hostname === "localhost");

  if (!spatial) return (
    <div className="red-domain-calm red-tools-calm">
      <RedPage variant="overview" appearance="premium" kicker="Werkzeuge & Entwicklung"
        title="Deine Werkzeuge"
        lead="Engineering, RED Code und lokale Dienste. Alles an einem Ort – ohne unnötige Ablenkung."
        actions={<button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht</button>}>
        <RedPageSection title="Arbeitsumgebung">
          <div className="red-tools-context" role="status">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>
              <strong>{secureContext ? "Sicherer Browserkontext" : "Eingeschränkter Browserkontext"}</strong>
              <small>{secureContext
                ? "HTTPS ist verfügbar. Lokale Bridges und Berechtigungen werden separat geprüft."
                : "Manche Browserfunktionen benötigen HTTPS oder localhost."}</small>
            </span>
          </div>
        </RedPageSection>
        <nav className="red-domain-shortcuts red-domain-tools-shortcuts" aria-label="Werkzeugbereiche">
          {([
            { tab: "workshop" as const, label: "Workshop", detail: "Werkzeuge und Bauprojekte", Icon: Wrench },
            { tab: "redcode" as const, label: "RED Code", detail: "Code bearbeiten und prüfen", Icon: Code2 },
            { tab: "engineer" as const, label: "Engineer", detail: "Konstruktion und Mechanik", Icon: Cpu },
            { tab: "electric" as const, label: "Electric", detail: "Elektrotechnik", Icon: PlugZap },
            { tab: "robotics" as const, label: "Robotics", detail: "Steuerung und Robotik", Icon: CircuitBoard },
            { tab: "home3d" as const, label: "Home 3D", detail: "Räume und Systeme planen", Icon: House },
            { tab: "sidecars" as const, label: "Sidecars", detail: "Lokale Dienste prüfen", Icon: RadioTower },
            { tab: "webagent" as const, label: "Web Agent", detail: "Browseraufgaben kontrollieren", Icon: Network },
          ]).map(({ tab, label, detail, Icon }) => (
            <button type="button" key={tab} onClick={() => onNavigate(tab)}>
              <Icon size={21} aria-hidden="true" />
              <span><strong>{label}</strong><small>{detail}</small></span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </nav>
        <RedDisclosure title="Vollständige Werkzeug-Übersicht" hint="Räumliches Command Center mit allen Werkzeugen">
          <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht öffnen</button>
        </RedDisclosure>
      </RedPage>
    </div>
  );

  return (
    <div className="red-domain-spatial red-tools-spatial">
      <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(false)}>Zur Werkzeugübersicht</button>
      <WowOverview
        eyebrow="WERKZEUGE"
        title="Werkzeuge einsetzen"
        subtitle="Code, Engineering, lokale Sidecars und experimentelle Werkzeuge in einer kontrollierten Arbeitsumgebung."
        accent="#7686a2"
        domainId="tools"
        statusText={secureContext ? "Sicherer Browserkontext" : "Eingeschränkter Browserkontext"}
        onNavigate={(tab) => onNavigate(tab as TabId)}
        actions={[
          { label: "Workshop öffnen", tab: "workshop", primary: true, icon: Wrench },
          { label: "RED Code", tab: "redcode", icon: Code2 },
          { label: "Sidecars", tab: "sidecars", icon: PlugZap },
        ]}
        stats={[
          { label: "Werkstätten", value: "5", detail: "Engineering-Bereiche", accent: "#b18b61", icon: Wrench, tab: "workshop" },
          { label: "Tech Labs", value: "4", detail: "Robotics bis Home 3D", accent: "#8fa5ae", icon: CircuitBoard, tab: "techlabs" },
          { label: "Browserkontext", value: secureContext ? "HTTPS" : "Prüfen", detail: "Bridge separat prüfen", accent: secureContext ? "#34d399" : "#fbbf24", icon: RadioTower, tab: "sidecars" },
        ]}
        modules={[
          { label: "Workshop", detail: "Werkzeuge und Bauprojekte", tab: "workshop", accent: "#b18b61", icon: Wrench },
          { label: "RED Code", detail: "Repository und Code-Analyse", tab: "redcode", accent: "#8fa5ae", icon: Code2 },
          { label: "Engineer", detail: "Mechanik und Konstruktion", tab: "engineer", accent: "#fbbf24", icon: Cpu },
          { label: "Electric", detail: "Elektrotechnik-Werkzeuge", tab: "electric", accent: "#34d399", icon: PlugZap },
          { label: "Robotics", detail: "Robotik und Steuerung", tab: "robotics", accent: "#f2a7ab", icon: CircuitBoard },
          { label: "Home 3D", detail: "Räume und Systeme planen", tab: "home3d", accent: "#e0404d", icon: House },
          { label: "Sidecars", detail: "Lokale Dienste verwalten", tab: "sidecars", accent: "#8fa5ae", icon: RadioTower },
          { label: "Web Agent", detail: "Browser-Aufgaben kontrollieren", tab: "webagent", accent: "#e0404d", icon: Network },
        ]}
      />
    </div>
  );
}

export function SettingsSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const [spatial, setSpatial] = useState(false);
  const forwardedSettingsJump = useRef(false);

  useEffect(() => {
    if (forwardedSettingsJump.current) return;
    try {
      if (!sessionStorage.getItem("redSettings.jumpKat")) return;
      forwardedSettingsJump.current = true;
      // RedSettings consumes and clears the category marker after this real route change.
      onNavigate("kontrolle");
    } catch {
      // Storage can be unavailable in a restrictive browser context; the overview still works.
    }
  }, [onNavigate]);

  if (spatial) return <SettingsSpatialOverview
    onNavigate={onNavigate}
    onBack={() => setSpatial(false)}
    profileName={db.profil.name || "RED Profil"}
    profileRole={db.profil.rolle}
    themeMode={db.theme.mode || "dunkel"}
    fontSize={db.settings.fontSize}
    accent={db.theme.accent || undefined}
  />;

  return <SettingsOverview
    onNavigate={onNavigate}
    profileName={db.profil.name || "RED Profil"}
    profileRole={db.profil.rolle}
    themeMode={db.theme.mode || "dunkel"}
    fontSize={db.settings.fontSize}
    lastBackup={db.settings.lastBackup || undefined}
    accent={db.theme.accent || undefined}
    onSpatial={() => setSpatial(true)}
  />;
}

export function HealthSpaceDashboard({ onNavigate, showToast }: SpaceDashboardProps) {
  const [db] = useDB();
  const stand = berechneHealthOs(db);
  const { todayScore, waterScore, habitScore, sleepScore, recoveryMode, waterToday, briefing, karten } = stand;
  const [selectedId, setSelectedId] = useState(karten[0]?.id ?? "hydration");
  const [healthView, setHealthView] = useState<"dashboard" | "gym">("dashboard");
  const selected = karten.find((k) => k.id === selectedId) ?? karten[0];
  const offeneHabits = (db.gewohnheiten || []).filter((habit) => !(habit.checks || []).includes(iso(new Date())));
  const navigateHealth = (tab: string) => {
    if (tab === "gym") {
      setHealthView("gym");
      return;
    }
    onNavigate(tab as TabId);
  };

  if (healthView === "gym") {
    return (
      <div className="health-os-space health-os-gym-view">
        <div className="health-space-subnav">
          <button onClick={() => setHealthView("dashboard")}><ArrowLeft size={15} /> Health Dashboard</button>
          <strong>RED Health OS</strong>
          <span>Gym · Training</span>
        </div>
        <RedGym showToast={showToast ?? (() => undefined)} />
      </div>
    );
  }

  return (
    <div className="health-os-space">
      <nav className="health-space-subnav" aria-label="Health OS Bereiche">
        <strong>RED Health OS</strong>
        <button className="active" onClick={() => setHealthView("dashboard")}><Activity size={14} /> Dashboard</button>
        <button onClick={() => onNavigate("fitness")}><Dumbbell size={14} /> Fitness</button>
        <button onClick={() => setHealthView("gym")}><Dumbbell size={14} /> Gym</button>
        <button onClick={() => onNavigate("gesundheit")}><HeartPulse size={14} /> Körper</button>
        <button onClick={() => onNavigate("gewohnheiten")}><Target size={14} /> Ziele</button>
        <button onClick={() => onNavigate("tagebuch")}><Moon size={14} /> Recovery</button>
        <button onClick={() => onNavigate("redai")}><BrainCircuit size={14} /> AI Coach</button>
      </nav>
      <WowOverview
        eyebrow="RED HEALTH OS"
        title="Gesundheit im Blick"
        subtitle="Training, Schlaf, Hydration und Recovery als ein verbundenes, privates Gesundheitssystem."
        accent="#dd7f6e"
        domainId="health"
        statusText={`Recovery · ${recoveryMode}`}
        onNavigate={navigateHealth}
        actions={[
          { label: "Fitness öffnen", tab: "fitness", primary: true, icon: Dumbbell },
          { label: "Gym öffnen", tab: "gym", icon: Dumbbell },
          { label: "Health-Daten", tab: "gesundheit", icon: HeartPulse },
          { label: "Recovery", tab: "tagebuch", icon: Moon },
        ]}
        stats={[
          { label: "Tageswert", value: `${todayScore}`, detail: `Recovery: ${recoveryMode}`, accent: "#a87b72", icon: HeartPulse, tab: "gesundheit" },
          { label: "Hydration", value: `${waterScore}%`, detail: `${waterToday} ml heute`, accent: "#8fa5ae", icon: Droplets, tab: "gesundheit" },
          { label: "Sleep", value: `${sleepScore}%`, detail: "aktuelles Schlafsignal", accent: "#e0404d", icon: Moon, tab: "gesundheit" },
          { label: "Habits", value: `${habitScore}%`, detail: `${offeneHabits.length} heute offen`, accent: "#34d399", icon: Target, tab: "gewohnheiten" },
        ]}
        modules={[
          { label: "RED Fitness", detail: "Heute, Plan, Einkauf und Fortschritt", tab: "fitness", accent: "#dd7f6e", icon: Dumbbell },
          { label: "Gym", detail: "Training, Übungen und Verlauf", tab: "gym", accent: "#a87b72", icon: Dumbbell },
          { label: "Körperdaten", detail: "Gewicht, Wasser und Blutdruck", tab: "gesundheit", accent: "#8fa5ae", icon: HeartPulse },
          { label: "Anatomie", detail: "Körper und Muskelgruppen erkunden", tab: "anatomy", accent: "#fbbf24", icon: Activity },
          { label: "Recovery", detail: "Schlaf, Stimmung und Belastung", tab: "tagebuch", accent: "#e0404d", icon: Moon },
          { label: "Gewohnheiten", detail: "Challenges und tägliche Ziele", tab: "gewohnheiten", accent: "#34d399", icon: Target },
          { label: "Wohl", detail: "Regeneration und Balance", tab: "wohl", accent: "#f2a7ab", icon: HeartPulse },
        ]}
      >
        <div className="health-os-grid">
          {karten.map((karte) => {
            const CardIcon = HEALTH_CARD_ICONS[karte.id] ?? Activity;
            return (
              <button
                key={karte.id}
                className={`health-module-card ${selected?.id === karte.id ? "active" : ""}`}
                onClick={() => setSelectedId(karte.id)}
              >
                <span><CardIcon size={18} /></span>
                <strong>{karte.title}</strong>
                <small>{karte.wert}</small>
                <em>{karte.subtitle}</em>
              </button>
            );
          })}
        </div>

        <div className="red-grid red-grid-main health-os-main">
          <RedPanel eyebrow={selected?.subtitle ?? "Bereich"} title={selected?.title ?? "Health"}>
            <p className="red-muted">{selected?.detail}</p>
            <div className="health-detail-list">
              {(selected?.bullets ?? []).map((bullet) => <span key={bullet}>{bullet}</span>)}
            </div>
            <div className="red-command-row">
              <RedButton tone="primary" onClick={() => selected && navigateHealth(selected.tab)}>Bereich öffnen</RedButton>
              <RedButton onClick={() => onNavigate("gesundheit")}>Health-Daten</RedButton>
            </div>
          </RedPanel>

          <RedPanel eyebrow="Daily Briefing" title="Heute">
            <div className="red-goal-list">
              {briefing.map((zeile, i) => (
                <div key={i}><span>{String(i + 1).padStart(2, "0")}</span><p>{zeile}</p></div>
              ))}
            </div>
          </RedPanel>

          <RedPanel eyebrow="Heute offen" title="Mission">
            {offeneHabits.length ? (
              offeneHabits.slice(0, 4).map((habit) => (
                <button key={habit.id} className="red-list-row" onClick={() => onNavigate("gewohnheiten")}>
                  <span><CheckCircle2 size={15} /></span>
                  <strong>{habit.name}</strong>
                </button>
              ))
            ) : (
              <p className="red-muted">Alle Gewohnheiten für heute erledigt.</p>
            )}
            <div className="red-command-row">
              <RedButton onClick={() => onNavigate("gewohnheiten")}>Challenges</RedButton>
              <RedButton onClick={() => onNavigate("tagebuch")}>Mood / Stress</RedButton>
            </div>
          </RedPanel>
        </div>
        <p className="red-muted health-privacy-note">
          <LockKeyhole size={14} /> Wasser heute: {waterToday} ml. Lokal berechnet, keine Diagnose und keine Uploads ohne Zustimmung.
        </p>
      </WowOverview>
    </div>
  );
}

export function AlltagSpaceDashboard({ onNavigate }: SpaceDashboardProps) {
  const [db] = useDB();
  const [spatial, setSpatial] = useState(false);
  const offeneArtikel = db.einkaufsliste.filter((item) => !item.done);
  const offeneEinkaeufe = offeneArtikel.length;
  const offeneErinnerungen = db.erinnerungen.filter((erinnerung) => !erinnerung.erledigt);
  const anstehend = offeneErinnerungen.length;
  const naechsteErinnerungen = [...offeneErinnerungen].sort((a, b) => a.zeit - b.zeit).slice(0, 4);
  const module = [
    { tab: "einkaufsliste" as TabId, label: "Einkaufsliste", detail: `${offeneEinkaeufe} offen` },
    { tab: "erinnerungen" as TabId, label: "Erinnerungen", detail: `${anstehend} offen` },
    { tab: "kontakte" as TabId, label: "Kontakte", detail: `${db.kontakte.length} Einträge` },
    { tab: "rezepte" as TabId, label: "Rezepte", detail: `${db.rezepte.length} gespeichert` },
    { tab: "buecher" as TabId, label: "Bücher", detail: `${db.buecher.length} erfasst` },
    { tab: "auto" as TabId, label: "Auto", detail: `${db.autoTracking.eintraege.length} Einträge` },
    { tab: "notfall" as TabId, label: "Notfall", detail: `${db.notfallKontakte.length} Kontakte` },
  ];

  if (!spatial) return (
    <div className="red-domain-calm red-alltag-calm">
      <RedPage variant="overview" appearance="premium" kicker="Alltag & Organisation"
        title="Dein Alltag"
        lead="Erinnerungen, Einkäufe und die wichtigen Dinge des täglichen Lebens im Blick."
        actions={<button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht</button>}>
        <RedPageSection title="Auf einen Blick">
          <RedPageGrid min="180px">
            <RedPageMetric label="Offene Einkäufe" value={String(offeneEinkaeufe)}
              hint="Einträge auf deiner Liste" onClick={() => onNavigate("einkaufsliste")} />
            <RedPageMetric label="Offene Erinnerungen" value={String(anstehend)}
              hint="Noch nicht erledigt" onClick={() => onNavigate("erinnerungen")} />
            <RedPageMetric label="Kontakte" value={String(db.kontakte.length)}
              hint="Lokal gespeichert" onClick={() => onNavigate("kontakte")} />
          </RedPageGrid>
        </RedPageSection>
        <RedPageSection title="Deine Bereiche">
          <nav className="red-domain-shortcuts red-alltag-shortcuts" aria-label="Alltagsbereiche">
            {module.map((item) => {
              const Icon = item.tab === "einkaufsliste" ? ShoppingCart
                : item.tab === "erinnerungen" ? Bell
                : item.tab === "kontakte" ? Contact
                : item.tab === "rezepte" ? Utensils
                : item.tab === "buecher" ? BookOpen
                : item.tab === "notfall" ? ShieldCheck
                : BriefcaseBusiness;
              return (
                <button type="button" key={item.tab} onClick={() => onNavigate(item.tab)}>
                  <Icon size={21} aria-hidden="true" />
                  <span><strong>{item.label}</strong><small>{item.detail}</small></span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              );
            })}
          </nav>
        </RedPageSection>
        <div className="red-domain-columns">
          <RedPageSection title="Noch einzukaufen"
            action={<button type="button" className="red-alltag-section-link" onClick={() => onNavigate("einkaufsliste")}>Liste öffnen <ArrowUpRight size={15} aria-hidden="true" /></button>}>
            <div className="red-domain-recent-list">
              {offeneArtikel.length ? offeneArtikel.slice(0, 4).map((item) => (
                <button type="button" key={item.id} onClick={() => onNavigate("einkaufsliste")}>
                  <span><strong>{item.name}</strong><small>{item.menge || "Auf der Liste"}</small></span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              )) : <p role="status">Alles eingekauft. Deine Liste ist aktuell leer.</p>}
            </div>
          </RedPageSection>
          <RedPageSection title="Offene Erinnerungen"
            action={<button type="button" className="red-alltag-section-link" onClick={() => onNavigate("erinnerungen")}>Alle anzeigen <ArrowUpRight size={15} aria-hidden="true" /></button>}>
            <div className="red-domain-recent-list">
              {naechsteErinnerungen.length ? naechsteErinnerungen.map((item) => (
                <button type="button" key={item.id} onClick={() => onNavigate("erinnerungen")}>
                  <span><strong>{item.text}</strong>
                    <small>{Number.isFinite(item.zeit) && item.zeit > 0
                      ? new Date(item.zeit).toLocaleString("de-CH", { dateStyle: "medium", timeStyle: "short" })
                      : "Erinnerung ohne Zeitangabe"}</small></span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              )) : <p role="status">Keine offenen Erinnerungen.</p>}
            </div>
          </RedPageSection>
        </div>
        <RedDisclosure title="Räumliche Alltagsübersicht" hint="Alle Bereiche im bisherigen Command Center ansehen">
          <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(true)}>Raumansicht öffnen</button>
        </RedDisclosure>
      </RedPage>
    </div>
  );

  return (
    <div className="red-domain-spatial red-alltag-spatial">
      <button type="button" className="red-domain-spatial-toggle" onClick={() => setSpatial(false)}>Zur Alltagsübersicht</button>
      <WowOverview
      eyebrow="ALLTAG" title="Alltag organisieren" accent="#fbbf24"
      subtitle="Einkauf, Erinnerungen, Kontakte, Rezepte, Bücher, Auto und Notfall — dein Alltag an einem Ort."
      domainId="projects"
      statusText={`${offeneEinkaeufe + anstehend} offene Alltagspunkte`}
      onNavigate={(t) => onNavigate(t as TabId)}
      actions={[
        { label: "Einkaufsliste", tab: "einkaufsliste", primary: true, icon: ShoppingCart },
        { label: "Erinnerungen", tab: "erinnerungen", icon: Bell },
        { label: "Kontakte", tab: "kontakte", icon: Contact },
      ]}
      stats={[
        { label: "Einkaufsliste", value: `${offeneEinkaeufe}`, detail: "offene Artikel", accent: "#fbbf24", icon: ShoppingCart, tab: "einkaufsliste" },
        { label: "Erinnerungen", value: `${anstehend}`, detail: "anstehend", accent: "#f2a7ab", icon: Bell, tab: "erinnerungen" },
        { label: "Kontakte", value: `${db.kontakte.length}`, detail: "gespeichert", accent: "#e0404d", icon: Contact, tab: "kontakte" },
      ]}
      modules={module.map((item) => ({
        ...item,
        accent: item.tab === "notfall" ? "#a87b72" : "#fbbf24",
        icon: item.tab === "einkaufsliste" ? ShoppingCart
          : item.tab === "erinnerungen" ? Bell
            : item.tab === "kontakte" ? Contact
              : item.tab === "rezepte" ? Utensils
                : item.tab === "buecher" ? BookOpen
                  : item.tab === "notfall" ? ShieldCheck
                    : BriefcaseBusiness,
      }))}
      />
    </div>
  );
}
