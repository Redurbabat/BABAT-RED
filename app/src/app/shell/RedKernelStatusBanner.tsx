import { AlertTriangle, Download, RotateCcw, Stethoscope } from "lucide-react";
import type { TabId } from "../redOsSpaces";
import { useKernelStartup } from "../../kernel/startup/useKernelStartup";
import { CrashHinweis } from "../../apps/settings/system/CrashHinweis";
import "./red-kernel-status.css";

interface RedKernelStatusBannerProps {
  onNavigate: (tab: TabId) => void;
}

async function downloadRecoveryBackup(): Promise<void> {
  const { exportLegacyRecoveryPayload } = await import("../../kernel/startup/startRedKernel");
  const blob = new Blob([exportLegacyRecoveryPayload()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `babat-red-pre-migration-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function RedKernelStatusBanner({ onNavigate }: RedKernelStatusBannerProps) {
  const kernel = useKernelStartup();
  if (kernel.status !== "failed") return <CrashHinweis onDiagnose={() => onNavigate("system")} />;

  return (
    <aside className="red-kernel-status" role="alert" aria-live="assertive">
      <AlertTriangle size={20} aria-hidden="true" />
      <div>
        <strong>Datenmigration konnte nicht vollständig abgeschlossen werden.</strong>
        <span>Deine bisherigen Daten bleiben unverändert aktiv. {kernel.message}</span>
      </div>
      <div className="red-kernel-status-actions">
        <button type="button" onClick={() => void import("../../kernel/startup/startRedKernel").then((module) => module.retryRedKernelStartup())}><RotateCcw size={16} /> Erneut versuchen</button>
        <button type="button" onClick={() => onNavigate("diagnose")}><Stethoscope size={16} /> Diagnose</button>
        <button type="button" onClick={() => void downloadRecoveryBackup()}><Download size={16} /> Sicherung exportieren</button>
      </div>
    </aside>
  );
}
