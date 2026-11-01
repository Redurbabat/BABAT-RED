import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const root = new URL("./MeineApp/", import.meta.url);
const code = (path: string) => readFileSync(new URL(path, root), "utf8");
const engine = code("Files/RedCleanFolderEngine.swift");
const view = code("Files/RedCleanView.swift");
const shell = code("App/RootView.swift");

test("RED Clean is reachable through the existing native iPhone shell", () => {
  assert.match(shell, /showsRedClean = true/);
  assert.match(shell, /\.sheet\(isPresented: \$showsRedClean\)/);
  assert.match(shell, /RedCleanView\(\)/);
});

test("requires explicitly selecting a folder and pressing Start", () => {
  assert.match(view, /UIDocumentPickerViewController\(forOpeningContentTypes: \[\.folder\], asCopy: false\)/);
  assert.match(view, /Button\(action: startSorting\)/);
  assert.match(view, /guard let folder = selectedFolder, !candidates\.isEmpty, !isBusy/);
  assert.match(view, /startAccessingSecurityScopedResource\(\)/);
  assert.match(view, /stopAccessingSecurityScopedResource\(\)/);
});

test("files stay in the selected root, folders are skipped and collisions get new names", () => {
  assert.match(engine, /source\.deletingLastPathComponent\(\)\.standardizedFileURL == root/);
  assert.match(engine, /info\.isRegularFile == true/);
  assert.match(engine, /info\.isSymbolicLink != true/);
  assert.match(engine, /availableDestination\(for: source, in: targetFolder\)/);
  assert.match(engine, /manager\.fileExists\(atPath: target\.path\)/);
  assert.match(engine, /func undo\(_ moves: \[RedCleanMove\]\)/);
  assert.doesNotMatch(engine, /removeItem\s*\(/);
});

test("no private file contents or embedded API keys are sent to external services", () => {
  const combined = [engine, view, shell].join("\n");
  assert.doesNotMatch(combined, /apikey_[a-zA-Z0-9]+/);
  assert.doesNotMatch(combined, /URLSession|https?:\/\//);
  assert.doesNotMatch(combined, /\.uploadTask|\.dataTask/);
});
