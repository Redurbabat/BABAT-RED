import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { commandRegistry } from "../registry/commandRegistry";
import type { TabId } from "../../app/redOsSpaces";
import type { DomainId } from "../registry/domainRegistry";
import { domainRegistry } from "../registry/domainRegistry";
import { featureRegistry, searchableTerms } from "../registry/featureRegistry";
import { moduleVisibleInSearch } from "../../apps/settings/module/services/ModulFlagService";
import type { PrivacyClass } from "../privacy/privacy";

export type SearchResultGroup = "Aufgaben" | "Kalender" | "Projekte" | "Kontakte" | "Notizen" | "Dokumente" | "Fitness" | "Finanzen" | "Lernen" | "Einstellungen" | "Tools";

const GROUP_ORDER: readonly SearchResultGroup[] = [
  "Aufgaben", "Kalender", "Projekte", "Kontakte", "Notizen", "Dokumente", "Fitness", "Finanzen", "Lernen", "Einstellungen", "Tools",
];

export interface KernelSearchResult {
  id: string;
  group: SearchResultGroup;
  title: string;
  detail?: string;
  route: string;
  legacyTab?: TabId;
  domainId?: DomainId;
  score: number;
}

export function mayIndexInGlobalSearch(privacyClass: PrivacyClass): boolean {
  return privacyClass === "public" || privacyClass === "normal" || privacyClass === "sensitive";
}

export function searchScore(query: string, ...values: Array<string | undefined>): number {
  const needle = query.trim().toLocaleLowerCase("de-CH");
  if (needle.length < 2) return 0;
  const haystack = values.filter(Boolean).join(" ").toLocaleLowerCase("de-CH");
  if (!haystack.includes(needle)) return 0;
  if (values.some((value) => value?.toLocaleLowerCase("de-CH") === needle)) return 100;
  if (values.some((value) => value?.toLocaleLowerCase("de-CH").startsWith(needle))) return 70;
  return 40;
}

export class KernelSearchService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }

  async search(query: string, limitPerGroup = 12): Promise<KernelSearchResult[]> {
    if (query.trim().length < 2) return [];
    const [tasks, events, projects, contacts, notes, noteBlocks, documents, workouts, meals, transactions, cards, settings] = await Promise.all([
      this.database.tasks.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.calendarEvents.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.projects.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.contacts.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.notes.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.noteBlocks.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.documents.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.workouts.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.meals.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.transactions.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.learningCards.filter((item) => !item.deletedAt && mayIndexInGlobalSearch(item.privacyClass)).toArray(),
      this.database.settings.filter((item) => mayIndexInGlobalSearch(item.privacyClass)).toArray(),
    ]);
    const noteContent = new Map<string, string>();
    for (const block of noteBlocks) {
      noteContent.set(block.noteId, `${noteContent.get(block.noteId) ?? ""} ${block.content}`);
    }

    const results: KernelSearchResult[] = [
      ...tasks.map((item) => ({ id: item.id, group: "Aufgaben" as const, title: item.title, detail: item.dueAt, route: "/time/tasks", score: searchScore(query, item.title) })),
      ...events.map((item) => ({ id: item.id, group: "Kalender" as const, title: item.title, detail: item.startsAt, route: "/time/calendar", score: searchScore(query, item.title, item.location, item.notes) })),
      ...projects.map((item) => ({ id: item.id, group: "Projekte" as const, title: item.title, detail: item.nextAction, route: `/projects/${item.id}`, score: searchScore(query, item.title, item.nextAction) })),
      ...contacts.map((item) => ({ id: item.id, group: "Kontakte" as const, title: item.displayName, detail: item.group, route: "/projects/contacts", score: searchScore(query, item.displayName, item.phone, item.email, item.group, item.notes) })),
      ...notes.map((item) => ({ id: item.id, group: "Notizen" as const, title: item.title, detail: item.folder, route: `/knowledge/notes/${item.id}`, score: searchScore(query, item.title, item.folder, noteContent.get(item.id)) })),
      ...documents.map((item) => ({ id: item.id, group: "Dokumente" as const, title: item.title, detail: item.documentType, route: "/files", score: searchScore(query, item.title, item.documentType) })),
      ...workouts.map((item) => ({ id: item.id, group: "Fitness" as const, title: item.title, detail: item.startedAt, route: `/health/workout/${item.id}`, score: searchScore(query, item.title) })),
      ...meals.map((item) => ({ id: item.id, group: "Fitness" as const, title: item.title, detail: item.eatenAt, route: "/health/nutrition", score: searchScore(query, item.title) })),
      ...transactions.map((item) => ({ id: item.id, group: "Finanzen" as const, title: item.note || item.category, detail: item.category, route: "/finance/transactions", score: searchScore(query, item.note, item.category) })),
      ...cards.map((item) => ({ id: item.id, group: "Lernen" as const, title: item.front, detail: item.tags.join(", "), route: "/knowledge", score: searchScore(query, item.front, item.back, item.tags.join(" ")) })),
      ...settings.map((item) => ({ id: item.key, group: "Einstellungen" as const, title: item.key, route: "/system", score: searchScore(query, item.key) })),
      ...commandRegistry.filter((command) => command.route).map((command) => ({ id: command.id, group: "Tools" as const, title: command.label, route: command.route!, score: searchScore(query, command.label, command.keywords.join(" ")) })),
      ...featureRegistry.filter((feature) => moduleVisibleInSearch(feature.legacyTab)).map((feature) => ({
        id: `feature:${feature.id}`,
        group: "Tools" as const,
        title: feature.label,
        detail: domainRegistry[feature.domainId].label,
        route: feature.route,
        legacyTab: feature.legacyTab,
        domainId: feature.domainId,
        score: searchScore(query, ...searchableTerms(feature)),
      })),
    ].filter((result) => result.score > 0);

    return GROUP_ORDER.flatMap((group) => results
      .filter((result) => result.group === group)
      .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "de"))
      .slice(0, limitPerGroup));
  }
}
