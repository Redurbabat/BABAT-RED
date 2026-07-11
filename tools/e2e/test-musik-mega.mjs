#!/usr/bin/env node
/* ============================================================
 * 🧪 E2E — TEAM MUSIK MEGA-500 (Blöcke A–F).
 * Prüft den GEBAUTEN Stand (react/): Lokal-Player (Import einer im Test
 * konstruierten WAV → Queue → Wiedergabe → Persistenz), YouTube-Link-Player,
 * Telegram (gemockte Bot API), Audio-KI (Fake-Mikro), 3D-Visualizer-Modi,
 * Grenzen-Seite. Muster: test-schaltsim.mjs.
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-musik-mega.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8921;

function findeChromium() {
  const kandidaten = [
    process.env.CHROME_PATH,
    ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"),
    "/opt/pw-browsers/chromium",
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
  ].filter(Boolean);
  return kandidaten.find((p) => existsSync(p));
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let pfad = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      try {
        const inhalt = readFileSync(join(ROOT, pfad));
        resp.setHeader("Content-Type", MIME[extname(pfad)] ?? "application/octet-stream");
        resp.end(inhalt);
      } catch { resp.statusCode = 404; resp.end("not found"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}

/** Minimale, valide PCM-WAV (Mono, 8 kHz, 6 s 440-Hz-Ton — lang genug,
 * dass der Titel während der Checks noch läuft). */
function baueWav() {
  const rate = 8000;
  const n = rate * 6;
  const daten = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) daten.writeInt16LE(Math.round(Math.sin((i / rate) * 2 * Math.PI * 440) * 12000), i * 2);
  const kopf = Buffer.alloc(44);
  kopf.write("RIFF", 0); kopf.writeUInt32LE(36 + daten.length, 4); kopf.write("WAVE", 8);
  kopf.write("fmt ", 12); kopf.writeUInt32LE(16, 16); kopf.writeUInt16LE(1, 20); kopf.writeUInt16LE(1, 22);
  kopf.writeUInt32LE(rate, 24); kopf.writeUInt32LE(rate * 2, 28); kopf.writeUInt16LE(2, 32); kopf.writeUInt16LE(16, 34);
  kopf.write("data", 36); kopf.writeUInt32LE(daten.length, 40);
  return Buffer.concat([kopf, daten]);
}

