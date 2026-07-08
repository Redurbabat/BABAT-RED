import { useState, useEffect } from 'react';
import { SidecarHealthService } from '../SidecarHealthService';
import type { HealthCheckResult, SidecarConfig } from '../SidecarHealthService';

export interface SidecarDebugPanelProps {
  sidecarId: string;
}

export function SidecarDebugPanel({ sidecarId }: SidecarDebugPanelProps) {
  const [result, setResult] = useState<HealthCheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<SidecarConfig | null>(null);

  const sidecar = SidecarHealthService.getSidecar(sidecarId);

  useEffect(() => {
    setConfig(sidecar || null);
  }, [sidecarId, sidecar]);

  const runDiagnosis = async () => {
    setLoading(true);
    const result = await SidecarHealthService.checkHealth(sidecarId);
    setResult(result);
    setLoading(false);
  };

  if (!config) {
    return (
      <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300">
        <p className="text-sm">Sidecar nicht konfiguriert: {sidecarId}</p>
      </div>
    );
  }

  const statusColor = result ? SidecarHealthService.getStatusColor(result.status) : '#9ca3af';
  const statusLabel = result ? SidecarHealthService.getStatusLabel(result.status) : 'Nicht geprüft';

  return (
    <div className="w-full space-y-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {config.icon} {config.name} — Diagnose
        </h3>
        <button
          onClick={runDiagnosis}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
        >
          {loading ? '⏳ Prüfe...' : '🔍 Diagnose'}
        </button>
      </div>

      <div className="space-y-3">
        <div className="text-sm">
          <p className="text-slate-600 dark:text-slate-400">Beschreibung</p>
          <p className="font-medium">{config.description}</p>
        </div>

        <div className="text-sm">
          <p className="text-slate-600 dark:text-slate-400">Standard-URL</p>
          <p className="font-mono text-xs break-all text-slate-800 dark:text-slate-200">
            {config.baseUrl}
          </p>
        </div>

        <div className="text-sm">
          <p className="text-slate-600 dark:text-slate-400 mb-2">Getestete Endpoints</p>
          <div className="space-y-1">
            {config.endpoints.map((ep, idx) => (
              <div
                key={idx}
                className="text-xs font-mono text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 p-2 rounded"
              >
                {ep.url} <span className="text-slate-500">(Priorität {ep.priority})</span>
              </div>
            ))}
          </div>
        </div>

        {result && (
          <div className="p-3 rounded-lg border-2" style={{ borderColor: statusColor, backgroundColor: `${statusColor}10` }}>
            <div className="flex items-center gap-2 mb-2">
              <span style={{ color: statusColor }} className="text-lg">
                {statusLabel}
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <div>
                <p className="text-slate-600 dark:text-slate-400">Status</p>
                <p className="font-medium">{result.status}</p>
              </div>

              {result.testedUrl && (
                <div>
                  <p className="text-slate-600 dark:text-slate-400">Getestete URL</p>
                  <p className="font-mono text-xs break-all text-slate-800 dark:text-slate-200">
                    {result.testedUrl}
                  </p>
                </div>
              )}

              <div>
                <p className="text-slate-600 dark:text-slate-400">Nachricht</p>
                <p className="font-medium">{result.message}</p>
              </div>

              {result.statusCode && (
                <div>
                  <p className="text-slate-600 dark:text-slate-400">HTTP-Statuscode</p>
                  <p className="font-mono">{result.statusCode}</p>
                </div>
              )}

              {result.responseTime !== undefined && (
                <div>
                  <p className="text-slate-600 dark:text-slate-400">Response-Zeit</p>
                  <p className="font-mono">{result.responseTime}ms</p>
                </div>
              )}

              {result.corsError && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                  <p className="text-amber-800 dark:text-amber-200 text-sm font-medium mb-2">
                    🔒 CORS-Problem erkannt
                  </p>
                  <p className="text-amber-700 dark:text-amber-300 text-xs">
                    Die Anfrage wird vom Browser blockiert (Cross-Origin-Einschränkung).
                    Siehe unten für Lösungen.
                  </p>
                </div>
              )}

              {result.errorDetails && (
                <div>
                  <p className="text-slate-600 dark:text-slate-400">Fehlerdetails</p>
                  <p className="font-mono text-xs text-slate-700 dark:text-slate-300 break-all bg-white dark:bg-slate-800 p-2 rounded">
                    {result.errorDetails}
                  </p>
                </div>
              )}

              <div>
                <p className="text-slate-600 dark:text-slate-400">Geprüft am</p>
                <p className="font-mono text-xs">
                  {new Date(result.timestamp).toLocaleTimeString('de-DE')}
                </p>
              </div>
            </div>
          </div>
        )}

        {!result && !loading && (
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-sm">
            Klicke auf „Diagnose", um den Sidecar zu prüfen.
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
          💡 Empfohlene Aktionen basierend auf Status:
        </p>
        {result && (
          <div className="text-xs space-y-1">
            {result.status === 'offline' && (
              <>
                <p>• Prüfe, ob der Sidecar läuft: <code>docker ps | grep {config.id}</code></p>
                <p>• Starte den Sidecar: <code className="bg-slate-800 text-white px-2 py-1 rounded">docker run {config.dockerImage}</code></p>
              </>
            )}
            {result.status === 'cors-blocked' && (
              <>
                <p>• Nutze die Local AI Bridge (empfohlen)</p>
                <p>• Oder: Konfiguriere CORS in {config.name}</p>
                <p>• Oder: Nutze Laptop-IP statt localhost</p>
              </>
            )}
            {result.status === 'starting' && (
              <>
                <p>• Der Sidecar antwortet noch nicht. Warte 10–30s.</p>
                <p>• Prüfe die Docker-Logs: <code>docker logs {config.id}</code></p>
              </>
            )}
            {result.status === 'healthy' && (
              <p>• ✅ Alles gut! Der Sidecar läuft und antwortet.</p>
            )}
          </div>
        )}
      </div>

      {config.dockerImage && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">🐳 Docker-Befehl (PowerShell):</p>
          <code className="block text-xs bg-slate-800 text-slate-100 p-3 rounded overflow-x-auto font-mono">
            {config.dockerCommand}
          </code>
          <button
            onClick={() => {
              if (config.dockerCommand) {
                navigator.clipboard.writeText(config.dockerCommand);
                alert('✅ Kopiert in die Zwischenablage!');
              }
            }}
            className="mt-2 text-xs px-3 py-1 rounded bg-slate-700 text-slate-100 hover:bg-slate-600"
          >
            📋 Kopieren
          </button>
        </div>
      )}
    </div>
  );
}
