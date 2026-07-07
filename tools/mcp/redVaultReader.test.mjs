import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listeDateien, leseDatei, sucheVault } from "./redVaultReader.mjs";

/* Eigenständiger Test des SDK-freien Reader-Kerns (RED_MCP_PLAN M2). */
let fehler = 0;
const ok = (b, msg) => { if (!b) { fehler++; console.error("✗ " + msg); } else console.log("✓ " + msg); };

const dir = mkdtempSync(join(tmpdir(), "red-mcp-"));
try {
  writeFileSync(join(dir, "kalender.json"), JSON.stringify({ events: [{ title: "Zahnarzt" }] }));
  writeFileSync(join(dir, "ziele.json"), JSON.stringify([{ txt: "Engineering lernen" }]));
  mkdirSync(join(dir, "10-notizen"));
  writeFileSync(join(dir, "10-notizen", "idee.md"), "# Idee\nEngineering ist wichtig.");
  // Tabu-Dateien, die NIE ausgeliefert werden dürfen:
  writeFileSync(join(dir, "tresor.json"), JSON.stringify({ geheim: "PWD" }));
  writeFileSync(join(dir, "tagebuch.md"), "privat");
  writeFileSync(join(dir, "secrets.env"), "API_KEY=xyz");

  const dateien = listeDateien(dir);
  const pfade = dateien.map((d) => d.pfad).sort();
  ok(pfade.includes("kalender.json"), "kalender.json gelistet");
  ok(pfade.includes("10-notizen/idee.md"), "verschachtelte Notiz gelistet");
  ok(!pfade.some((p) => /tresor|tagebuch|secret|\.env/.test(p)), "Tabu-Dateien NICHT gelistet (" + pfade.join(", ") + ")");

  ok(leseDatei(dir, "kalender.json").includes("Zahnarzt"), "kalender.json lesbar");
  ok(leseDatei(dir, "10-notizen/idee.md").includes("Engineering"), "Notiz lesbar");

  let blocked = false;
  try { leseDatei(dir, "tresor.json"); } catch { blocked = true; }
  ok(blocked, "tresor.json Lesen blockiert");

  let traversal = false;
  try { leseDatei(dir, "../../../etc/passwd"); } catch { traversal = true; }
  ok(traversal, "Pfad-Traversal blockiert");

  const treffer = sucheVault(dir, "engineering");
  ok(treffer.length >= 2, "Suche findet 'engineering' in Ziel + Notiz (" + treffer.length + ")");
  ok(!treffer.some((t) => /tresor|tagebuch|secret/.test(t.datei)), "Suche greift NICHT auf Tabu-Dateien zu");

  console.log(fehler ? `\n${fehler} Fehler` : "\nAlle Reader-Tests grün ✅");
  process.exit(fehler ? 1 : 0);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
