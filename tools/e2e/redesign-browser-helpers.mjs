import { createServer } from "node:http";
import { existsSync, globSync, readFileSync, realpathSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const HAUPT_BEREICHE = [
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

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".woff2": "font/woff2", ".webmanifest": "application/manifest+json",
};

export function findeChromium() {
  const candidates = [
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
  return candidates.find((path) => existsSync(path));
}

export async function ladeChromium() {
  const executablePath = findeChromium();
  if (!executablePath) throw new Error("Kein Chromium gefunden. CHROME_PATH setzen oder Chrome installieren.");
  const playwrightPath = join(ROOT, "app", "node_modules", "playwright-core", "index.mjs");
  const { chromium } = existsSync(playwrightPath)
    ? await import(pathToFileURL(playwrightPath).href)
    : await import("playwright-core");
  return { chromium, executablePath };
}

/** Resolve only URLs contained within the audit server's root.
 * Encoded ../ sequences, malformed UTF-8 and Windows separators are denied
 * before filesystem access. Unlike path.join(), resolve() + relative() can
 * reliably detect attempts to escape the root on every supported OS. */
export function resolveAuditPath(root, requestUrl) {
  if (typeof requestUrl !== "string" || !requestUrl.startsWith("/")) return null;
  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.split("?")[0]);
  } catch {
    return null; // A bad URI must not crash the entire Chromium test server.
  }
  if (!pathname.startsWith("/") || pathname.includes("\\") || pathname.includes("\0")) return null;
  if (pathname.endsWith("/")) pathname += "index.html";
  const base = resolve(root);
  const file = resolve(base, "." + pathname);
  if (!isPathWithinRoot(base, file)) return null;
  return file;
}

/** A lexical path can remain inside root while a symlink points outside it.
 * Compare canonical paths before reading any file from disk. */
function isPathWithinRoot(root, file) {
  const rel = relative(root, file);
  return rel !== ".." && !rel.startsWith(".." + sep) && !isAbsolute(rel);
}

export function starteReactServer(root = ROOT) {
  return new Promise((resolveServer, reject) => {
    const canonicalRoot = realpathSync(root);
    const server = createServer((request, response) => {
      const file = resolveAuditPath(root, request.url ?? "/");
      if (!file) {
        response.statusCode = 400;
        response.end("invalid path");
        return;
      }
      try {
        // readFileSync follows symlinks: checking only the lexical filename
        // would disclose files beyond the test build directory.
        const canonicalFile = realpathSync(file);
        if (!isPathWithinRoot(canonicalRoot, canonicalFile)) {
          response.statusCode = 400;
          response.end("invalid path");
          return;
        }
        response.setHeader("Content-Type", MIME[extname(file)] ?? "application/octet-stream");
        response.setHeader("Cache-Control", "no-store");
        response.end(readFileSync(canonicalFile));
      } catch {
        response.statusCode = 404;
        response.end("not found");
      }
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolveServer({ server, base: `http://127.0.0.1:${address.port}/react/` });
    });
  });
}

export function setzeAuditSpeicher(page, { mode = "dunkel", appRoute = null, morphFixtures = false } = {}) {
  return page.addInitScript(({ themeMode, route, seedMorph }) => {
    // Every test context has its own temporary browser storage. Fixtures only
    // exist if the caller explicitly opts in; real user data is never touched.
    const seed = { schemaVersion: 2, theme: { mode: themeMode } };
    if (seedMorph) {
      seed.todos = [{
        id: "red-morph-audit-todo", text: "RED Morph Prüfaufgabe",
        done: false, prio: "mittel",
      }];
      seed.redOs = {
        projektBoard: [{
          id: "red-morph-audit-card", titel: "RED Morph Testkarte",
          spalte: "idee", notiz: "Nur zur Darstellung im Testbrowser",
        }],
      };
      // Two synthetic measurement days make table sorting observable. These
      // values never leave the disposable Chromium context.
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const localIso = (d) => [
        d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("-");
      seed.gesundheit = {
        gewicht: [
          { id: "red-morph-weight-today", date: localIso(today), kg: 72 },
          { id: "red-morph-weight-yesterday", date: localIso(yesterday), kg: 70 },
        ],
        wasser: [], schlaf: [], blutdruck: [], schritte: [],
      };
    }
    localStorage.setItem("meinOrganizer_v4", JSON.stringify(seed));
    if (route) localStorage.setItem("redOs.appModus", route);
    else localStorage.removeItem("redOs.appModus");
    sessionStorage.setItem("redOs.booted", "1");
  }, { themeMode: mode, route: appRoute, seedMorph: morphFixtures });
}
