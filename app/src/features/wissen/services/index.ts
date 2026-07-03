export { InsightsService, insightsService } from './InsightsService';
export { InsightCard } from '../components/InsightCard';
export { InsightList } from '../components/InsightList';
export { InsightPanel } from '../components/InsightPanel';
export { InsightsDashboard } from '../pages/InsightsDashboard';
export { useInsights } from '../hooks/useInsights';
export { getInsights, mergeDuplicateNotes, archiveStaleNote, addMissingProperties } from '../api/insightsApi';

export type { InsightResult, AiMetadata } from '../types/ai.types';
