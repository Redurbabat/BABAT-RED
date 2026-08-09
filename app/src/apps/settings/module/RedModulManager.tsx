import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, Eye, EyeOff, RotateCcw, Search, Star, TimerReset } from "lucide-react";
import type { TabId } from "../../../app/redOsSpaces";
import { allTabUsageStats } from "../../../app/zuletztTabs";
import { RedModuleIcon } from "../../../components/red-os/RedModuleIcon";
import {
  domainRegistry,
  type DomainId,
} from "../../../kernel/registry/domainRegistry";
import {
  featureRegistry,
  featuresForDomain,
  searchableTerms,
  type FeatureDefinition,
  type FeatureVisibility,
} from "../../../kernel/registry/featureRegistry";
import { istFavorit, leseFavoriten, toggleFavorit } from "../../../settings/favoriten";
import { useFocusTrap } from "../../../hooks/useFocusTrap";
import {
  moduleVisibility,
  moduleVisibilityCounts,
  resetModuleVisibility,
  setModuleVisibility,
} from "./services/ModulFlagService";
import "./red-module-manager-2031.css";

const VISIBILITY_LABELS: Record<FeatureVisibility, string> = {
  visible: "In Navigation",
  searchOnly: "Nur Suche",
  disabled: "Deaktiviert",
};

function normalize(value: string): string {
  return value.toLocaleLowerCase("de").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function matches(feature: FeatureDefinition, query: string): boolean {
  const needle = normalize(query.trim());
  return !needle || searchableTerms(feature).some((term) => normalize(term).includes(needle));
}

function lastUsedLabel(value?: string): string {
  if (!value) return "Noch nicht verwendet";
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 86_400_000));
  if (days === 0) return "Heute verwendet";
  if (days === 1) return "Gestern verwendet";
  return `Vor ${days} Tagen verwendet`;
}

