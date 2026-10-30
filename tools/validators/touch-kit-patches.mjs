/** Read-only proof of reviewed local patches against the immutable upstream hashes. */
import { lstatSync, readFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const hash = value => createHash("sha256").update(value.replace(/\r\n/g, "\n")).digest("hex");
const validHash = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const safePath = value => typeof value === "string" && value.length > 0
  && !value.includes("\\") && !value.includes(":")
  && value.split("/").every(part => part && part !== "." && part !== "..");

function readRegularFile(root, relative) {
  let current = root;
  const parts = relative.split("/");
  for (const [index, part] of parts.entries()) {
    current = path.join(current, part);
    const entry = lstatSync(current);
    if (entry.isSymbolicLink() || (index < parts.length - 1 ? !entry.isDirectory() : !entry.isFile())) {
      throw new Error(`Kein regulärer Patch-/Snapshot-Pfad: ${relative}`);
    }
  }
  return readFileSync(current, "utf8").replace(/\r\n/g, "\n");
}

/** Reverse exactly one unified diff in memory; no fuzzy matching and no writes. */
export function restoreUpstream(current, patch, file) {
  current = current.replace(/\r\n/g, "\n");
  patch = patch.replace(/\r\n/g, "\n");
  if (!current.endsWith("\n") || !patch.endsWith("\n")) throw new Error("Abschluss-Newline fehlt");
  const lines = current.slice(0, -1).split("\n");
  const delta = patch.slice(0, -1).split("\n");
  if (delta[0] !== `--- a/${file}` || delta[1] !== `+++ b/${file}`) {
    throw new Error("Patch-Header passt nicht zum Vendor-Pfad");
  }
  const original = [];
  let cursor = 0, index = 2, hunks = 0;
  while (index < delta.length) {
    const header = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: .*)?$/.exec(delta[index++]);
    if (!header) throw new Error("Ungültiger Patch-Hunk");
    const [oldStart, oldCount, newStart, newCount] = [
      Number(header[1]), Number(header[2] ?? 1), Number(header[3]), Number(header[4] ?? 1),
    ];
    if (![oldStart, oldCount, newStart, newCount].every(Number.isSafeInteger)) throw new Error("Ungültiger Hunk-Bereich");
    const at = newCount === 0 ? newStart : newStart - 1;
    if (at < cursor || at > lines.length) throw new Error("Patch-Hunk ausserhalb der Datei");
    original.push(...lines.slice(cursor, at));
    cursor = at;
    if (original.length !== (oldCount === 0 ? oldStart : oldStart - 1)) throw new Error("Upstream-Hunk-Position passt nicht");
    let readOld = 0, readNew = 0;
    while (index < delta.length && !delta[index].startsWith("@@ ")) {
      const line = delta[index++], kind = line[0], text = line.slice(1);
      if (kind !== " " && kind !== "+" && kind !== "-") throw new Error("Ungültige Patch-Zeile");
      if (kind !== "-") {
        if (cursor >= lines.length || lines[cursor++] !== text) throw new Error("Patch-Kontext passt nicht");
        readNew++;
      }
      if (kind !== "+") { original.push(text); readOld++; }
    }
    if (readOld !== oldCount || readNew !== newCount) throw new Error("Hunk-Zeilenanzahl passt nicht");
    hunks++;
  }
  if (!hunks) throw new Error("Leerer Patch");
  original.push(...lines.slice(cursor));
  return original.join("\n") + "\n";
}

export function validatePatchSet(root, manifest, patchSet) {
  const problems = [], accepted = new Map();
  if (patchSet === undefined) return { problems, accepted };
  if (patchSet?.schemaVersion !== 1 || patchSet.baseCommit !== manifest.source.commit || !Array.isArray(patchSet.patches)) {
    return { problems: ["Ungültiger Touch-Kit-Patchsatz oder falscher Basiscommit."], accepted };
  }
  const seenFiles = new Set(), seenPatches = new Set();
  for (const item of patchSet.patches) {
    const { file, patch, before, after, patchHash, reason } = item ?? {};
    if (!safePath(file) || !safePath(patch) || !patch.startsWith("tools/vendor-patches/touch-kit/")
      || !patch.endsWith(".patch") || !Object.hasOwn(manifest.files, file)
      || !validHash(before) || before !== manifest.files[file] || !validHash(after) || !validHash(patchHash)
      || typeof reason !== "string" || !reason.trim() || seenFiles.has(file) || seenPatches.has(patch)) {
      problems.push(`Ungültiger oder doppelter Touch-Kit-Patch: ${String(file)}`);
      continue;
    }
    seenFiles.add(file); seenPatches.add(patch);
    try {
      const delta = readRegularFile(root, patch);
      const current = readRegularFile(root, file);
      if (hash(delta) !== patchHash) throw new Error("Patch-Hash weicht ab");
      if (hash(current) !== after) throw new Error("Vendor-Datei weicht vom geprüften Patch-Ergebnis ab");
      if (hash(restoreUpstream(current, delta, file)) !== before) throw new Error("Patch rekonstruiert nicht den gepinnten Upstream");
      accepted.set(file, after);
    } catch (error) {
      problems.push(`Touch-Kit-Patch ${file}: ${error.message}`);
    }
  }
  return { problems, accepted };
}
