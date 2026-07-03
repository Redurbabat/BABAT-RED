import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertCircle, AlertTriangle, Info, Zap } from 'lucide-react';
import type { InsightResult } from '@/features/wissen/types/ai.types';

interface InsightCardProps {
  insight: InsightResult;
  onDismiss?: () => void;
  onApply?: () => void;
}

const severityConfig = {
  high: { color: 'destructive', icon: AlertTriangle, label: 'Hoch' },
  medium: { color: 'secondary', icon: AlertCircle, label: 'Mittel' },
  low: { color: 'outline', icon: Info, label: 'Niedrig' },
};

const typeConfig = {
  duplicate: { icon: '📋', label: 'Duplikat' },
  stale: { icon: '⏰', label: 'Veraltet' },
  gap: { icon: '⚠️', label: 'Lücke' },
};

export function InsightCard({ insight, onDismiss, onApply }: InsightCardProps) {
  const severityInfo = severityConfig[insight.severity as keyof typeof severityConfig];
  const typeInfo = typeConfig[insight.type as keyof typeof typeConfig];
  const SeverityIcon = severityInfo.icon;

  return (
    <Card className="border-l-4" style={{
      borderLeftColor: insight.severity === 'high' ? '#ef4444' : insight.severity === 'medium' ? '#f59e0b' : '#10b981'
    }}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2 flex-1">
            <span className="text-lg">{typeInfo.icon}</span>
            <div className="flex-1">
              <CardTitle className="text-base line-clamp-2">{insight.title}</CardTitle>
              <CardDescription className="mt-1 text-xs">
                {typeInfo.label} • {severityInfo.label}
              </CardDescription>
            </div>
          </div>
          <Badge variant={severityInfo.color as any}>
            <SeverityIcon className="w-3 h-3 mr-1" />
            {severityInfo.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{insight.description}</p>
        {insight.suggestedAction && (
          <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded p-2 text-xs">
            <div className="flex gap-2">
              <Zap className="w-3 h-3 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-blue-800 dark:text-blue-200">{insight.suggestedAction}</p>
            </div>
          </div>
        )}
        <div className="flex gap-2 pt-2">
          {onApply && (
            <Button size="sm" onClick={onApply} className="flex-1">
              Anwenden
            </Button>
          )}
          {onDismiss && (
            <Button size="sm" variant="ghost" onClick={onDismiss}>
              Schließen
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
