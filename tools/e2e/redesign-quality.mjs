#!/usr/bin/env node
/**
 * RED OS Redesign-Qualitaetsgate
 *
 * Prueft die Startseiten aller Bereiche in Hell/Dunkel auf Desktop, Mobile
 * (320 px) und kleinem Querformat. Das Gate ist bewusst ohne weitere
 * Abhaengigkeit gebaut und nutzt das bereits installierte playwright-core.
 */
import { createServer } from "node:http";
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 8921;
const BASE = `http://127.0.0.1:${PORT}/react/`;
const CI = process.argv.includes("--ci");
const ALLE_TABS = process.argv.includes("--all-tabs");
const THEMA_FILTER = process.argv.find((arg) => arg.startsWith("--theme="))?.split("=")[1];
const ANSICHT_FILTER = process.argv.find((arg) => arg.startsWith("--viewport="))?.split("=")[1];
const ROUTE_FILTER = process.argv.find((arg) => arg.startsWith("--route="))?.split("=")[1];
const ROUTE_FILTER_LISTE = ROUTE_FILTER?.split(",").filter(Boolean);

const HAUPT_BEREICHE = [
  { id: "home", route: "dashboard" },
  { id: "calendar", route: "kalender" },
  { id: "learning", route: "learning" },
  { id: "brain", route: "knowledge" },
  { id: "projects", route: "projects" },
  { id: "finance", route: "finance" },
  { id: "health", route: "health" },
  { id: "documents", route: "documents" },
  { id: "universe", route: "universum" },
  { id: "ai", route: "aichat" },
  { id: "tools", route: "werkstaetten" },
  { id: "settings", route: "settings" },
];

function registrierteTabs() {
  const quelle = readFileSync(join(ROOT, "app", "src", "kernel", "registry", "featureCatalog.ts"), "utf8");
  const domainStart = [...quelle.matchAll(/^  \{\r?\n    id: "([^"]+)"/gm)];
  const homeJeDomain = new Map(HAUPT_BEREICHE.map((bereich) => [bereich.id, bereich.route]));
  const tabs = [];
  const gesehen = new Set();
  for (let index = 0; index < domainStart.length; index++) {
    const domain = domainStart[index][1];
    const home = homeJeDomain.get(domain);
    if (!home) continue;
    const start = domainStart[index].index ?? 0;
    const ende = domainStart[index + 1]?.index ?? quelle.length;
    for (const treffer of quelle.slice(start, ende).matchAll(/\btab:\s*"([^"]+)"/g)) {
      const route = treffer[1];
      if (gesehen.has(route)) continue;
      gesehen.add(route);
      tabs.push({ id: `${domain}/${route}`, route, appRoute: home });
    }
  }
  if (tabs.length < 200) throw new Error(`Navigation-Registry unvollstaendig gelesen: nur ${tabs.length} Tabs.`);
  return tabs;
}

const BEREICHE = (ALLE_TABS ? registrierteTabs() : HAUPT_BEREICHE)
  .filter((bereich) => !ROUTE_FILTER_LISTE?.length || ROUTE_FILTER_LISTE.includes(bereich.route) || ROUTE_FILTER_LISTE.includes(bereich.id));

