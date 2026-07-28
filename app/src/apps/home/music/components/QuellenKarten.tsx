import type { DB } from "../../../../database/schema";
import { PROVIDER_LISTE, leseMusic, setzeAktiv, istVerbunden } from "../services/MusicService";
import type { MusicProvider } from "../services/MusicProvider";

/* ============================================================
 * 🔗 Quellen-Karten (Block 1) — Spotify/YouTube verbinden/trennen + Status.
 * Aus RedMusic.tsx ausgelagert (Datei-Größen-Regel). Echter OAuth-Login folgt
 * in Block 2/3 — bis dahin ehrliche Meldung statt Fake.
 * ============================================================ */
export function QuellenKarten({ db, update, showToast, akzent }: {
  db: DB;
  update: (m: (db: DB) => void) => void;
  showToast: (m: string) => void;
  akzent: string;
}) {
  const m = leseMusic(db);
  const verbunden = istVerbunden(db);

  const verbinden = async (p: MusicProvider) => {
    if (!p.konfiguriert()) {
      showToast(`${p.name}: noch nicht eingerichtet`);
      return;
    }
    try {
      await p.connect();
      showToast(`${p.name} verbunden`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : `${p.name}-Login noch nicht verfügbar`);
    }
  };

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12, marginBottom: 14 }}>
        {PROVIDER_LISTE.map((p) => {
          const konfig = p.konfiguriert();
          const conn = p.istVerbunden(db);
          const konto = p.konto(db);
          return (
            <div key={p.id} className="wow-card" style={{ padding: 14, borderLeft: `3px solid ${conn ? akzent : "rgba(255,255,255,.12)"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 18 }}>{p.icon}</span>
                <b style={{ fontSize: 15 }}>{p.name}</b>
                <span className="wow-chip" style={{ marginLeft: "auto", fontSize: 10.5, color: conn ? akzent : undefined }} title="Verbindungsstatus">
                  {conn ? "🟢 verbunden" : konfig ? "bereit" : "nicht eingerichtet"}
                </span>
              </div>
              {conn ? (
                <>
                  <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>Verbunden{konto ? ` als ${konto}` : ""}.</div>
                  <button className="wow-chip" onClick={() => { update(p.trennen()); showToast(`${p.name} getrennt`); }}>Trennen</button>
                </>
              ) : konfig ? (
                <>
                  <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>
                    Zugangsdaten erkannt. Verbinde dein Konto per offiziellem {p.name}-Login.
                  </div>
                  <button className="wow-btn" onClick={() => verbinden(p)}>🔗 Mit {p.name} verbinden</button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 11.5, opacity: 0.7, marginBottom: 8, lineHeight: 1.5 }}>{p.einrichtung()}</div>
                  <span className="wow-chip" style={{ fontSize: 10.5, opacity: 0.6 }}>API-Key fehlt (Cloudflare-Variable)</span>
                </>
              )}
            </div>
          );
        })}
      </div>
      {verbunden && (
        <div className="wow-card" style={{ padding: 12, marginBottom: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Quelle</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {PROVIDER_LISTE.filter((p) => p.istVerbunden(db)).map((p) => (
              <button key={p.id} className="wow-chip"
                style={{ background: m.aktiv === p.id ? "rgba(30,215,96,.18)" : undefined }}
                onClick={() => update(setzeAktiv(p.id))}>
                {p.icon} {p.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
