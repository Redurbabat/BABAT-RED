import type { ComponentType } from "react";
import {
  Bot,
  BrainCircuit,
  CalendarDays,
  Files,
  FolderKanban,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Orbit,
  Settings,
  Wrench,
} from "lucide-react";

type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
  "aria-hidden"?: boolean;
};

const DOMAIN_ICONS: Record<string, ComponentType<IconProps>> = {
  home: House,
  calendar: CalendarDays,
  time: CalendarDays,
  learning: GraduationCap,
  brain: BrainCircuit,
  knowledge: BrainCircuit,
  projects: FolderKanban,
  finance: Landmark,
  health: HeartPulse,
  documents: Files,
  files: Files,
  universe: Orbit,
  ai: Bot,
  tools: Wrench,
  settings: Settings,
  system: Settings,
};

export function RedDomainIcon({
  domainId,
  size = 18,
  className,
}: {
  domainId: string;
  size?: number;
  className?: string;
}) {
  const Icon = DOMAIN_ICONS[domainId] ?? Orbit;
  return <Icon aria-hidden size={size} strokeWidth={1.7} className={className} />;
}
