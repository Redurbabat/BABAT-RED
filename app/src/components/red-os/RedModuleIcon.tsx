import type { ComponentType } from "react";
import {
  Activity,
  Blocks,
  BookOpenCheck,
  Bot,
  BrainCircuit,
  BrainCog,
  Building2,
  CalendarCheck2,
  CalendarRange,
  ChartCandlestick,
  ChartNoAxesCombined,
  CircuitBoard,
  Code2,
  Columns3,
  Compass,
  Construction,
  Cpu,
  Earth,
  FileCog,
  Files,
  FlaskConical,
  FolderKanban,
  FolderOpen,
  Gauge,
  GraduationCap,
  HeartPulse,
  History,
  House,
  Languages,
  Landmark,
  Leaf,
  LockKeyhole,
  Map,
  MessageSquare,
  MoreHorizontal,
  Music2,
  Network,
  NotebookPen,
  NotebookTabs,
  Orbit,
  Palette,
  PieChart,
  PlugZap,
  Repeat2,
  ScanFace,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  WalletCards,
  Workflow,
  Wrench,
} from "lucide-react";
import { RedDomainIcon } from "./RedDomainIcon";

type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
  "aria-hidden"?: boolean;
};

const MODULE_ICONS: Record<string, ComponentType<IconProps>> = {
  dashboard: House,
  rueckblick: History,
  kompass: Compass,
  unterwegs: Map,
  music: Music2,
  homemehr: MoreHorizontal,
  learning: GraduationCap,
  lernheute: CalendarCheck2,
  schuleelektro: CircuitBoard,
  sprachen: Languages,
  lernwerkstatt: FlaskConical,
  knowledge: BrainCircuit,
  zwilling: ScanFace,
  notizen: NotebookPen,
  denknetz: Network,
  brainanalyse: ChartNoAxesCombined,
  braincoach: BookOpenCheck,
  projects: FolderKanban,
  planung: CalendarRange,
  vorhaben: Construction,
  haushalt: House,
  routinen: Repeat2,
  board: Columns3,
  finance: Landmark,
  finanzen: WalletCards,
  investai: ChartCandlestick,
  tradingjournal: NotebookTabs,
  budget: PieChart,
  health: HeartPulse,
  koerper: Activity,
  wohlprivat: Leaf,
  sicherheit: ShieldAlert,
  documents: Files,
  dokumente: FolderOpen,
  pdftools: FileCog,
  datenschutz: LockKeyhole,
  universum: Orbit,
  welten: Building2,
  naturwelten: Earth,
  aichat: MessageSquare,
  aimax: BrainCog,
  aiauto: Workflow,
  aiwerkzeuge: Blocks,
  council: Bot,
  werkstaetten: Wrench,
  techlabs: Cpu,
  redcode: Code2,
  vernetzt: PlugZap,
  settings: Settings,
  look: Palette,
  system: Gauge,
  kontrolle: SlidersHorizontal,
  schutz: ShieldCheck,
};

export function RedModuleIcon({
  tab,
  domainId,
  size = 16,
  className,
}: {
  tab: string;
  domainId: string;
  size?: number;
  className?: string;
}) {
  const Icon = MODULE_ICONS[tab];
  return Icon
    ? <Icon aria-hidden size={size} strokeWidth={1.7} className={className} />
    : <RedDomainIcon domainId={domainId} size={size} className={className} />;
}
