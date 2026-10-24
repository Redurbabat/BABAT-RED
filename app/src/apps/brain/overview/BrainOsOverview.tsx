import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { alleTags, dailyStreakInfo, leseRedOs, neueNotiz, offeneAufgaben, parseWikilinks } from "../wissen/services/WissenService";
import { baueUniversum } from "../wissensgraph/UniversumGraph";
import { analyzeGraph } from "../wissensgraph/GraphInsights";
import { BrainPulseMap } from "./BrainPulseMap";
import { BrainVaultConnection } from "./BrainVaultConnection";
import { RedPage, RedPageSection, RedPageGrid, RedPageMetric } from "../../../components/standard/RedPage";
import { RedDisclosure } from "../../../components/standard/RedDisclosure";
import "./BrainOsOverview.css";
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
  const [mapOpen, setMapOpen] = useState(false);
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
    <div className="red-brain-calm">
      <RedPage variant="overview" appearance="premium" kicker="Wissen & Brain" title="Dein Wissen" lead="Gedanken festhalten. Notizen wiederfinden. In Ruhe weiterdenken.">
      <form className="red-brain-capture" onSubmit={(event) => { event.preventDefault(); quickCapture(); }}>
        <label htmlFor="red-brain-capture">Einen Gedanken festhalten</label>
        <div><input id="red-brain-capture" value={capture} onChange={(event) => setCapture(event.target.value)} placeholder="Was möchtest du dir merken?" />
        <button type="submit" disabled={!capture.trim()}>Notiz speichern</button></div>
      </form>
      <nav className="red-brain-entries" aria-label="Wissensbereiche">
        <button type="button" onClick={() => onNavigate("wissen")}><BookOpenText size={22} aria-hidden="true" /><span><strong>Notizen öffnen</strong><small>{notes.length} Notizen · Schreiben und ordnen</small></span><ChevronRight size={16} aria-hidden="true" /></button>
        <button type="button" onClick={() => onNavigate("documents")}><Library size={22} aria-hidden="true" /><span><strong>Dokumente</strong><small>Unterlagen und Dateien</small></span><ChevronRight size={16} aria-hidden="true" /></button>
      </nav>
      <RedPageSection title="Zuletzt bearbeitet" action={<button type="button" onClick={() => onNavigate("wissen")}>Alle Notizen</button>}>
        <div className="red-brain-recent">
          {recent.length ? recent.map((note) => <button type="button" key={note.id} onClick={() => onNavigate("wissen")} aria-label={`Notizliste öffnen – zuletzt bearbeitet: ${note.titel}`}><BookOpenText size={16} aria-hidden="true" /><span><strong>{note.titel}</strong><small>{note.ordner} · {new Date(note.geaendert).toLocaleDateString("de-CH")}</small></span><small>{parseWikilinks(note.inhalt).length} Links</small></button>) : <p>Deine zuletzt bearbeiteten Notizen erscheinen hier. Halte oben deinen ersten Gedanken fest.</p>}
        </div>
      </RedPageSection>
      <RedDisclosure title="Werkzeuge zum Weiterdenken" hint="Graph, Wiki, Wissenspflege und weitere Ansichten">
        <label className="red-brain-filter">Werkzeuge filtern<input value={moduleQuery} onChange={(event) => setModuleQuery(event.target.value)} type="search" placeholder="Zum Beispiel Wiki" /></label>
        <nav className="red-brain-tools" aria-label="Wissenswerkzeuge">
          {filteredModules.map((module) => {
            const ModuleIcon = module.icon;
            return <button type="button" key={module.tab} onClick={() => onNavigate(module.tab)}><ModuleIcon size={18} aria-hidden="true" /><span><strong>{module.label}</strong><small>{module.description}</small></span></button>;
          })}
          {!filteredModules.length && <p>Kein Werkzeug gefunden. Versuche einen anderen Suchbegriff.</p>}
        </nav>
      </RedDisclosure>
      <RedDisclosure title="Wissensnetz und Themen" hint="Kennzahlen, Verbindungen und Themenradar" onOpenChange={setMapOpen}>
      <section className="red-brain-metrics" aria-label="Brain Status">
        <RedPageGrid min="150px">
        <RedPageMetric value={String(notes.length)} label="Notizen" hint={`${redOs.notizen.filter((note) => note.ordner === "inbox").length} in Inbox`} />
        <RedPageMetric value={String(links)} label="Wikilinks" hint={`${tags.length} aktive Tags`} />
        <RedPageMetric value={`${insights.score}%`} label="Netz-Zustand" hint={`${insights.components} Wissensinseln`} />
        <RedPageMetric value={String(tasks.length)} label="Offene Fäden" hint={`${streak} Tage in Folge`} />
        </RedPageGrid>
      </section>

      <section className="brain-os-main-grid">
        {mapOpen && <BrainPulseMap nodes={graph.knoten} edges={graph.kanten} onOpen={() => onNavigate("wissensgraph")} />}
        <article className="red-brain-briefing">
          <header><span>Dein Wissen heute</span><h2>{insights.score >= 70 ? "Stabiles Wissensnetz" : "Brain wächst"}</h2></header>
          <div className="red-brain-score"><strong>{insights.score}</strong><span><b>Netz-Zustand</b><small>{insights.crossSpace} Brücken zwischen Bereichen</small></span></div>
          <div className="red-brain-signals">
            {insights.opportunities.map((item, index) => <p key={item}><span>0{index + 1}</span>{item}</p>)}
          </div>
          <button onClick={() => onNavigate("pflege")}>Brain optimieren →</button>
          <button onClick={() => onNavigate("brainanalyse")}>Analyse öffnen</button>
        </article>
      </section>

        <article className="red-brain-topics">
          <header><h2>Themenradar</h2></header>
          <div>{tags.slice(0, 12).map((tag) => <button key={tag.tag} onClick={() => onNavigate("wissen")}><span>#{tag.tag}</span><b>{tag.anzahl}</b></button>)}</div>
          {!tags.length && <p>Tags erscheinen automatisch aus deinen Notizen.</p>}
        </article>
      </RedDisclosure>
      <RedDisclosure title="Speicher und Obsidian" hint="Verbindung und Synchronisierung verwalten">
        <BrainVaultConnection notes={redOs.notizen} showToast={showToast} />
      </RedDisclosure>
      </RedPage>
    </div>
  );
}
