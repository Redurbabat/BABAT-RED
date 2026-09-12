import { PanelLeftClose, PanelLeftOpen, Star } from "lucide-react";
import type { TabId } from "../redOsSpaces";
import { RedDomainIcon } from "../../components/red-os/RedDomainIcon";
import { RedModuleIcon } from "../../components/red-os/RedModuleIcon";
import type { DomainDefinition } from "../../kernel/registry/domainRegistry";
import type { QuietArea } from "./quietAreas";
import { featureForTab } from "../../kernel/registry/featureRegistry";
import { moduleVisibleInNavigation } from "../../apps/settings/module/services/ModulFlagService";
import { leseFavoriten } from "../../settings/favoriten";
import { alleTabsMitMeta } from "../../registry/navigationRegistry";
import "./red-desktop-domain-navigation.css";

interface RedDesktopDomainNavigationProps {
  domain: DomainDefinition;
  /* 🤫 Quiet Shell: Ist ein Weg gesetzt, zeigt die zweite Ebene SEINE Einträge.
   * Ohne Weg bleibt es bei den Abschnitten der Domäne (alter Pfad, unverändert). */
  weg?: QuietArea;
  activeTab: TabId;
  activeSectionId?: string;
  compact: boolean;
  onToggleCompact: () => void;
  onNavigate: (tab: TabId) => void;
}
export function RedDesktopDomainNavigation({
  domain,
  weg,
  activeTab,
  activeSectionId,
  compact,
  onToggleCompact,
  onNavigate,
}: RedDesktopDomainNavigationProps) {
  const metadata = alleTabsMitMeta();
  const favorites = leseFavoriten().filter((tab) => (
    featureForTab(tab)?.domainId === domain.id && moduleVisibleInNavigation(tab)
  ));

  const titel = weg?.label ?? domain.shortLabel;
  const titelIcon = weg?.iconDomainId ?? domain.id;

  return (
    <nav className={`red-product-section-nav${compact ? " is-compact" : ""}`} aria-label={`${titel} Bereiche`}>
      <button
        type="button"
        className="red-product-section-title"
        aria-expanded={!compact}
        onClick={onToggleCompact}
        title={compact ? "Bereiche ausklappen" : "Bereiche einklappen"}
      >
        {compact ? <PanelLeftOpen size={16} /> : <RedDomainIcon domainId={titelIcon} size={16} />}
        <strong>{titel}</strong>
        {!compact && <PanelLeftClose size={14} aria-hidden="true" />}
      </button>

      {!compact && favorites.length > 0 && (
        <section className="red-product-section-favorites" aria-label="Favoriten">
          <span><Star size={11} fill="currentColor" /> Favoriten</span>
          {favorites.map((tab) => (
            <button type="button" key={tab} className={activeTab === tab ? "active" : ""} onClick={() => onNavigate(tab)}>
              <RedModuleIcon tab={tab} domainId={featureForTab(tab)?.legacyDomainId ?? domain.legacyDomainIds[0]} size={14} />
              <small>{metadata[tab]?.label ?? tab}</small>
            </button>
          ))}
        </section>
      )}

      <div className="red-product-section-list">
        {weg ? weg.entries.map((entry) => {
          const active = activeTab === entry.tab;
          return (
            <button
              type="button"
              key={entry.tab}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
              aria-label={compact ? entry.label : undefined}
              title={compact ? entry.label : undefined}
              onClick={() => onNavigate(entry.tab)}
            >
              <RedModuleIcon tab={entry.tab} domainId={entry.legacyDomainId} size={15} />
              {!compact && <strong>{entry.label}</strong>}
            </button>
          );
        }) : domain.sections.map((section) => {
          const active = activeSectionId === section.id || (!activeSectionId && activeTab === section.legacyTab);
          return (
            <button
              type="button"
              key={section.id}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
              aria-label={compact ? section.label : undefined}
              title={compact ? section.label : undefined}
              onClick={() => onNavigate(section.legacyTab as TabId)}
            >
              <RedModuleIcon tab={section.legacyTab as TabId} domainId={domain.legacyDomainIds[0]} size={15} />
              {!compact && <strong>{section.label}</strong>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
