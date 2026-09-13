import { ChevronDown, Star } from "lucide-react";
import { useRef } from "react";
import type { TabId } from "../redOsSpaces";
import { alleTabsMitMeta } from "../../registry/navigationRegistry";
import { leseFavoriten } from "../../settings/favoriten";
import {
  type DomainDefinition,
} from "../../kernel/registry/domainRegistry";
import { featureForTab } from "../../kernel/registry/featureRegistry";
import { moduleVisibleInNavigation } from "../../apps/settings/module/services/ModulFlagService";
import { RedModuleIcon } from "../../components/red-os/RedModuleIcon";
import type { QuietArea } from "./quietAreas";
import "./red-mobile-domain-navigation.css";

interface RedMobileDomainNavigationProps {
  domain: DomainDefinition;
  /* 🤫 Quiet Shell: mobil dieselbe zweite Ebene wie auf Desktop. */
  weg?: QuietArea;
  activeTab: TabId;
  activeSectionId?: string;
  onNavigate: (tab: TabId) => void;
}

export function RedMobileDomainNavigation({ domain, weg, activeTab, activeSectionId, onNavigate }: RedMobileDomainNavigationProps) {
  const menu = useRef<HTMLDetailsElement>(null);
  const metadata = alleTabsMitMeta();
  const favorites = leseFavoriten().filter((tab) => (
    featureForTab(tab)?.domainId === domain.id && moduleVisibleInNavigation(tab)
  ));
  const current = weg?.entries.find((entry) => entry.tab === activeTab)?.label
    ?? domain.sections.find((section) => section.id === activeSectionId || section.legacyTab === activeTab)?.label
    ?? metadata[activeTab]?.label ?? domain.label;
  const navigate = (tab: TabId) => {
    if (menu.current) menu.current.open = false;
    onNavigate(tab);
  };

  return (
    <nav className="red-mobile-domain-navigation" aria-label={`${weg?.label ?? domain.label} Bereiche`}>
      <details ref={menu} key={activeTab} className="red-mobile-domain-menu" onKeyDown={(event) => {
        if (event.key !== "Escape" || !menu.current?.open) return;
        event.stopPropagation();
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }}>
      <summary><span>{current}</span><small>Bereiche</small><ChevronDown size={16} aria-hidden="true" /></summary>
      {favorites.length > 0 && (
        <div className="red-mobile-domain-favorites" aria-label={`${domain.label} Favoriten`}>
          <span><Star size={12} fill="currentColor" /> Favoriten</span>
          {favorites.map((tab) => (
            <button
              type="button"
              key={tab}
              className={activeTab === tab ? "active" : ""}
              onClick={() => navigate(tab)}
            >
              <RedModuleIcon tab={tab} domainId={domain.legacyDomainIds[0]} size={14} />
              {metadata[tab]?.label ?? tab}
            </button>
          ))}
        </div>
      )}
      <div className="red-mobile-domain-sections">
        {weg ? weg.entries.map((entry) => (
          <button
            type="button"
            key={entry.tab}
            className={activeTab === entry.tab ? "active" : ""}
            aria-current={activeTab === entry.tab ? "page" : undefined}
            onClick={() => navigate(entry.tab)}
          >
            {entry.label}
          </button>
        )) : domain.sections.map((section) => (
          <button
            type="button"
            key={section.id}
            className={activeSectionId === section.id || (!activeSectionId && activeTab === section.legacyTab) ? "active" : ""}
            aria-current={activeSectionId === section.id || (!activeSectionId && activeTab === section.legacyTab) ? "page" : undefined}
            onClick={() => navigate(section.legacyTab as TabId)}
          >
            {section.label}
          </button>
        ))}
      </div>
      </details>
    </nav>
  );
}
