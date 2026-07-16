import { useEffect, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import {
  tgConfig, setzeTelegram, testeVerbindung, sendeNachricht, nowPlayingText, tagesReportText, wochenReportText,
  startePolling, stoppePolling, pollSubscribe, type TgEreignis,
} from "../services/TelegramService";

/* ============================================================
 * 🤖 Telegram (MEGA-500 Block D, K4 #76–#90) — Setup-Anleitung, Now-Playing
 * senden, Tages-/Wochen-Report, Fernsteuerung per Bot-Befehl. Token/Chat-ID
 * bleiben NUR lokal (redOs = Datenpaket-tabu). Befehle nur aus Whitelist-Chats.
 * ============================================================ */
export function TelegramPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const cfg = tgConfig(db);
  const [token, setToken] = useState(cfg.token ?? "");
  const [chatId, setChatId] = useState(cfg.chatId ?? "");
  const [whitelist, setWhitelist] = useState(cfg.whitelist ?? "");
  const [pollAn, setPollAn] = useState(false);
  const [log, setLog] = useState<TgEreignis[]>([]);
  const [setup, setSetup] = useState(!cfg.token);

  useEffect(() => pollSubscribe((aktiv, l) => { setPollAn(aktiv); setLog(l); }), []);

  const speichern = () => {
    update(setzeTelegram({ token: token.trim(), chatId: chatId.trim(), whitelist: whitelist.trim() }));
    showToast("💾 gespeichert — bleibt nur auf diesem Gerät");
  };

  const teste = async () => {
    try { showToast(`✅ Verbunden mit ${await testeVerbindung(db)}`); }
    catch (e) { showToast(`⚠️ ${String((e as Error).message ?? e)}`); }
  };

  const sende = async (text: string, was: string) => {
    try { await sendeNachricht(db, text); showToast(`📤 ${was} gesendet`); }
    catch (e) { showToast(`⚠️ ${String((e as Error).message ?? e)}`); }
  };

  const inputStil = { flex: 1, minWidth: 180, fontSize: 12, padding: "7px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,.14)", background: "rgba(0,0,0,.25)", color: "inherit" } as const;

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="tg-panel">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <b style={{ fontSize: 13 }}>🤖 Telegram-Bot</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>dein eigener Bot (offizielle Bot API) — Token bleibt nur lokal</span>
        <button className="wow-chip" style={{ fontSize: 10.5, marginLeft: "auto" }} onClick={() => setSetup((v) => !v)}>
          📖 Anleitung {setup ? "▴" : "▾"}
        </button>
      </div>

      {setup && (
        <ol style={{ fontSize: 11.5, opacity: 0.8, margin: "0 0 10px", paddingLeft: 18, lineHeight: 1.7 }}>
          <li>In Telegram <b>@BotFather</b> öffnen → <code>/newbot</code> → Name wählen → <b>Token kopieren</b>.</li>
          <li>Deinem neuen Bot eine Nachricht schreiben (z.&nbsp;B. „hallo").</li>
          <li>Deine <b>Chat-ID</b> holen: <code>@userinfobot</code> anschreiben (zeigt die ID).</li>
          <li>Beides unten eintragen → „Testen". <b>Der Token bleibt NUR auf diesem Gerät</b> (nie im Repo/Backup-Export).</li>
        </ol>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
        <input value={token} onChange={(e) => setToken(e.target.value)} type="password" autoComplete="off"
          placeholder="Bot-Token (123456:ABC-…)" aria-label="Bot-Token" style={inputStil} data-e2e="tg-token" />
        <input value={chatId} onChange={(e) => setChatId(e.target.value)} autoComplete="off"
          placeholder="Chat-ID (z. B. 123456789)" aria-label="Chat-ID" style={{ ...inputStil, maxWidth: 170 }} data-e2e="tg-chatid" />
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        <input value={whitelist} onChange={(e) => setWhitelist(e.target.value)} autoComplete="off"
          placeholder="Weitere erlaubte Chat-IDs (kommagetrennt, optional)" aria-label="Weitere erlaubte Chat-IDs" style={inputStil}
          title="Befehle werden NUR aus diesen Chats angenommen (Whitelist)" />
        <button className="wow-btn" style={{ fontSize: 11 }} onClick={speichern} data-e2e="tg-speichern">💾 Speichern</button>
        <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => void teste()}>🔌 Testen</button>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => void sende(nowPlayingText(), "Now-Playing")}>🎵 Now-Playing senden</button>
        <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => void sende(tagesReportText(db), "Tages-Report")}>📊 Tages-Report</button>
        <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => void sende(wochenReportText(db), "Wochen-Report")}>📅 Wochen-Report</button>
        <button className="wow-chip" style={{ fontSize: 11, background: pollAn ? `${akzent}2e` : undefined }} data-e2e="tg-poll"
          onClick={() => {
            if (pollAn) { stoppePolling(); return; }
            try { startePolling(db); } catch (e) { showToast(`⚠️ ${String((e as Error).message ?? e)}`); }
          }}>
          {pollAn ? "📴 Fernsteuerung stoppen" : "📡 Fernsteuerung starten"}
        </button>
      </div>

      <div style={{ fontSize: 10.5, opacity: 0.6, marginBottom: log.length ? 8 : 0 }}>
        📡 <b>Fernsteuerung, ehrlich:</b> RED betreibt keinen Server — der Bot wird abgefragt, <b>solange diese App offen
        ist</b>. Genau so steuert das Handy den Laptop: Laptop-Tab offen lassen, dem Bot /play /pause /next /queue /status
        /report schreiben. Befehle aus fremden Chats werden ignoriert (Whitelist).
      </div>

      {log.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 2, maxHeight: 140, overflowY: "auto", fontSize: 10.5, opacity: 0.8 }} data-e2e="tg-log">
          {log.map((e, i) => (
            <div key={i}>
              <span style={{ opacity: 0.5 }}>{new Date(e.zeit).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span> {e.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
