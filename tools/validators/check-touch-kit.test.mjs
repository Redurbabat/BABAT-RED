import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { validateSnapshot, textHash } from "./check-touch-kit.mjs";

const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "red-touch-proof-")); roots.push(root);
  const file = "vendor/example.ts", patch = "tools/vendor-patches/touch-kit/example.patch";
  const original = "export const first = 1;\nexport const second = 2;\n";
  const edited = "export const first = 1;\nexport const second = 3;\n";
  const delta = `--- a/${file}\n+++ b/${file}\n@@ -1,2 +1,2 @@\n export const first = 1;\n-export const second = 2;\n+export const second = 3;\n`;
  const put = (name, text) => { mkdirSync(dirname(join(root, name)), { recursive: true }); writeFileSync(join(root, name), text); };
  put(file, edited); put(patch, delta);
  const manifest = { schemaVersion: 1, source: { commit: "a".repeat(40) }, hashAlgorithm: "sha256-utf8-lf", roots: ["vendor"], snapshots: {}, files: { [file]: textHash(original) } };
  const item = { file, patch, before: textHash(original), after: textHash(edited), patchHash: textHash(delta), reason: "Reviewed correction" };
  const patches = { schemaVersion: 1, baseCommit: manifest.source.commit, patches: [item] };
  return { root, file, patch, original, edited, delta, put, manifest, item, patches, check: () => validateSnapshot(root, manifest, patches) };
}

test("accepts exactly the reviewed patch and never writes files", () => {
  const f = fixture();
  assert.deepEqual(f.check(), []);
  assert.equal(readFileSync(join(f.root, f.file), "utf8"), f.edited);
  assert.equal(readFileSync(join(f.root, f.patch), "utf8"), f.delta);
});
test("the original mode still rejects every changed vendor file", () => {
  const f = fixture();
  assert.match(validateSnapshot(f.root, f.manifest).join("\n"), /Geänderte Vendor-Datei/);
  f.put(f.file, f.original);
  assert.deepEqual(validateSnapshot(f.root, f.manifest), []);
});
test("rejects a runtime change even when its after hash is changed", () => {
  const f = fixture();
  f.put(f.file, f.edited.replace("3", "4")); f.item.after = textHash(f.edited.replace("3", "4"));
  assert.match(f.check().join("\n"), /Patch-Kontext passt nicht/);
});
test("cannot bless a changed base by updating the patch and output hashes", () => {
  const f = fixture();
  f.put(f.patch, f.delta.replace("second = 2", "second = 9"));
  f.item.patchHash = textHash(f.delta.replace("second = 2", "second = 9"));
  assert.match(f.check().join("\n"), /rekonstruiert nicht den gepinnten Upstream/);
});
test("detects a changed patch hash and a mismatched patch target", () => {
  const f = fixture();
  f.put(f.patch, f.delta.replace("example.ts", "other.ts"));
  assert.match(f.check().join("\n"), /Patch-Hash weicht ab/);
  f.item.patchHash = textHash(f.delta.replace("example.ts", "other.ts"));
  assert.match(f.check().join("\n"), /Patch-Header/);
});
test("requires the pinned upstream commit and rejects duplicate entries", () => {
  const f = fixture(); f.patches.baseCommit = "b".repeat(40);
  assert.match(f.check().join("\n"), /Basiscommit/);
  f.patches.baseCommit = f.manifest.source.commit; f.patches.patches.push({ ...f.item });
  assert.match(f.check().join("\n"), /doppelter Touch-Kit-Patch/);
});
test("rejects traversal and symlinked patch directories", () => {
  const f = fixture(); f.item.patch = "tools/vendor-patches/touch-kit/../../../escape.patch";
  assert.match(f.check().join("\n"), /Ungültiger/);
  f.item.patch = f.patch;
  const directory = join(f.root, "tools/vendor-patches/touch-kit");
  const target = join(f.root, "saved-patches"); mkdirSync(target);
  writeFileSync(join(target, "example.patch"), f.delta);
  rmSync(directory, { recursive: true }); symlinkSync(target, directory, process.platform === "win32" ? "junction" : "dir");
  assert.match(f.check().join("\n"), /Kein regulärer/);
});
test("keeps detecting new and missing files in the vendor snapshot", () => {
  const f = fixture(); f.put("vendor/unreviewed.ts", "extra\n");
  assert.match(f.check().join("\n"), /Zusätzliche Vendor-Datei/);
  rmSync(join(f.root, f.file));
  assert.match(f.check().join("\n"), /Fehlende Vendor-Datei/);
});
test("normalizes CRLF without relaxing any other text changes", () => {
  const f = fixture(); f.put(f.file, f.edited.replaceAll("\n", "\r\n")); f.put(f.patch, f.delta.replaceAll("\n", "\r\n"));
  assert.deepEqual(f.check(), []);
  f.put(f.file, f.edited.replace("= 3", "=  3"));
  assert.ok(f.check().length);
});
test("validates hunk line counts, not only the final hashes", () => {
  const f = fixture(); const wrong = f.delta.replace("@@ -1,2 +1,2 @@", "@@ -1,3 +1,2 @@");
  f.put(f.patch, wrong); f.item.patchHash = textHash(wrong);
  assert.match(f.check().join("\n"), /Hunk-Zeilenanzahl/);
});
