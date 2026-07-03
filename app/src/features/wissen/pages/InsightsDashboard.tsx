import { useEffect, useState } from 'react';
import type { WissenNotiz } from '@/database/schema';
import { useInsights } from '@/features/wissen/hooks/useInsights';
import { InsightPanel } from '@/features/wissen/components/InsightPanel';
import type { InsightResult } from '@/features/wissen/types/ai.types';
import { getInsights, mergeDuplicateNotes, archiveStaleNote, addMissingProperties } from '@/features/wissen/api/insightsApi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';

interface InsightsDashboardProps {
  notizen: WissenNotiz[];
  onNotizUpdate?: (notiz: WissenNotiz) => void;
}

export function InsightsDashboard({ notizen, onNotizUpdate }: InsightsDashboardProps) {
  const { insights, loading, error, generateInsights, clearInsights } = useInsights(notizen);
  const [stats, setStats] = useState({
    totalNotes: 0,
    duplicatesFound: 0,
    staleNotesCount: 0,
    gapsCount: 0,
    healthScore: 0,
  });

  useEffect(() => {
    const duplicates = insights.filter((i) => i.type === 'duplicate').length;
    const stale = insights.filter((i) => i.type === 'stale').length;
    const gaps = insights.filter((i) => i.type === 'gap').length;
    const highSeverity = insights.filter((i) => i.severity === 'high').length;

    const maxIssues = notizen.length / 2;
    const totalIssues = duplicates + stale + gaps;
    const healthScore = Math.max(0, Math.min(100, 100 - (totalIssues / maxIssues) * 100));

    setStats({
      totalNotes: notizen.length,
      duplicatesFound: duplicates,
      staleNotesCount: stale,
      gapsCount: gaps,
      healthScore: Math.round(healthScore),
    });
  }, [insights, notizen.length]);

  const handleApplyInsight = async (insight: InsightResult) => {
    if (!onNotizUpdate) return;

    try {
      const targetNotizen = notizen.filter((n) => insight.notizIds.includes(n.id));

      switch (insight.type) {
        case 'duplicate':
          if (targetNotizen.length === 2) {
            const merged = await mergeDuplicateNotes(targetNotizen[0], targetNotizen[1]);
            onNotizUpdate(merged);
          }
          break;

        case 'stale':
          if (targetNotizen.length > 0) {
            const archived = await archiveStaleNote(targetNotizen[0]);
            onNotizUpdate(archived);
          }
          break;

        case 'gap':
          if (targetNotizen.length > 0) {
            const updated = await addMissingProperties(targetNotizen[0]);
            onNotizUpdate(updated);
          }
          break;
      }

      await generateInsights();
    } catch (err) {
      console.error('Error applying insight:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={<AlertCircle className="w-5 h-5" />}
          label="Wissensstand"
          value={`${stats.healthScore}%`}
          detail={stats.totalNotes > 0 ? `${stats.totalNotes} Notizen` : 'Keine Notizen'}
          color={stats.healthScore > 70 ? 'green' : stats.healthScore > 40 ? 'yellow' : 'red'}
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Duplikate"
          value={stats.duplicatesFound.toString()}
          detail={`${stats.duplicatesFound > 0 ? 'Zu bereinigen' : 'Alles klar'}`}
          color={stats.duplicatesFound > 0 ? 'red' : 'green'}
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5" />}
          label="Veraltete Notizen"
          value={stats.staleNotesCount.toString()}
          detail={`${stats.staleNotesCount > 0 ? 'Überprüfung nötig' : 'Aktuell'}`}
          color={stats.staleNotesCount > 0 ? 'yellow' : 'green'}
        />
        <StatCard
          icon={<AlertCircle className="w-5 h-5" />}
          label="Inhaltslücken"
          value={stats.gapsCount.toString()}
          detail={`${stats.gapsCount > 0 ? 'Zu ergänzen' : 'Vollständig'}`}
          color={stats.gapsCount > 0 ? 'yellow' : 'green'}
        />
      </div>

      <Tabs defaultValue="insights" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="insights">Alle Insights</TabsTrigger>
          <TabsTrigger value="analysis">Analysen</TabsTrigger>
          <TabsTrigger value="recommendations">Empfehlungen</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="mt-6">
          <InsightPanel
            insights={insights}
            loading={loading}
            error={error}
            onRefresh={generateInsights}
            onApplyInsight={handleApplyInsight}
          />
        </TabsContent>

        <TabsContent value="analysis" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>📊 Wissensgraph-Analysen</CardTitle>
              <CardDescription>Tiefere Analyse Ihrer Notizen-Struktur</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <AnalysisPanel notizen={notizen} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>💡 Personalisierte Empfehlungen</CardTitle>
              <CardDescription>Basierend auf Ihren Notizen und Nutzungsmustern</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <RecommendationsPanel notizen={notizen} insights={insights} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  detail,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
  color: 'green' | 'yellow' | 'red';
}) {
  const bgColor = {
    green: 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800',
    yellow: 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800',
    red: 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800',
  };

  const textColor = {
    green: 'text-green-700 dark:text-green-300',
    yellow: 'text-yellow-700 dark:text-yellow-300',
    red: 'text-red-700 dark:text-red-300',
  };

  return (
    <Card className={`${bgColor[color]} border-2`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-4">
          <div className={`${textColor[color]}`}>{icon}</div>
          <div className="text-right flex-1">
            <p className="text-2xl font-bold">{value}</p>
            <p className={`text-sm ${textColor[color]}`}>{label}</p>
            <p className="text-xs text-muted-foreground mt-1">{detail}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AnalysisPanel({ notizen }: { notizen: WissenNotiz[] }) {
  const analysis = {
    avgLinksPerNote: (notizen.reduce((sum, n) => sum + (n.links?.length || 0), 0) / notizen.length || 0).toFixed(1),
    tagsUsed: new Set(notizen.flatMap((n) => n.tags || [])).size,
    mostUsedTag: getMostUsedTag(notizen),
    orphanedCount: notizen.filter((n) => !n.links || n.links.length === 0).length,
  };

  return (
    <div className="space-y-3 text-sm">
      <div className="flex justify-between p-2 bg-muted rounded">
        <span>⚡ Links pro Notiz (Ø):</span>
        <span className="font-semibold">{analysis.avgLinksPerNote}</span>
      </div>
      <div className="flex justify-between p-2 bg-muted rounded">
        <span>🏷️ Tags verwendet:</span>
        <span className="font-semibold">{analysis.tagsUsed}</span>
      </div>
      <div className="flex justify-between p-2 bg-muted rounded">
        <span>📌 Häufigster Tag:</span>
        <span className="font-semibold">{analysis.mostUsedTag || 'N/A'}</span>
      </div>
      <div className="flex justify-between p-2 bg-muted rounded">
        <span>🏝️ Verwaiste Notizen:</span>
        <span className="font-semibold">{analysis.orphanedCount}</span>
      </div>
    </div>
  );
}

function RecommendationsPanel({
  notizen,
  insights,
}: {
  notizen: WissenNotiz[];
  insights: InsightResult[];
}) {
  const recommendations = [];

  if (insights.filter((i) => i.type === 'duplicate').length > 0) {
    recommendations.push('Bereinigen Sie Duplikate um die Wissensstruktur zu verbessern');
  }

  if (insights.filter((i) => i.type === 'stale').length > 0) {
    recommendations.push('Aktualisieren oder archivieren Sie veraltete Notizen');
  }

  if (notizen.filter((n) => (!n.tags || n.tags.length === 0) && (!n.links || n.links.length === 0)).length > 0) {
    recommendations.push('Verbinden Sie isolierte Notizen mit Tags oder Links');
  }

  if (notizen.length < 10) {
    recommendations.push('Erstellen Sie mehr Notizen um ein robustes Wissensnetzwerk aufzubauen');
  }

  return (
    <div className="space-y-2">
      {recommendations.length > 0 ? (
        recommendations.map((rec, i) => (
          <div key={i} className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded text-sm">
            💡 {rec}
          </div>
        ))
      ) : (
        <p className="text-muted-foreground">✨ Keine Empfehlungen — Sie machen es großartig!</p>
      )}
    </div>
  );
}

function getMostUsedTag(notizen: WissenNotiz[]): string | null {
  const tagCount: Record<string, number> = {};
  for (const notiz of notizen) {
    for (const tag of notiz.tags || []) {
      tagCount[tag] = (tagCount[tag] || 0) + 1;
    }
  }
  return Object.entries(tagCount).sort(([, a], [, b]) => b - a)[0]?.[0] || null;
}
