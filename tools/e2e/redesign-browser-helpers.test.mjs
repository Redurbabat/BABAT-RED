import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveAuditPath, starteReactServer } from "./redesign-browser-helpers.mjs";

function readFromServer(base, rawPath) {
  const origin = new URL(base);
  return new Promise((resolve, reject) => {
    get({ hostname: origin.hostname, port: origin.port, path: rawPath }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { body += chunk; });
      response.on("end", () => resolve({ status: response.statusCode, body }));
      response.on("error", reject);
    }).on("error", reject);
  });
}

test("Audit server path resolution stays inside the provided build root", () => {
  const root = join(tmpdir(), "red-morph-audit-server");
  assert.equal(resolveAuditPath(root, "/react/"), join(root, "react", "index.html"));
  assert.equal(resolveAuditPath(root, "/react/index.html?debug=1"), join(root, "react", "index.html"));
  assert.equal(resolveAuditPath(root, "/favicon.svg"), join(root, "favicon.svg"));
  assert.equal(resolveAuditPath(root, "/react/%2e%2e/%2e%2e/private.txt"), null);
  assert.equal(resolveAuditPath(root, "/../private.txt"), null);
  assert.equal(resolveAuditPath(root, "/react/..%5cprivate.txt"), null);
  assert.equal(resolveAuditPath(root, "/%E0%A4%A"), null);
  assert.equal(resolveAuditPath(root, "/react/%00/file"), null);
});

test("Audit HTTP server serves React build assets but rejects path escapes and invalid encodings", async () => {
  const directory = mkdtempSync(join(tmpdir(), "red-morph-http-"));
  const root = join(directory, "public");
  mkdirSync(join(root, "react"), { recursive: true });
  writeFileSync(join(root, "react", "index.html"), "AUDIT INDEX", "utf8");
  writeFileSync(join(root, "favicon.svg"), "<svg/>", "utf8");
  writeFileSync(join(directory, "private.txt"), "SECRET OUTSIDE ROOT", "utf8");
  mkdirSync(join(root, "assets"));
  writeFileSync(join(root, "assets", "safe.txt"), "INSIDE ROOT", "utf8");
  // A symlink can evade a lexical ../ check while readFileSync follows it.
  const linkType = process.platform === "win32" ? "junction" : "dir";
  symlinkSync(directory, join(root, "react", "outside-link"), linkType);
  symlinkSync(join(root, "assets"), join(root, "react", "inside-link"), linkType);

  let server;
  try {
    const started = await starteReactServer(root);
    server = started.server;

    const home = await readFromServer(started.base, "/react/");
    assert.equal(home.status, 200);
    assert.equal(home.body, "AUDIT INDEX");

    const icon = await readFromServer(started.base, "/favicon.svg");
    assert.equal(icon.status, 200);
    assert.equal(icon.body, "<svg/>");

    const traversal = await readFromServer(started.base, "/react/%2e%2e/%2e%2e/private.txt");
    assert.equal(traversal.status, 400);
    assert.doesNotMatch(traversal.body, /SECRET OUTSIDE ROOT/);

    const outsideSymlink = await readFromServer(started.base, "/react/outside-link/private.txt");
    assert.equal(outsideSymlink.status, 400);
    assert.doesNotMatch(outsideSymlink.body, /SECRET OUTSIDE ROOT/);

    const insideSymlink = await readFromServer(started.base, "/react/inside-link/safe.txt");
    assert.equal(insideSymlink.status, 200);
    assert.equal(insideSymlink.body, "INSIDE ROOT");

    const malformed = await readFromServer(started.base, "/%E0%A4%A");
    assert.equal(malformed.status, 400);

    // An invalid request must not crash the local server.
    const afterInvalid = await readFromServer(started.base, "/react/");
    assert.equal(afterInvalid.status, 200);
    assert.equal(afterInvalid.body, "AUDIT INDEX");

    const missing = await readFromServer(started.base, "/react/does-not-exist.js");
    assert.equal(missing.status, 404);
  } finally {
    if (server) {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
    rmSync(directory, { recursive: true, force: true });
  }
});
