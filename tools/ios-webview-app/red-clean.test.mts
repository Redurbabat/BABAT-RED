import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const root = new URL("./MeineApp/", import.meta.url);
const code = (path: string) => readFileSync(new URL(path, root), "utf8");
const view = code("Files/RedCleanView.swift");
const engine = code("Services/FolderOrganizer.swift");
const categories = code("Services/CleanCategory.swift");
const jev = code("Services/JevFileClassifier.swift");
const shell = code("App/RootView.swift");

test("RED Clean is reachable from the existing native iPhone shell", () => {
  assert.match(shell, /showsRedClean = true/);
  assert.match(shell, /\.sheet\(isPresented: \$showsRedClean\)/);
  assert.match(shell, /RedCleanView\(\)/);
});

test("folder selection and Start tap are required for sorting", () => {
  assert.match(view, /UIDocumentPickerViewController\(forOpeningContentTypes: \[\.folder\], asCopy: false\)/);
  assert.match(view, /try organizer\.selectFolder\(url\)/);
  assert.match(view, /Task \{ await organizer\.sort\(\) \}/);
  assert.match(view, /Task \{ await organizer\.undo\(\) \}/);
  assert.match(engine, /url\.startAccessingSecurityScopedResource\(\)/);
  assert.match(engine, /folderURL\?\.stopAccessingSecurityScopedResource\(\)/);
});

test("sorting moves only regular direct children, not symlinks or folders", () => {
  assert.match(engine, /contentsOfDirectory\(at: directory/);
  assert.match(engine, /isRegularFile == true/);
  assert.match(engine, /isSymbolicLink != true/);
  assert.match(engine, /available\.contains\(file\.id\)/);
  assert.match(engine, /let output = folder\.appendingPathComponent\("RED Sortiert"/);
  assert.match(engine, /NSFileCoordinator\(filePresenter: nil\)/);
  assert.match(engine, /!FileManager\.default\.fileExists\(atPath: destination\.path\)/);
  assert.match(engine, /func undo\(\) async/);
  assert.doesNotMatch(engine, /\.prefix\(500\)/);
  assert.doesNotMatch(engine, /removeItem\s*\(/);
  assert.match(categories, /static func detect/);
});

test("optional Jev call requires explicit tap, never sends contents or embeds a key", () => {
  assert.match(view, /Jev fragen \(Dateinamen senden\)/);
  assert.match(view, /SecureField\("Neuen Jev API-Schluessel/);
  assert.match(engine, /func suggestWithJev\(apiKey: String\)/);
  assert.match(jev, /Filename: \\(fileName\)/);
  assert.match(jev, /URLSession\.shared\.data\(for: request\)/);
  assert.doesNotMatch(jev, /Data\(contentsOf:|readData\(/);
  assert.doesNotMatch([view, engine, jev, shell].join("\n"), /apikey_[a-zA-Z0-9]{20,}/);
});
