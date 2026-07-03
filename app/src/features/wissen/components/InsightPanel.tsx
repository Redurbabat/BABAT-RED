import { useState, useMemo } from 'react';
import { InsightList } from './InsightList';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { RefreshCw, Filter } from 'lucide-react';
import type { InsightResult } from '@/features/wissen/types/ai.types';

interface InsightPanelProps {
  insights: InsightResult[];
  loading?: boolean;
  error?: Error | null;
  onRefresh?: () => Promise<void>;
  onApplyInsight?: (insight: InsightResult) => void;
}

export function InsightPanel({
  insights,
  loading = false,
  error = null,
  onRefresh,
  onApplyInsight,
}: InsightPanelProps) {
  const [dismissedInsights, setDismissedInsights] = useState<Set<string>>(new Set());
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  const filteredInsights = useMemo(() => {
    return insights
      .filter((insight) => !dismissedInsights.has(`${insight.type}-${insights.indexOf(insight)}`))
      .filter((insight) => selectedSeverity === 'all' || insight.severity === selectedSeverity);
  }, [insights, dismissedInsights, selectedSeverity]);

  const insightsByType = useMemo(() => {
    const grouped: Record<string, InsightResult[]> = {
      duplicate: [],
      stale: [],
      gap: [],
    };
    filteredInsights.forEach((insight) => {
      if (insight.type in grouped) {
        grouped[insight.type].push(insight);
      }
    });
    return grouped;
  }, [filteredInsights]);

  const handleDismissInsight = (id: string) => {
    setDismissedInsights((prev) => new Set([...prev, id]));
  };

  const handleResetDismissed = () => {
    setDismissedInsights(new Set());
  };

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-red-700 dark:text-red-300">Fehler bei der Analyse</CardTitle>
          <CardDescription>{error.message}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>🔍 Insights & Empfehlungen</CardTitle>
            <CardDescription>
              {filteredInsights.length} Insights • {insights.filter((i) => i.severity === 'high').length} kritisch
            </CardDescription>
          </div>
          {onRefresh && (
            <Button
              size="sm"
              variant="outline"
              onClick={onRefresh}
              disabled={loading}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Wird analysiert...' : 'Neu analysieren'}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <div className="flex gap-2 text-xs">
            {['all', 'high', 'medium', 'low'].map((severity) => (
              <Button
                key={severity}
                size="sm"
                variant={selectedSeverity === severity ? 'default' : 'outline'}
                onClick={() => setSelectedSeverity(severity)}
              >
                {severity === 'all' ? 'Alle' : severity === 'high' ? 'Kritisch' : severity === 'medium' ? 'Mittel' : 'Niedrig'}
              </Button>
            ))}
          </div>
          {dismissedInsights.size > 0 && (
            <Button size="sm" variant="ghost" onClick={handleResetDismissed} className="ml-auto text-xs">
              {dismissedInsights.size} ignoriert (zurücksetzen)
            </Button>
          )}
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" className="text-xs">
              Alle ({filteredInsights.length})
            </TabsTrigger>
            <TabsTrigger value="duplicate" className="text-xs">
              Duplikate ({insightsByType.duplicate.length})
            </TabsTrigger>
            <TabsTrigger value="stale" className="text-xs">
              Veraltet ({insightsByType.stale.length})
            </TabsTrigger>
            <TabsTrigger value="gap" className="text-xs">
              Lücken ({insightsByType.gap.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <InsightList
              insights={filteredInsights}
              onDismissInsight={handleDismissInsight}
              onApplyInsight={onApplyInsight}
              maxVisible={10}
            />
          </TabsContent>

          <TabsContent value="duplicate" className="mt-4">
            <InsightList
              insights={insightsByType.duplicate}
              onDismissInsight={handleDismissInsight}
              onApplyInsight={onApplyInsight}
            />
          </TabsContent>

          <TabsContent value="stale" className="mt-4">
            <InsightList
              insights={insightsByType.stale}
              onDismissInsight={handleDismissInsight}
              onApplyInsight={onApplyInsight}
            />
          </TabsContent>

          <TabsContent value="gap" className="mt-4">
            <InsightList
              insights={insightsByType.gap}
              onDismissInsight={handleDismissInsight}
              onApplyInsight={onApplyInsight}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
