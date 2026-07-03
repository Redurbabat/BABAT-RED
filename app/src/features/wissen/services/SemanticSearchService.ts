import type { WissenNotiz } from '@/database/schema';
import { embeddingService } from './EmbeddingService';

export type SearchMode = 'keyword' | 'semantic' | 'hybrid';

interface SearchOptions {
  mode?: SearchMode;
  topK?: number;
  minSimilarity?: number;
}

interface SearchResult {
  notiz: WissenNotiz;
  score: number;
  matchType: 'keyword' | 'semantic';
}

export class SemanticSearchService {
  async search(query: string, notizen: WissenNotiz[], options?: SearchOptions): Promise<WissenNotiz[]> {
    const mode = options?.mode || 'hybrid';
    const topK = options?.topK || 10;
    const minSimilarity = options?.minSimilarity || 0.5;

    const results: Map<string, SearchResult> = new Map();

    if (mode === 'keyword' || mode === 'hybrid') {
      const keywordResults = this.keywordSearch(query, notizen);
      for (const notiz of keywordResults) {
        if (!results.has(notiz.id)) {
          results.set(notiz.id, { notiz, score: 1, matchType: 'keyword' });
        }
      }
    }

    if (mode === 'semantic' || mode === 'hybrid') {
      try {
        const queryEmbedding = await embeddingService.embed(query);
        const semanticResults = await this.semanticSearch(queryEmbedding, notizen, minSimilarity);

        for (const { notiz, similarity } of semanticResults) {
          if (results.has(notiz.id)) {
            const existing = results.get(notiz.id)!;
            existing.score = Math.max(existing.score, similarity);
          } else {
            results.set(notiz.id, { notiz, score: similarity, matchType: 'semantic' });
          }
        }
      } catch (err) {
        console.warn('Semantic search failed, falling back to keyword search', err);
        if (mode === 'semantic') {
          return this.keywordSearch(query, notizen).slice(0, topK);
        }
      }
    }

    return Array.from(results.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((r) => r.notiz);
  }

  private keywordSearch(query: string, notizen: WissenNotiz[]): WissenNotiz[] {
    const queryLower = query.toLowerCase();
    const words = queryLower.split(/\s+/).filter((w) => w.length > 2);

    const scored = notizen.map((notiz) => {
      let score = 0;

      const titleLower = notiz.titel.toLowerCase();
      const contentLower = notiz.inhalt.toLowerCase();

      for (const word of words) {
        if (titleLower.includes(word)) {
          score += 3;
        }
        if (contentLower.includes(word)) {
          score += 1;
        }
      }

      const tagsInContent = this.extractTags(notiz.inhalt);
      for (const tag of tagsInContent) {
        if (query.toLowerCase().includes(tag.toLowerCase())) {
          score += 2;
        }
      }

      return { notiz, score };
    });

    return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.notiz);
  }

  private async semanticSearch(
    queryEmbedding: number[],
    notizen: WissenNotiz[],
    minSimilarity: number
  ): Promise<Array<{ notiz: WissenNotiz; similarity: number }>> {
    const results: Array<{ notiz: WissenNotiz; similarity: number }> = [];

    for (const notiz of notizen) {
      if (!notiz.ai?.embedding) {
        continue;
      }

      const similarity = this.cosineSimilarity(queryEmbedding, notiz.ai.embedding);

      if (similarity > minSimilarity) {
        results.push({ notiz, similarity });
      }
    }

    return results.sort((a, b) => b.similarity - a.similarity);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      return 0;
    }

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

    if (magA === 0 || magB === 0) {
      return 0;
    }

    return dotProduct / (magA * magB);
  }

  private extractTags(content: string): string[] {
    const tagRegex = /#(\w+)/g;
    const matches = content.match(tagRegex) || [];
    return matches.map((tag) => tag.substring(1));
  }
}

export const semanticSearchService = new SemanticSearchService();
