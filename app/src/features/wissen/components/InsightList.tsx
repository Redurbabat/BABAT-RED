import { InsightCard } from './InsightCard';
import type { InsightResult } from '@/features/wissen/types/ai.types';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface InsightListProps {
  insights: InsightResult[];
  onDismissInsight?: (id: string) => void;
  onApplyInsight?: (insight: InsightResult) => void;
  maxVisible?: number;
}

export function InsightList({
  insights,
  onDismissInsight,
  onApplyInsight,
  maxVisible = 5,
}: InsightListProps) {
  const displayedInsights = insights.slice(0, maxVisible);
  const hiddenCount = Math.max(0, insights.length - maxVisible);

  if (insights.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>✨ Keine Insights verfügbar</p>
        <p className="text-sm mt-1">Ihre Notizen sind in guter Verfassung!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {displayedInsights.map((insight, index) => (
        <InsightCard
          key={`${insight.type}-${index}`}
          insight={insight}
          onDismiss={
            onDismissInsight ? () => onDismissInsight(`${insight.type}-${index}`) : undefined
          }
          onApply={onApplyInsight ? () => onApplyInsight(insight) : undefined}
        />
      ))}
      {hiddenCount > 0 && (
        <div className="pt-2 text-center">
          <p className="text-xs text-muted-foreground mb-2">
            {hiddenCount} weitere Insights verfügbar
          </p>
          <Button variant="outline" size="sm">
            Alle anzeigen
          </Button>
        </div>
      )}
    </div>
  );
}
