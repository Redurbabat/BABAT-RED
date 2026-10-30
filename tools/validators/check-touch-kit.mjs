#!/usr/bin/env node
/** Read-only integrity check for the pinned UI-Kit snapshot. No repair/update mode. */
import { validatePatchSet } from "./touch-kit-patches.mjs";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PATCHES = new URL("./touch-kit-patches.json", import.meta.url);
const MANIFEST = new URL("./touch-kit-manifest.json", import.meta.url);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const safePath = (value) => typeof value === "string" && value.length > 0
  && !value.includes("\\") && !value.includes(":")
  && value.split("/").every((part) => part !== "" && part !== "." && part !== "..");

// Git may check text out as CRLF on Windows and LF elsewhere. No other whitespace
// is normalised: even a comment, trailing space or final-newline change is detected.
export function textHash(text) {
  return createHash("sha256").update(text.replace(/\r\n/g, "\n"), "utf8").digest("hex");
}

export function validateSnapshot(root, manifest, patchSet) {
  const problems = [];
  if (manifest.schemaVersion !== 1 || manifest.hashAlgorithm !== "sha256-utf8-lf"
    || !/^[a-f0-9]{40}$/.test(manifest.source?.commit ?? "")
    || !Array.isArray(manifest.roots) || !manifest.roots.length
    || !manifest.snapshots || typeof manifest.snapshots !== "object"
    || !manifest.files || typeof manifest.files !== "object") {
    return ["Ungültiges Touch-Kit-Manifest."];
  }
  const expected = Object.keys(manifest.files).sort(compare);
  const snapshots = Object.keys(manifest.snapshots).sort(compare);
  const paths = [...manifest.roots, ...snapshots, ...expected];
  if (!paths.every(safePath) || new Set(manifest.roots).size !== manifest.roots.length) {
    return ["Ungültiger oder doppelter Pfad im Touch-Kit-Manifest."];
  }
  if (!expected.length || expected.some((file) => !/^[a-f0-9]{64}$/.test(manifest.files[file]))) {
    return ["Ungültige oder fehlende SHA-256-Werte im Touch-Kit-Manifest."];
  }
  for (const file of expected) {
    if (!snapshots.includes(file) && !manifest.roots.some((base) => file.startsWith(`${base}/`))) {
      problems.push(`Manifest-Datei liegt ausserhalb des Snapshots: ${file}`);
    }
  }

  const { problems: patchProblems, accepted } = validatePatchSet(root, manifest, patchSet);
  problems.push(...patchProblems);

  const found = new Set();
  function visit(relative, directoryRequired = false) {
    const absolute = path.join(root, ...relative.split("/"));
    let entry;
    try { entry = lstatSync(absolute); }
    catch (error) {
      problems.push(`Pfad nicht lesbar: ${relative} (${error.code ?? "Fehler"})`);
      return;
    }
    if (entry.isSymbolicLink()) {
      problems.push(`Symlinks sind im Snapshot nicht erlaubt: ${relative}`);
    } else if (entry.isDirectory()) {
      for (const name of readdirSync(absolute).sort(compare)) visit(`${relative}/${name}`);
    } else if (entry.isFile() && !directoryRequired) {
      found.add(relative);
    } else {
      problems.push(`Unerwarteter Dateityp: ${relative}`);
    }
  }
  for (const directory of [...manifest.roots].sort(compare)) visit(directory, true);
  for (const file of snapshots) visit(file);

  for (const file of [...found].sort(compare)) {
    if (!Object.hasOwn(manifest.files, file)) {
      problems.push(`Zusätzliche Vendor-Datei: ${file}`);
      continue;
    }
    try {
      if (textHash(readFileSync(path.join(root, ...file.split("/")), "utf8")) !== (accepted.get(file) ?? manifest.files[file])) {
        problems.push(`Geänderte Vendor-Datei: ${file}`);
      }
    } catch (error) {
      problems.push(`Datei nicht lesbar: ${file} (${error.code ?? "Fehler"})`);
    }
  }
  for (const file of expected) {
    if (!found.has(file)) problems.push(`Fehlende Vendor-Datei: ${file}`);
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length > 2) throw new Error("Keine Argumente vorgesehen; dieser Wächter schreibt keine Dateien.");
    const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
    const patchSet = JSON.parse(readFileSync(PATCHES, "utf8"));
    const problems = validateSnapshot(ROOT, manifest, patchSet);
    if (problems.length) {
      console.error("Touch-Kit-Snapshot weicht ab:");
      for (const problem of problems) console.error(`  - ${problem}`);
      console.error("Lokale Änderungen sichern und gegen den gepinnten Upstream prüfen; niemals blind überschreiben.");
      process.exitCode = 1;
    } else {
      console.log(`Touch Kit geprüft: ${Object.keys(manifest.files).length} Dateien, Upstream ${manifest.source.commit}, ${patchSet.patches.length} belegte lokale Patches.`);
    }
  } catch (error) {
    console.error(`Touch-Kit-Prüfung fehlgeschlagen: ${error.message}`);
    process.exitCode = 1;
  }
}
