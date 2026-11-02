"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { resolveWebFile } = require("../protocol-path.cjs");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "red-desktop-test-"));
fs.mkdirSync(path.join(root, "react", "assets"), { recursive: true });
fs.writeFileSync(path.join(root, "react/index.html"), "<!doctype html>");
fs.writeFileSync(path.join(root, "index.html"), "root page");
fs.writeFileSync(path.join(root, "react/assets/a.js"), "// stub");

test("serves the bundled SPA and static assets", () => {
  assert.equal(resolveWebFile(root, "red://desktop/react/"), path.join(root, "react/index.html"));
  assert.equal(resolveWebFile(root, "red://desktop/react/assets/a.js?v=2"), path.join(root, "react/assets/a.js"));
  assert.equal(resolveWebFile(root, "red://desktop/react/kalender"), path.join(root, "react/index.html"));
});
test("blocks network, other hosts and directory traversal", () => {
  for (const url of ["https://example.org/react/", "red://other/react/", "red://desktop/react/%2e%2e/%2e%2e/no", "red://desktop/react/../", "red://desktop/react/%2E%2E/", "red://desktop/react/%5csecret", "red://desktop/react/assets/missing.js"]) {
    assert.equal(resolveWebFile(root, url), null, url);
  }
});
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
