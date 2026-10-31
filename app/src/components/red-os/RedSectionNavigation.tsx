import { useState, type CSSProperties } from "react";
import { ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen, Star } from "lucide-react";
import type { TabId } from "../../app/redOsSpaces";
import { wurdeBesucht } from "../../app/zuletztTabs";
import type { DB } from "../../database/schema";
import { modulSichtbar } from "../../apps/settings/module/services/ModulFlagService";
import { preloadTab } from "../../registry/moduleRegistry";
import { alleTabsMitMeta, domainVonTab, type NavDomain } from "../../registry/navigationRegistry";
import { istFavorit, leseFavoriten, ordneFavorit, toggleFavorit } from "../../settings/favoriten";
import { immersionsTabLabel, immersionsDomainLabel } from "../../settings/immersion";
import { RedDomainIcon } from "./RedDomainIcon";
import { RedModuleIcon } from "./RedModuleIcon";
import "./RedSectionNavigation.css";

type RedSectionNavigationProps = {
  domain: NavDomain;
  activeTab: TabId;
  db: DB;
  compact: boolean;
  onToggleCompact: () => void;
  onNavigate: (tab: TabId) => void;
};

const MODULE_PREVIEW_LIMIT = 10;

export function RedSectionNavigation({
  domain,
  activeTab,
  db,
  compact,
  onToggleCompact,
  onNavigate,
}: RedSectionNavigationProps) {
  const [draggedFavorite, setDraggedFavorite] = useState<TabId | null>(null);
  const [expandedDomains, setExpandedDomains] = useState<Record<string, boolean>>({});
  // Im Einzel-App-Modus und in der normalen Bereichsnavigation dürfen oben
  // ausschließlich Favoriten dieser App erscheinen.
  const favorites = leseFavoriten().filter((tab) => domainVonTab(tab).id === domain.id);
  const modules = domain.module.filter((item) => modulSichtbar(item.tab) && !item.versteckt);
  const isExpandable = modules.length > MODULE_PREVIEW_LIMIT;
  const isExpanded = !!expandedDomains[domain.id];
  const previewModules = modules.slice(0, MODULE_PREVIEW_LIMIT);
  const activeModule = modules.find((item) => item.tab === activeTab);
  if (activeModule && !previewModules.some((item) => item.tab === activeModule.tab)) {
    previewModules.push(activeModule);
  }
  const visibleModules = isExpandable && !isExpanded ? previewModules : modules;

  return (
    <nav
      id="red-section-navigation"
      className={`red-section-sidebar${compact ? " is-compact" : ""}`}
      aria-label={`${domain.label} Navigation`}
      data-compact={compact ? "1" : "0"}
    >
      <button
        type="button"
        className="red-section-title red-section-toggle"
        aria-expanded={!compact}
        aria-controls="red-section-module-list"
        aria-label={compact ? `${domain.label} Navigation ausklappen` : `${domain.label} Navigation einklappen`}
        title={compact ? "Modul-Navigation ausklappen" : "Modul-Navigation einklappen"}
        onClick={onToggleCompact}
      >
        <span>{compact ? <PanelLeftOpen size={15} /> : <RedDomainIcon domainId={domain.id} size={15} />}</span>
        <strong>{immersionsDomainLabel(domain.id, domain.shortLabel)}</strong>
        <span className="red-section-chevron" aria-hidden="true">
          <PanelLeftClose size={14} />
        </span>
      </button>

      {favorites.length > 0 && (
        <div className="red-section-favorites" aria-label="Favoriten">
          <span className="red-section-favorites-label"><Star size={12} fill="currentColor" /> Favoriten</span>
          {favorites.map((tab) => {
            const meta = alleTabsMitMeta()[tab];
            return meta ? (
              <button
                key={tab}
                type="button"
                className="red-section-favorite"
                title={`${meta.label} - zum Sortieren ziehen`}
                aria-label={meta.label}
                onClick={() => onNavigate(tab)}
                draggable
                data-dragging={draggedFavorite === tab ? "1" : undefined}
                onDragStart={() => setDraggedFavorite(tab)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (draggedFavorite && draggedFavorite !== tab) ordneFavorit(draggedFavorite, tab);
                  setDraggedFavorite(null);
                }}
                onDragEnd={() => setDraggedFavorite(null)}
              >
                <RedModuleIcon tab={tab} domainId={domainVonTab(tab).id} size={14} />
                <small>{meta.label}</small>
              </button>
            ) : null;
          })}
        </div>
      )}

      <div id="red-section-module-list" className="red-section-items">
        {visibleModules.map((item) => {
          const badge = item.badge?.(db) ?? 0;
          const isNew = item.tab !== activeTab && !wurdeBesucht(item.tab);
          const label = immersionsTabLabel(item.tab, item.label);
          const accessibleLabel = badge > 0
            ? `${label} - ${badge} ${item.tab === "denknetz" ? "Vorschläge" : "fällig"}`
            : isNew
              ? `${label} - noch nie geöffnet`
              : label;

          const favorit = istFavorit(item.tab);
          return (
            <div className="red-section-row" key={item.tab}>
              <button
                type="button"
                className={`red-section-item${item.tab === activeTab ? " active" : ""}`}
                style={{ "--module-accent": domain.accent } as CSSProperties}
                aria-current={item.tab === activeTab ? "page" : undefined}
                aria-label={accessibleLabel}
                onClick={() => onNavigate(item.tab)}
                onMouseEnter={() => preloadTab(item.tab)}
                onFocus={() => preloadTab(item.tab)}
                title={accessibleLabel}
              >
                <span><RedModuleIcon tab={item.tab} domainId={domain.id} size={15} /></span>
                <strong>{label}</strong>
                {badge > 0 ? (
                  <span className="red-section-badge" data-e2e="nav-badge">{badge}</span>
                ) : isNew ? (
                  <span className="red-neu-punkt" data-e2e="neu-punkt" aria-hidden="true" />
                ) : null}
              </button>
              <button
                type="button"
                className={`red-section-item-star${favorit ? " active" : ""}`}
                aria-label={favorit ? `${label} aus Favoriten entfernen` : `${label} zu Favoriten hinzufügen`}
                aria-pressed={favorit}
                title={favorit ? "Favorit entfernen" : "Als Favorit anheften"}
                onClick={() => toggleFavorit(item.tab)}
              >
                <Star size={12} fill={favorit ? "currentColor" : "none"} />
              </button>
            </div>
          );
        })}
        {isExpandable && (
          <button
            type="button"
            className="red-section-more"
            aria-expanded={isExpanded}
            onClick={() => setExpandedDomains((current) => ({
              ...current,
              [domain.id]: !isExpanded,
            }))}
          >
            <span>{isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</span>
            <strong>{isExpanded ? "Weniger" : `${modules.length - previewModules.length} weitere`}</strong>
          </button>
        )}
      </div>
    </nav>
  );
}
