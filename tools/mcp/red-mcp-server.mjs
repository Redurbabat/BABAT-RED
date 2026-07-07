#!/usr/bin/env node
/* ============================================================
 * 🔌 RED MCP Server — lokaler, READ-ONLY stdio-MCP-Server (RED_MCP_PLAN M2).
 * Macht das exportierte RED-Datenpaket / den Obsidian-Vault für Claude Code
 * (oder jeden MCP-Client) lesbar. KEIN Netzwerk-Port (nur stdio), KEIN Schreiben,
 * Privat-Blockliste (Tresor/Tagebuch/Intima/Keys) im Reader.
 *
 * Nutzt AUSSCHLIESSLICH das offizielle @modelcontextprotocol/sdk — bewusst NICHT
 * ins App-Bundle vendored (RED-Prinzip „nichts installieren, bevor der Auslöser
 * eintritt"). Einrichtung: siehe tools/mcp/README.md.
 *
 * Start:  RED_VAULT_DIR=/pfad/zum/datenpaket node tools/mcp/red-mcp-server.mjs
 * ============================================================ */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { listeDateien, leseDatei, sucheVault } from "./redVaultReader.mjs";

const DIR = process.env.RED_VAULT_DIR;
if (!DIR) {
  process.stderr.write("RED MCP: bitte RED_VAULT_DIR auf den Datenpaket-/Vault-Ordner setzen.\n");
  process.exit(1);
}

const server = new McpServer({ name: "red-vault", version: "1.0.0" });

server.tool(
  "red_list_dateien",
  "Listet alle lesbaren Dateien (JSON-Bereiche + Markdown-Notizen) im RED-Ordner. Read-only.",
  {},
  async () => ({ content: [{ type: "text", text: JSON.stringify(listeDateien(DIR), null, 2) }] }),
);

server.tool(
  "red_read_datei",
  "Liest den Inhalt EINER Datei aus dem RED-Ordner (relativer Pfad wie kalender.json oder 10-notizen/idee.md). Read-only.",
  { pfad: z.string().describe("relativer Pfad aus red_list_dateien") },
  async ({ pfad }) => {
    try {
      return { content: [{ type: "text", text: leseDatei(DIR, pfad) }] };
    } catch (e) {
      return { content: [{ type: "text", text: "Fehler: " + (e?.message || String(e)) }], isError: true };
    }
  },
);

server.tool(
  "red_suche",
  "Volltextsuche über alle lesbaren RED-Dateien (case-insensitive). Read-only.",
  { query: z.string().describe("Suchbegriff") },
  async ({ query }) => ({ content: [{ type: "text", text: JSON.stringify(sucheVault(DIR, query), null, 2) }] }),
);

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write(`RED MCP: bereit (read-only) auf ${DIR}\n`);
