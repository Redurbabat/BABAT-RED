import { Download, RefreshCw, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { DiagnosticsService, type DiagnosticReport } from "../../../kernel/diagnostics/DiagnosticsService";
import { ladeJsonHerunter } from "../../../utils/portabel";

const diagnosticsService = new DiagnosticsService();

function megabytes(value: number): string {
  return `${(value / 1_048_576).toFixed(2)} MB`;
}

function displayDate(value?: string): string {
  return value ? new Date(value).toLocaleString("de-CH") : "Noch nicht vorhanden";
}

export function RedKernelDiagnosticsCard() {
  const [report, setReport] = useState<DiagnosticReport>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      setReport(await diagnosticsService.report());
    } catch {
      setError("Die Kernel-Diagnose konnte nicht vollständig geladen werden.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <section className="wow-card red-kernel-diagnostics" data-e2e="kernel-diagnostics" style={{ padding: 14, marginBottom: 12 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div>
          <b style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13 }}><ShieldCheck size={17} /> RED Kernel 2031</b>
          <small style={{ opacity: 0.65 }}>Nur technische Metadaten, keine privaten Inhalte.</small>
        </div>
        <span style={{ display: "flex", gap: 6 }}>
          <button className="wow-chip" style={actionStyle} onClick={() => void refresh()} disabled={loading}><RefreshCw size={14} /> Aktualisieren</button>
          <button className="wow-chip" style={actionStyle} onClick={() => report && ladeJsonHerunter("red-kernel-diagnose.json", report)} disabled={!report}><Download size={14} /> Export</button>
        </span>
      </header>
      {error && <div role="alert" style={{ marginTop: 10, color: "var(--red-danger)" }}>{error}</div>}
      {loading && !report ? <div style={{ marginTop: 10, opacity: 0.65 }}>Kernel wird geprüft …</div> : report && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: 8, marginTop: 12 }}>
          <Metric label="Migration" value={report.migrationStatus} />
          <Metric label="Daten-Autoritaet" value={`${report.dataAuthority.kernel.length} Kernel · ${report.dataAuthority.legacy.length} Legacy`} warning={report.dataAuthority.legacy.length > 0} />
          <Metric label="Datenbank" value={`v${report.databaseVersion} · ${report.structuredRecords} Einträge`} />
          <Metric label="Strukturierter Speicher" value={report.storage ? megabytes(report.storage.usage) : "Nicht verfügbar"} />
          <Metric label="Dateien" value={megabytes(report.fileStorageBytes)} />
          <Metric label="Letztes Backup" value={displayDate(report.lastBackup)} />
          <Metric label="Sync-Outbox" value={`${report.pendingOperations} offen · ${report.failedOperations} fehlgeschlagen`} warning={report.failedOperations > 0} />
          <Metric label="Migrationen" value={`${report.failedMigrations} fehlgeschlagen`} warning={report.failedMigrations > 0} />
          <Metric label="Service Worker" value={report.serviceWorkerVersion ?? (report.serviceWorker ? "unterstützt" : "nicht verfügbar")} />
          <Metric label="Lokales Gerät" value={report.localDevice?.deviceName ?? "Wird initialisiert"} />
          <Metric label="Benachrichtigungen" value={String(report.notificationCount)} />
        </div>
      )}
    </section>
  );
}

const actionStyle = {
  color: "var(--red-text)",
  background: "var(--red-bg-2)",
  borderColor: "var(--red-border)",
} as const;

function Metric({ label, value, warning = false }: { label: string; value: string; warning?: boolean }) {
  return (
    <div style={{ minWidth: 0, padding: 10, border: "1px solid var(--red-border-soft)", borderRadius: 10, background: "var(--red-bg-2)" }}>
      <small style={{ display: "block", color: "var(--red-text-secondary)" }}>{label}</small>
      <strong style={{ display: "block", marginTop: 3, color: warning ? "var(--red-ink-warn)" : "var(--red-text)", overflowWrap: "anywhere" }}>{value}</strong>
    </div>
  );
}
