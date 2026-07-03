import type { WissenNotiz } from '@/database/schema';
import type { InsightResult } from '@/features/wissen/types/ai.types';
import { embeddingService } from './EmbeddingService';
import { aiService } from './AIService';

interface DuplicatePair {
  notiz1: WissenNotiz;
  notiz2: WissenNotiz;
  similarity: number;
  type: 'exact' | 'semantic' | 'similar';
}

export class InsightsService {
  async detectDuplicates(notizen: WissenNotiz[]): Promise<DuplicatePair[]> {
    const duplicates: DuplicatePair[] = [];

    // 1. Exakte Duplikate (gleicher Titel)
    const titleMap = new Map<string, WissenNotiz[]>();
    for (const notiz of notizen) {
      const key = notiz.titel.toLowerCase().trim();
      if (!titleMap.has(key)) {
        titleMap.set(key, []);
      }
      titleMap.get(key)!.push(notiz);
    }

    for (const [, notizGroup] of titleMap) {
      if (notizGroup.length > 1) {
        for (let i = 0; i < notizGroup.length; i++) {
          for (let j = i + 1; j < notizGroup.length; j++) {
            duplicates.push({
              notiz1: notizGroup[i],
              notiz2: notizGroup[j],
              similarity: 1.0,
              type: 'exact',
            });
          }
        }
      }
    }

    // 2. Semantische Duplikate (Embedding-basiert)
    const notizWithEmbeddings = notizen.filter((n) => n.ai?.embedding);
    for (let i = 0; i < notizWithEmbeddings.length; i++) {
      for (let j = i + 1; j < notizWithEmbeddings.length; j++) {
        const embedding1 = notizWithEmbeddings[i].ai!.embedding!;
        const embedding2 = notizWithEmbeddings[j].ai!.embedding!;
        const similarity = this.cosineSimilarity(embedding1, embedding2);

        if (similarity > 0.85) {
          duplicates.push({
            notiz1: notizWithEmbeddings[i],
            notiz2: notizWithEmbeddings[j],
            similarity,
            type: 'semantic',
          });
        }
      }
    }

    // 3. Levenshtein-Ähnlichkeit (ähnliche Inhalte)
    for (let i = 0; i < notizen.length; i++) {
      for (let j = i + 1; j < notizen.length; j++) {
        const distance = this.levenshteinDistance(notizen[i].titel, notizen[j].titel);
        const maxLen = Math.max(notizen[i].titel.length, notizen[j].titel.length);
        const similarity = 1 - distance / maxLen;

        if (similarity > 0.7 && similarity < 1.0) {
          duplicates.push({
            notiz1: notizen[i],
            notiz2: notizen[j],
            similarity,
            type: 'similar',
          });
        }
      }
    }

    return [...new Set(duplicates)];
  }

  async detectStaleNotes(notizen: WissenNotiz[], thresholdDays: number = 30): Promise<InsightResult[]> {
    const now = new Date();
    const thresholdMs = thresholdDays * 24 * 60 * 60 * 1000;

    const staleNotes = notizen.filter((notiz) => {
      const lastModified = new Date(notiz.geaendert).getTime();
      const age = now.getTime() - lastModified;
      return age > thresholdMs;
    });

    return staleNotes.map((notiz) => {
      const daysOld = Math.floor((now.getTime() - new Date(notiz.geaendert).getTime()) / (24 * 60 * 60 * 1000));
      return {
        type: 'stale',
        title: `Alte Notiz: "${notiz.titel}"`,
        description: `Diese Notiz wurde vor ${daysOld} Tagen zuletzt aktualisiert.`,
        severity: daysOld > 90 ? 'high' : daysOld > 60 ? 'medium' : 'low',
        notizIds: [notiz.id],
        suggestedAction: `Überprüfe diese Notiz und aktualisiere sie, wenn noch relevant.`,
      };
    });
  }

  async detectContentGaps(notizen: WissenNotiz[]): Promise<InsightResult[]> {
    const insights: InsightResult[] = [];

    // 1. Orphaned Notes (keine Links zu anderen)
    for (const notiz of notizen) {
      const wikilinks = this.extractWikilinks(notiz.inhalt);
      if (wikilinks.length === 0 && !notiz.properties?.aliases) {
        insights.push({
          type: 'gap',
          title: `Isolierte Notiz: "${notiz.titel}"`,
          description: 'Diese Notiz hat keine Verbindungen zu anderen Notizen.',
          severity: 'low',
          notizIds: [notiz.id],
          suggestedAction: 'Verlinke diese Notiz mit verwandten Konzepten.',
        });
      }
    }

    // 2. Incomplete Properties
    for (const notiz of notizen) {
      const missingProps: string[] = [];
      if (!notiz.properties?.type) missingProps.push('Type');
      if (!notiz.properties?.priority) missingProps.push('Priority');
      if (!notiz.properties?.status) missingProps.push('Status');

      if (missingProps.length > 2) {
        insights.push({
          type: 'gap',
          title: `Unvollständige Eigenschaften: "${notiz.titel}"`,
          description: `Fehlende Eigenschaften: ${missingProps.join(', ')}`,
          severity: 'low',
          notizIds: [notiz.id],
          suggestedAction: 'Füge fehlende Eigenschaften hinzu für bessere Organisiertheit.',
        });
      }
    }

    return insights;
  }

  async generateAllInsights(notizen: WissenNotiz[]): Promise<InsightResult[]> {
    const insights: InsightResult[] = [];

    // 1. Duplikate
    const duplicates = await this.detectDuplicates(notizen);
    for (const dup of duplicates.slice(0, 5)) {
      insights.push({
        type: 'duplicate',
        title: `Mögliches Duplikat: "${dup.notiz1.titel}" & "${dup.notiz2.titel}"`,
        description: `Ähnlichkeit: ${(dup.similarity * 100).toFixed(0)}% (${dup.type})`,
        severity: dup.similarity > 0.95 ? 'high' : dup.similarity > 0.85 ? 'medium' : 'low',
        notizIds: [dup.notiz1.id, dup.notiz2.id],
        suggestedAction: 'Überprüfe diese Notizen und merge sie wenn nötig.',
      });
    }

    // 2. Stale Notes
    const staleNotes = await this.detectStaleNotes(notizen, 60);
    insights.push(...staleNotes.slice(0, 3));

    // 3. Content Gaps
    const gaps = await this.detectContentGaps(notizen);
    insights.push(...gaps.slice(0, 2));

    return insights.sort((a, b) => {
      const severityScore = { high: 3, medium: 2, low: 1 };
      return severityScore[b.severity as keyof typeof severityScore] - severityScore[a.severity as keyof typeof severityScore];
    });
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    let dotProduct = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) return 0;
    return dotProduct / (magA * magB);
  }

  private levenshteinDistance(a: string, b: string): number {
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array(m + 1)
      .fill(null)
      .map(() => Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }

    return dp[m][n];
  }

  private extractWikilinks(content: string): string[] {
    const linkRegex = /\[\[([^\]]+)\]\]/g;
    const matches = content.match(linkRegex) || [];
    return matches.map((link) => link.slice(2, -2));
  }
}

export const insightsService = new InsightsService();
