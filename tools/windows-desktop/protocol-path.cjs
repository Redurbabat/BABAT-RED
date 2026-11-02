"use strict";
// Input is a local package directory, not a remote website. The URL can never
// escape it, and paths must be exact. SPA fallback is limited to /react/.
const fs = require("node:fs");
const path = require("node:path");

function resolveWebFile(webRoot, requestUrl) {
  // Reject traversal BEFORE WHATWG URL normalizes /../ and percent-encoded
  // dot segments. Otherwise a malicious request can silently change its path.
  const raw = requestUrl.match(/^red:\/\/desktop(\/[^?#]*)?(?:[?#]|$)/i);
  if (!raw) return null;
  const rawSegments = (raw[1] ?? "/").split("/");
  for (const segment of rawSegments) {
    let decoded;
    try { decoded = decodeURIComponent(segment); } catch { return null; }
    if (decoded === ".." || decoded === "." || decoded.includes("\\") || decoded.includes("/") || decoded.includes("\0")) return null;
  }
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "red:" || url.hostname !== "desktop" || url.username || url.password) return null;
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return null; }
  if (pathname.includes("\\") || pathname.includes("\0")) return null;
  const components = pathname.split("/");
  if (components.some(part => part === ".." || part === ".")) return null;
  const root = path.resolve(webRoot);
  let candidate = path.resolve(root, `.${pathname}`);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) return null;
  try {
    if (fs.statSync(candidate).isDirectory()) candidate = path.join(candidate, "index.html");
    if (fs.statSync(candidate).isFile()) return candidate;
  } catch { /* normal: missing assets are rejected below */ }
  // The React app uses hash routing, but this also allows a deep link.
  if (pathname.startsWith("/react/") && !path.extname(pathname)) {
    const entry = path.join(root, "react", "index.html");
    if (fs.existsSync(entry)) return entry;
  }
  return null;
}
module.exports = { resolveWebFile };
