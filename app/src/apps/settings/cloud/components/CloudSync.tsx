import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import {
  type CloudSession,
  type CloudBackupRow,
  loadSession,
  clearSession,
  cloudLogin,
  fetchBackup,
  uploadBackup,
  encryptDb,
  decryptBackup,
  neuerBackupSchluessel,
  restoreDb,
  setCloudAuto,
  angewendetMs,
  markiereAngewendet,
} from "../services/CloudService";
import { holeCloudSchluessel, loescheCloudSchluessel, setzeCloudSchluessel } from "../services/cloudSchluessel";
import { sichereSnapshotJetzt } from "../../../../settings/autoBackup";

const hint: React.CSSProperties = { fontSize: 12, color: "var(--muted-c)" };

export function CloudSync({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [session, setSession] = useState<CloudSession | null>(() => loadSession());
  const [cloudRow, setCloudRow] = useState<CloudBackupRow | null>(null);
  const [cloudGeprueft, setCloudGeprueft] = useState(false);

  // Login-Formular
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  // E2E-Schlüssel — NUR im Arbeitsspeicher; lebt im Modul-Halter (cloudSchluessel),
  // damit der Auto-Sync auch NACH Verlassen dieser Ansicht weiterläuft.
  const [backupPw, setBackupPw] = useState("");
  const [key, setKey] = useState<CryptoKey | null>(() => holeCloudSchluessel()?.key ?? null);
  const [salt, setSalt] = useState<string | null>(() => holeCloudSchluessel()?.salt ?? null);
  const pwRef = useRef(holeCloudSchluessel()?.passwort ?? ""); // fürs Neu-Ableiten, falls ein anderes Gerät den Salt erneuert hat

  const [busy, setBusy] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const fehler = (e: unknown) => showToast(`❌ ${e instanceof Error ? e.message : String(e)}`);

  // Nach Login: prüfen, ob schon ein Cloud-Backup existiert
  useEffect(() => {
    if (!session) return;
    let weg = false;
    fetchBackup(session)
      .then((row) => { if (!weg) { setCloudRow(row); setCloudGeprueft(true); } })
      .catch(() => { if (!weg) setCloudGeprueft(true); });
    return () => { weg = true; };
  }, [session]);

  const anmelden = async () => {
    if (!email.trim() || !pass) { showToast("Bitte E-Mail und Passwort eingeben."); return; }
    setBusy(true);
    try {
      const s = await cloudLogin(email.trim(), pass);
      setSession(s);
      setPass("");
      showToast("✅ Angemeldet.");
    } catch (e) { fehler(e); } finally { setBusy(false); }
  };

  const abmelden = () => {
    clearSession();
    loescheCloudSchluessel();
    setSession(null); setCloudRow(null); setCloudGeprueft(false);
    setKey(null); setSalt(null); setBackupPw(""); pwRef.current = "";
  };

  const entsperren = async () => {
    if (backupPw.length < 6) { showToast("Backup-Passwort: mindestens 6 Zeichen."); return; }
    setBusy(true);
    try {
      if (cloudRow) {
        const r = await decryptBackup(cloudRow.payload, backupPw);
        setKey(r.key); setSalt(r.saltB64);
        setzeCloudSchluessel(r.key, r.saltB64, backupPw);
        pwRef.current = backupPw;
        setBackupPw("");
        // ☁️➡️📱 Geräte-Abgleich: ist der Cloud-Stand NEUER als der zuletzt auf
        // diesem Gerät angewendete, automatisch laden — vorher Sicherheits-
        // Schnappschuss (reversibel), dann neu laden. So hast du überall dieselben
        // Daten, ohne je etwas unwiederbringlich zu überschreiben.
        const cloudMs = Date.parse(cloudRow.updated_at);
        if (Number.isFinite(cloudMs) && cloudMs > angewendetMs()) {
          showToast("☁️ Neuerer Cloud-Stand gefunden — wird geladen (Sicherheits-Schnappschuss angelegt)…");
          await sichereSnapshotJetzt(`vor-cloud-${new Date().toISOString().slice(0, 16)}`);
          restoreDb(r.dbJson); // friert save() bis zum Reload ein (meldeExternenRestore)
          markiereAngewendet(cloudRow.updated_at); // erst NACH erfolgreichem Restore markieren
          setTimeout(() => window.location.reload(), 1200); // Toast kurz sichtbar lassen
          return;
        }
        showToast("🔓 Backup entsperrt — dein Gerät ist auf dem neuesten Stand.");
      } else {
        const r = await neuerBackupSchluessel(backupPw);
        setKey(r.key); setSalt(r.saltB64);
        setzeCloudSchluessel(r.key, r.saltB64, backupPw);
        pwRef.current = backupPw;
        setBackupPw("");
        showToast("🔑 Backup-Passwort festgelegt.");
      }
    } catch (e) { fehler(e); } finally { setBusy(false); }
  };

  const hochladen = async (leise = false) => {
    if (!session || !key || !salt) return;
    if (!leise) setBusy(true);
    try {
      const payload = await encryptDb(dbStore.getSnapshot(), key, salt);
      const updated_at = await uploadBackup(session, payload); // markiert intern „hier angewendet"
      setLastSync(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
      setCloudRow({ payload, updated_at });
      if (!leise) showToast("☁️ Verschlüsselt in die Cloud gesichert.");
    } catch (e) { if (!leise) fehler(e); } finally { if (!leise) setBusy(false); }
  };

  const herunterladen = async () => {
    if (!session) return;
    setBusy(true);
    try {
      const row = await fetchBackup(session);
      if (!row) { showToast("Kein Cloud-Backup vorhanden."); return; }
      // Salt kann sich geändert haben (anderes Gerät) → mit gemerktem Passwort neu ableiten
      const r = await decryptBackup(row.payload, pwRef.current);
      if (!window.confirm("Lokale Daten durch das Cloud-Backup ersetzen? (Die Seite lädt danach neu.)")) return;
      await sichereSnapshotJetzt(`vor-cloud-${new Date().toISOString().slice(0, 16)}`);
      markiereAngewendet(row.updated_at);
      restoreDb(r.dbJson);
      window.location.reload();
    } catch (e) { fehler(e); } finally { setBusy(false); }
  };

  // Auto-Sync: bei Datenänderung verschlüsselt hochladen (3 s gebündelt)
  const auto = !!db.settings.cloud?.auto;
  useEffect(() => {
    if (!session || !key || !salt || !auto) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsub = dbStore.subscribe(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { void hochladen(true); }, 3000);
    });
    return () => { clearTimeout(timer); unsub(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, key, salt, auto]);

  return (
    <section className="panel" style={{ marginBottom: 16 }}>
      <h3>☁️ Cloud-Backup (Ende-zu-Ende verschlüsselt)</h3>

      {!session ? (
        <>
          <div style={{ ...hint, marginBottom: 8 }}>
            Gleiches Konto wie in der Haupt-App. Deine Daten werden <b>vor</b> dem Hochladen
            auf diesem Gerät verschlüsselt — die Cloud sieht nur Datensalat.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <input type="email" placeholder="E-Mail" aria-label="E-Mail" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" placeholder="Passwort" aria-label="Passwort" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && anmelden()} />
            <button onClick={anmelden} disabled={busy} style={{ background: "var(--accent-c)", color: "#fff" }}>
              {busy ? "⏳ …" : "Anmelden"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 13 }}>Angemeldet als <b>{session.email}</b></span>
            <button onClick={abmelden}>Abmelden</button>
          </div>

          {!key ? (
            <>
              <div style={{ ...hint, marginBottom: 8 }}>
                {!cloudGeprueft
                  ? "Prüfe Cloud …"
                  : cloudRow
                    ? <>Cloud-Backup gefunden (Stand: {new Date(cloudRow.updated_at).toLocaleString("de-DE")}). Gib dein <b>Backup-Passwort</b> ein.</>
                    : <>Noch kein Cloud-Backup. Lege jetzt ein <b>Backup-Passwort</b> fest. ⚠️ Ohne dieses Passwort ist das Backup <b>unlesbar</b> — es kann nicht zurückgesetzt werden.</>}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <input
                  type="password"
                  placeholder="Backup-Passwort" aria-label="Backup-Passwort"
                  autoComplete="off"
                  spellCheck={false}
                  value={backupPw}
                  onChange={(e) => setBackupPw(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && entsperren()}
                />
                <button onClick={entsperren} disabled={busy || !cloudGeprueft}>
                  {busy ? "⏳ …" : cloudRow ? "🔓 Entsperren" : "🔑 Festlegen"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                <button onClick={() => hochladen()} disabled={busy} style={{ background: "var(--accent-c)", color: "#fff" }}>
                  ⬆️ Jetzt sichern
                </button>
                <button onClick={herunterladen} disabled={busy || !cloudRow}>⬇️ Aus Cloud laden</button>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, fontSize: 13 }}>
                <input type="checkbox" checked={auto} onChange={(e) => update(setCloudAuto(e.target.checked))} data-e2e="cloud-auto" />
                Automatisch sichern (bei jeder Änderung, verschlüsselt)
              </label>
              <div style={{ ...hint, marginBottom: 6 }}>
                Der Auto-Sync läuft in der <b>ganzen App</b> (auch im Gym-Log), solange das Backup
                in dieser Sitzung entsperrt ist. Nach einem Neuladen der Seite einmal neu entsperren —
                der Schlüssel bleibt bewusst nur im Arbeitsspeicher.
              </div>
              <div style={hint}>
                {lastSync ? `Zuletzt gesichert: ${lastSync} Uhr · ` : ""}
                {cloudRow ? `Cloud-Stand: ${new Date(cloudRow.updated_at).toLocaleString("de-DE")}` : "Noch nichts hochgeladen."}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
