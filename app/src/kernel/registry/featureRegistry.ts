import type { TabId } from "../../app/redOsSpaces";
import { featureCatalog, type CatalogDomain, type CatalogModule } from "./featureCatalog";
import type { PrivacyClass } from "../privacy/privacy";
import {
  domainForLegacyDomain,
  domainRegistry,
  type DomainId,
  type DomainSectionDefinition,
  type LegacyDomainId,
} from "./domainRegistry";

export type FeatureVisibility = "visible" | "searchOnly" | "disabled";
export type FeatureLifecycle = "keep" | "merge" | "replace" | "legacy";
export type { PrivacyClass } from "../privacy/privacy";

export interface FeatureDefinition {
  id: string;
  legacyTab: TabId;
  legacyDomainId: LegacyDomainId;
  domainId: DomainId;
  sectionId: string;
  label: string;
  icon: string;
  route: string;
  aliases: readonly string[];
  core: boolean;
  defaultVisibility: FeatureVisibility;
  lifecycle: FeatureLifecycle;
  privacy: readonly PrivacyClass[];
}

const sectionOverrides: Partial<Record<TabId, string>> = {
  dashboard: "today",
  fokus: "tasks",
  wochenplan: "plan",
  kalender: "calendar",
  kalenderheute: "today",
  knowledge: "notes",
  notizen: "notes",
  wissen: "notes",
  wissensgraph: "brain",
  denknetz: "brain",
  learning: "learning",
  lernen: "learning",
  lernheute: "learning",
  schule: "school",
  schuleelektro: "school",
  sprachen: "languages",
  lexis: "languages",
  elektriker: "electric",
  reader: "reader",
  fitness: "training",
  gym: "training",
  koerper: "body",
  gesundheit: "body",
  ernaehrung: "nutrition",
  mealplan: "nutrition",
  wohl: "recovery",
  wohlprivat: "recovery",
  budget: "budgets",
  investai: "investments",
  board: "boards",
  baustelle: "construction",
  inventar: "inventory",
  pdftools: "pdf",
  datenschutz: "privacy",
  weltkarte: "world",
  atlas: "atlas",
  space: "astronomy",
  digitaltwin: "digitalTwin",
  universum: "simulations",
  aichat: "assistant",
  council: "agents",
  aiauto: "automation",
  automationen: "automation",
  ops: "history",
  trust: "permissions",
  werkstaetten: "overview",
  toolrechner: "calculate",
  techlabs: "engineering",
  tooltext: "textCode",
  werkzeugkasten: "everyday",
  audionotiz: "audio",
  vernetzt: "web",
  webagent: "web",
  crawl: "web",
  toolspiele: "games",
  settings: "settings",
  schutz: "privacy",
  module: "modules",
  leistung: "performance",
  diagnose: "diagnostics",
};

const aliases: Partial<Record<TabId, readonly string[]>> = {
  dashboard: ["start", "heute", "home"],
  fokus: ["aufgabe", "aufgaben", "todo", "task"],
  kalender: ["termin", "agenda", "zeit"],
  knowledge: ["notiz", "notizen", "wissen"],
  lexis: ["sprache", "vokabeln", "languages"],
  fitness: ["training", "workout", "sport"],
  finance: ["geld", "konto", "finanzen"],
  projects: ["projekt", "vorhaben", "project"],
  documents: ["datei", "dokument", "files"],
  aichat: ["ki", "assistent", "chat"],
  werkstaetten: ["werkzeug", "tools", "helfer"],
  settings: ["einstellungen", "system", "optionen"],
};

const privateTabs = new Set<TabId>(["tagebuch", "wohlprivat"]);
const neverAiTabs = new Set<TabId>(["passwort", "intima"]);
const sensitiveDomains = new Set<DomainId>(["health", "finance", "files"]);

function sectionFor(domainId: DomainId, module: CatalogModule): DomainSectionDefinition {
  const domain = domainRegistry[domainId];
  const requested = sectionOverrides[module.tab];
  return domain.sections.find((section) => section.id === requested)
    ?? domain.sections.find((section) => section.legacyTab === module.tab)
    ?? domain.sections[0]!;
}

function privacyFor(domainId: DomainId, tab: TabId): readonly PrivacyClass[] {
  if (neverAiTabs.has(tab)) return ["private", "neverAi", "neverCloud"];
  if (privateTabs.has(tab)) return ["private", "neverAi"];
  if (sensitiveDomains.has(domainId)) return ["sensitive"];
  return ["normal"];
}

function featureFromLegacy(domain: CatalogDomain, module: CatalogModule, index: number): FeatureDefinition {
  const legacyDomainId = domain.id;
  const targetDomain = domainForLegacyDomain(legacyDomainId);
  const section = sectionFor(targetDomain.id, module);
  const isSectionEntry = section.legacyTab === module.tab;
  return {
    id: module.tab,
    legacyTab: module.tab,
    legacyDomainId,
    domainId: targetDomain.id,
    sectionId: section.id,
    label: module.label,
    icon: module.icon,
    route: isSectionEntry ? `${targetDomain.route}/${section.id}` : `#/${module.tab}`,
    aliases: aliases[module.tab] ?? [],
    core: index === 0 || targetDomain.legacyEntryTab === module.tab,
    defaultVisibility: module.versteckt ? "searchOnly" : "visible",
    lifecycle: module.versteckt ? "merge" : "keep",
    privacy: privacyFor(targetDomain.id, module.tab),
  };
}

/**
 * Registry V3 product projection from the static kernel catalog. Legacy navigation
 * adapts that same catalog with runtime badges; product lookups do not initialize
 * that adapter or rebuild domain, section and privacy decisions.
 */
export const featureRegistry: readonly FeatureDefinition[] = featureCatalog.flatMap((domain) =>
  domain.module.map((module, index) => featureFromLegacy(domain, module, index)),
);

const featureByTab = new Map(featureRegistry.map((feature) => [feature.legacyTab, feature]));

export function featureForTab(tab: TabId): FeatureDefinition | undefined {
  return featureByTab.get(tab);
}

export function featuresForDomain(domainId: DomainId): readonly FeatureDefinition[] {
  return featureRegistry.filter((feature) => feature.domainId === domainId);
}

export function featuresForSection(domainId: DomainId, sectionId: string): readonly FeatureDefinition[] {
  return featureRegistry.filter((feature) => feature.domainId === domainId && feature.sectionId === sectionId);
}

export function searchableTerms(feature: FeatureDefinition): readonly string[] {
  return [feature.label, feature.id, ...feature.aliases];
}