export function RedModulManager({ showToast }: { showToast: (message: string) => void }) {
  const [revision, setRevision] = useState(0);
  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(null);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<string>("all");
  const [bulkPreview, setBulkPreview] = useState<readonly FeatureDefinition[]>([]);
  const bulkDialogRef = useFocusTrap<HTMLElement>(bulkPreview.length > 0);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  void revision;

  useEffect(() => {
    if (bulkPreview.length === 0) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setBulkPreview([]);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      requestAnimationFrame(() => restoreFocusRef.current?.focus());
    };
  }, [bulkPreview.length]);

  const usage = allTabUsageStats();
  const favorites = leseFavoriten();
  const counts = moduleVisibilityCounts();
  const domains = Object.values(domainRegistry);
  const scopedFeatures = selectedDomain ? featuresForDomain(selectedDomain) : featureRegistry;
  const filtered = scopedFeatures
    .filter((feature) => section === "all" || feature.sectionId === section)
    .filter((feature) => matches(feature, query))
    .sort((left, right) => {
      const favoriteDelta = Number(istFavorit(right.legacyTab)) - Number(istFavorit(left.legacyTab));
      if (favoriteDelta) return favoriteDelta;
      return (usage[right.legacyTab]?.count30Days ?? 0) - (usage[left.legacyTab]?.count30Days ?? 0);
    });
  const selectedDefinition = selectedDomain ? domainRegistry[selectedDomain] : undefined;

  const refresh = () => setRevision((value) => value + 1);
  const changeVisibility = (tab: TabId, visibility: FeatureVisibility) => {
    if (!setModuleVisibility(tab, visibility)) {
      showToast("Kernmodule bleiben sichtbar oder die Einstellung konnte nicht gespeichert werden.");
      return;
    }
    refresh();
  };
  const openUnusedPreview = () => {
    const candidates = scopedFeatures.filter((feature) => (
      !feature.core
      && moduleVisibility(feature.legacyTab) === "visible"
      && (usage[feature.legacyTab]?.count30Days ?? 0) === 0
    ));
    setBulkPreview(candidates);
    if (candidates.length === 0) showToast("Keine ungenutzten sichtbaren Module gefunden.");
  };

  return (
    <main className="red-module-manager" data-e2e="module-manager-2031">
      <header className="red-module-manager-header">
        <div className="red-module-manager-title">
          {selectedDefinition && (
            <button
              type="button"
              className="red-module-back"
              aria-label="Zur App-Übersicht"
              onClick={() => { setSelectedDomain(null); setSection("all"); }}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <span className="red-eyebrow">RED OS Verwaltung</span>
            <h1>{selectedDefinition ? selectedDefinition.label : "Apps & Module"}</h1>
            <p>
              {selectedDefinition
                ? "Bereiche und Funktionen dieser App verwalten. Deine Daten bleiben immer erhalten."
                : "Zuerst Apps, dann Funktionen. Sichtbarkeit und Favoriten sind lokale Geräte-Einstellungen."}
            </p>
          </div>
        </div>
        <div className="red-module-summary" aria-label="Modulstatus">
          <span><Eye size={14} /> {counts.visible} sichtbar</span>
          <span><Search size={14} /> {counts.searchOnly} nur Suche</span>
          <span><EyeOff size={14} /> {counts.disabled} deaktiviert</span>
        </div>
      </header>

      <section className="red-module-toolbar" aria-label="Module filtern">
        <label className="red-module-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Module suchen</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Apps und Module suchen..."
          />
        </label>
        <button type="button" onClick={openUnusedPreview}><TimerReset size={16} /> Ungenutzte auf „Nur Suche“</button>
        <button
          type="button"
          onClick={() => {
            if (resetModuleVisibility()) {
              refresh();
              showToast("Modulsichtbarkeit zurückgesetzt");
            } else showToast("Modulsichtbarkeit konnte nicht zurückgesetzt werden");
          }}
        ><RotateCcw size={16} /> Zurücksetzen</button>
      </section>

      {!selectedDomain && !query && favorites.length > 0 && (
        <section className="red-module-favorites" aria-labelledby="red-module-favorites-title">
          <div className="red-module-section-heading">
            <div><Star size={15} fill="currentColor" /><h2 id="red-module-favorites-title">Favoriten</h2></div>
            <span>{favorites.length} von 8</span>
          </div>
          <div className="red-module-favorite-list">
            {favorites.map((tab) => {
              const feature = featureRegistry.find((item) => item.legacyTab === tab);
              return feature ? <FeatureRow key={tab} feature={feature} usage={usage[tab]} onChange={changeVisibility} onFavorite={refresh} /> : null;
            })}
          </div>
        </section>
      )}

      {!selectedDomain && !query ? (
        <section aria-labelledby="red-apps-title">
          <div className="red-module-section-heading">
            <div><h2 id="red-apps-title">Deine Apps</h2></div>
            <span>{domains.length} Apps</span>
          </div>
          <div className="red-module-app-grid">
            {domains.map((domain) => {
              const features = featuresForDomain(domain.id);
              const visible = features.filter((feature) => moduleVisibility(feature.legacyTab) === "visible").length;
              const Icon = domain.icon;
              return (
                <button
                  type="button"
                  key={domain.id}
                  className="red-module-app-card"
                  style={{ "--module-domain-accent": domain.accent } as CSSProperties}
                  onClick={() => { setSelectedDomain(domain.id); setSection("all"); }}
                >
                  <span className="red-module-app-icon"><Icon size={22} /></span>
                  <span><strong>{domain.label}</strong><small>{visible} sichtbar · {features.length} Funktionen</small></span>
                  <span aria-hidden="true">›</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section aria-labelledby="red-feature-title">
          {selectedDefinition && (
            <div className="red-module-section-tabs" aria-label={`${selectedDefinition.label} Bereiche`}>
              <button type="button" className={section === "all" ? "active" : ""} onClick={() => setSection("all")}>Alle</button>
              {selectedDefinition.sections.map((item) => (
                <button type="button" key={item.id} className={section === item.id ? "active" : ""} onClick={() => setSection(item.id)}>{item.label}</button>
              ))}
            </div>
          )}
          <div className="red-module-section-heading">
            <div><h2 id="red-feature-title">{query && !selectedDefinition ? "Suchergebnisse" : "Funktionen"}</h2></div>
            <span>{filtered.length} Treffer</span>
          </div>
          <div className="red-module-feature-list">
            {filtered.map((feature) => (
              <FeatureRow key={feature.id} feature={feature} usage={usage[feature.legacyTab]} onChange={changeVisibility} onFavorite={refresh} />
            ))}
            {filtered.length === 0 && <div className="red-module-empty"><Search size={20} /><strong>Keine Module gefunden</strong><span>Versuche einen anderen Begriff oder Bereich.</span></div>}
          </div>
        </section>
      )}

      {bulkPreview.length > 0 && (
        <div className="red-module-dialog-backdrop" role="presentation" onMouseDown={() => setBulkPreview([])}>
          <section ref={bulkDialogRef} className="red-module-dialog" role="dialog" aria-modal="true" aria-labelledby="red-bulk-title" onMouseDown={(event) => event.stopPropagation()}>
            <span className="red-eyebrow">Vorschau</span>
            <h2 id="red-bulk-title">{bulkPreview.length} ungenutzte Module ausblenden?</h2>
            <p>Sie bleiben in der globalen Suche erreichbar. Es werden keine Inhalte oder gespeicherten Daten gelöscht.</p>
            <ul>{bulkPreview.slice(0, 8).map((feature) => <li key={feature.id}>{feature.label}</li>)}</ul>
            {bulkPreview.length > 8 && <p>und {bulkPreview.length - 8} weitere</p>}
            <div className="red-module-dialog-actions">
              <button type="button" onClick={() => setBulkPreview([])}>Abbrechen</button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  bulkPreview.forEach((feature) => setModuleVisibility(feature.legacyTab, "searchOnly"));
                  setBulkPreview([]);
                  refresh();
                  showToast("Ungenutzte Module bleiben über die Suche erreichbar");
                }}
              >Übernehmen</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function FeatureRow({
  feature,
  usage,
  onChange,
  onFavorite,
}: {
  feature: FeatureDefinition;
  usage?: { count7Days: number; count30Days: number; count90Days: number; lastUsedAt?: string };
  onChange: (tab: TabId, visibility: FeatureVisibility) => void;
  onFavorite: () => void;
}) {
  const visibility = moduleVisibility(feature.legacyTab);
  const favorite = istFavorit(feature.legacyTab);
  return (
    <article className="red-module-feature-row" data-visibility={visibility}>
      <span className="red-module-feature-icon"><RedModuleIcon tab={feature.legacyTab} domainId={feature.legacyDomainId} size={18} /></span>
      <div className="red-module-feature-copy">
        <strong>{feature.label}</strong>
        <span>{domainRegistry[feature.domainId].label} · {lastUsedLabel(usage?.lastUsedAt)}</span>
        <small>{usage?.count7Days ?? 0}× / 7 Tage · {usage?.count30Days ?? 0}× / 30 Tage · {usage?.count90Days ?? 0}× / 90 Tage</small>
      </div>
      <span className="red-module-state" data-state={visibility}>{VISIBILITY_LABELS[visibility]}{feature.core ? " · Kern" : ""}</span>
      <select
        aria-label={`Sichtbarkeit für ${feature.label}`}
        value={visibility}
        disabled={feature.core}
        onChange={(event) => onChange(feature.legacyTab, event.target.value as FeatureVisibility)}
      >
        <option value="visible">In Navigation</option>
        <option value="searchOnly">Nur Suche</option>
        <option value="disabled">Deaktiviert</option>
      </select>
      <button
        type="button"
        className={`red-module-star${favorite ? " active" : ""}`}
        aria-label={favorite ? `${feature.label} aus Favoriten entfernen` : `${feature.label} als Favorit setzen`}
        aria-pressed={favorite}
        onClick={() => { if (toggleFavorit(feature.legacyTab)) onFavorite(); }}
      ><Star size={17} fill={favorite ? "currentColor" : "none"} /></button>
    </article>
  );
}
