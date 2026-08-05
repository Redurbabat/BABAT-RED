import { useState, useEffect } from 'react';
import { SidecarHealthService } from '../SidecarHealthService';
import type { SidecarHealthState } from '../SidecarHealthService';
import { SidecarDebugPanel } from './SidecarDebugPanel';

export function SidecarOverview() {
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

  return (
    <div className="w-full space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">🔌 Sidecar-Status</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Überwache alle integrierten Microservices
          </p>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Auto-Refresh (30s)</span>
          </label>
          <button
            onClick={checkAll}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? '⏳' : '🔄'} Alle prüfen
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sidecars.map((sidecar) => {
          const health = healthState[sidecar.id];
          const status = health?.status || 'unknown';
          const color = SidecarHealthService.getStatusColor(status);
          const label = SidecarHealthService.getStatusLabel(status);

          return (
            <div
              key={sidecar.id}
              onClick={() => setSelectedSidecar(selectedSidecar === sidecar.id ? null : sidecar.id)}
              className="p-4 rounded-lg border-2 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer transition-colors bg-white dark:bg-slate-900"
              style={{
                borderColor: color,
                backgroundColor: `${color}05`,
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    {sidecar.icon} {sidecar.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {sidecar.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span style={{ color }} className="text-xl">
                    {label}
                  </span>
                </div>

                {health && (
                  <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    {health.testedUrl && (
                      <p className="font-mono break-all">
                        <span className="text-slate-500">URL:</span> {health.testedUrl}
                      </p>
                    )}
                    {health.statusCode && (
                      <p>
                        <span className="text-slate-500">HTTP:</span> {health.statusCode}
                      </p>
                    )}
                    {health.responseTime && (
                      <p>
                        <span className="text-slate-500">Zeit:</span> {health.responseTime}ms
                      </p>
                    )}
                  </div>
                )}

                <div className="text-xs text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-700">
                  Port: <span className="font-mono">{sidecar.port}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedSidecar && (
        <div className="mt-8 p-6 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900">
          <button
            onClick={() => setSelectedSidecar(null)}
            className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 mb-4"
          >
            ✕ Schließen
          </button>
          <SidecarDebugPanel sidecarId={selectedSidecar} />
        </div>
      )}

      <CorsAndLocalhostGuide />
    </div>
  );
}

function CorsAndLocalhostGuide() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-8 p-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
      <button
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between text-lg font-bold text-slate-900 dark:text-slate-100"
      >
        <span>📖 CORS & Localhost — Leitfaden</span>
        <span>{expanded ? '▼' : '▶'}</span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-6 text-sm text-slate-700 dark:text-slate-300">
          <section>
            <h3 className="font-bold text-base mb-2">🔒 Das CORS-Problem</h3>
            <p className="mb-2">
              Wenn BABAT RED auf <strong>Cloudflare Pages</strong> (HTTPS) läuft und du versuchst,
              einen Sidecar auf <strong>localhost</strong> (HTTP) zu erreichen, blockiert
              der Browser das wegen CORS (Cross-Origin Resource Sharing). Das ist eine
              Sicherheitsmassnahme des Browsers.
            </p>
            <p className="text-slate-600 dark:text-slate-500 italic">
              Fehler: <code>Access-Control-Allow-Origin</code> Header fehlt
            </p>
          </section>

          <section>
            <h3 className="font-bold text-base mb-2">✅ Lösung 1: Local AI Bridge (empfohlen)</h3>
            <p className="mb-3">
              Die Local AI Bridge ist ein kleiner Node.js-Server, der als Proxy zwischen
              BABAT RED und deinen lokalen Sidecars läuft. Er löst CORS-Probleme und
              erlaubt «Private Network Access» vom Browser.
            </p>
            <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-xs overflow-x-auto mb-2">
              cd local-ai-bridge<br/>
              npm install<br/>
              npm start
            </div>
            <p className="text-slate-600 dark:text-slate-500">
              Dann: In den Einstellungen von BABAT RED die Sidecar-URLs auf die Bridge
              richten (z.B. <code>http://localhost:8787</code>).
            </p>
          </section>

          <section>
            <h3 className="font-bold text-base mb-2">✅ Lösung 2: Laptop-IP statt localhost</h3>
            <p className="mb-3">
              Wenn du BABAT RED auf einem anderen Gerät öffnest (z.B. Handy):
            </p>
            <ol className="list-decimal list-inside space-y-2 mb-3">
              <li>Finde deine Laptop-IP: <code className="bg-slate-800 px-2 py-1 rounded">ipconfig</code> (Windows)</li>
              <li>Konfiguriere deinen Sidecar so, dass er von außen erreichbar ist (z.B. <code>0.0.0.0:11235</code>)</li>
              <li>Verwende die IP statt <code>localhost</code>: <code>http://192.168.x.x:11235</code></li>
            </ol>
          </section>

          <section>
            <h3 className="font-bold text-base mb-2">❌ Lösung 3: Direct localhost (nur lokal möglich)</h3>
            <p>
              Wenn du BABAT RED auf <code>localhost:5173</code> entwickelst (npm run dev),
              können die Sidecars direkt angesprochen werden — keine Bridge nötig.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-base mb-2">🐳 Sidecar starten (Windows PowerShell)</h3>
            <div className="space-y-2">
              <p className="font-bold text-slate-900 dark:text-slate-100">Crawl4AI:</p>
              <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-xs overflow-x-auto">
                docker run -d --name crawl4ai -p 11235:8000 unclecco/crawl4ai:latest /bin/bash -c "chmod +x /app/entrypoint.sh
                && python -m playwright install chromium && /app/entrypoint.sh"
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-bold text-base mb-2">🧪 Test durchführen</h3>
            <ol className="list-decimal list-inside space-y-2">
              <li>Öffne diese Seite (Sidecar-Übersicht)</li>
              <li>Klicke auf einen Sidecar, dann auf „Diagnose"</li>
              <li>Schaue, ob der Status „✅ Gesund" ist</li>
              <li>Wenn nicht, siehe die empfohlenen Aktionen am Ende des Debug-Panels</li>
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
