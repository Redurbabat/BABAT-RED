"use strict";
const { contextBridge } = require("electron");
// Minimal read-only bridge, no arbitrary IPC or filesystem access.
contextBridge.exposeInMainWorld("babatDesktop", Object.freeze({
  platform: "windows",
  nativeShell: true,
}));
