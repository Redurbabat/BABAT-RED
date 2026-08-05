import { lazy, Suspense, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  CircleDot,
  LockKeyhole,
  Radio,
  Layers3,
  type LucideIcon,
} from "lucide-react";
import { RedDomainIcon } from "../red-os/RedDomainIcon";
import { groupOverviewModules, uniqueOverviewModules } from "./overviewModules";
import "./SpaceCommandCenter.css";

const SpaceUniverse = lazy(() => import("../../apps/home/nexus/NexusUniverse"));

export interface WowStat {
  label: string;
  value: string;
  detail: string;
  accent: string;
  ico?: string;
  icon?: LucideIcon;
  tab?: string;
}

export interface WowModule {
  label: string;
  detail: ReactNode;
  tab: string;
  accent?: string;
  icon?: LucideIcon;
  group?: string;
}

interface WowAction {
  label: string;
  tab: string;
  primary?: boolean;
  icon?: LucideIcon;
}

export function WowOverview({
  eyebrow,
  title,
  subtitle,
  accent,
  domainId = "home",
  statusText = "Lokal verfügbar",
  stats,
  modules = [],
  onNavigate,
  actions,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: string;
  domainId?: string;
  statusText?: string;
  stats: WowStat[];
  modules?: WowModule[];
  onNavigate: (tab: string) => void;
  actions?: WowAction[];
  children?: ReactNode;
}) {
  const reducedMotion = !!useReducedMotion();
  const uniqueModules = useMemo(() => uniqueOverviewModules(modules), [modules]);
  const moduleGroups = useMemo(() => groupOverviewModules(modules), [modules]);
  const sceneItems = useMemo(() => {
    const candidates: WowModule[] = uniqueModules.length
      ? uniqueModules
      : (actions ?? []).map((action) => ({
          label: action.label,
          detail: "Direkt öffnen",
          tab: action.tab,
        }));

    return candidates.slice(0, 9).map((item, index) => ({
      id: item.tab,
      label: item.label,
      accent: item.accent ?? stats[index % Math.max(stats.length, 1)]?.accent ?? accent,
    }));
  }, [accent, actions, stats, uniqueModules]);
  const [activeSceneId, setActiveSceneId] = useState(sceneItems[0]?.id ?? "");
  const activeModule = uniqueModules.find((module) => module.tab === activeSceneId) ?? uniqueModules[0];
  const style = { "--space-command-accent": accent } as CSSProperties;

  return (
    <div className="space-command-view wow-view" style={style} data-domain={domainId}>
      <motion.section
        className="space-command-stage"
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="space-command-scene" aria-hidden="true">
          {sceneItems.length > 0 && (
            <Suspense fallback={<div className="space-command-scene-fallback"><CircleDot size={38} /></div>}>
              <SpaceUniverse
                spaces={sceneItems}
                activeId={activeSceneId}
                onActivate={(id) => setActiveSceneId(id ?? sceneItems[0]?.id ?? "")}
                onSelect={onNavigate}
              />
            </Suspense>
          )}
        </div>
        <div className="space-command-grid" aria-hidden="true" />
        <div className="space-command-veil" aria-hidden="true" />

        <div className="space-command-copy">
          <div className="space-command-kicker">
            <span><RedDomainIcon domainId={domainId} size={14} /></span>
            {eyebrow}
          </div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          {actions && actions.length > 0 && (
            <div className="space-command-actions">
              {actions.map((action) => {
                const ActionIcon = action.icon ?? ArrowUpRight;
                return (
                  <button
                    key={`${action.tab}-${action.label}`}
                    type="button"
                    className={action.primary ? "primary" : undefined}
                    onClick={() => onNavigate(action.tab)}
                  >
                    <ActionIcon size={15} aria-hidden="true" />
                    <span>{action.label}</span>
                  </button>
                );
              })}
            </div>
          )}
          <div className="space-command-status">
            <span className="space-command-live"><i /> {statusText}</span>
            <span><LockKeyhole size={13} aria-hidden="true" /> Private Daten bleiben lokal</span>
          </div>
        </div>

        {activeModule && (
          <div className="space-command-readout" aria-hidden="true">
            <Radio size={14} />
            <span><small>Aktiver Knoten</small><strong>{activeModule.label}</strong></span>
            <em title={typeof activeModule.detail === "string" ? activeModule.detail : undefined}>{activeModule.detail}</em>
          </div>
        )}
      </motion.section>

      {stats.length > 0 && (
        <section className="space-signal-section" aria-label={`${title} Status`}>
          <header>
            <span><Activity size={15} aria-hidden="true" /> Live-Signale</span>
            <small>{stats.length} Systeme verbunden</small>
          </header>
          <div className="space-signal-grid">
            {stats.map((stat, index) => {
              const StatIcon = stat.icon;
              return (
                <motion.button
                  key={stat.label}
                  type="button"
                  className="space-signal-cell"
                  style={{ "--signal-accent": stat.accent } as CSSProperties}
                  onClick={stat.tab ? () => onNavigate(stat.tab as string) : undefined}
                  disabled={!stat.tab}
                  whileHover={!reducedMotion && stat.tab ? { y: -3 } : undefined}
                  transition={{ duration: 0.18 }}
                >
                  <span className="space-signal-icon">
                    {StatIcon ? <StatIcon size={17} aria-hidden="true" /> : stat.ico ? <span aria-hidden="true">{stat.ico}</span> : <RedDomainIcon domainId={domainId} size={17} />}
                  </span>
                  <span className="space-signal-copy"><small>{stat.label}</small><strong>{stat.value}</strong><em title={stat.detail}>{stat.detail}</em></span>
                  <span className="space-signal-index">0{index + 1}</span>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {stats.length === 0 && (
        <section className="space-specific-empty" role="status">
          <strong>Noch keine Statusdaten für {title}</strong>
          <span>Öffne ein Modul und erfasse den ersten lokalen Eintrag.</span>
        </section>
      )}

      {uniqueModules.length > 0 && (
        <section className="space-module-section" aria-label={`${title} Module`}>
          <header><div><span>Aufgabenbereiche</span><h2>Module</h2></div><small>{uniqueModules.length} direkt verfügbar · {moduleGroups.length} Gruppen</small></header>
          {moduleGroups.map((group) => <div className="space-module-group" key={group.label}>
            <h3><Layers3 size={14} aria-hidden="true" />{group.label}</h3>
            <div className="space-module-grid">
            {group.modules.map((module) => {
              const index = uniqueModules.indexOf(module);
              const ModuleIcon = module.icon;
              return (
                <motion.button
                  key={`${module.tab}-${module.label}`}
                  type="button"
                  className={activeSceneId === module.tab ? "active" : undefined}
                  style={{ "--module-accent": module.accent ?? accent } as CSSProperties}
                  onMouseEnter={() => setActiveSceneId(module.tab)}
                  onFocus={() => setActiveSceneId(module.tab)}
                  onClick={() => onNavigate(module.tab)}
                  whileHover={!reducedMotion ? { x: 3 } : undefined}
                >
                  <span className="space-module-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="space-module-icon">{ModuleIcon ? <ModuleIcon size={18} /> : <RedDomainIcon domainId={domainId} size={18} />}</span>
                  <span><strong>{module.label}</strong><small>{module.detail}</small></span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </motion.button>
              );
            })}
            </div>
          </div>
          )}
        </section>
      )}

      {uniqueModules.length === 0 && (
        <section className="space-specific-empty" role="status">
          <strong>Keine aktiven Module in {title}</strong>
          <span>Verborgene Module findest du bewusst über Profil → Module verwalten.</span>
        </section>
      )}

      {children && <div className="space-command-content">{children}</div>}
    </div>
  );
}
