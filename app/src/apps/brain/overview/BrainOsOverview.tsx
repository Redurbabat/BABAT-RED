import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { alleTags, dailyStreakInfo, leseRedOs, neueNotiz, offeneAufgaben, parseWikilinks } from "../wissen/services/WissenService";
import { baueUniversum } from "../wissensgraph/UniversumGraph";
import { analyzeGraph } from "../wissensgraph/GraphInsights";
import { BrainPulseMap } from "./BrainPulseMap";
import { BrainVaultConnection } from "./BrainVaultConnection";
import {
  BookMarked,
  BookOpenText,
  BrainCircuit,
  ChevronRight,
  Dna,
  Library,
  Link2,
  Network,
  Scale,
  SearchX,
  TrendingUp,
  Trophy,
  Waypoints,
  type LucideIcon,
} from "lucide-react";

type Props = { onNavigate: (tab: TabId) => void; showToast: (message: string) => void };

const MODULES: { tab: TabId; label: string; description: string; icon: LucideIcon; tone: string }[] = [
  { tab: "wissen", label: "Notizen", description: "Markdown, Wikilinks und PARA", icon: BookOpenText, tone: "Erfassen" },
  { tab: "wissensgraph", label: "Graph", description: "Verbindungen räumlich erkunden", icon: Network, tone: "Erkunden" },
  { tab: "pflege", label: "Graph-Pflege", description: "Lücken und Waisen reparieren", icon: Waypoints, tone: "Pflegen" },
  { tab: "memoryrank", label: "Gedächtnis-Rang", description: "Wichtiges Wissen priorisieren", icon: Trophy, tone: "Ordnen" },
  { tab: "dna", label: "Wissens-DNA", description: "Muster im Denken erkennen", icon: Dna, tone: "Verstehen" },
  { tab: "verbindungen", label: "Verbindungen", description: "Neue Beziehungen entdecken", icon: Link2, tone: "Verbinden" },
  { tab: "luecken", label: "Wissenslücken", description: "Fehlendes Wissen sichtbar machen", icon: SearchX, tone: "Entdecken" },
  { tab: "widerspruch", label: "Widersprüche", description: "Widersprüche systematisch prüfen", icon: Scale, tone: "Prüfen" },
  { tab: "reasoning", label: "Denkwege", description: "Gedanken und Entscheidungen ordnen", icon: BrainCircuit, tone: "Denken" },
  { tab: "wiki", label: "Persönliches Wiki", description: "Begriffe als Wissenssystem", icon: Library, tone: "Begriffe" },
  { tab: "zins", label: "Wissenszuwachs", description: "Wissen mit Langzeitwirkung", icon: TrendingUp, tone: "Wachsen" },
  { tab: "handbuch", label: "Handbuch", description: "Dein persönliches Betriebshandbuch", icon: BookMarked, tone: "Betreiben" },
];

