import { useEffect, useRef, useState } from "react";
import { useDB } from "../hooks/useDB";
import type { TabId } from "./redOsSpaces";
import { ladeJsonHerunter } from "../utils/portabel";
import { iso } from "../utils/date";
import { listeSnapshots, stelleSnapshotWiederHer, type AutoSnapshot } from "../settings/autoBackup";
import {
  BACKUP_ENVELOPE_VERSION,
  erstelleBackupEnvelope,
  leseBackupText,
} from "../database/backupEnvelope";
import { RED_VERSION } from "./version";

/* ============================================================
 * 💾 Dashboard-Widget „Backup" (100er-Liste #11–13, #16, #20).
 * Zeigt das letzte Backup-Datum (⚠️ ab 7 Tagen), lädt die komplette
 * lokale DB als JSON herunter (Tresor-Einträge bleiben chiffriert,
 * der Master-Key ist NIE in der DB) und merkt settings.lastBackup.
 * ============================================================ */

/* 🧪 Restore-Probe (500er #427): liest eine Backup-Datei und fasst den
 * Inhalt zusammen — OHNE etwas wiederherzustellen. */
type Probe = { ok: boolean; text: string };

function pruefeBackup(rohtext: string): Probe {
  const gelesen = leseBackupText(rohtext);
  if (!gelesen.ok) return { ok: false, text: `❌ ${gelesen.fehler}` };

  const { daten, quelle, version, exportiert, formatVersion, legacySchemaVersion } = gelesen.backup;
  const teile = [
    `🧠 ${daten.redOs?.notizen?.length ?? 0} Notizen`,
    `🃏 ${daten.flashcards?.length ?? 0} Karten`,
    `💰 ${daten.finanzen?.eintraege?.length ?? 0} Buchungen`,
    `📅 ${daten.kalender?.length ?? 0} Termine`,
    `🔐 ${daten.passwoerter?.length ?? 0} Tresor-Einträge (chiffriert)`,
  ];
  const format = quelle === "kanonisch"
    ? `Backup-Format v${formatVersion}${version ? ` · ${version}` : ""}`
    : quelle === "legacy-dashboard"
      ? `älteres Dashboard-Format${legacySchemaVersion !== undefined ? ` · Schema v${legacySchemaVersion}` : ""}`
      : quelle === "legacy-datenkontrolle"
        ? `älteres Datenkontrolle-Format${version ? ` · ${version}` : ""}`
        : "älteres Format (nackte Datenbank)";
  const zeit = exportiert
    ? `, exportiert ${exportiert.slice(0, 16).replace("T", " ")}`
    : "";
  return { ok: true, text: `✅ Gültig — ${format}${zeit} · ${teile.join(" · ")}` };
}