async function main() {
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium."); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = await import(pathToFileURL(pwPfad).href);
  const srv = await starteServer();
  const browser = await chromium.launch({
    executablePath: chrome,
    args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required",
      "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
  });
  const pg = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const fehler = [];
  pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));
  pg.on("dialog", (d) => void d.accept());

  // 🤖 Telegram-Bot-API mocken (kein echtes Netz in der Sandbox)
  const tgAufrufe = [];
  await pg.route("https://api.telegram.org/**", (route) => {
    const url = route.request().url();
    tgAufrufe.push({ url, body: route.request().postData() ?? "" });
    const result = url.includes("getMe") ? { username: "red_e2e_bot" } : url.includes("getUpdates") ? [] : { message_id: 1 };
    void route.fulfill({ contentType: "application/json", body: JSON.stringify({ ok: true, result }) });
  });

  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };
  const oeffneMusik = async () => {
    await pg.goto(`http://localhost:${PORT}/react/#dashboard/music`, { waitUntil: "load" });
    await pg.waitForTimeout(1800);
  };
  const tab = async (id) => { await pg.locator(`[data-bereich="${id}"]`).click(); await pg.waitForTimeout(400); };

  /* 1 — Modul rendert mit allen 6 Bereichs-Tabs */
  await oeffneMusik();
  const tabs = await pg.locator("[data-bereich]").count();
  check(tabs === 8, `Musik-Modul: ${tabs}/8 Bereichs-Tabs`);
  check(await pg.locator('[data-e2e="tageszeit-tipp"]').count() === 1, "DJ: Tageszeit-Vorschlag sichtbar (#252)");

  /* 2 — Block F: Visualizer im Demo-Modus (ohne Musik) + 3D-Modi wechseln */
  check(await pg.locator("[data-visualizer]").count() === 1, "Visualizer sichtbar ohne Musik (Demo-Modus #150)");
  for (const [emoji, name] of [["🌊", "3D-Linien"], ["🏔", "Landschaft"], ["🕳", "Tunnel"], ["🌟", "Sternenfeld"]]) {
    await pg.locator(`button:has-text("${emoji}")`).first().click();
    await pg.waitForTimeout(350);
    check(fehler.length === 0, `3D-Modus ${name} zeichnet ohne Exception`);
  }

  /* 3 — Block A+B: 2 WAVs importieren → Bibliothek → abspielen */
  await tab("player");
  await pg.locator('[data-e2e="lokal-datei"]').setInputFiles([
    { name: "e2e-ton.wav", mimeType: "audio/wav", buffer: baueWav() },
    { name: "e2e-ton-b.wav", mimeType: "audio/wav", buffer: baueWav() },
  ]);
  await pg.waitForTimeout(900);
  check(await pg.locator('[data-e2e="lokal-play-1"]').count() === 1, "Import: 2 WAVs liegen in der Bibliothek (IndexedDB)");
  await pg.locator('[data-e2e="lokal-play-0"]').click();
  await pg.waitForTimeout(900);
  let ps = await pg.evaluate(() => window.__redPlayer?.status());
  check(!!ps && ps.index === 0 && ps.queue.length === 2, "Player: „ab hier spielen“ lädt die Liste (Queue 2, Index 0)");
  check(!!ps && ps.spielt === true, "Player: spielt");
  check(await pg.locator('[data-e2e="player-leiste"]').count() === 1, "Player-Leiste (Fortschritt/Steuerung) sichtbar");

  /* 4 — Queue: nochmal einreihen, next, Mini-Player global */
  await pg.evaluate(() => {
    const t = window.__redPlayer.status().queue[0];
    window.__redPlayer.inQueue({ id: t.id, titel: t.titel });
  });
  ps = await pg.evaluate(() => window.__redPlayer.status());
  check(ps.queue.length === 3, "Queue: „einreihen“ → 3 Einträge");
  await pg.evaluate(() => window.__redPlayer.next());
  await pg.waitForTimeout(600);
  ps = await pg.evaluate(() => window.__redPlayer.status());
  check(ps.index === 1, "Queue: ⏭ springt auf Index 1");
  /* 4b — K7: Schnell-Playlist aus der Warteschlange + Abspielen */
  await pg.locator('[data-e2e="pl-aus-queue"]').click();
  await pg.waitForTimeout(500);
  check(await pg.locator('[data-e2e="pl-play"]').count() === 1, "Playlist: aus Warteschlange angelegt (#171)");
  await pg.locator('[data-e2e="pl-play"]').click();
  await pg.waitForTimeout(800);
  ps = await pg.evaluate(() => window.__redPlayer.status());
  // Queue hatte 3 Einträge mit 1 Doppel → Playlist dedupliziert auf 2 (#162)
  check(ps.queue.length === 2 && ps.spielt === true, "Playlist: ▶ lädt dedupliziert in den Player (#151/#162)");

  /* 4b² — K11: Daumen hoch am laufenden Titel → DJ-Mix mit Begründung */
  await pg.locator('[data-e2e="daumen-hoch"]').click();
  await pg.waitForTimeout(300);
  await pg.locator('[data-e2e="dj-bauen"]').click();
  await pg.waitForTimeout(700);
  const begruendung = await pg.locator('[data-e2e="dj-begruendung"]').innerText();
  check(begruendung.includes("👍"), "DJ: erklärbarer Mix mit 👍-Begründung (#265/#266)");
  ps = await pg.evaluate(() => window.__redPlayer.status());
  check(ps.queue.length === 2 && ps.spielt === true, "DJ: Mix spielt (2 Titel, #270)");

  /* 4c — K10: Gym-Modus-Overlay mit Riesen-Buttons + Boost */
  await pg.locator('[data-e2e="gym-auf"]').click();
  await pg.waitForTimeout(400);
  check(await pg.locator('[data-e2e="gym-overlay"]').count() === 1, "Gym-Modus öffnet (#238)");
  await pg.locator('[data-e2e="gym-playpause"]').click();
  await pg.waitForTimeout(400);
  ps = await pg.evaluate(() => window.__redPlayer.status());
  check(ps.spielt === false, "Gym: Riesen-Button pausiert");
  await pg.locator('[data-e2e="gym-boost"]').click();
  await pg.waitForTimeout(200);
  check((await pg.locator('[data-e2e="gym-boost"]').innerText()).includes("BOOST AN"), "Gym: Lautstärke-Boost an (#236)");
  await pg.locator('[data-e2e="gym-zu"]').click();
  await pg.waitForTimeout(300);
  await pg.evaluate(() => window.__redPlayer.weiter());
  await pg.waitForTimeout(400);

  await pg.goto(`http://localhost:${PORT}/react/#dashboard/dashboard`, { waitUntil: "load" });
  await pg.waitForTimeout(1200);
  check(await pg.locator('[data-e2e="mini-track"]').count() === 1, "Mini-Player zeigt den Titel auch im Dashboard (global)");

  /* 5 — Weiter-wo-aufgehört: Reload → Queue bleibt, KEIN Autoplay */
  await pg.reload({ waitUntil: "load" });
  await pg.waitForTimeout(1500);
  ps = await pg.evaluate(() => window.__redPlayer?.status());
  check(!!ps && ps.queue.length === 2 && ps.index === 0, "Persistenz: Queue+Index überleben den Reload (#16/#47)");
  check(!!ps && ps.spielt === false, "Persistenz: kein Autoplay nach Reload");

  /* 6 — Block C: YouTube-Link → IFrame-Player, Nur-Audio-Ansicht */
  await oeffneMusik();
  await tab("youtube");
  await pg.locator('[data-e2e="yt-link"]').fill("https://youtu.be/dQw4w9WgXcQ?t=1m30s");
  await pg.locator('[data-e2e="yt-play"]').click();
  await pg.waitForTimeout(700);
  const src = await pg.locator('[data-e2e="yt-iframe"]').getAttribute("src");
  check(!!src && src.includes("youtube-nocookie.com/embed/dQw4w9WgXcQ") && src.includes("start=90"),
    "YouTube: Link→regelkonformer Embed mit Zeitstempel (#71/#72)");
  await pg.locator('button:has-text("🎧 Nur-Audio")').click();
  await pg.waitForTimeout(400);
  check(await pg.locator("text=regelkonform weiter").count() >= 1, "Nur-Audio-ANSICHT mit ehrlichem Hinweis (#74)");
  check(await pg.locator("text=sperrt Hintergrund-Wiedergabe").count() >= 1, "Ehrlicher Hintergrund-Hinweis sichtbar (#35)");

  /* 7 — Block D: Telegram — speichern, testen (getMe), Now-Playing senden */
  await tab("telegram");
  await pg.locator('[data-e2e="tg-token"]').fill("123456:E2E-TEST-TOKEN");
  await pg.locator('[data-e2e="tg-chatid"]').fill("987654");
  await pg.locator('[data-e2e="tg-speichern"]').click();
  await pg.waitForTimeout(300);
  await pg.locator('button:has-text("🔌 Testen")').click();
  await pg.waitForTimeout(600);
  check(tgAufrufe.some((a) => a.url.includes("getMe")), "Telegram: getMe-Test ging an die Bot API (gemockt)");
  await pg.locator('button:has-text("🎵 Now-Playing senden")').click();
  await pg.waitForTimeout(600);
  const send = tgAufrufe.find((a) => a.url.includes("sendMessage"));
  check(!!send && send.body.includes("987654"), "Telegram: Now-Playing an die Chat-ID gesendet (#77)");

  /* 8 — Fernsteuerung: Polling an → getUpdates läuft */
  await pg.locator('[data-e2e="tg-poll"]').click();
  await pg.waitForTimeout(1200);
  check(tgAufrufe.some((a) => a.url.includes("getUpdates")), "Telegram: Fernsteuerung pollt getUpdates (#78/#85)");
  await pg.locator('[data-e2e="tg-poll"]').click(); // wieder aus

  /* 9 — Block E: Audio-KI mit Fake-Mikro → Live-Klassifikation + Spektrogramm */
  await tab("audioki");
  await pg.locator('[data-e2e="audioki-mikro"]').click();
  await pg.waitForTimeout(2500);
  check(await pg.locator('[data-e2e="audioki-typ"]').count() === 1, "Audio-KI: Live-Klassifikation läuft (Fake-Mikro)");
  const typText = await pg.locator('[data-e2e="audioki-typ"]').innerText();
  check(/%/.test(typText), `Audio-KI: Konfidenz angezeigt („${typText.replace(/\n/g, " ")}")`);
  check(await pg.locator('[data-e2e="audioki-spektro"]').count() === 1, "Audio-KI: Spektrogramm-Canvas da (#107)");
  await pg.locator('[data-e2e="audioki-mikro"]').click(); // Lauschen aus

  /* 9b — K12/K19: Metronom + Beat-Tap (im Audio-KI-Tab) */
  check(await pg.locator('[data-e2e="rhythmus-panel"]').count() === 1, "Rhythmus-Panel da (#283)");
  await pg.locator('[data-e2e="metronom-start"]').click();
  await pg.waitForTimeout(900);
  check((await pg.locator('[data-e2e="metronom-bpm"]').innerText()).includes("BPM"), "Metronom läuft (BPM-Anzeige)");
  await pg.locator('[data-e2e="beat-tap"]').click();
  await pg.waitForTimeout(300);
  check(await pg.locator('[data-e2e="beat-wertung"]').count() === 1, "Beat-Tap wertet die Genauigkeit (#453)");
  await pg.locator('[data-e2e="metronom-start"]').click(); // Stopp

  /* 9c — K13: Statistik-Tab + Hörziel */
  await tab("statistik");
  check(await pg.locator('[data-e2e="stat-panel"]').count() === 1, "Statistik-Tab rendert (#301/#310)");
  check(await pg.locator('[data-e2e="wrapped-karte"]').count() === 1, "Monats-Wrapped-Karte da (#314)");
  await pg.locator('[data-e2e="ziel-30"]').click();
  await pg.waitForTimeout(400);
  check(await pg.locator('[data-e2e="ziel-fortschritt"]').count() === 1, "Hörziel gesetzt → Fortschrittsbalken (#319)");

  /* 9d — K19: Spiele-Tab (Vogel-Quiz voll, Intro-Quiz ehrlicher Hinweis) */
  await tab("spiele");
  check(await pg.locator("text=mindestens 4 Titel").count() >= 1, "Intro-Quiz: ehrlicher Hinweis bei <4 Titeln (#452)");
  await pg.locator('[data-e2e="vogel-start"]').click();
  await pg.waitForTimeout(300);
  check(await pg.locator('[data-e2e="vogel-frage"]').count() === 1, "Vogel-Quiz: Frage gezogen (#461)");
  await pg.locator('[data-e2e="vogel-option"]').first().click();
  await pg.waitForTimeout(300);
  check(await pg.locator('[data-e2e="vogel-weiter"]').count() === 1, "Vogel-Quiz: Antwort ausgewertet → weiter");

  /* 10 — Grenzen-Seite (#489) + Not-Aus (#375) + Hörverlauf löschen (#435) */
  await tab("grenzen");
  check(await pg.locator('[data-e2e="grenzen-panel"]').count() === 1, "Grenzen-Seite rendert (#489)");
  await pg.locator('[data-e2e="not-aus"]').click();
  await pg.waitForTimeout(500);
  ps = await pg.evaluate(() => window.__redPlayer.status());
  const sound = await pg.evaluate(() => window.__redSound.status());
  check(ps.queue.length === 0 && !sound.klang, "Not-Aus stoppt Player + Klangwelt (#375)");
  check(await pg.locator('[data-e2e="hoerverlauf"]').count() === 1, "Hörverlauf sichtbar (lokaler Titel + YouTube)");
  await pg.locator('[data-e2e="hoerdaten-loeschen"]').click();
  await pg.waitForTimeout(500);
  check(await pg.locator('[data-e2e="hoerverlauf"]').count() === 0, "Hörverlauf löschen wirkt (#435)");

  check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${fehler.join(" | ")}` : "keine JS-Exceptions");

  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Checks rot` : "\n🎉 Musik-MEGA-E2E: alles grün");
  process.exit(fails ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
