import { useEffect, useState } from "react";
import { PANIK_EVENT } from "../../../../settings/panik";
import { useDB } from "../../../../hooks/useDB";
import type { PasswortEintrag } from "../../../../database/schema";
import {
  setupVault,
  unlockVault,
  saveVaultMeta,
  addPwEntry,
  delPwEntry,
  vaultEncrypt,
  vaultDecrypt,
  generatePassword,
} from "../services/VaultService";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";

/* 🧹 500er #439: Zwischenablage 10 s nach Passwort-Kopie leeren. Wenn der
 * Browser das Gegenlesen erlaubt, wird NUR geleert, falls noch das Passwort
 * drin liegt (nichts Neueres überschreiben); ohne Lese-Recht wird sicher-
 * heitshalber immer geleert. */
function autoclearZwischenablage(klartext: string) {
  window.setTimeout(async () => {
    try {
      const jetzt = await navigator.clipboard.readText();
      if (jetzt === klartext) await navigator.clipboard.writeText("");
    } catch {
      try { await navigator.clipboard.writeText(""); } catch { /* Tab im Hintergrund — egal */ }
    }
  }, 10_000);
}

export function PasswortView({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  // 🚨 #441: Panik-Taste lässt den Master-Key sofort fallen (lebt NUR im Speicher).
  useEffect(() => {
    const f = () => setVaultKey(null);
    window.addEventListener(PANIK_EVENT, f);
    return () => window.removeEventListener(PANIK_EVENT, f);
  }, []);
  const meta = db.settings.passwordVault;

  if (!meta) return <SetupVault update={update} setVaultKey={setVaultKey} showToast={showToast} />;
  if (!vaultKey) return <UnlockVault metaSalt={meta} setVaultKey={setVaultKey} />;
  return <VaultUnlocked vaultKey={vaultKey} onLock={() => setVaultKey(null)} showToast={showToast} />;
}

/* ===== Einrichten ===== */
function SetupVault({
  update,
  setVaultKey,
  showToast,
}: {
  update: (m: (d: import("../../../../database/schema").DB) => void) => void;
  setVaultKey: (k: CryptoKey) => void;
  showToast: (m: string) => void;
}) {
  const [m1, setM1] = useState("");
  const [m2, setM2] = useState("");
  const [msg, setMsg] = useState("");

  const erstellen = async () => {
    if (m1.length < 8) { setMsg("❌ Mindestens 8 Zeichen verwenden."); return; }
    if (m1 !== m2) { setMsg("❌ Master-Passwörter stimmen nicht überein."); return; }
    try {
      const { meta, key } = await setupVault(m1);
      update(saveVaultMeta(meta));
      setVaultKey(key);
      showToast("🔐 Passwort-Tresor eingerichtet");
    } catch (e) {
      console.error("Tresor-Einrichtung fehlgeschlagen", e);
      setMsg("❌ Tresor konnte nicht eingerichtet werden.");
    }
  };

  return (
    <div>
      <h2>🔑 Passwort-Tresor</h2>
      <p style={{ fontSize: 12, color: "var(--muted-c)" }}>
        🔐 Ende-zu-Ende verschlüsselt. Lege ein Master-Passwort fest. Es wird niemals gespeichert und kann nicht
        wiederhergestellt werden.
      </p>
      <h3>Tresor einrichten</h3>
      <div style={{ marginBottom: 6 }}>
        <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Master-Passwort (mind. 8 Zeichen)</label>
        <input type="password" autoComplete="new-password" value={m1} onChange={(e) => setM1(e.target.value)} />
      </div>
      <div style={{ marginBottom: 6 }}>
        <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Master-Passwort wiederholen</label>
        <input
          type="password"
          autoComplete="new-password"
          value={m2}
          onChange={(e) => setM2(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") erstellen(); }}
        />
      </div>
      {msg && <p style={{ color: "#dc2626", minHeight: 20 }}>{msg}</p>}
      <button onClick={erstellen}>🔐 Tresor erstellen</button>
    </div>
  );
}

/* ===== Entsperren ===== */
function UnlockVault({
  metaSalt,
  setVaultKey,
}: {
  metaSalt: import("../../../../database/schema").VaultMeta;
  setVaultKey: (k: CryptoKey) => void;
}) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");

  const entsperren = async () => {
    try {
      const key = await unlockVault(pw, metaSalt);
      setVaultKey(key);
    } catch (e) {
      console.warn("Tresor konnte nicht entsperrt werden", e);
      setMsg("❌ Falsches Master-Passwort.");
    }
  };

  return (
    <div>
      <h2>🔑 Passwort-Tresor</h2>
      <div style={{ textAlign: "center", maxWidth: 480, margin: "auto" }}>
        <div style={{ fontSize: 52 }}>🔒</div>
        <h3>Tresor gesperrt</h3>
        <p style={{ color: "var(--muted-c)" }}>Gib dein Master-Passwort ein. Es wird nicht gespeichert.</p>
        <input
          type="password"
          autoComplete="current-password"
          placeholder="Master-Passwort" aria-label="Master-Passwort"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") entsperren(); }}
          autoFocus
        />
        {msg && <p style={{ color: "#dc2626", minHeight: 20 }}>{msg}</p>}
        <div><button onClick={entsperren}>Entsperren</button></div>
      </div>
    </div>
  );
}

/* ===== Entsperrter Tresor ===== */
function VaultUnlocked({
  vaultKey,
  onLock,
  showToast,
}: {
  vaultKey: CryptoKey;
  onLock: () => void;
  showToast: (m: string) => void;
}) {
  const [db, update] = useDB();
  const [srv, setSrv] = useState("");
  const [usr, setUsr] = useState("");
  const [pw, setPw] = useState("");
  const [note, setNote] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [genOpen, setGenOpen] = useState(false);
  const [suche, setSuche] = useState(""); // 🔍 500er #438

  const alle = db.passwoerter || [];
  const filter = suche.trim().toLowerCase();
  const eintraege = filter
    ? alle.filter((p) => `${p.srv} ${p.usr || ""} ${p.note || ""}`.toLowerCase().includes(filter))
    : alle;

  const speichern = async () => {
    if (!srv || !pw) { window.alert("Dienst und Passwort ausfüllen."); return; }
    try {
      const secret = await vaultEncrypt(pw, vaultKey);
      update(addPwEntry(srv, usr, secret, note));
      setSrv(""); setUsr(""); setPw(""); setNote(""); setShowPw(false);
      showToast("✅ Verschlüsselt gespeichert");
    } catch (e) {
      console.error("Passwort konnte nicht gespeichert werden", e);
      showToast("❌ Speichern fehlgeschlagen");
    }
  };

  const reveal = async (p: PasswortEintrag) => {
    if (revealed[p.id]) { setRevealed((r) => { const n = { ...r }; delete n[p.id]; return n; }); return; }
    try {
      const plain = await vaultDecrypt(p.secret, vaultKey);
      setRevealed((r) => ({ ...r, [p.id]: plain }));
    } catch (e) {
      console.error("Passwort konnte nicht entschlüsselt werden", e);
      showToast("❌ Entschlüsselung fehlgeschlagen");
    }
  };

  const copy = async (p: PasswortEintrag) => {
    try {
      const klartext = await vaultDecrypt(p.secret, vaultKey);
      await navigator.clipboard.writeText(klartext);
      showToast("✅ Passwort kopiert — Zwischenablage wird in 10 s geleert");
      autoclearZwischenablage(klartext);
    } catch (e) {
      console.error("Kopieren fehlgeschlagen", e);
      showToast("❌ Kopieren fehlgeschlagen");
    }
  };

  const loeschen = (id: string) => {
    if (!window.confirm("Diesen Zugang löschen?")) return;
    update(delPwEntry(id));
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#94a3b8" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Security · Vault</p>
          <h1>🔑 Passwort-Tresor</h1>
          <p>✅ AES-GCM verschlüsselt. Das Master-Passwort bleibt nur im Arbeitsspeicher.</p>
        </div>
      </section>
      <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "flex-end", marginBottom: 8 }}>
        <button onClick={() => setGenOpen((g) => !g)}>🎲 Generator</button>
        <button onClick={onLock}>🔒 Sperren</button>
      </div>

      {genOpen && <PasswordGenerator showToast={showToast} />}

      <h3>Eintrag hinzufügen</h3>
      <div style={{ marginBottom: 6 }}>
        <input placeholder="Dienst / App (z.B. Instagram)" aria-label="Dienst / App" value={srv} onChange={(e) => setSrv(e.target.value)} />
      </div>
      <div style={{ marginBottom: 6 }}>
        <input placeholder="Benutzername / E-Mail" aria-label="Benutzername / E-Mail" value={usr} onChange={(e) => setUsr(e.target.value)} />
      </div>
      <div style={{ marginBottom: 6, display: "flex", gap: 8 }}>
        <input type={showPw ? "text" : "password"} placeholder="Passwort" aria-label="Passwort" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button aria-label="Passwort anzeigen" title="Passwort anzeigen" aria-pressed={showPw} onClick={() => setShowPw((s) => !s)}>👁️</button>
        <button onClick={() => { setPw(generatePassword(16)); setShowPw(true); }}>🎲 Generieren</button>
      </div>
      <div style={{ marginBottom: 6 }}>
        <input placeholder="Notiz (optional)" aria-label="Notiz" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <button onClick={speichern}>＋ Verschlüsselt speichern</button>

      {alle.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <h3>Gespeicherte Zugänge ({filter ? `${eintraege.length}/${alle.length}` : alle.length})</h3>
          {/* 🔍 500er #438: Suche über Dienst/Benutzer/Notiz */}
          <input
            type="search"
            placeholder="🔍 Tresor durchsuchen (Dienst, Benutzer, Notiz)…"
            aria-label="Tresor durchsuchen"
            value={suche}
            onChange={(e) => setSuche(e.target.value)}
            style={{ marginBottom: 8, width: "100%", maxWidth: 380 }}
          />
          {eintraege.length === 0 && (
            <div style={{ color: "var(--muted-c)", margin: "8px 0" }}>Kein Zugang passt zu „{suche}".</div>
          )}
          <table>
            <thead>
              <tr><th scope="col">Dienst</th><th scope="col">Benutzer</th><th scope="col">Passwort</th><th scope="col"></th></tr>
            </thead>
            <tbody>
              {eintraege.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.srv}</strong>
                    {p.note ? <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{p.note}</div> : null}
                  </td>
                  <td>{p.usr || ""}</td>
                  <td>
                    <span style={{ fontFamily: "monospace" }}>{revealed[p.id] ?? "••••••••"}</span>{" "}
                    <button aria-label="Passwort anzeigen" title="Passwort anzeigen" onClick={() => reveal(p)}>{revealed[p.id] ? "🙈" : "👁️"}</button>{" "}
                    <button aria-label="Passwort kopieren" title="Passwort kopieren" onClick={() => copy(p)}>📋</button>
                  </td>
                  <td><button aria-label="Zugang löschen" title="Zugang löschen" onClick={() => loeschen(p.id)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ marginTop: 16, color: "var(--muted-c)" }}>🔐 Noch keine Zugänge gespeichert.</div>
      )}
    </div>
  );
}

