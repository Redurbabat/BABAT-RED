import { SidecarHealthService } from '../../../settings/ecosystem/SidecarHealthService';

export interface ResearchTask {
  query: string;
  urls?: string[];
  maxResults?: number;
}

export interface ResearchResult {
  query: string;
  sources: ResearchSource[];
  summary?: string;
  status: 'success' | 'partial' | 'failed';
  message: string;
  crawl4aiStatus?: 'healthy' | 'offline' | 'error';
  fallbackUsed?: boolean;
  timestamp: number;
}

export interface ResearchSource {
  url: string;
  title: string;
  content: string;
  extractedAt: number;
}

export class RedMaxService {
  static async research(task: ResearchTask): Promise<ResearchResult> {
    const startTime = Date.now();

    const crawl4aiHealth = await SidecarHealthService.checkHealth('crawl4ai');

    if (crawl4aiHealth.status !== 'healthy') {
      return {
        query: task.query,
        sources: [],
        status: 'failed',
        message: `Crawl4AI ist nicht verfügbar (Status: ${crawl4aiHealth.status}). ${crawl4aiHealth.message}. Siehe Einstellungen → Sidecars.`,
        crawl4aiStatus: crawl4aiHealth.status as any,
        timestamp: startTime,
      };
    }

    try {
      const sources = await this.fetchFromCrawl4AI(task);

      return {
        query: task.query,
        sources,
        status: sources.length > 0 ? 'success' : 'failed',
        message: sources.length > 0
          ? `${sources.length} Quellen gefunden und extrahiert`
          : 'Keine Inhalte extrahiert',
        crawl4aiStatus: 'healthy',
        timestamp: startTime,
      };
    } catch (error) {
      const msg = String(error);
      return {
        query: task.query,
        sources: [],
        status: 'failed',
        message: `Fehler beim Crawlen: ${msg.slice(0, 100)}`,
        crawl4aiStatus: 'error',
        timestamp: startTime,
      };
    }
  }

  private static async fetchFromCrawl4AI(task: ResearchTask): Promise<ResearchSource[]> {
    const urls = task.urls || [];
    if (urls.length === 0) {
      return [];
    }

    const sources: ResearchSource[] = [];

    for (const url of urls.slice(0, task.maxResults || 5)) {
      try {
        const response = await fetch('http://localhost:11235/crawl', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, timeout: 10000 }),
        });

        if (!response.ok) continue;

        const data = await response.json();

        sources.push({
          url,
          title: data.title || new URL(url).hostname,
          content: data.markdown || data.content || '',
          extractedAt: Date.now(),
        });
      } catch {
        continue;
      }
    }

    return sources;
  }

  static getHealthStatusMessage(status: string): string {
    const messages: Record<string, string> = {
      healthy: '✅ Crawl4AI läuft und ist bereit',
      offline: '❌ Crawl4AI läuft nicht',
      'cors-blocked': '🔒 CORS-Problem — nutze Local AI Bridge',
      'wrong-endpoint': '⚠️ Crawl4AI antwortet nicht auf erwartetem Endpoint',
      starting: '⏳ Crawl4AI startet noch',
      unhealthy: '⚠️ Crawl4AI hat Probleme',
      unknown: '❓ Status unbekannt',
    };
    return messages[status] || 'Unbekannter Status';
  }
}
