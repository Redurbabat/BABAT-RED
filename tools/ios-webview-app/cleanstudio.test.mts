import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = new URL('MeineApp/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, base), 'utf8');
const root = read('App/RootView.swift');
const ui = read('Views/CleanStudioView.swift');
const engine = read('Services/FolderOrganizer.swift');
const jev = read('Services/JevFileClassifier.swift');
const category = read('Services/CleanCategory.swift');

test('Native iPhone-Schaltfläche öffnet Clean Studio', () => {
  assert.match(root, /showCleanStudio = true/);
  assert.match(root, /\.sheet\(isPresented: \$showCleanStudio\)/);
  assert.match(root, /CleanStudioView\(\)/);
});

test('Ordnerfreigabe und Nutzer-Start sind Pflicht', () => {
  assert.match(ui, /\.fileImporter\(/);
  assert.match(ui, /allowedContentTypes: \[\.folder\]/);
  assert.match(ui, /organizer\.selectFolder\(selected\)/);
  assert.match(ui, /Task \{ await organizer\.sort\(\) \}/);
  assert.match(engine, /guard !busy, let folderURL, !files\.isEmpty/);
  assert.match(engine, /startAccessingSecurityScopedResource/);
  assert.match(engine, /stopAccessingSecurityScopedResource/);
});

test('Kein Löschen, Überschreiben oder rekursives Scannen', () => {
  assert.match(engine, /\.isRegularFileKey/);
  assert.match(engine, /\.isSymbolicLinkKey/);
  assert.match(engine, /\.skipsHiddenFiles/);
  assert.doesNotMatch(engine, /\.prefix\(500\)/);
  assert.match(engine, /fileExists\(atPath: destination\.path\)/);
  assert.match(engine, /createDirectory\(/);
  assert.match(engine, /moveItem\(/);
  assert.doesNotMatch(engine, /removeItem\(|trashItem\(/);
  assert.match(engine, /performUndo/);
  assert.match(category, /case "pdf": return "PDF"/);
});

test('Jev ist optional und überträgt erst nach Nutzeraktion Dateinamen', () => {
  assert.match(ui, /SecureField\(/);
  assert.match(ui, /Jev-Vorschläge holen/);
  assert.match(engine, /\.prefix\(10\)/);
  assert.match(jev, /api\.typesafe\.ai\/v1\/systemone/);
  assert.match(jev, /"state": "Filename:/);
  assert.doesNotMatch(jev, /UserDefaults|Keychain|write\(to:|print\(|apikey_[0-9a-z]+/i);
  assert.doesNotMatch(ui, /apikey_[0-9a-z]+/i);
});