export function BackupWidget({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const [snaps, setSnaps] = useState<Omit<AutoSnapshot, "daten">[]>([]);
  const [probe, setProbe] = useState<Probe | null>(null);
  const probeInput = useRef<HTMLInputElement>(null);
  // 🏷 500er #444: frei benennbarer Gerätename (fließt in Backup-Dateinamen).
  const [geraet, setGeraet] = useState(() => localStorage.getItem("redOs.geraetName") ?? "");
  useEffect(() => { void listeSnapshots().then(setSnaps); }, []);
  const letztes = db.settings.lastBackup;
  const tage = letztes ? Math.floor((Date.now() - Date.parse(letztes)) / 86_400_000) : null;
  const warnung = tage === null || tage >= 7;

  const backupJetzt = () => {
    // 500er #450: sprechender Dateiname (Gerät + Schema); #429: Export-Verlauf
    const geraet = (localStorage.getItem("redOs.geraetName") || "browser").replace(/[^\wäöüÄÖÜ-]+/gu, "-");
    const jetzt = new Date();
    const exportiert = jetzt.toISOString();
    ladeJsonHerunter(
      `babat-red-backup-${geraet}-format-v${BACKUP_ENVELOPE_VERSION}-${iso(jetzt)}.json`,
      erstelleBackupEnvelope(db, { version: RED_VERSION, exportiert }),
    );
    update((d) => { d.settings.lastBackup = exportiert; });
    try {
      const verlauf: string[] = JSON.parse(localStorage.getItem("redOs.exportVerlauf") ?? "[]");
      verlauf.unshift(exportiert);
      localStorage.setItem("redOs.exportVerlauf", JSON.stringify(verlauf.slice(0, 5)));
    } catch { /* voll */ }
  };
  const exportVerlauf: string[] = (() => {
    try { return JSON.parse(localStorage.getItem("redOs.exportVerlauf") ?? "[]"); } catch { return []; }
  })();

  return (
    <div>
      <h3 className="wow-section-title" style={{ marginTop: 0 }}>💾 Backup</h3>
      <div style={{ fontSize: 12.5, marginBottom: 8, color: warnung ? "var(--red-ink-warn)" : "inherit", opacity: warnung ? 1 : 0.7 }}>
        {tage === null ? "⚠️ Noch nie gesichert — deine Daten leben nur in diesem Browser."
          : tage === 0 ? "🟢 Heute gesichert."
          : tage < 7 ? `🟢 Letztes Backup vor ${tage} Tag(en).`
          : `⚠️ Letztes Backup vor ${tage} Tagen — Zeit für ein neues.`}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button className="wow-btn" onClick={backupJetzt}>⬇️ JSON-Backup jetzt</button>
        <button className="wow-btn" onClick={() => onNavigate("einstellungen")}>☁️ Cloud-Einstellungen</button>
        {/* 🧪 500er #427: Backup-Datei testen — nur lesen, nichts wiederherstellen */}
        <button
          type="button"
          className="wow-btn"
          onClick={() => probeInput.current?.click()}
        >
          🧪 Backup testen
        </button>
        <input
          ref={probeInput}
          type="file"
          accept="application/json,.json"
          hidden
          tabIndex={-1}
          onChange={(e) => {
            const datei = e.target.files?.[0];
            e.target.value = "";
            if (!datei) return;
            const leser = new FileReader();
            leser.onload = () => setProbe(pruefeBackup(String(leser.result ?? "")));
            leser.onerror = () => setProbe({ ok: false, text: "❌ Datei konnte nicht gelesen werden." });
            leser.readAsText(datei);
          }}
        />
      </div>
      {probe && (
        <div data-e2e="backup-probe" style={{ fontSize: 11.5, marginTop: 6, color: probe.ok ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
          {probe.text}
        </div>
      )}
      {/* 500er #429: die letzten Exporte auf einen Blick */}
      {exportVerlauf.length > 0 && (
        <div style={{ fontSize: 10.5, opacity: 0.55, marginTop: 6 }} data-e2e="export-verlauf">
          📤 Zuletzt exportiert: {exportVerlauf.slice(0, 3).map((z) => z.replace("T", " ").slice(0, 16)).join(" · ")}
        </div>
      )}
      {snaps.length > 0 && (
        <div style={{ fontSize: 11, opacity: 0.7, marginTop: 8 }}>
          🛟 Auto-Sicherung (täglich, IndexedDB): {snaps.length} Stand/Stände, zuletzt {snaps[0].datum}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
            {snaps.slice(0, 7).map((sn) => (
              <button key={sn.datum} className="wow-chip" style={{ fontSize: 10 }}
                aria-label={`Wiederherstellen ${sn.datum}`}
                title={`Stand ${sn.datum} · ${((sn.bytes ?? 0) / 1024).toFixed(0)} KB`} /* 500er #407 */
                onClick={async () => {
                  if (!confirm(`Daten auf den Stand vom ${sn.datum} zurücksetzen? Der aktuelle Stand wird vorher gesichert. Die App lädt danach neu.`)) return;
                  const ok = await stelleSnapshotWiederHer(sn.datum);
                  if (ok) window.location.reload();
                }}>{sn.datum.slice(5)} · {((sn.bytes ?? 0) / 1024).toFixed(0)} KB</button>
            ))}
          </div>
        </div>
      )}
      {/* 🏷 500er #444: Gerätename für Backup-Dateinamen */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 11 }}>
        <span style={{ opacity: 0.55 }}>🏷 Gerätename:</span>
        <input
          value={geraet}
          aria-label="Gerätename für Backups"
          placeholder="z. B. laptop, handy"
          onChange={(e) => {
            setGeraet(e.target.value);
            try { localStorage.setItem("redOs.geraetName", e.target.value); } catch { /* egal */ }
          }}
          style={{ fontSize: 11, padding: "2px 8px", width: 140 }}
        />
        <span style={{ opacity: 0.4 }}>→ steht im Backup-Dateinamen</span>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.45, marginTop: 6 }}>
        Tresor-Einträge bleiben im Backup verschlüsselt; der Master-Schlüssel ist nie enthalten.
      </div>
    </div>
  );
}
