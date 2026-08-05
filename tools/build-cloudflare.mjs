import { cp, mkdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { STATISCHE_DATEINAMEN } from "./statische-dateien.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = resolve(repoRoot, "dist");
const expectedOutputDir = resolve(repoRoot, "dist");

if (outputDir !== expectedOutputDir || dirname(outputDir) !== repoRoot) {
  throw new Error(`Refusing to clean unexpected output directory: ${outputDir}`);
}

async function assertFile(path) {
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) {
    throw new Error(`Required build file is missing: ${path}`);
  }
}

async function copyFile(relativePath, targetName = relativePath) {
  const source = resolve(repoRoot, relativePath);
  await assertFile(source);
  await cp(source, resolve(outputDir, targetName));
}

await assertFile(resolve(repoRoot, "react", "index.html"));
await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

await cp(resolve(repoRoot, "react"), resolve(outputDir, "react"), { recursive: true });

await copyFile("manifest.json");
// sw.js ist ein Tombstone: meldet den alten Classic-Worker bei Bestands-
// Nutzern ab. Muss weiter unter /sw.js ausgeliefert werden.
await copyFile("sw.js");
await copyFile("CHANGELOG.md");
await copyFile("_headers");
await copyFile("_redirects");
// Diese Dateien MUESSEN als echte Dateien im Artefakt liegen. Fehlen sie,
// greift die SPA-Auffangregel und liefert HTML unter /robots.txt aus -
// manche Crawler brechen daran hart ab. `copyFile` bricht den Build ab,
// wenn eine Quelldatei fehlt; `check-static-files.mjs` prueft das Ergebnis.
for (const datei of STATISCHE_DATEINAMEN) await copyFile(datei);

await writeFile(
  resolve(outputDir, "index.html"),
  `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="0; url=/react/">
    <title>BABAT RED OS — persoenlicher Organizer, lokal-first</title>
    <meta name="description" content="BABAT RED OS ist ein persoenliches, lokal-first Betriebssystem fuer den Alltag: Kalender, Lernen, Projekte, Finanzen, Gesundheit und Wissen in einer App. Alle Daten bleiben auf dem Geraet.">
    <link rel="canonical" href="/react/">
  </head>
  <body style="font-family:system-ui,sans-serif;line-height:1.6;max-width:70ch;margin:0 auto;padding:24px 20px;">
    <h1>BABAT RED OS</h1>
    <p>Ein persoenliches, lokal-first Betriebssystem fuer den Alltag: Kalender und Aufgaben,
      Schule und Lernen, Wissen und Notizen, Projekte, Finanzen, Gesundheit und Fitness,
      Dokumente und KI-Werkzeuge - alles in einer App.</p>
    <p>Alle persoenlichen Daten bleiben auf dem Geraet des Nutzers (lokaler Browser-Speicher).
      Der Passwort-Tresor ist Ende-zu-Ende-verschluesselt; ein Cloud-Abgleich ist optional.</p>
    <p><a href="/react/">BABAT RED OS starten</a></p>
  </body>
</html>
`,
  "utf8",
);

console.log("Cloudflare Pages artifact ready:");
console.log(`  React app: ${resolve(outputDir, "react", "index.html")}`);
console.log(`  Output: ${outputDir}`);
