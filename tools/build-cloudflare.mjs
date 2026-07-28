import { cp, mkdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
await cp(resolve(repoRoot, "js"), resolve(outputDir, "js"), { recursive: true });

await copyFile("index.html", "classic.html");
await copyFile("style.css");
await copyFile("manifest.json");
await copyFile("sw.js");
await copyFile("CHANGELOG.md");
await copyFile("_headers");
await copyFile("_redirects");

await writeFile(
  resolve(outputDir, "index.html"),
  `<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="0; url=/react/">
    <title>BABAT RED</title>
    <link rel="canonical" href="/react/">
  </head>
  <body>
    <p><a href="/react/">BABAT RED starten</a></p>
  </body>
</html>
`,
  "utf8",
);

console.log("Cloudflare Pages artifact ready:");
console.log(`  React app: ${resolve(outputDir, "react", "index.html")}`);
console.log(`  Classic fallback: ${resolve(outputDir, "classic.html")}`);
console.log(`  Output: ${outputDir}`);
