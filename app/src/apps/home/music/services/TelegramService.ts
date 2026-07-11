/* ============================================================
 * 🤖 Telegram-Bot (MEGA-500 Block D) — offizielle Bot API, direkt aus dem
 * Browser (api.telegram.org erlaubt CORS). Der Nutzer legt sich bei
 * @BotFather einen EIGENEN Bot an; Token + Chat-ID bleiben NUR lokal
 * (redOs.music.telegram = Datenpaket-tabu, nie ins Repo/Env).
 *
 * EHRLICH: RED betreibt keinen Server — Befehls-Empfang (/play /pause /next)
 * läuft über getUpdates-Polling und funktioniert nur, SOLANGE DIE APP OFFEN
 * ist (genau das ermöglicht die Fernsteuerung Handy→Laptop: der Laptop-Tab
 * pollt, das Handy schreibt dem Bot). Kein Webhook, kein Hintergrund-Dienst.
 * Sicherheit: Befehle werden NUR aus Whitelist-Chats angenommen (K18 #438/#439).
 * ============================================================ */
import type { DB } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { musicState, leseMusic } from "./MusicService";
import { playerStatus, playerPause, playerWeiter, weiterSchalten } from "./PlayerEngine";
import { soundStatus, KLANGWELTEN, pausiere, weiter } from "./SoundEngine";
import { fokusMinutenHeute, fokusWoche } from "./FokusStatistik";

export interface TgConfig { token?: string; chatId?: string; whitelist?: string; aktiv?: boolean }

export function setzeTelegram(cfg: Partial<TgConfig>) {
  return (db: DB) => {
    const m = musicState(db);
    m.telegram = { ...m.telegram, ...cfg };
  };
}
export function tgConfig(db: DB): TgConfig {
  return leseMusic(db).telegram ?? {};
}

async function tgApi<T>(token: string, methode: string, body?: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${token}/${methode}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = (await res.json()) as { ok: boolean; result?: T; description?: string };
  if (!data.ok) throw new Error(data.description || `Telegram-Fehler (${res.status})`);
  return data.result as T;
}

/** Verbindung testen → Bot-Name (getMe). */
export async function testeVerbindung(db: DB): Promise<string> {
  const cfg = tgConfig(db);
  if (!cfg.token) throw new Error("Kein Bot-Token hinterlegt.");
  const me = await tgApi<{ username?: string; first_name?: string }>(cfg.token, "getMe");
  return me.username ? `@${me.username}` : (me.first_name ?? "Bot");
}

/** Nachricht an den konfigurierten Chat senden. */
export async function sendeNachricht(db: DB, text: string): Promise<void> {
  const cfg = tgConfig(db);
  if (!cfg.token || !cfg.chatId) throw new Error("Token oder Chat-ID fehlt.");
  await tgApi(cfg.token, "sendMessage", { chat_id: cfg.chatId, text, parse_mode: "Markdown" });
}

/** #77: Now-Playing-Text aus BEIDEN Engines (Titel-Player + Klangwelt). */
export function nowPlayingText(): string {
  const p = playerStatus();
  const s = soundStatus();
  const teile: string[] = [];
  if (p.index >= 0 && p.queue[p.index]) teile.push(`🎵 ${p.queue[p.index].titel}${p.spielt ? " ▶" : " ⏸"} (${p.index + 1}/${p.queue.length})`);
  if (s.klang) {
    const k = KLANGWELTEN.find((x) => x.id === s.klang);
    teile.push(`${k?.icon ?? "🎧"} Klangwelt ${k?.name ?? s.klang}${s.spielt ? " ▶" : " ⏸"}`);
  }
  return teile.length ? `*RED Musik — Now Playing*\n${teile.join("\n")}` : "*RED Musik*: gerade Stille 🤫";
}

/** #81: Tages-Report (Minuten heute + zuletzt gehört). */
export function tagesReportText(db: DB): string {
  const min = fokusMinutenHeute(db);
  const verlauf = (leseMusic(db).hoerVerlauf ?? []).slice(0, 5);
  const zeilen = verlauf.map((v) => `· ${v.titel} (${v.quelle})`);
  return `*RED Musik — Tages-Report*\n⏱ ${min} Min Musik/Fokus heute${zeilen.length ? `\nZuletzt:\n${zeilen.join("\n")}` : ""}`;
}

/** #82: Wochen-Report (7-Tage-Minuten). */
export function wochenReportText(db: DB): string {
  const woche = fokusWoche(db);
  const total = woche.reduce((s, w) => s + w.minuten, 0);
  const beste = [...woche].sort((a, b) => b.minuten - a.minuten)[0];
  return `*RED Musik — Wochen-Report*\n⏱ ${total} Min in 7 Tagen${beste && beste.minuten ? `\n🏆 Bester Tag: ${beste.datum} (${beste.minuten} Min)` : ""}`;
}