export function BrainOsOverview({ onNavigate, showToast }: Props) {
  const [db, update] = useDB();
  const [capture, setCapture] = useState("");
  const [moduleQuery, setModuleQuery] = useState("");
  const redOs = leseRedOs(db);
  const notes = redOs.notizen.filter((note) => !note.vorlage);
  const graph = useMemo(() => baueUniversum(db), [db]);
  const insights = useMemo(() => analyzeGraph(graph.knoten, graph.kanten), [graph]);
  const tags = useMemo(() => alleTags(notes), [notes]);
  const tasks = useMemo(() => offeneAufgaben(notes), [notes]);
  const links = useMemo(() => notes.reduce((sum, note) => sum + parseWikilinks(note.inhalt).length, 0), [notes]);
  const streak = useMemo(() => dailyStreakInfo(notes).streak, [notes]);
  const recent = useMemo(() => [...notes].sort((a, b) => b.geaendert.localeCompare(a.geaendert)).slice(0, 5), [notes]);
  const filteredModules = MODULES.filter((module) => `${module.label} ${module.description}`.toLowerCase().includes(moduleQuery.toLowerCase()));

  const quickCapture = () => {
    const title = capture.trim();
    if (!title) return;
    const { mutator } = neueNotiz(title, "inbox", `# ${title}\n\n`);
    update(mutator);
    setCapture("");
    showToast(`„${title}" wurde sicher in der Brain Inbox gespeichert.`);
  };

  return (
    <div className="brain-os-app">
      <header className="brain-os-header">
        <div className="brain-os-brand"><span>R</span><div><b>RED BRAIN</b><small>Dein Wissenssystem</small></div></div>
        <nav aria-label="Brain Hauptnavigation">
          <button className="active">Übersicht</button>
          <button onClick={() => onNavigate("wissen")}>Notizen</button>
          <button onClick={() => onNavigate("wissensgraph")}>Graph</button>
          <button onClick={() => onNavigate("brainanalyse")}>Analyse</button>
        </nav>
        <div className="brain-os-status"><i /> Local-first</div>
      </header>

      <section className="brain-os-command">
        <div>
          <span className="brain-kicker">BRAIN OS · COMMAND DECK</span>
          <h1>Was möchtest du heute verstehen?</h1>
          <p>Erfassen, verbinden, verdichten und wiederfinden. Dein Wissen bleibt lokal und wächst als System.</p>
        </div>
        <div className="brain-capture">
          <input value={capture} onChange={(event) => setCapture(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") quickCapture(); }} placeholder="Gedanke, Idee oder Notiz erfassen …" aria-label="Schnelle Notiz erfassen" />
          <button onClick={quickCapture} disabled={!capture.trim()} aria-label="Notiz in Inbox speichern" title="Notiz in Inbox speichern">+</button>
        </div>
      </section>

      <section className="brain-os-metrics" aria-label="Brain Status">
        <Metric value={notes.length} label="Notizen" detail={`${redOs.notizen.filter((note) => note.ordner === "inbox").length} in Inbox`} />
        <Metric value={links} label="Wikilinks" detail={`${tags.length} aktive Tags`} />
        <Metric value={insights.score} suffix="%" label="Graph Health" detail={`${insights.components} Wissensinseln`} accent />
        <Metric value={tasks.length} label="Offene Fäden" detail={`${streak} Tage Daily Streak`} warning={tasks.length > 0} />
      </section>

      <BrainVaultConnection notes={redOs.notizen} showToast={showToast} />

      <section className="brain-os-main-grid">
        <BrainPulseMap nodes={graph.knoten} edges={graph.kanten} onOpen={() => onNavigate("wissensgraph")} />
        <article className="brain-os-briefing">
          <header><span className="brain-kicker">Dein Wissen heute</span><b>{insights.score >= 70 ? "Stabiles Wissensnetz" : "Brain wächst"}</b></header>
          <div className="brain-briefing-score"><strong>{insights.score}</strong><span><b>Graph Health</b><small>{insights.crossSpace} Brücken zwischen Spaces</small></span></div>
          <div className="brain-briefing-signals">
            {insights.opportunities.map((item, index) => <p key={item}><span>0{index + 1}</span>{item}</p>)}
          </div>
          <button onClick={() => onNavigate("pflege")}>Brain optimieren →</button>
        </article>
      </section>

      <section className="brain-os-workspace">
        <div className="brain-os-section-head"><div><span className="brain-kicker">WORKSPACES</span><h2>Brain Modules</h2></div><input value={moduleQuery} onChange={(event) => setModuleQuery(event.target.value)} placeholder="Module filtern" aria-label="Brain Module filtern" /></div>
        <div className="brain-module-grid">
          {filteredModules.map((module) => {
            const ModuleIcon = module.icon;
            return (
              <button key={module.tab} onClick={() => onNavigate(module.tab)}>
                <span><ModuleIcon size={14} /></span><small>{module.tone}</small><b>{module.label}</b><p>{module.description}</p><em><ChevronRight size={13} /></em>
              </button>
            );
          })}
        </div>
      </section>

      <section className="brain-os-lower-grid">
        <article className="brain-recent">
          <header><div><span className="brain-kicker">RECENT MEMORY</span><h2>Zuletzt bearbeitet</h2></div><button onClick={() => onNavigate("wissen")}>Alle Notizen</button></header>
          {recent.length ? recent.map((note) => <button key={note.id} onClick={() => onNavigate("wissen")}><i /><span><b>{note.titel}</b><small>{note.ordner} · {new Date(note.geaendert).toLocaleDateString("de-CH")}</small></span><em>{parseWikilinks(note.inhalt).length} Links</em></button>) : <p>Noch keine Notizen vorhanden.</p>}
        </article>
        <article className="brain-topics">
          <header><span className="brain-kicker">Aktive Themen</span><h2>Themenradar</h2></header>
          <div>{tags.slice(0, 12).map((tag) => <button key={tag.tag} onClick={() => onNavigate("wissen")}><span>#{tag.tag}</span><b>{tag.anzahl}</b></button>)}</div>
          {!tags.length && <p>Tags erscheinen automatisch aus deinen Notizen.</p>}
        </article>
      </section>
    </div>
  );
}

function Metric({ value, suffix = "", label, detail, accent = false, warning = false }: { value: number; suffix?: string; label: string; detail: string; accent?: boolean; warning?: boolean }) {
  return <div className={`${accent ? "accent" : ""}${warning ? " warning" : ""}`}><strong>{value}{suffix}</strong><span>{label}</span><small>{detail}</small></div>;
}
