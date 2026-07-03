import { useCallback, useEffect, useState } from 'react';
import { embeddingService, EmbeddingService } from '@/features/wissen/services/EmbeddingService';
import type { WissenNotiz } from '@/database/schema';

export function useEmbeddings() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const embed = useCallback(async (text: string): Promise<number[] | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const embedding = await embeddingService.embed(text);
      return embedding;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to embed text';
      setError(message);
      console.error('Embedding error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const embedMany = useCallback(async (texts: string[]): Promise<number[][] | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const embeddings = await embeddingService.embedMany(texts);
      return embeddings;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to embed texts';
      setError(message);
      console.error('Batch embedding error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const computeMissingEmbeddings = useCallback(async (notizen: WissenNotiz[]): Promise<number> => {
    try {
      setIsLoading(true);
      setError(null);
      const count = await embeddingService.computeMissingEmbeddings(notizen);
      return count;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to compute embeddings';
      setError(message);
      console.error('Compute embeddings error:', err);
      return 0;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const findSimilar = useCallback(
    async (embedding: number[], notizen: WissenNotiz[], topK: number = 5): Promise<WissenNotiz[] | null> => {
      try {
        setIsLoading(true);
        setError(null);
        const similar = await embeddingService.findSimilar(embedding, notizen, topK);
        return similar;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to find similar';
        setError(message);
        console.error('Find similar error:', err);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    embed,
    embedMany,
    computeMissingEmbeddings,
    findSimilar,
    isLoading,
    error,
  };
}
