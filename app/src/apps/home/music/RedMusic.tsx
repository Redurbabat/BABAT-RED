import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  PROVIDER_LISTE,
  leseMusic,
  setzeAktiv,
  istVerbunden,
} from "./services/MusicService";
import type { MusicProvider } from "./services/MusicProvider";

const AKZENT = "#1ed760"; // eigenes RED-Grün (nahe Spotify, aber eigenständig)

/* ============================================================
 * 🎵 RED Musik — Team Musik, Block 1 (Fundament).
 * Verbindet sich über die OFFIZIELLEN APIs mit Spotify & YouTube (OAuth-Login,
 * kein Passwort-Klau, kein Download/Rip). Block 1 liefert das Modul-Gerüst, die
 * Provider-Abstraktion und die Verbinden-UI; echter Login + Wiedergabe folgen in
 * Block 2–4. Ehrlich: ohne API-Keys (Vercel-Env-Vars) + Spotify Premium ist nur
 * die Einrichtung sichtbar — nichts wird vorgetäuscht.
 * ============================================================ */
export function RedMusic({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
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
      // Block 1: Login ist noch nicht implementiert — ehrliche Meldung statt Fake.
      showToast(e instanceof Error ? e.message : `${p.name}-Login noch nicht verfügbar`);
    }
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎵 RED Musik</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Deine Musik im Personal OS — verbindet sich über die offiziellen APIs mit Spotify &amp; YouTube,
            erkennt deine Playlists. Kein Passwort-Klau, kein Download. Block 1: Verbindungen &amp; Fundament.
          </div>
        </div>

        {/* Quellen verbinden */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12, marginBottom: 14 }}>
          {PROVIDER_LISTE.map((p) => {
            const konfig = p.konfiguriert();
            const conn = p.istVerbunden(db);
            const konto = p.konto(db);
            return (
              <div key={p.id} className="wow-card" style={{ padding: 14, borderLeft: `3px solid ${conn ? AKZENT : "rgba(255,255,255,.12)"}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 18 }}>{p.icon}</span>
                  <b style={{ fontSize: 15 }}>{p.name}</b>
                  <span
                    className="wow-chip"
                    style={{ marginLeft: "auto", fontSize: 10.5, color: conn ? AKZENT : undefined }}
                    title="Verbindungsstatus"
                  >
                    {conn ? "🟢 verbunden" : konfig ? "bereit" : "nicht eingerichtet"}
                  </span>
                </div>

                {conn ? (
                  <>
                    <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
                      Verbunden{konto ? ` als ${konto}` : ""}.
                    </div>
                    <button className="wow-chip" onClick={() => { update(p.trennen()); showToast(`${p.name} getrennt`); }}>
                      Trennen
                    </button>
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
                    <div style={{ fontSize: 11.5, opacity: 0.7, marginBottom: 8, lineHeight: 1.5 }}>
                      {p.einrichtung()}
                    </div>
                    <span className="wow-chip" style={{ fontSize: 10.5, opacity: 0.6 }}>API-Key fehlt (Vercel-Env-Var)</span>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Quelle wählen (nur bei ≥1 Verbindung) */}
        {verbunden && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 14 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Quelle</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {PROVIDER_LISTE.filter((p) => p.istVerbunden(db)).map((p) => (
                <button
                  key={p.id}
                  className="wow-chip"
                  style={{ background: m.aktiv === p.id ? "rgba(30,215,96,.18)" : undefined }}
                  onClick={() => update(setzeAktiv(p.id))}
                >
                  {p.icon} {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Player-Platzhalter (Block 2–4) */}
        <div className="wow-card" style={{ padding: 16, textAlign: "center", opacity: 0.85 }}>
          <div style={{ fontSize: 30, marginBottom: 4 }}>🎧</div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Player &amp; Playlists folgen in Block 2–4</div>
          <div style={{ fontSize: 11.5, opacity: 0.65, marginTop: 4, maxWidth: 520, marginInline: "auto", lineHeight: 1.5 }}>
            Als Nächstes: Spotify-Login (OAuth-PKCE) + Web Playback SDK, YouTube-Data-API + IFrame-Player,
            ein vereintes Player-UI und ein globaler Mini-Player. Vollwiedergabe bei Spotify braucht Premium (API-Vorgabe).
          </div>
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Nur offizielle APIs · Tokens bleiben lokal (nie im Datenpaket-Export) ·{" "}
          <button className="wow-chip" style={{ fontSize: 10 }} onClick={() => onNavigate("dashboard")}>← Dashboard</button>
        </div>
      </div>
    </div>
  );
}
