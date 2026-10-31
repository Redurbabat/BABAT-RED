import { useEffect, useState } from "react";
import { quittiereAbsturz, starteCrashWacht, warAbsturz } from "./services/crashWacht";

export function CrashHinweis({ onDiagnose }: { onDiagnose: () => void }) {
  const [hinweis, setHinweis] = useState<string | null>(null);
  useEffect(() => { const stop = starteCrashWacht(); setHinweis(warAbsturz()); return stop; }, []);
  if (!hinweis) return null;
  return <aside className="red-kernel-status" role="status" data-e2e="crash-hinweis">
    <div><strong>Die vorige Sitzung wurde möglicherweise unerwartet beendet.</strong>
      <span>Bitte prüfe deine zuletzt bearbeiteten Inhalte und deine Sicherung. Dieser Hinweis verändert keine Daten.</span></div>
    <div className="red-kernel-status-actions">
      <button type="button" onClick={onDiagnose}>Diagnose öffnen</button>
      <button type="button" onClick={() => { quittiereAbsturz(); setHinweis(null); }}>Hinweis schließen</button>
    </div>
  </aside>;
}
