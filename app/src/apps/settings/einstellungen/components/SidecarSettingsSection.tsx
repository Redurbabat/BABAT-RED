import { useEffect, useState } from 'react';
import { SidecarHealthService } from '../../ecosystem/SidecarHealthService';
import type { SidecarHealthState } from '../../ecosystem/SidecarHealthService';
import { SidecarDebugPanel } from '../../ecosystem/components/SidecarDebugPanel';

export function SidecarSettingsSection() {
  const [healthState, setHealthState] = useState<SidecarHealthState>({});
  const [loading, setLoading] = useState(true);
  const [selectedSidecar, setSelectedSidecar] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const sidecars = SidecarHealthService.getAllSidecars();

  const checkAll = async () => {
    setLoading(true);
    const state = await SidecarHealthService.checkAllHealth();
    setHealthState(state);
    setLoading(false);
  };

  useEffect(() => {
    checkAll();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(checkAll, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const healthyCount = Object.values(healthState).filter((h) => h.status === 'healthy').length;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
          🔌 Sidecars
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Externe Microservices für erweiterte Funktionen (Web-Scraping, PDF, Browser-Automation, etc.)
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          <strong>{healthyCount}</strong> von <strong>{sidecars.length}</strong> gesund
        </div>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 px-3 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4"
            />
            Auto-Refresh
          </label>
          <button
            onClick={checkAll}
            disabled={loading}
            aria-label="Aktualisieren"
            title="Aktualisieren"
            className="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 text-sm font-medium"
          >
            {loading ? '⏳' : '🔄'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {sidecars.map((sidecar) => {
          const health = healthState[sidecar.id];
          const status = health?.status || 'unknown';
          const color = SidecarHealthService.getStatusColor(status);
          const label = SidecarHealthService.getStatusLabel(status);

          return (
            <div
              key={sidecar.id}
              onClick={() => setSelectedSidecar(selectedSidecar === sidecar.id ? null : sidecar.id)}
              className="p-3 rounded-lg border-2 cursor-pointer transition-all hover:scale-105"
              style={{
                borderColor: color,
                backgroundColor: `${color}08`,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm flex items-center gap-2">
                    {sidecar.icon} {sidecar.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    {sidecar.description}
                  </p>
                </div>
                <div
                  className="text-lg flex-shrink-0"
                  style={{ color }}
                  title={label}
                >
                  {status === 'healthy' && '✅'}
                  {status === 'offline' && '❌'}
                  {status === 'starting' && '⏳'}
                  {status === 'cors-blocked' && '🔒'}
                  {status === 'wrong-endpoint' && '⚠️'}
                  {status === 'unhealthy' && '⚠️'}
                  {status === 'unknown' && '❓'}
                </div>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 flex items-center justify-between">
                <span className="font-mono text-xs">:{sidecar.port}</span>
                {health?.responseTime && <span>{health.responseTime}ms</span>}
              </div>
            </div>
          );
        })}
      </div>

      {selectedSidecar && (
        <div className="p-4 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50">
          <button
            onClick={() => setSelectedSidecar(null)}
            className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 mb-3"
          >
            ✕ Schließen
          </button>
          <SidecarDebugPanel sidecarId={selectedSidecar} />
        </div>
      )}

      <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-900 dark:text-blue-100">
          <strong>💡 Hinweis:</strong> Klicke auf einen Sidecar, um ihn zu diagnostizieren. Die <strong>Local AI Bridge</strong> unter <code className="bg-blue-900 text-blue-100 px-2 py-1 rounded text-xs">local-ai-bridge/</code> hilft bei CORS-Problemen.
        </p>
      </div>

      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 p-3 rounded bg-slate-100 dark:bg-slate-800">
        <p className="font-bold">📖 Mehr Informationen:</p>
        <ul className="list-disc list-inside space-y-0.5">
          <li><a href="/docs/SIDECARS_SETUP.md" className="text-blue-600 dark:text-blue-400 hover:underline">Sidecar-Setup-Anleitung</a></li>
          <li><a href="http://localhost:11235" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">Crawl4AI (lokal)</a></li>
          <li><a href="http://localhost:8080" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline">Stirling PDF (lokal)</a></li>
        </ul>
      </div>
    </div>
  );
}
