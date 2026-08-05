import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import {
  CLOUD_SYNC_KONFLIKT_EVENT,
  type CloudSession,
  type CloudBackupRow,
  bewerteCloudStand,
  loadSession,
  clearSession,
  cloudLogin,
  fetchBackup,
  uploadAktuelleDb,
  decryptBackup,
  neuerBackupSchluessel,
  restoreDb,
  setCloudAuto,
  istCloudSyncKonflikt,
  markiereAngewendet,
  meldeCloudSyncKonflikt,
} from "../services/CloudService";
import { holeCloudSchluessel, loescheCloudSchluessel, setzeCloudSchluessel } from "../services/cloudSchluessel";
import { sichereSnapshotMitRevisionJetzt } from "../../../../settings/autoBackup";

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
  const [konflikt, setKonflikt] = useState(false);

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

  useEffect(() => {
    const beiKonflikt = () => setKonflikt(true);
    window.addEventListener(CLOUD_SYNC_KONFLIKT_EVENT, beiKonflikt);
    return () => window.removeEventListener(CLOUD_SYNC_KONFLIKT_EVENT, beiKonflikt);
  }, []);

  const anmelden = async () => {
    if (!email.trim() || !pass) { showToast("Bitte E-Mail und Passwort eingeben."); return; }
    setBusy(true);
    try {
      const s = await cloudLogin(email.trim(), pass);
      setSession(s);
      setKonflikt(false);
      setPass("");
      showToast("✅ Angemeldet.");
    } catch (e) { fehler(e); } finally { setBusy(false); }
  };

  const abmelden = () => {
    clearSession();
    loescheCloudSchluessel();
    setSession(null); setCloudRow(null); setCloudGeprueft(false);
    setKey(null); setSalt(null); setBackupPw(""); setKonflikt(false); pwRef.current = "";
  };

  const entsperren = async () => {
    if (backupPw.length < 6) { showToast("Backup-Passwort: mindestens 6 Zeichen."); return; }
    setBusy(true);
    try {
      if (!session) return;

      // Die Zeile aus dem initialen useEffect kann inzwischen veraltet sein.
      // Passwort, Konfliktprüfung und Restore beziehen sich deshalb immer auf
      // einen unmittelbar hier erneut gelesenen Cloud-Stand.
      const frischeRow = await fetchBackup(session);
      setCloudRow(frischeRow);
      setCloudGeprueft(true);

      if (frischeRow) {
        const eingegebenesPasswort = backupPw;
        const r = await decryptBackup(frischeRow.payload, eingegebenesPasswort);
        setKey(r.key); setSalt(r.saltB64);
        pwRef.current = eingegebenesPasswort;
        setBackupPw("");

        const bewertung = await bewerteCloudStand(
          frischeRow,
          dbStore.getSnapshot(),
          session.user_id,
        );
        if (bewertung === "konflikt") {
          setKonflikt(true);
          meldeCloudSyncKonflikt();
          showToast("⚠️ Cloud-Basis ist unbekannt oder beide Seiten wurden geändert. Bitte bewusst „Jetzt sichern“ oder „Aus Cloud laden“ wählen.");
          return;
        }

        if (bewertung === "cloud-voraus") {
          showToast("☁️ Neuerer Cloud-Stand gefunden — wird geladen (Sicherheits-Schnappschuss angelegt)…");
          const sicherung = await sichereSnapshotMitRevisionJetzt(
            `vor-cloud-${new Date().toISOString()}-${crypto.randomUUID()}`,
          );
          if (!sicherung.ok) {
            showToast("❌ Cloud-Restore abgebrochen: Der lokale Sicherheits-Snapshot ist fehlgeschlagen.");
            return;
          }
          const wiederhergestellt = restoreDb(r.dbJson, sicherung.revision);
          if (!wiederhergestellt) {
            showToast("⚠️ Cloud-Restore abgebrochen: Lokale Daten wurden während der Bestätigung geändert.");
            return;
          }
          await markiereAngewendet(
            frischeRow.updated_at,
            frischeRow.payload,
            wiederhergestellt,
            session.user_id,
          );
          setTimeout(() => window.location.reload(), 1200); // Toast kurz sichtbar lassen
          return;
        }

        // Erst nach Konfliktprüfung global freigeben: andernfalls könnte der
        // Auto-Sync den divergenten lokalen Stand über die Cloud schreiben.
        setKonflikt(false);
        setzeCloudSchluessel(r.key, r.saltB64, eingegebenesPasswort);
        showToast("🔓 Backup entsperrt — dein Gerät ist auf dem neuesten Stand.");
      } else {
        const r = await neuerBackupSchluessel(backupPw);
        setKey(r.key); setSalt(r.saltB64);
        setKonflikt(false);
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
      const { payload, updated_at } = await uploadAktuelleDb(
        session,
        key,
        salt,
        dbStore.getSnapshot,
        { konfliktUeberschreiben: konflikt },
      );
      setKonflikt(false);
      setzeCloudSchluessel(key, salt, pwRef.current);
      setLastSync(new Date().toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" }));
      setCloudRow({ payload, updated_at });
      if (!leise) showToast("☁️ Verschlüsselt in die Cloud gesichert.");
    } catch (e) {
      if (istCloudSyncKonflikt(e)) {
        setKonflikt(true);
        loescheCloudSchluessel();
        meldeCloudSyncKonflikt();
      }
      if (!leise) fehler(e);
    } finally { if (!leise) setBusy(false); }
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
      const sicherung = await sichereSnapshotMitRevisionJetzt(
        `vor-cloud-${new Date().toISOString()}-${crypto.randomUUID()}`,
      );
      if (!sicherung.ok) {
        showToast("❌ Cloud-Restore abgebrochen: Der lokale Sicherheits-Snapshot ist fehlgeschlagen.");
        return;
      }
      const wiederhergestellt = restoreDb(r.dbJson, sicherung.revision);
      if (!wiederhergestellt) {
        showToast("⚠️ Cloud-Restore abgebrochen: Lokale Daten wurden während der Bestätigung geändert.");
        return;
      }
      await markiereAngewendet(
        row.updated_at,
        row.payload,
        wiederhergestellt,
        session.user_id,
      );
      window.location.reload();
    } catch (e) { fehler(e); } finally { setBusy(false); }
  };

  // Der app-weite Auto-Sync läuft genau einmal über `starteCloudAutoSync()`
  // in main.tsx. Diese Ansicht zeigt/ändert nur die Konfiguration; eine zweite
  // Subscription würde Doppeluploads und Rennen erzeugen.
  const auto = !!db.settings.cloud?.auto;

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
                    ? <>Cloud-Backup gefunden (Stand: {new Date(cloudRow.updated_at).toLocaleString("de-CH")}). Gib dein <b>Backup-Passwort</b> ein.</>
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
              {konflikt && (
                <div
                  role="alert"
                  style={{
                    marginBottom: 10,
                    padding: 10,
                    border: "1px solid var(--warn, #c9902f)",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                >
                  ⚠️ Dieses Gerät und die Cloud enthalten neue Änderungen. Der
                  Auto-Sync bleibt pausiert, bis du bewusst „Jetzt sichern“ oder
                  „Aus Cloud laden“ wählst.
                </div>
              )}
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
                {cloudRow ? `Cloud-Stand: ${new Date(cloudRow.updated_at).toLocaleString("de-CH")}` : "Noch nichts hochgeladen."}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
