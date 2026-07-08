export type SidecarStatus =
  | 'unknown'
  | 'offline'
  | 'starting'
  | 'healthy'
  | 'unhealthy'
  | 'cors-blocked'
  | 'wrong-endpoint';

export interface SidecarEndpoint {
  url: string;
  priority: number;
}

export interface SidecarConfig {
  id: string;
  name: string;
  icon: string;
  baseUrl: string;
  endpoints: SidecarEndpoint[];
  port?: number;
  description: string;
  dockerImage?: string;
  dockerCommand?: string;
}

export interface HealthCheckResult {
  status: SidecarStatus;
  timestamp: number;
  message: string;
  testedUrl?: string;
  statusCode?: number;
  corsError?: boolean;
  responseTime?: number;
  errorDetails?: string;
}

export interface SidecarHealthState {
  [sidecarId: string]: HealthCheckResult;
}

const SIDECARS: SidecarConfig[] = [
  {
    id: 'crawl4ai',
    name: 'Crawl4AI',
    icon: '🕷️',
    baseUrl: 'http://localhost:11235',
    port: 11235,
    description: 'Web scraping and document extraction',
    endpoints: [
      { url: '/health', priority: 1 },
      { url: '/docs', priority: 2 },
      { url: '/openapi.json', priority: 3 },
      { url: '/', priority: 4 },
    ],
    dockerImage: 'unclecco/crawl4ai:latest',
    dockerCommand:
      'docker run -d --name crawl4ai -p 11235:8000 unclecco/crawl4ai:latest /bin/bash -c "chmod +x /app/entrypoint.sh && python -m playwright install chromium && /app/entrypoint.sh"',
  },
  {
    id: 'stirling-pdf',
    name: 'Stirling PDF',
    icon: '📄',
    baseUrl: 'http://localhost:8080',
    port: 8080,
    description: 'PDF processing and manipulation',
    endpoints: [
      { url: '/', priority: 1 },
      { url: '/api/v1/info', priority: 2 },
      { url: '/actuator/health', priority: 3 },
    ],
    dockerImage: 'frooodle/s-pdf:latest',
    dockerCommand: 'docker run -d --name stirling-pdf -p 8080:8080 frooodle/s-pdf:latest',
  },
  {
    id: 'browser-use',
    name: 'Browser Use',
    icon: '🌐',
    baseUrl: 'http://localhost:8000',
    port: 8000,
    description: 'Automated browser interaction and control',
    endpoints: [
      { url: '/health', priority: 1 },
      { url: '/docs', priority: 2 },
      { url: '/', priority: 3 },
    ],
    dockerImage: 'browser-use:latest',
    dockerCommand: 'docker run -d --name browser-use -p 8000:8000 browser-use:latest',
  },
  {
    id: 'open-webui',
    name: 'Open WebUI',
    icon: '💬',
    baseUrl: 'http://localhost:3000',
    port: 3000,
    description: 'Web interface for local LLMs',
    endpoints: [
      { url: '/', priority: 1 },
      { url: '/api/version', priority: 2 },
    ],
    dockerImage: 'ghcr.io/open-webui/open-webui:latest',
    dockerCommand: 'docker run -d --name open-webui -p 3000:8080 ghcr.io/open-webui/open-webui:latest',
  },
  {
    id: 'langflow',
    name: 'Langflow',
    icon: '⛓️',
    baseUrl: 'http://localhost:7860',
    port: 7860,
    description: 'Visual LLM workflow builder',
    endpoints: [
      { url: '/health', priority: 1 },
      { url: '/api/v1/version', priority: 2 },
      { url: '/', priority: 3 },
    ],
    dockerImage: 'langflowai/langflow:latest',
    dockerCommand: 'docker run -d --name langflow -p 7860:7860 langflowai/langflow:latest',
  },
  {
    id: 'coolify',
    name: 'Coolify',
    icon: '🚀',
    baseUrl: 'http://localhost:3001',
    port: 3001,
    description: 'Application deployment and management',
    endpoints: [
      { url: '/api/v1/health', priority: 1 },
      { url: '/', priority: 2 },
    ],
    dockerImage: 'coollabsio/coolify:latest',
    dockerCommand: 'docker run -d --name coolify -p 3001:3000 coollabsio/coolify:latest',
  },
  {
    id: 'dify',
    name: 'Dify',
    icon: '🤖',
    baseUrl: 'http://localhost:5001',
    port: 5001,
    description: 'LLM app development platform',
    endpoints: [
      { url: '/', priority: 1 },
      { url: '/console/api/version', priority: 2 },
    ],
    dockerImage: 'langgenius/dify-api:latest',
    dockerCommand:
      'docker run -d --name dify -p 5001:5001 -e DATABASE_URL=postgresql://... langgenius/dify-api:latest',
  },
  {
    id: 'maxun',
    name: 'Maxun',
    icon: '🔧',
    baseUrl: 'http://localhost:5555',
    port: 5555,
    description: 'API automation and workflow engine',
    endpoints: [
      { url: '/health', priority: 1 },
      { url: '/', priority: 2 },
    ],
    dockerImage: 'maxun:latest',
    dockerCommand: 'docker run -d --name maxun -p 5555:5555 maxun:latest',
  },
  {
    id: 'odysseus',
    name: 'Odysseus',
    icon: '🧭',
    baseUrl: 'http://localhost:9000',
    port: 9000,
    description: 'Research and knowledge synthesis agent',
    endpoints: [
      { url: '/health', priority: 1 },
      { url: '/docs', priority: 2 },
      { url: '/', priority: 3 },
    ],
    dockerImage: 'odysseus:latest',
    dockerCommand: 'docker run -d --name odysseus -p 9000:9000 odysseus:latest',
  },
];

