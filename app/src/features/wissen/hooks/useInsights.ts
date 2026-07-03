import { useState, useEffect, useCallback } from 'react';
import type { InsightResult } from '@/features/wissen/types/ai.types';
import type { WissenNotiz } from '@/database/schema';
import { insightsService } from '@/features/wissen/services/InsightsService';

interface UseInsightsOptions {
  autoGenerate?: boolean;
  staleThreshold?: number;
}

interface UseInsightsState {
  insights: InsightResult[];
  loading: boolean;
  error: Error | null;
}

export function useInsights(notizen: WissenNotiz[], options: UseInsightsOptions = {}): UseInsightsState & {
  generateInsights: () => Promise<void>;
  clearInsights: () => void;
} {
  const { autoGenerate = true, staleThreshold = 60 } = options;
  const [state, setState] = useState<UseInsightsState>({
    insights: [],
    loading: false,
    error: null,
  });

  const generateInsights = useCallback(async () => {
    if (notizen.length === 0) {
      setState({ insights: [], loading: false, error: null });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const insights = await insightsService.generateAllInsights(notizen);
      setState({ insights, loading: false, error: null });
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Failed to generate insights');
      setState({ insights: [], loading: false, error: err });
    }
  }, [notizen]);

  const clearInsights = useCallback(() => {
    setState({ insights: [], loading: false, error: null });
  }, []);

  useEffect(() => {
    if (autoGenerate && notizen.length > 0) {
      generateInsights();
    }
  }, [notizen, autoGenerate, generateInsights]);

  return {
    ...state,
    generateInsights,
    clearInsights,
  };
}