/* ===== Befehls-Polling (#78/#79/#85) — nur solange die App offen ist ===== */

export interface TgEreignis { zeit: string; text: string }
type PollListener = (aktiv: boolean, log: TgEreignis[]) => void;

let pollAktiv = false;
let pollAbbruch = false;
let offset = 0;
const log: TgEreignis[] = [];
const pollListeners = new Set<PollListener>();

function meldePoll() {
  pollListeners.forEach((l) => l(pollAktiv, [...log]));
}
export function pollSubscribe(l: PollListener): () => void {
  pollListeners.add(l);
  l(pollAktiv, [...log]);
  return () => pollListeners.delete(l);
}
function logEintrag(text: string) {
  log.unshift({ zeit: new Date().toISOString(), text });
  if (log.length > 20) log.length = 20;
  meldePoll();
}

/** Whitelist: konfigurierte Chat-ID + optional weitere (kommagetrennt). */
function erlaubteChats(cfg: TgConfig): Set<string> {
  const s = new Set<string>();
  if (cfg.chatId) s.add(String(cfg.chatId).trim());
  (cfg.whitelist ?? "").split(",").map((x) => x.trim()).filter(Boolean).forEach((x) => s.add(x));
  return s;
}

async function verarbeiteBefehl(befehl: string, db: DB): Promise<string> {
  const b = befehl.split(/[\s@]/)[0].toLowerCase();
  if (b === "/play") {
    if (playerStatus().index >= 0) { playerWeiter(); return "▶ Titel läuft weiter"; }
    if (soundStatus().klang) { weiter(); return "▶ Klangwelt läuft weiter"; }
    return "Nichts geladen — erst in der App etwas starten.";
  }
  if (b === "/pause") {
    let getan = false;
    if (playerStatus().spielt) { playerPause(); getan = true; }
    if (soundStatus().spielt) { pausiere(); getan = true; }
    return getan ? "⏸ pausiert" : "Es spielt gerade nichts.";
  }
  if (b === "/next") {
    if (playerStatus().queue.length) { await weiterSchalten(); const p = playerStatus(); return `⏭ ${p.queue[p.index]?.titel ?? "nächster Titel"}`; }
    return "Keine Warteschlange aktiv.";
  }
  if (b === "/queue") {
    const p = playerStatus();
    if (!p.queue.length) return "Warteschlange ist leer.";
    return p.queue.map((t, i) => `${i === p.index ? "▶" : `${i + 1}.`} ${t.titel}`).slice(0, 15).join("\n");
  }
  if (b === "/status" || b === "/now") return nowPlayingText();
  if (b === "/report") return tagesReportText(db);
  return "Befehle: /play /pause /next /queue /status /report";
}

/** Polling starten (getUpdates-Schleife). Stoppt bei stopPolling() oder Tab-Ende. */
export function startePolling(db: DB) {
  if (pollAktiv) return;
  const cfg = tgConfig(db);
  if (!cfg.token || !cfg.chatId) throw new Error("Token oder Chat-ID fehlt.");
  pollAktiv = true;
  pollAbbruch = false;
  logEintrag("📡 Fernsteuerung an — Befehle: /play /pause /next /queue /status /report");
  meldePoll();

  const schleife = async () => {
    while (!pollAbbruch) {
      try {
        const cfgAkt = tgConfig(dbStore.getSnapshot());
        if (!cfgAkt.token) break;
        type Upd = { update_id: number; message?: { text?: string; chat?: { id?: number | string } } };
        const updates = await tgApi<Upd[]>(cfgAkt.token, "getUpdates", { offset, timeout: 20, allowed_updates: ["message"] });
        for (const u of updates) {
          offset = Math.max(offset, u.update_id + 1);
          const text = u.message?.text?.trim();
          const chat = u.message?.chat?.id;
          if (!text || chat === undefined) continue;
          if (!erlaubteChats(cfgAkt).has(String(chat))) { logEintrag(`⛔ Befehl aus fremdem Chat ${chat} ignoriert (Whitelist)`); continue; }
          if (!text.startsWith("/")) continue;
          logEintrag(`📩 ${text}`);
          const antwort = await verarbeiteBefehl(text, dbStore.getSnapshot());
          await tgApi(cfgAkt.token, "sendMessage", { chat_id: chat, text: antwort });
        }
      } catch (e) {
        logEintrag(`⚠️ ${String((e as Error).message ?? e)}`);
        await new Promise((r) => setTimeout(r, 5000)); // Backoff statt Hammer (K4 #90)
      }
    }
    pollAktiv = false;
    logEintrag("📴 Fernsteuerung aus");
    meldePoll();
  };
  void schleife();
}

export function stoppePolling() {
  pollAbbruch = true;
}
export function pollingAktiv(): boolean {
  return pollAktiv;
}
