# RED MCP Server (M2) — lokal, read-only, kein Netz

Macht das **exportierte RED-Datenpaket** (Einstellungen → „RED-Datenpaket") und/oder
den **Obsidian-Vault-Export** für Claude Code (oder jeden MCP-Client) lesbar — über
**stdio**, ausschließlich **lesend**, **ohne Netzwerk-Port**. Umsetzung von Stufe **M2**
aus `docs/RED_MCP_PLAN.md`.

> ⚠️ **Bewusst nicht ins App-Bundle vendored** (RED-Prinzip „nichts installieren, bevor
> der Auslöser eintritt"). Der Server ist ein separates Opt-in-Werkzeug; das offizielle
> `@modelcontextprotocol/sdk` wird erst hier installiert, wenn du ihn nutzen willst.

## Sicherheit
- **Read-only:** keine Schreib-/Lösch-Tools.
- **Kein Netz:** nur stdio; kein Port, keine ausgehenden Requests.
- **Privat-Blockliste im Reader** (`redVaultReader.mjs`): Dateien/Ordner mit
  `tresor·tagebuch·passwort·intima·secret·key·.env` werden NIE gelesen — zusätzlich zum
  ohnehin schon privaten Export (Tresor/Tagebuch/Keys sind nie im Datenpaket).
- **Kein Pfad-Traversal:** nur Dateien innerhalb des gewählten Ordners.

## Einrichtung
```bash
cd tools/mcp
npm install                 # installiert @modelcontextprotocol/sdk + zod (nur hier)
export RED_VAULT_DIR=/pfad/zum/red-datenpaket   # der beim Export gewählte Ordner
node red-mcp-server.mjs      # startet den stdio-Server
```

In Claude Code als MCP-Server registrieren (Beispiel `.mcp.json`):
```json
{
  "mcpServers": {
    "red-vault": {
      "command": "node",
      "args": ["/ABSOLUTER/PFAD/tools/mcp/red-mcp-server.mjs"],
      "env": { "RED_VAULT_DIR": "/pfad/zum/red-datenpaket" }
    }
  }
}
```

## Tools
| Tool | Zweck |
|------|-------|
| `red_list_dateien` | Alle lesbaren Dateien (JSON-Bereiche + Markdown-Notizen) auflisten |
| `red_read_datei` | Inhalt EINER Datei lesen (z. B. `kalender.json`) |
| `red_suche` | Volltextsuche über alle lesbaren Dateien |

## Test (ohne SDK)
Der reine Reader-Kern ist SDK-frei und eigenständig testbar:
```bash
node redVaultReader.test.mjs
```
