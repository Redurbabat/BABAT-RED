import { access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const viteBinary = resolve(
  repoRoot,
  "app",
  "node_modules",
  ".bin",
  process.platform === "win32" ? "vite.cmd" : "vite",
);

const dependenciesReady = await access(viteBinary)
  .then(() => true)
  .catch(() => false);

if (!dependenciesReady) {
  console.log("Installing locked app dependencies...");
  const result = spawnSync(
    "npm",
    ["ci", "--prefix", "app"],
    {
      cwd: repoRoot,
      stdio: "inherit",
      shell: process.platform === "win32",
    },
  );

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
