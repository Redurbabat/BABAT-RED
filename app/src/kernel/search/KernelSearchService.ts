import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";

export type SearchResultGroup = "Aufgaben" | "Kalender" | "Projekte" | "Notizen" | "Dokumente" | "Finanzen" | "Lernen" | "Einstellungen";

export interface KernelSearchResult {
  id: string;
  group: SearchResultGroup;
  title: string;
  detail?: string;
  route: string;
  score: number;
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
    const [tasks, events, projects, notes, documents, transactions, cards, settings] = await Promise.all([
      this.database.tasks.filter((item) => !item.deletedAt).toArray(),
      this.database.calendarEvents.filter((item) => !item.deletedAt).toArray(),
      this.database.projects.filter((item) => !item.deletedAt).toArray(),
      this.database.notes.filter((item) => !item.deletedAt && item.privacyClass !== "neverAi").toArray(),
      this.database.documents.filter((item) => !item.deletedAt).toArray(),
      this.database.transactions.filter((item) => !item.deletedAt).toArray(),
      this.database.learningCards.filter((item) => !item.deletedAt).toArray(),
      this.database.settings.toArray(),
    ]);

    const results: KernelSearchResult[] = [
      ...tasks.map((item) => ({ id: item.id, group: "Aufgaben" as const, title: item.title, detail: item.dueAt, route: "/time/tasks", score: searchScore(query, item.title) })),
      ...events.map((item) => ({ id: item.id, group: "Kalender" as const, title: item.title, detail: item.startsAt, route: "/time/calendar", score: searchScore(query, item.title, item.location, item.notes) })),
      ...projects.map((item) => ({ id: item.id, group: "Projekte" as const, title: item.title, detail: item.nextAction, route: `/projects/${item.id}`, score: searchScore(query, item.title, item.nextAction) })),
      ...notes.map((item) => ({ id: item.id, group: "Notizen" as const, title: item.title, detail: item.folder, route: `/knowledge/notes/${item.id}`, score: searchScore(query, item.title, item.folder) })),
      ...documents.map((item) => ({ id: item.id, group: "Dokumente" as const, title: item.title, detail: item.documentType, route: "/files", score: searchScore(query, item.title, item.documentType) })),
      ...transactions.map((item) => ({ id: item.id, group: "Finanzen" as const, title: item.note || item.category, detail: item.category, route: "/finance/transactions", score: searchScore(query, item.note, item.category) })),
      ...cards.map((item) => ({ id: item.id, group: "Lernen" as const, title: item.front, detail: item.tags.join(", "), route: "/knowledge", score: searchScore(query, item.front, item.back, item.tags.join(" ")) })),
      ...settings.map((item) => ({ id: item.key, group: "Einstellungen" as const, title: item.key, route: "/system", score: searchScore(query, item.key) })),
    ].filter((result) => result.score > 0);

    const counts = new Map<SearchResultGroup, number>();
    return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "de"))
      .filter((result) => {
        const count = counts.get(result.group) ?? 0;
        counts.set(result.group, count + 1);
        return count < limitPerGroup;
      });
  }
}