const HEALTH_CHECK_TIMEOUT = 5000;
const CORS_ERROR_PATTERNS = ['CORS', 'Access-Control', 'cross-origin'];

export class SidecarHealthService {
  static getAllSidecars(): SidecarConfig[] {
    return SIDECARS;
  }

  static getSidecar(id: string): SidecarConfig | undefined {
    return SIDECARS.find((s) => s.id === id);
  }

  static async checkHealth(sidecarId: string): Promise<HealthCheckResult> {
    const config = this.getSidecar(sidecarId);
    if (!config) {
      return {
        status: 'unknown',
        timestamp: Date.now(),
        message: `Sidecar ${sidecarId} nicht konfiguriert`,
      };
    }

    for (const endpoint of config.endpoints) {
      const result = await this.checkEndpoint(config, endpoint);
      if (result.status !== 'offline' && result.status !== 'wrong-endpoint') {
        return result;
      }
    }

    return {
      status: 'offline',
      timestamp: Date.now(),
      message: `${config.name} antwortet auf keinen Endpoint`,
      testedUrl: config.baseUrl,
    };
  }

  private static async checkEndpoint(
    config: SidecarConfig,
    endpoint: SidecarEndpoint
  ): Promise<HealthCheckResult> {
    const fullUrl = `${config.baseUrl}${endpoint.url}`;
    const startTime = Date.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT);

      const response = await fetch(fullUrl, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;

      if (response.ok || response.status === 200) {
        return {
          status: 'healthy',
          timestamp: Date.now(),
          message: `${config.name} läuft normal`,
          testedUrl: fullUrl,
          statusCode: response.status,
          responseTime,
        };
      }

      if (response.status === 403 || response.status === 401) {
        return {
          status: 'unhealthy',
          timestamp: Date.now(),
          message: `${config.name}: Authentifizierung erforderlich (${response.status})`,
          testedUrl: fullUrl,
          statusCode: response.status,
          responseTime,
        };
      }

      return {
        status: 'wrong-endpoint',
        timestamp: Date.now(),
        message: `Endpoint ${endpoint.url} antwortet nicht erwartet (${response.status})`,
        testedUrl: fullUrl,
        statusCode: response.status,
        responseTime,
      };
    } catch (error) {
      const errorMsg = String(error);

      if (errorMsg.includes('AbortError') || errorMsg.includes('timeout')) {
        return {
          status: 'starting',
          timestamp: Date.now(),
          message: `${config.name}: Timeout — lädt noch oder nicht erreichbar`,
          testedUrl: fullUrl,
          errorDetails: 'Connection timeout after 5s',
        };
      }

      if (
        errorMsg.includes('CORS') ||
        CORS_ERROR_PATTERNS.some((p) => errorMsg.includes(p))
      ) {
        return {
          status: 'cors-blocked',
          timestamp: Date.now(),
          message: `${config.name}: CORS-Fehler — siehe Konfiguration`,
          testedUrl: fullUrl,
          corsError: true,
          errorDetails: errorMsg.slice(0, 100),
        };
      }

      if (errorMsg.includes('Failed to fetch') || errorMsg.includes('ERR_')) {
        return {
          status: 'offline',
          timestamp: Date.now(),
          message: `${config.name}: Keine Verbindung (${errorMsg.split(':')[0]})`,
          testedUrl: fullUrl,
          errorDetails: errorMsg.slice(0, 100),
        };
      }

      return {
        status: 'unhealthy',
        timestamp: Date.now(),
        message: `${config.name}: Fehler beim Verbindungstest`,
        testedUrl: fullUrl,
        errorDetails: errorMsg.slice(0, 100),
      };
    }
  }

  static async checkAllHealth(): Promise<SidecarHealthState> {
    const results: SidecarHealthState = {};
    await Promise.all(
      SIDECARS.map(async (sidecar) => {
        results[sidecar.id] = await this.checkHealth(sidecar.id);
      })
    );
    return results;
  }

  static getStatusColor(status: SidecarStatus): string {
    const colors: Record<SidecarStatus, string> = {
      healthy: '#22c55e',
      unhealthy: '#ef4444',
      offline: '#6b7280',
      'cors-blocked': '#f59e0b',
      'wrong-endpoint': '#f59e0b',
      starting: '#3b82f6',
      unknown: '#9ca3af',
    };
    return colors[status];
  }

  static getStatusLabel(status: SidecarStatus): string {
    const labels: Record<SidecarStatus, string> = {
      healthy: '✅ Gesund',
      unhealthy: '⚠️ Fehler',
      offline: '❌ Offline',
      'cors-blocked': '🔒 CORS-Fehler',
      'wrong-endpoint': '⚠️ Falscher Endpoint',
      starting: '⏳ Startet...',
      unknown: '❓ Unbekannt',
    };
    return labels[status];
  }
}
