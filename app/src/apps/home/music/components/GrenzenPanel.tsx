import { useDB } from "../../../../hooks/useDB";
import { leseMusic, loescheHoerdaten } from "../services/MusicService";
import { setzeTelegram, stoppePolling } from "../services/TelegramService";
import { stoppe, mikrofonAus } from "../services/SoundEngine";
import { playerStopp } from "../services/PlayerEngine";
import { metronomStopp } from "../services/Metronom";

/* ============================================================
 * ℹ️ Bekannte Grenzen & Datenschutz (MEGA-500 #489, K18 #433/#441/#444/#446)
 * — die EHRLICHE Seite: was geht, was YouTube/Spotify/Browser nicht erlauben,
 * welche Berechtigungen wofür, welche Lizenzen gelten, plus Lösch-Funktionen
 * (#435/#448). Keine Ausreden, keine vorgetäuschten Features.
 * ============================================================ */
export function GrenzenPanel({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const m = leseMusic(db);
  const kartenStil = { padding: 14, marginBottom: 12 } as const;

  return (
    <>
      {/* K15 #375: Not-Aus — stoppt ALLES auf einen Schlag */}
      <div className="wow-card" style={{ ...kartenStil, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <button className="wow-btn" style={{ fontSize: 12, background: "rgba(239,68,68,.25)" }} data-e2e="not-aus"
          onClick={() => { stoppe(); playerStopp(); metronomStopp(); stoppePolling(); mikrofonAus(); showToast("🛑 Alles gestoppt — Klang, Player, Metronom, Fernsteuerung, Mikrofon"); }}>
          🛑 Not-Aus
        </button>
        <span style={{ fontSize: 11, opacity: 0.65 }}>stoppt Klangwelt, Titel-Player, Metronom, Telegram-Fernsteuerung und Mikrofon sofort.</span>
      </div>

      <div className="wow-card" style={kartenStil} data-e2e="grenzen-panel">
        <b style={{ fontSize: 13 }}>ℹ️ Bekannte Grenzen — ehrlich</b>
        <ul style={{ fontSize: 11.5, opacity: 0.85, margin: "8px 0 0", paddingLeft: 18, lineHeight: 1.7 }}>
          <li><b>YouTube im Hintergrund (Handy):</b> von YouTube bewusst gesperrt (Premium-Feature). Wird hier <b>nicht umgangen</b> — für echten Hintergrund: eigene Bibliothek/Klangwelten.</li>
          <li><b>Kein Download/Rippen</b> von YouTube/Spotify — verstößt gegen deren AGB und wird nicht gebaut.</li>
          <li><b>Spotify-Vollwiedergabe</b> braucht Premium (API-Vorgabe von Spotify); OAuth-Login folgt als eigener Block mit deinen Keys.</li>
          <li><b>YouTube-Suche/Playlist-Import</b> braucht deinen Data-API-Key; der Link-Player geht ohne.</li>
          <li><b>Telegram-Fernsteuerung</b> läuft nur, solange die App offen ist (RED betreibt keinen Server).</li>
          <li><b>Vogel-Erkennung:</b> heuristische Klang-TYP-Erkennung + Arten-Vermutung. Ein echtes Arten-Modell (TensorFlow.js, mehrere MB) ist ein offener Dependency-Entscheid.</li>
          <li><b>iOS/Safari:</b> Media-Session-Tasten und Auto-Play können eingeschränkt sein (Browser-Politik, nicht RED).</li>
        </ul>
      </div>

      <div className="wow-card" style={kartenStil}>
        <b style={{ fontSize: 13 }}>🔐 Berechtigungen & Datenschutz</b>
        <ul style={{ fontSize: 11.5, opacity: 0.85, margin: "8px 0 0", paddingLeft: 18, lineHeight: 1.7 }}>
          <li><b>Mikrofon:</b> nur nach Klick (Lauschen/Gesten/Ambient), roter Indikator sichtbar, beim Verlassen aus. Der Stream bleibt im Gerät — <b>kein Audio-Upload, nie</b>.</li>
          <li><b>Aufnahmen & eigene MP3s:</b> nur in IndexedDB auf diesem Gerät — nie Cloud, nie im RED-Datenpaket.</li>
          <li><b>Telegram-Token / API-Keys:</b> nur lokal (redOs = Export-tabu) bzw. als Cloudflare-Variable — nie im Repo.</li>
          <li><b>Hörstatistik:</b> rein lokal, keine Telemetrie (#420/#324).</li>
        </ul>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
          <button className="wow-chip" style={{ fontSize: 11 }} data-e2e="hoerdaten-loeschen"
            onClick={() => { if (confirm("Hörverlauf + Statistik-Zähler löschen? (Fundliste bleibt)")) { update(loescheHoerdaten()); showToast("🗑 Hördaten gelöscht"); } }}>
            🗑 Hörverlauf & Statistik löschen
          </button>
          <button className="wow-chip" style={{ fontSize: 11 }}
            onClick={() => { if (confirm("Telegram-Token + Chat-ID von diesem Gerät entfernen?")) { update(setzeTelegram({ token: "", chatId: "", whitelist: "" })); showToast("🗑 Telegram-Zugang entfernt"); } }}>
            🗑 Telegram-Zugang entfernen
          </button>
        </div>
      </div>

      <div className="wow-card" style={kartenStil}>
        <b style={{ fontSize: 13 }}>📜 Lizenzen & Regeln</b>
        <ul style={{ fontSize: 11.5, opacity: 0.85, margin: "8px 0 0", paddingLeft: 18, lineHeight: 1.7 }}>
          <li><b>Klangwelten:</b> im Browser synthetisiert (Web Audio) — keine Samples, keine Lizenzfrage, offline.</li>
          <li><b>Eigene Importe:</b> du bist für die Rechte deiner Dateien verantwortlich (eigene Aufnahmen, Käufe, lizenzfreie Quellen).</li>
          <li><b>Keine Songtexte</b> und keine kopierten Steckbrief-Texte in der App (eigene Kurzinfos).</li>
          <li>Regelwerke: <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">YouTube-AGB</a> ·{" "}
            <a href="https://developer.spotify.com/terms" target="_blank" rel="noopener noreferrer">Spotify-Developer-Terms</a> ·{" "}
            <a href="https://core.telegram.org/bots" target="_blank" rel="noopener noreferrer">Telegram-Bot-Doku</a></li>
          <li>🔊 <b>Gehörschutz:</b> lange laut hören schadet — Pausen einplanen, Lautstärke im Zweifel runter (#450).</li>
        </ul>
      </div>

      {(m.hoerVerlauf?.length ?? 0) > 0 && (
        <div className="wow-card" style={kartenStil} data-e2e="hoerverlauf">
          <b style={{ fontSize: 13 }}>🕘 Hörverlauf (letzte {m.hoerVerlauf!.length})</b>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 8, maxHeight: 180, overflowY: "auto", fontSize: 11 }}>
            {m.hoerVerlauf!.map((v, i) => (
              <div key={i} style={{ display: "flex", gap: 8, opacity: 0.85 }}>
                <span style={{ opacity: 0.5, minWidth: 96 }}>{new Date(v.zeit).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.titel}</span>
                <span style={{ opacity: 0.5 }}>{v.quelle}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
