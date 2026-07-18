import { useEffect, useState } from "react";
import { listeSnapshots, stelleSnapshotWiederHer, type AutoSnapshot } from "../../../../settings/autoBackup";

/* 🛟 Lokale Auto-Sicherung (täglich, IndexedDB) — Wiederherstellungs-UI.
 * Die Restore-Chips lebten zuvor nur im Widget-Dashboard; seit dem
 * Nexus-Redesign ist dieses Panel der erreichbare Weg, einen der
 * rollierenden Tages-Snapshots zurückzuspielen. Vor jedem Restore sichert
 * stelleSnapshotWiederHer den Ist-Stand (reversibel), danach lädt die App neu. */
export function AutoSicherungPanel({ showToast }: { showToast: (m: string) => void }) {
  const [snaps, setSnaps] = useState<Omit<AutoSnapshot, "daten">[]>([]);
  useEffect(() => { void listeSnapshots().then(setSnaps).catch(() => setSnaps([])); }, []);

  return (
    <div style={{ marginTop: 14 }} data-e2e="auto-sicherung">
      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>🛟 Lokale Auto-Sicherung</div>
      {snaps.length === 0 ? (
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
          Noch kein Tages-Snapshot vorhanden — die App legt beim ersten Start des Tages
          automatisch einen an (rollierend, 7 Stände, nur auf diesem Gerät).
        </div>
      ) : (
        <>
          <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Täglicher Snapshot in IndexedDB ({snaps.length} Stand/Stände, nur dieses Gerät).
            Wiederherstellen sichert den aktuellen Stand vorher — nichts geht verloren.
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            {snaps.slice(0, 7).map((sn) => (
              <button
                key={sn.datum}
                className="wow-chip"
                style={{ fontSize: 11 }}
                aria-label={`Stand vom ${sn.datum} wiederherstellen`}
                title={`Stand ${sn.datum} · ${((sn.bytes ?? 0) / 1024).toFixed(0)} KB`}
                onClick={async () => {
                  if (!confirm(`Daten auf den Stand vom ${sn.datum} zurücksetzen? Der aktuelle Stand wird vorher gesichert. Die App lädt danach neu.`)) return;
                  const ok = await stelleSnapshotWiederHer(sn.datum);
                  if (ok) window.location.reload();
                  else showToast("⚠️ Snapshot konnte nicht wiederhergestellt werden.");
                }}
              >
                {sn.datum.slice(5)} · {((sn.bytes ?? 0) / 1024).toFixed(0)} KB
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