/* ===== Passwort-Generator (Inline) ===== */
function PasswordGenerator({ showToast }: { showToast: (m: string) => void }) {
  const [len, setLen] = useState(16);
  const [pw, setPw] = useState(() => generatePassword(16));

  return (
    <div style={{ border: "1px solid var(--border-c)", borderRadius: 8, padding: 12, marginBottom: 12 }}>
      <strong>🔑 Passwort-Generator</strong>
      <div style={{ fontFamily: "monospace", fontWeight: 700, wordBreak: "break-all", margin: "8px 0", textAlign: "center" }}>{pw}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <label style={{ fontSize: 12, color: "var(--muted-c)" }}>Länge</label>
        <input
          type="range"
          min={8}
          max={32}
          value={len}
          onChange={(e) => { const l = parseInt(e.target.value); setLen(l); setPw(generatePassword(l)); }}
        />
        <span style={{ fontWeight: 700 }}>{len}</span>
      </div>
      <button onClick={() => { navigator.clipboard.writeText(pw); showToast("✅ Passwort kopiert — Zwischenablage wird in 10 s geleert"); autoclearZwischenablage(pw); }}>📋 Kopieren</button>{" "}
      <button onClick={() => setPw(generatePassword(len))}>🔄 Neu</button>
    </div>
  );
}
