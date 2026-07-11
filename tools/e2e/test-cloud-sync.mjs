#!/usr/bin/env node
/* ============================================================
 * ☁️ TEAM SYNAPSE — Geräte-Sync (Auto-Laden nach Entsperren, E2E).
 * Supabase wird per Route-Interception gemockt (kein echtes Backend);
 * ein GÜLTIGES Chiffrat wird in-page mit demselben Krypto-Schema
 * (PBKDF2 250k → AES-GCM, Prüf-Präfix BABAT_RED_BACKUP_V1|) erzeugt.
 * Phase A: Cloud NEUER → Snapshot + automatisch geladen (überall gleich).
 * Phase B: Cloud NICHT neuer → nichts überschrieben (Schutz).
 *   1) cd app && npx vite build
 *   2) node tools/e2e/test-cloud-sync.mjs
 * ============================================================ */
import { createServer } from "node:http";
import { readFileSync, existsSync, globSync } from "node:fs";
import { extname, join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8929;
const SB_HOST = "tatsxfojqleyhstuqawv.supabase.co";
const CLOUD_ISO = "2026-07-10T12:00:00.000Z";
const PW = "geheim123";

function findeChromium() {
  return [process.env.CHROME_PATH, ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"), "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((p) => existsSync(p));
}
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
function starteServer() {
  return new Promise((res) => {
    const srv = createServer((req, resp) => {
      let p = decodeURIComponent((req.url ?? "/").split("?")[0].split("#")[0]);
      if (p.endsWith("/")) p += "index.html";
      try { const c = readFileSync(join(ROOT, p)); resp.setHeader("Content-Type", MIME[extname(join(ROOT, p))] ?? "application/octet-stream"); resp.end(c); }
      catch { resp.statusCode = 404; resp.end("nf"); }
    });
    srv.listen(PORT, () => res(srv));
  });
}

// Baut in-page ein gültiges Cloud-Chiffrat (gleiches Schema wie VaultService).
const BUILD_PAYLOAD = `async (arg) => {
  const { dbObj, password } = arg;
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const raw = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 250000, hash: "SHA-256" }, raw, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintext = "BABAT_RED_BACKUP_V1|" + JSON.stringify(dbObj);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(plaintext));
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  return { v: 1, salt: b64(salt), iterations: 250000, iv: b64(iv.buffer), data: b64(data), geraet: "test" };
}`;

const CLOUD_DB = { settings: { theme: "dark" }, profil: { name: "Cloud" }, redOs: { notizen: [{ id: "cloud-neu", titel: "CLOUD-NEU", inhalt: "#sync von meinem Laptop", ordner: "inbox", favorit: false, vorlage: false, erstellt: CLOUD_ISO, geaendert: CLOUD_ISO }] } };

async function macheRoute(ctx, payload) {
  await ctx.route(`**/${SB_HOST}/**`, async (route) => {
    const url = route.request().url();
    if (url.includes("/auth/v1/token")) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ access_token: "a-tok", refresh_token: "r-tok", expires_in: 3600, user: { id: "u1", email: "test@babat.red" } }) });
    }
    if (url.includes("/rest/v1/user_backup_e2e")) {
      if (route.request().method() === "GET") return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([{ payload, updated_at: CLOUD_ISO }]) });
      return route.fulfill({ status: 200, contentType: "application/json", body: "" });
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
}

