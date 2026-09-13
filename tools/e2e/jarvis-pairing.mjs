/** Real WebRTC loopback acceptance, two isolated browser profiles, synthetic files.
 * Does not substitute for physical iOS/Android or separate-LAN acceptance.
 */
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { ROOT, ladeChromium, setzeAuditSpeicher, starteReactServer } from "./redesign-browser-helpers.mjs";
const { chromium, executablePath } = await ladeChromium();
const { server, base } = await starteReactServer();
const browser = await chromium.launch({ executablePath, headless: true });
const errors = [];
async function openDevice(name, kind, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", ...(kind === "tablet" ? { userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15" } : {}) });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await setzeAuditSpeicher(page);
  await page.addInitScript(() => {
    navigator.mediaDevices.getDisplayMedia = async () => {
      const canvas = document.createElement("canvas"); canvas.width = 320; canvas.height = 180;
      const ctx = canvas.getContext("2d"); ctx.fillStyle = "#8b5cf6"; ctx.fillRect(0, 0, 320, 180);
      const stream = canvas.captureStream(5);
      // Canvas streams emit changed frames, unlike a real changing desktop.
      const timer = setInterval(() => { ctx.fillStyle = Date.now() % 2 ? "#8b5cf6" : "#6d4aff"; ctx.fillRect(0, 0, 320, 180); }, 100);
      stream.getVideoTracks()[0].addEventListener("ended", () => clearInterval(timer));
      return stream;
    };
    window.__peerStates = [];
    const Original = window.RTCPeerConnection;
    window.RTCPeerConnection = class extends Original {
      constructor(config) {
        super(config);
        for (const name of ["connectionstatechange", "iceconnectionstatechange", "icegatheringstatechange"]) this.addEventListener(name, () => window.__peerStates.push([name, this.connectionState, this.iceConnectionState, this.iceGatheringState]));
      }
    };
  });
  await page.goto(`${base}#/dashboard`);
  await page.getByRole("button", { name: "JARVIS öffnen", exact: true }).first().click();
  await page.getByRole("button", { name: "Geräte und Freigaben stehen in den Einstellungen", exact: true }).click();
  await page.getByRole("button", { name: "Umbenennen", exact: true }).click();
  await page.getByRole("textbox", { name: "Gerätename", exact: true }).fill(name);
  await page.getByRole("button", { name: "Namen speichern", exact: true }).click();
  await page.locator(".red-geraete-name").waitFor({ state: "detached" });
  await page.getByRole("button", { name: "Gerät verbinden", exact: true }).first().click();
  return page;
}
try {
  const laptop = await openDevice("Mein Laptop", "laptop", 1440);
  const tablet = await openDevice("Mein Tablet", "tablet", 820);
  const a = laptop.locator(".red-peer"); const b = tablet.locator(".red-peer");
  await a.getByRole("button", { name: "Einladung erstellen", exact: true }).click();
  await a.locator("textarea[readonly]").waitFor();
  const offer = await a.locator("textarea[readonly]").inputValue();
  await b.locator("textarea:not([readonly])").fill(offer);
  await b.getByRole("button", { name: "Einladung annehmen und Antwort erstellen", exact: true }).click();
  await b.locator("textarea[readonly]").waitFor();
  const answer = await b.locator("textarea[readonly]").inputValue();
  await a.locator("textarea:not([readonly])").fill(answer);
  await a.getByRole("button", { name: "Verbindung bestätigen", exact: true }).click();
  try { await a.getByText("Verbunden · Sitzung maximal 30 Minuten", { exact: true }).waitFor(); }
  catch (error) { console.log("Connection states", await laptop.evaluate(() => window.__peerStates), await tablet.evaluate(() => window.__peerStates)); console.log("Alerts", await a.getByRole("alert").allTextContents(), await b.getByRole("alert").allTextContents()); throw error; }
  await b.getByText("Verbunden · Sitzung maximal 30 Minuten", { exact: true }).waitFor();
  assert.equal(await a.getByRole("heading", { name: "Mein Tablet", exact: true }).count(), 1);
  assert.equal(await b.getByRole("heading", { name: "Mein Laptop", exact: true }).count(), 1);
  const content = Buffer.from("Synthetic authorized transfer ".repeat(12_000));
  await laptop.locator("#device-files-title").click();
  await laptop.locator('.red-device input[type="file"]').first().setInputFiles({ name: "Freigegeben.txt", mimeType: "text/plain", buffer: content });
  assert.equal(await b.locator(".red-device-files li").count(), 0, "Pairing and local selection must not share filenames");
  await a.getByRole("button", { name: "1 ausgewählte Dateien für dieses Gerät freigeben", exact: true }).click();
  await b.getByText("Freigegeben.txt", { exact: true }).waitFor();
  await b.getByRole("button", { name: "Datei abrufen", exact: true }).click();
  const downloadLink = b.getByRole("link", { name: "Datei auf diesem Gerät speichern" });
  await downloadLink.waitFor();
  const actual = await downloadLink.evaluate(async (element) => await (await fetch(element.href)).text());
  assert.equal(actual, content.toString());
  await a.getByRole("button", { name: "Dateifreigabe widerrufen", exact: true }).click();
  await b.locator(".red-device-files li").waitFor({ state: "detached" });
  assert.equal(await downloadLink.count(), 0, "Revocation clears received blob preview too");
  await laptop.locator("#device-screen-title").click();
  await laptop.getByRole("button", { name: "Bildschirm auswählen", exact: true }).click();
  await laptop.getByLabel("Lokale Bildschirmvorschau").waitFor();
  assert.equal(await b.getByLabel("Bildschirm des verbundenen Geräts").count(), 0, "Local capture alone is not sharing");
  await a.getByRole("button", { name: "Bildschirm für dieses Gerät freigeben", exact: true }).click();
  await b.getByLabel("Bildschirm des verbundenen Geräts").waitFor();
  await tablet.waitForFunction(() => document.querySelector('video[aria-label="Bildschirm des verbundenen Geräts"]')?.videoWidth > 0);
  await a.getByRole("button", { name: "Bildschirmfreigabe widerrufen", exact: true }).click();
  await b.getByLabel("Bildschirm des verbundenen Geräts").waitFor({ state: "detached" });
  await mkdir(join(ROOT, "artifacts", "jarvis-devices"), { recursive: true });
  await a.scrollIntoViewIfNeeded();
  await laptop.screenshot({ path: join(ROOT, "artifacts", "jarvis-devices", "connected-laptop.png") });
  await tablet.screenshot({ path: join(ROOT, "artifacts", "jarvis-devices", "connected-tablet.png") });
  await a.getByRole("button", { name: "Trennen", exact: true }).click();
  await b.getByText("Verbindung beendet", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log("OK: real WebRTC pairing, device identity, no implicit sharing, chunked transfer, byte equality, screen opt-in and revoke, disconnect");
} finally { await browser.close(); server.close(); }
