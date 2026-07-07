import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, extname, basename } from "node:path";

/* ============================================================
 * 🔌 RED Vault Reader — der reine, SDK-freie Kern des lokalen MCP-Servers
 * (RED_MCP_PLAN Stufe M2). Liest READ-ONLY das RED-Datenpaket (JSON-Bereiche)
 * und/oder einen exportierten Obsidian-Vault (Markdown) aus EINEM lokalen Ordner.
 * Kein Netz, kein Schreiben. Privat-Blockliste als Verteidigung in der Tiefe —
 * selbst wenn eine Tabu-Datei im Ordner läge, wird sie nie ausgeliefert.
 * Diese Datei ist bewusst abhängigkeitsfrei und eigenständig testbar.
 * ============================================================ */

// Dateien/Bereiche, die NIE gelesen werden (auch wenn sie im Ordner lägen).
const TABU = /(tresor|tagebuch|passwort|password|intima|secret|api[_-]?key|\.key$|\.env)/i;
const ERLAUBT_EXT = new Set([".json", ".md", ".markdown", ".txt", ".csv"]);

function istErlaubt(name) {
  if (TABU.test(name)) return false;
  return ERLAUBT_EXT.has(extname(name).toLowerCase());
}

/** Alle lesbaren Dateien im Ordner (rekursiv, ohne Tabu). */
export function listeDateien(dir, unterordner = "", tiefe = 0) {
  if (tiefe > 6) return [];
  const basis = resolve(dir, unterordner);
  let eintraege;
  try { eintraege = readdirSync(basis, { withFileTypes: true }); } catch { return []; }
  const out = [];
  for (const e of eintraege) {
    if (e.name.startsWith(".")) continue;
    const rel = unterordner ? join(unterordner, e.name) : e.name;
    if (e.isDirectory()) {
      if (TABU.test(e.name)) continue;
      out.push(...listeDateien(dir, rel, tiefe + 1));
    } else if (istErlaubt(e.name)) {
      let groesse = 0;
      try { groesse = statSync(resolve(dir, rel)).size; } catch { /* egal */ }
      out.push({ pfad: rel.replaceAll("\\", "/"), typ: extname(e.name).slice(1) || "?", groesse });
    }
  }
  return out;
}

/** Prüft, dass `pfad` innerhalb von `dir` liegt und erlaubt ist (kein Traversal). */
function sichererPfad(dir, pfad) {
  const wurzel = resolve(dir);
  const ziel = resolve(wurzel, pfad);
  if (ziel !== wurzel && !ziel.startsWith(wurzel + "/") && !ziel.startsWith(wurzel + "\\")) {
    throw new Error("Pfad ausserhalb des Ordners abgelehnt.");
  }
  if (!istErlaubt(basename(ziel))) throw new Error("Datei nicht lesbar (Typ/Tabu).");
  return ziel;
}

/** Inhalt EINER Datei lesen (read-only, Grösse gedeckelt). */
export function leseDatei(dir, pfad, maxBytes = 400_000) {
  const ziel = sichererPfad(dir, pfad);
  const roh = readFileSync(ziel, "utf8");
  return roh.length > maxBytes ? roh.slice(0, maxBytes) + "\n… [gekürzt]" : roh;
}

/** Volltextsuche über alle lesbaren Dateien (case-insensitive), gedeckelt. */
export function sucheVault(dir, query, limit = 40) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  const treffer = [];
  for (const d of listeDateien(dir)) {
    let inhalt;
    try { inhalt = leseDatei(dir, d.pfad); } catch { continue; }
    const zeilen = inhalt.split(/\r?\n/);
    for (let i = 0; i < zeilen.length; i++) {
      if (zeilen[i].toLowerCase().includes(q)) {
        treffer.push({ datei: d.pfad, zeile: i + 1, text: zeilen[i].trim().slice(0, 200) });
        if (treffer.length >= limit) return treffer;
      }
    }
  }
  return treffer;
}