const ANSICHTEN = [
  { id: "desktop", width: 1440, height: 960 },
  { id: "mobile-320", width: 320, height: 720 },
  { id: "iphone-428", width: 428, height: 926, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
  ...(!CI && !ALLE_TABS ? [
    { id: "iphone-390", width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
    { id: "querformat", width: 844, height: 390 },
  ] : []),
].filter((ansicht) => !ANSICHT_FILTER || ansicht.id === ANSICHT_FILTER);
const THEMEN = ["dunkel", "hell"].filter((thema) => !THEMA_FILTER || thema === THEMA_FILTER);

if (!ANSICHTEN.length) throw new Error(`Unbekannter Viewport-Filter: ${ANSICHT_FILTER}`);
if (!THEMEN.length) throw new Error(`Unbekannter Theme-Filter: ${THEMA_FILTER}`);

function findeChromium() {
  const kandidaten = [
    process.env.CHROME_PATH,
    ...globSync("/opt/pw-browsers/chromium-*/chrome-linux/chrome"),
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    ...(process.env.LOCALAPPDATA ? [
      `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
      ...globSync(`${process.env.LOCALAPPDATA.replace(/\\/g, "/")}/ms-playwright/chromium-*/chrome-win/chrome.exe`),
    ] : []),
  ].filter(Boolean);
  return kandidaten.find((pfad) => existsSync(pfad));
}

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".woff2": "font/woff2", ".webmanifest": "application/manifest+json",
};

function starteServer() {
  return new Promise((fertig) => {
    const server = createServer((request, response) => {
      let pfad = decodeURIComponent((request.url ?? "/").split("?")[0]);
      if (pfad.endsWith("/")) pfad += "index.html";
      const datei = join(ROOT, pfad);
      try {
        response.setHeader("Content-Type", MIME[extname(datei)] ?? "application/octet-stream");
        response.end(readFileSync(datei));
      } catch {
        response.statusCode = 404;
        response.end("not found");
      }
    });
    server.listen(PORT, "127.0.0.1", () => fertig(server));
  });
}

async function pruefeSeite(page) {
  return page.evaluate(() => {
    const sichtbar = (element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const nurFuerScreenreader = rect.width <= 1 && rect.height <= 1
        && (style.clip !== "auto" || style.clipPath !== "none");
      return style.display !== "none" && style.visibility !== "hidden"
        && !nurFuerScreenreader && Number(style.opacity) > 0.05 && rect.width > 0 && rect.height > 0
        && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
    };
    const farbe = (wert) => {
      const rgb = wert.match(/rgba?\(([^)]+)\)/i);
      if (rgb) {
        const teile = rgb[1].replaceAll(",", " ").split(/\s+\/\s+|\s+/).filter(Boolean).map(Number);
        return { r: teile[0], g: teile[1], b: teile[2], a: Number.isFinite(teile[3]) ? teile[3] : 1 };
      }
      const srgb = wert.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/i);
      if (srgb) return { r: Number(srgb[1]) * 255, g: Number(srgb[2]) * 255, b: Number(srgb[3]) * 255, a: srgb[4] === undefined ? 1 : Number(srgb[4]) };
      return null;
    };
    const mische = (vorn, hinten) => ({ r: vorn.r * vorn.a + hinten.r * (1 - vorn.a), g: vorn.g * vorn.a + hinten.g * (1 - vorn.a), b: vorn.b * vorn.a + hinten.b * (1 - vorn.a), a: 1 });
    const luminanz = ({ r, g, b }) => {
      const kanal = (wert) => { const n = wert / 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * kanal(r) + 0.7152 * kanal(g) + 0.0722 * kanal(b);
    };
    const kontrast = (a, b) => (Math.max(luminanz(a), luminanz(b)) + 0.05) / (Math.min(luminanz(a), luminanz(b)) + 0.05);
    const hintergrund = (element) => {
      const shell = element.closest(".red-os-shell");
      const shellStyle = shell ? getComputedStyle(shell) : getComputedStyle(document.documentElement);
      let ergebnis = farbe(shellStyle.getPropertyValue("--bg").trim()) ?? (shell?.getAttribute("data-theme-mode") === "hell" ? { r: 216, g: 208, b: 195, a: 1 } : { r: 21, g: 24, b: 25, a: 1 });
      const ebenen = [];
      for (let aktuell = element; aktuell instanceof Element; aktuell = aktuell.parentElement) {
        const bg = farbe(getComputedStyle(aktuell).backgroundColor);
        if (bg && bg.a > 0.01) ebenen.push(bg);
        if (aktuell === shell) break;
      }
      for (let i = ebenen.length - 1; i >= 0; i--) ergebnis = mische(ebenen[i], ergebnis);
      return ergebnis;
    };
    const kurz = (element) => (element.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 70);

    const textElemente = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent?.trim()) return NodeFilter.FILTER_REJECT;
        const el = node.parentElement;
        if (!el || ["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "CANVAS"].includes(el.tagName)) return NodeFilter.FILTER_REJECT;
        return sichtbar(el) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    while (walker.nextNode()) textElemente.add(walker.currentNode.parentElement);

    const kontrastFehler = [];
    const kontrastWarnungen = [];
    for (const element of textElemente) {
      const style = getComputedStyle(element);
      const textfarbe = farbe(style.color);
      const gradientText = ["text", "border-box"].includes(style.backgroundClip)
        && style.backgroundImage !== "none";
      if (!textfarbe || textfarbe.a <= 0.05) {
        if (!gradientText) kontrastFehler.push(`${element.tagName.toLowerCase()}: ${kurz(element)} (Text transparent)`);
        continue;
      }
      const bg = hintergrund(element);
      const ratio = kontrast(mische(textfarbe, bg), bg);
      const groesse = Number.parseFloat(style.fontSize);
      const fett = Number.parseInt(style.fontWeight, 10) >= 700;
      const minimum = groesse >= 18.66 || (groesse >= 14 && fett) ? 3 : 4.5;
      const klasse = typeof element.className === "string" && element.className.trim()
        ? `.${element.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
      const meldung = `${element.tagName.toLowerCase()}${klasse}: ${kurz(element)} (${ratio.toFixed(2)}:1)`;
      if (ratio < 2.5) kontrastFehler.push(meldung);
      else if (ratio < minimum) kontrastWarnungen.push(meldung);
    }

    const unbenannt = [...document.querySelectorAll("button, a[href], input, select, textarea, [role='button'], [role='tab']")].filter(sichtbar).filter((element) => {
      if (element instanceof HTMLInputElement && !["button", "submit", "reset", "image"].includes(element.type)) return false;
      const labels = element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement
        ? element.labels?.length : 0;
      return !(labels || element.getAttribute("aria-label") || element.getAttribute("aria-labelledby") || element.getAttribute("title") || (element.textContent ?? "").trim() || (element instanceof HTMLInputElement ? element.value : ""));
    }).map((element) => `${element.tagName.toLowerCase()}.${element.className || "ohne-klasse"}`).slice(0, 12);

    const abgeschnitten = [...textElemente].filter((element) => {
      const style = getComputedStyle(element);
      const horizontalVersteckt = ["hidden", "clip"].includes(style.overflowX) || style.textOverflow === "ellipsis";
      const vertikalVersteckt = ["hidden", "clip"].includes(style.overflowY);
      const istBeschnitten = (horizontalVersteckt && element.scrollWidth > element.clientWidth + 3)
        || (vertikalVersteckt && element.scrollHeight > element.clientHeight + 3);
      const darfBeschneiden = ["auto", "scroll"].includes(style.overflowX) || ["auto", "scroll"].includes(style.overflowY);
      const hatErsatz = element.hasAttribute("title") || element.hasAttribute("aria-label") || element.hasAttribute("aria-labelledby");
      return istBeschnitten && !darfBeschneiden && !hatErsatz;
    }).map((element) => `${element.tagName.toLowerCase()}: ${kurz(element)}`).slice(0, 12);

    const interaktiv = [...document.querySelectorAll("button, a[href], input, select, textarea, [role='button'], [role='tab']")].filter(sichtbar);
    const iconOhneTooltip = interaktiv.filter((element) => {
      if (!["BUTTON", "A"].includes(element.tagName) && element.getAttribute("role") !== "button") return false;
      const text = (element.textContent ?? "").replace(/\s+/g, " ").trim();
      const iconOnly = text.length === 0 || (!/[\p{L}\p{N}]/u.test(text) && text.length <= 8);
      return iconOnly && !element.hasAttribute("title");
    }).map((element) => `${element.tagName.toLowerCase()}: ${element.getAttribute("aria-label") || kurz(element) || element.className}`).slice(0, 12);
    const kleineZiele = innerWidth <= 480 ? interaktiv.filter((element) => {
      const rect = element.getBoundingClientRect();
      const inlineLink = element.tagName === "A" && getComputedStyle(element).display === "inline";
      const kompakteEingabe = element instanceof HTMLInputElement && ["checkbox", "radio", "hidden"].includes(element.type);
      return !inlineLink && !kompakteEingabe && (rect.width < 36 || rect.height < 36);
    }).map((element) => `${element.tagName.toLowerCase()}: ${kurz(element) || element.getAttribute("aria-label") || element.className} (${Math.round(element.getBoundingClientRect().width)}x${Math.round(element.getBoundingClientRect().height)})`).slice(0, 12) : [];

    const headings = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter(sichtbar);
    const headingSpruenge = [];
    let vorher = 0;
    for (const heading of headings) { const rang = Number(heading.tagName.slice(1)); if (vorher > 0 && rang > vorher + 1) headingSpruenge.push(`${heading.tagName}: ${kurz(heading)}`); vorher = rang; }

    const positiveTabindizes = interaktiv.filter((element) => Number(element.getAttribute("tabindex")) > 0)
      .map((element) => `${element.tagName.toLowerCase()}: ${kurz(element) || element.getAttribute("aria-label") || element.className}`).slice(0, 12);
    const unklareButtontexte = interaktiv.filter((element) => element.tagName === "BUTTON")
      /* Massgeblich ist, was vorgelesen wird: ein Knopf, der sichtbar „Mehr"
       * heisst, aber als „Mehr — alle Apps" angesagt wird, ist eindeutig. */
      .filter((element) => /^(ok|weiter|mehr|los|aktion)$/i.test(
        (element.getAttribute("aria-label") || element.textContent || "").replace(/\s+/g, " ").trim(),
      ))
      .map((element) => `${element.tagName.toLowerCase()}: ${kurz(element)}`).slice(0, 12);

    const root = document.getElementById("root");
    return {
      leer: !root || (root.textContent ?? "").trim().length < 50,
      horizontalerOverflow: document.documentElement.scrollWidth > innerWidth + 2,
      breite: { viewport: innerWidth, dokument: document.documentElement.scrollWidth },
      kontrastFehler: kontrastFehler.slice(0, 12), kontrastWarnungen: kontrastWarnungen.slice(0, 12),
      unbenannt, iconOhneTooltip, abgeschnitten, kleineZiele, headingSpruenge: headingSpruenge.slice(0, 8), positiveTabindizes, unklareButtontexte,
    };
  });
}

async function main() {
  if (!existsSync(join(ROOT, "react", "index.html"))) { console.error("FEHLER: react/ fehlt - zuerst die App bauen."); process.exit(2); }
  const chrome = findeChromium();
  if (!chrome) { console.error("FEHLER: Kein Chromium gefunden. CHROME_PATH setzen oder Chrome installieren."); process.exit(2); }
  const playwrightPfad = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(playwrightPfad) ? await import(pathToFileURL(playwrightPfad).href) : await import("playwright-core");
  const server = await starteServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });
  const fehler = []; const warnungen = []; let pruefungen = 0;
  try {
    for (const thema of THEMEN) {
      for (const ansicht of ANSICHTEN) {
        const context = await browser.newContext({
          viewport: { width: ansicht.width, height: ansicht.height },
          colorScheme: thema === "hell" ? "light" : "dark",
          reducedMotion: "reduce",
          isMobile: ansicht.isMobile,
          hasTouch: ansicht.hasTouch,
          deviceScaleFactor: ansicht.deviceScaleFactor,
        });
        await context.addInitScript(({ mode }) => {
          const params = new URLSearchParams(location.search);
          const appRoute = params.get("auditApp");
          localStorage.setItem("meinOrganizer_v4", JSON.stringify({ schemaVersion: 2, theme: { mode } }));
          if (appRoute) localStorage.setItem("redOs.appModus", appRoute);
          else localStorage.removeItem("redOs.appModus");
          sessionStorage.setItem("redOs.booted", "1");
        }, { mode: thema });
        const laufzeitfehler = [];
        const neueSeite = async () => {
          const neue = await context.newPage();
          neue.on("pageerror", (error) => laufzeitfehler.push(error.message.slice(0, 160)));
          return neue;
        };
        let page = await neueSeite();
        for (const [bereichIndex, bereich] of BEREICHE.entries()) {
          // Umfangreiche Karten-/WebGL-Module geben Speicher nach vielen SPA-Wechseln
          // nicht immer sofort frei. Eine frische Seite pro Segment hält den Volltest
          // reproduzierbar, ohne den Browserkontext oder die Audit-Daten zu verlieren.
          if (bereichIndex > 0 && bereichIndex % 24 === 0) {
            await page.close().catch(() => undefined);
            page = await neueSeite();
          }
          const appRoute = bereich.appRoute ?? bereich.route;
          const kontext = `${thema}/${ansicht.id}/${bereich.id}`;
          const ziel = `${BASE}?audit=${encodeURIComponent(`${thema}-${ansicht.id}-${bereich.id}`)}&auditApp=${encodeURIComponent(appRoute)}#/${bereich.route}`;
          let geladen = false;
          let letzterLadefehler;
          for (let versuch = 0; versuch < 2 && !geladen; versuch++) {
            try {
              await page.goto(ziel, { waitUntil: "domcontentloaded", timeout: 15_000 });
              await page.waitForSelector(".red-os-shell", { timeout: 10_000 });
              geladen = true;
            } catch (error) {
              letzterLadefehler = error;
              await page.close().catch(() => undefined);
              page = await neueSeite();
            }
          }
          if (!geladen) {
            fehler.push(`${kontext}: Navigation/Rendering-Zeitlimit nach Wiederholung -> ${letzterLadefehler instanceof Error ? letzterLadefehler.message.split("\n")[0] : String(letzterLadefehler)}`);
            pruefungen++;
            continue;
          }
          await page.waitForTimeout(280);
          const ergebnis = await pruefeSeite(page);
          pruefungen++;
          if (ergebnis.leer) fehler.push(`${kontext}: Seite rendert leer`);
          if (ergebnis.horizontalerOverflow) fehler.push(`${kontext}: horizontaler Overflow ${ergebnis.breite.dokument}px > ${ergebnis.breite.viewport}px`);
          if (ergebnis.kontrastFehler.length) fehler.push(`${kontext}: unsichtbarer/zu schwacher Text -> ${ergebnis.kontrastFehler.join(" | ")}`);
          if (ergebnis.unbenannt.length) fehler.push(`${kontext}: unbenannte Bedienelemente -> ${ergebnis.unbenannt.join(" | ")}`);
          if (ergebnis.iconOhneTooltip.length) fehler.push(`${kontext}: Icon-Aktionen ohne Tooltip -> ${ergebnis.iconOhneTooltip.join(" | ")}`);
          if (ergebnis.kleineZiele.length) fehler.push(`${kontext}: Touch-Ziele unter 36px -> ${ergebnis.kleineZiele.join(" | ")}`);
          if (ergebnis.positiveTabindizes.length) fehler.push(`${kontext}: positive tabindex stoeren die Tastaturreihenfolge -> ${ergebnis.positiveTabindizes.join(" | ")}`);
          if (ergebnis.unklareButtontexte.length) fehler.push(`${kontext}: unklare Buttontexte ohne konkrete Handlung -> ${ergebnis.unklareButtontexte.join(" | ")}`);
          if (ergebnis.abgeschnitten.length) warnungen.push(`${kontext}: abgeschnittener Text ohne Ersatz -> ${ergebnis.abgeschnitten.join(" | ")}`);
          if (ergebnis.headingSpruenge.length) warnungen.push(`${kontext}: Ueberschriften-Sprung -> ${ergebnis.headingSpruenge.join(" | ")}`);
          if (ergebnis.kontrastWarnungen.length) warnungen.push(`${kontext}: AA-Kontrastwarnung -> ${ergebnis.kontrastWarnungen.join(" | ")}`);
        }
        if (laufzeitfehler.length) fehler.push(`${thema}/${ansicht.id}: JS-Fehler -> ${[...new Set(laufzeitfehler)].join(" | ")}`);
        await context.close();
      }
    }
  } finally { await browser.close(); server.close(); }
  console.log(`REDESIGN-GATE: ${pruefungen} ${ALLE_TABS ? "Modulansichten" : "Bereichsansichten"} geprueft (${BEREICHE.length} Routen)`);
  if (warnungen.length) { console.log(`WARNUNGEN (${warnungen.length}):`); for (const warnung of warnungen.slice(0, 40)) console.log(`- ${warnung}`); }
  if (fehler.length) { console.error(`FEHLER (${fehler.length}):`); for (const item of fehler) console.error(`- ${item}`); process.exit(1); }
  console.log("OK: keine unsichtbaren Texte, mobilen Ueberlaeufe oder unbenannten Bedienelemente.");
}

main().catch((error) => { console.error("FEHLER:", error); process.exit(2); });
