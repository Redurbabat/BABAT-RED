# MCP_SERVERS — Kostenlose MCP-Server (Vorlagen)

> MCP-Server erweitern Claude Code um Werkzeuge. Hier **nur kostenlose**.
> Diese Datei ist eine **Vorlage** — es wird NICHTS automatisch aktiviert
> (keine ungewollten Prozesse, keine Keys im Repo). Zum Aktivieren die
> gewünschten Einträge in eine `.mcp.json` im Repo-Root kopieren.

## Bereits aktiv in dieser Umgebung
- **GitHub MCP** — PRs, Commits, Checks (bereits verbunden, kostenlos). ⭐⭐⭐⭐⭐

## Empfohlen (kostenlos, lokal)
```jsonc
{
  "mcpServers": {
    // Gedächtnis-Graph, rein lokal, kein Key nötig
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    // Dateizugriff im Projekt (Read/Write), lokal
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "."]
    }
  }
}
```
Bewertung: `memory` ⭐⭐⭐ Experimentell · `filesystem` ⭐⭐⭐⭐ Optional
(Claude Code kann Dateien ohnehin lesen/schreiben — nur bei Bedarf.)

## Bewusst NICHT aufgenommen (kostenpflichtig / Key nötig)
- ❌ Firecrawl (Web-Scraping) — API-Key kostenpflichtig.
- ❌ Jira — kommerzielles Konto.
- ❌ Supabase-MCP — nur sinnvoll mit Projekt-Keys; Cloud-Backup läuft bereits ohne.
