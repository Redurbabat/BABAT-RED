"use strict";
const { app, BrowserWindow, Menu, net, protocol, shell, session } = require("electron");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { resolveWebFile } = require("./protocol-path.cjs");

// A secure, standard origin enables separate IndexedDB/localStorage profiles.
// The app's web files are bundled; the desktop shell does not rely on Cloudflare.
protocol.registerSchemesAsPrivileged([{ scheme: "red", privileges: {
  standard: true, secure: true, supportFetchAPI: true, stream: true,
} }]);

const WEBSITE = "red://desktop/react/";
const LOCAL_ROOT = path.resolve(__dirname, "../../dist");
const packagedRoot = () => app.isPackaged ? path.join(process.resourcesPath, "red-web") : LOCAL_ROOT;
const isInternal = value => {
  try { const url = new URL(value); return url.protocol === "red:" && url.hostname === "desktop"; }
  catch { return false; }
};
function externalLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "mailto:") void shell.openExternal(value);
  } catch { /* ignore unknown schemes */ }
}

app.whenReady().then(() => {
  protocol.handle("red", request => {
    const target = resolveWebFile(packagedRoot(), request.url);
    return target
      ? net.fetch(pathToFileURL(target).toString())
      : new Response("Datei nicht gefunden", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  });

  // Privacy first: browser permissions require explicit product work, not a
  // blanket allow. Native app also never exposes Node to untrusted content.
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, reply) => reply(false));
  const window = new BrowserWindow({
    title: "BABAT RED",
    width: 1460, height: 960, minWidth: 900, minHeight: 640,
    backgroundColor: "#101216",
    show: false,
    autoHideMenuBar: true,
    icon: path.join(__dirname, "assets/red.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true,
    },
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!isInternal(url)) externalLink(url);
    return { action: "deny" };
  });
  window.webContents.on("will-navigate", (event, url) => {
    if (!isInternal(url)) { event.preventDefault(); externalLink(url); }
  });
  window.once("ready-to-show", () => window.show());
  window.loadURL(WEBSITE).catch(error => {
    console.error("BABAT RED konnte nicht geladen werden:", error.message);
    window.show();
  });

  const editMenu = ["undo", "redo", "cut", "copy", "paste", "selectAll"].map(role => ({ role }));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "Datei", submenu: [{ role: "quit", label: "BABAT RED beenden" }] },
    { label: "Bearbeiten", submenu: editMenu },
    { label: "Ansicht", submenu: [{ role: "reload" }, { role: "togglefullscreen" }] },
  ]));
});
app.on("window-all-closed", () => app.quit());