async function login(pg) {
  await pg.locator('input[type="email"]').fill("test@babat.red");
  await pg.locator('input[type="password"][autocomplete="current-password"]').fill("egal");
  await pg.locator('button:has-text("Anmelden")').click();
  await pg.waitForTimeout(1200); // Login + fetchBackup
}

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("❌ react/ fehlt"); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("❌ Kein Chromium"); process.exit(2); }
  const pwPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(pwPfad) ? await import(pathToFileURL(pwPfad).href) : await import("playwright-core");
  const srv = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  let fails = 0;
  const check = (ok, text) => { console.log(`${ok ? "✅" : "❌"} ${text}`); if (!ok) fails++; };
  const SETTINGS = `http://localhost:${PORT}/react/#/settings/einstellungen`;

  /* ---------- Phase A: Cloud NEUER → Auto-Laden ---------- */
  {
    const ctx = await browser.newContext();
    const pg = await ctx.newPage();
    const fehler = [];
    pg.on("pageerror", (e) => fehler.push(e.message.slice(0, 140)));
    await pg.goto(SETTINGS, { waitUntil: "load" });
    await pg.waitForTimeout(2500);
    // lokale Alt-Notiz setzen (soll durch Cloud ersetzt werden)
    await pg.evaluate(() => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = [{ id: "alt", titel: "LOKAL-ALT", inhalt: "x", ordner: "inbox", favorit: false, vorlage: false, erstellt: "2020-01-01T00:00:00Z", geaendert: "2020-01-01T00:00:00Z" }]; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); localStorage.removeItem("babatred_cloud_applied_v1"); });
    const payload = await pg.evaluate(`(${BUILD_PAYLOAD})(${JSON.stringify({ dbObj: CLOUD_DB, password: PW })})`);
    check(!!payload && !!payload.data, "In-Page gültiges Cloud-Chiffrat erzeugt");
    await macheRoute(ctx, payload);
    await pg.goto(SETTINGS, { waitUntil: "load" });
    await pg.reload({ waitUntil: "load" });
    await pg.waitForTimeout(1500);
    check(await pg.locator('h3:has-text("Cloud-Backup")').isVisible(), "Cloud-Panel sichtbar");
    await login(pg);
    // Backup-Passwort eingeben → Entsperren → Cloud ist neuer → Auto-Laden + Reload
    await pg.locator('input[placeholder="Backup-Passwort"]').fill(PW);
    await pg.locator('button:has-text("Entsperren")').click();
    await pg.waitForTimeout(3000); // Snapshot + restore + reload (1,2 s Verzögerung)
    const titel = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).map((n) => n.titel));
    check(titel.includes("CLOUD-NEU") && !titel.includes("LOKAL-ALT"), `Cloud-Stand automatisch geladen (Notizen: ${titel.join(", ") || "—"})`);
    const marker = await pg.evaluate(() => localStorage.getItem("babatred_cloud_applied_v1"));
    check(marker === CLOUD_ISO, `Angewendet-Marker gesetzt (${marker})`);
    const snap = await pg.evaluate(() => new Promise((res) => {
      const r = indexedDB.open("redOsAutoBackup", 1);
      r.onsuccess = () => { try { const tx = r.result.transaction("snapshots", "readonly"); const g = tx.objectStore("snapshots").getAllKeys(); g.onsuccess = () => res(g.result.map(String)); g.onerror = () => res([]); } catch { res([]); } };
      r.onerror = () => res([]);
    }));
    check(snap.some((k) => k.startsWith("vor-cloud-")), `Sicherheits-Schnappschuss angelegt (${snap.join(", ") || "—"})`);
    check(fehler.length === 0, fehler.length ? `JS-Exceptions: ${[...new Set(fehler)].join(" | ")}` : "keine JS-Exceptions (Phase A)");
    await ctx.close();
  }

  /* ---------- Phase B: Cloud NICHT neuer → kein Overwrite ---------- */
  {
    const ctx = await browser.newContext();
    const pg = await ctx.newPage();
    await pg.goto(SETTINGS, { waitUntil: "load" });
    await pg.waitForTimeout(2500);
    await pg.evaluate(() => { const db = JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}"); db.redOs = db.redOs || {}; db.redOs.notizen = [{ id: "alt", titel: "LOKAL-BLEIBT", inhalt: "x", ordner: "inbox", favorit: false, vorlage: false, erstellt: "2020-01-01T00:00:00Z", geaendert: "2020-01-01T00:00:00Z" }]; localStorage.setItem("meinOrganizer_v4", JSON.stringify(db)); localStorage.setItem("babatred_cloud_applied_v1", "2099-01-01T00:00:00.000Z"); });
    const payload = await pg.evaluate(`(${BUILD_PAYLOAD})(${JSON.stringify({ dbObj: CLOUD_DB, password: PW })})`);
    await macheRoute(ctx, payload);
    await pg.goto(SETTINGS, { waitUntil: "load" });
    await pg.reload({ waitUntil: "load" });
    await pg.waitForTimeout(1500);
    await login(pg);
    await pg.locator('input[placeholder="Backup-Passwort"]').fill(PW);
    await pg.locator('button:has-text("Entsperren")').click();
    await pg.waitForTimeout(2500);
    const titel = await pg.evaluate(() => (JSON.parse(localStorage.getItem("meinOrganizer_v4") ?? "{}").redOs?.notizen ?? []).map((n) => n.titel));
    check(titel.includes("LOKAL-BLEIBT") && !titel.includes("CLOUD-NEU"), `Nicht-neuere Cloud überschreibt NICHT (Notizen: ${titel.join(", ") || "—"})`);
    await ctx.close();
  }

  await browser.close();
  srv.close();
  console.log(fails ? `\n❌ ${fails} Prüfung(en) fehlgeschlagen` : "\n🟢 Geräte-Sync (Auto-Laden) E2E komplett grün");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("❌", e); process.exit(2); });
