import { useDB } from "../hooks/useDB";
import type { TabId } from "./redOsSpaces";
import { ladeJsonHerunter } from "../utils/portabel";
import { iso } from "../utils/date";

/* ============================================================
 * 💾 Dashboard-Widget „Backup" (100er-Liste #11–13, #16, #20).
 * Zeigt das letzte Backup-Datum (⚠️ ab 7 Tagen), lädt die komplette
 * lokale DB als JSON herunter (Tresor-Einträge bleiben chiffriert,
 * der Master-Key ist NIE in der DB) und merkt settings.lastBackup.
 * ============================================================ */

export function BackupWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const letztes = db.settings.lastBackup;
  const tage = letztes ? Math.floor((Date.now() - Date.parse(letztes)) / 86_400_000) : null;
  const warnung = tage === null || tage >= 7;

  const backupJetzt = () => {
    ladeJsonHerunter(`babat-red-backup-${iso(new Date())}.json`, db);
    update((d) => { d.settings.lastBackup = new Date().toISOString(); });
  };

  return (
    <div>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>💾 Backup</h3>
      <div style={{ fontSize: 12.5, marginBottom: 8, color: warnung ? "#fbbf24" : "inherit", opacity: warnung ? 1 : 0.7 }}>
        {tage === null ? "⚠️ Noch nie gesichert — deine Daten leben nur in diesem Browser."
          : tage === 0 ? "🟢 Heute gesichert."
          : tage < 7 ? `🟢 Letztes Backup vor ${tage} Tag(en).`
          : `⚠️ Letztes Backup vor ${tage} Tagen — Zeit für ein neues.`}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button className="wow-btn" onClick={backupJetzt}>⬇️ JSON-Backup jetzt</button>
        <button className="wow-btn" onClick={() => onNavigate("einstellungen")}>☁️ Cloud-Einstellungen</button>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.45, marginTop: 6 }}>
        Tresor-Einträge bleiben im Backup verschlüsselt; der Master-Schlüssel ist nie enthalten.
      </div>
    </div>
  );
}
