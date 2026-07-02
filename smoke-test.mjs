import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
const checks = [];

function check(name, ok, detail = "") {
  checks.push({ name, ok, detail });
  if (!ok) process.exitCode = 1;
}

check("index.html vorhanden", html.includes("<title>BABAT RED</title>"));
check("Manifest eingebunden", html.includes('rel="manifest"'));
check("Service Worker Datei vorhanden", fs.existsSync(new URL("./sw.js", import.meta.url)));
check("Offline-Start vorhanden", html.includes("startOfflineMode()"));
check("Keine sichtbare Mojibake im HTML", !/(Ã|ðŸ|â€|âœ|âš|âŒ|â˜|â–|ï¸)/.test(html));

const scriptPaths = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
check("JavaScript-Dateien im HTML gefunden", scriptPaths.length > 0);

let bundledScriptText = "";
for (const src of scriptPaths) {
  if (/^https?:\/\//.test(src)) continue;
  const fileUrl = new URL(`./${src}`, import.meta.url);
  const code = fs.readFileSync(fileUrl, "utf8");
  bundledScriptText += `\n${code}`;
  try {
    new vm.Script(code, { filename: src });
    check(`Syntax OK: ${src}`, true);
  } catch (error) {
    check(`Syntax OK: ${src}`, false, error.message);
  }
}

check("Service Worker Registrierung vorhanden", bundledScriptText.includes("serviceWorker.register"));

const loadedBefore = (a, b) => scriptPaths.indexOf(a) !== -1 && scriptPaths.indexOf(b) !== -1 && scriptPaths.indexOf(a) < scriptPaths.indexOf(b);
check("Kontakte werden vor misc.js geladen", loadedBefore("js/pages/kontakte.js", "js/misc.js"));

for (const item of checks) {
  console.log(`${item.ok ? "PASS" : "FAIL"}  ${item.name}${item.detail ? ` - ${item.detail}` : ""}`);
}

console.log(`\n${checks.filter((x) => x.ok).length}/${checks.length} Prüfungen bestanden`);
