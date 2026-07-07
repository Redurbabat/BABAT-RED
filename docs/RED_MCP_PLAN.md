# RED MCP-Plan — Claude-Zugriff auf RED-Daten (Phase A, Konzept)

> Status: **M0 aktiv, M1 umgesetzt (2026-07-04), M2 umgesetzt (2026-07-07, `tools/mcp/`, opt-in).** Gehört zu `AI_STACK.md` (Eintrag „MCP").
> Prinzip bleibt: nichts installieren, bevor der Auslöser eintritt. Dieses Dokument
> definiert den Auslöser, die Architektur und die Sicherheitsregeln, damit die
> Umsetzung später klein und sauber wird.

## 1. Ziel

Claude (Claude Code im Terminal, später evtl. Claude Desktop) soll auf ausgewählte
BABAT-RED-Daten zugreifen können — z. B. „Was steht diese Woche im Kalender?",
„Fasse meine Schulnoten zusammen", „Welche Notizen habe ich zu Thema X?" —
**ohne** dass Daten die Maschine verlassen und **ohne** die App zu verändern.

## 2. Ausgangslage (was wir schon haben)

- Alle Daten liegen lokal-first in `localStorage` (`meinOrganizer_v4`) im Browser.
- Das Wissens-Modul exportiert bereits einen **Obsidian-Vault als Markdown-Ordner**
  auf den Laptop (Stufe 1+2, `docs/RED_VAULT_MANAGER.md`).
- Claude Code kann lokale Dateien lesen — der Vault ist also **heute schon** für
  Claude zugänglich, ganz ohne MCP.

## 3. Architektur-Entscheidung: 3 Stufen statt Big Bang

### Stufe M0 — ✅ AKTIV (null Aufwand, kein MCP)
Claude Code direkt im Vault-Ordner arbeiten lassen (lesen/suchen/verlinken).
**So geht's:** Im Wissens-Space einmal `📁 Ordner-Sync` einrichten (Chrome/Edge),
dann ein Terminal in diesem Ordner öffnen und `claude` starten — Claude kann
alle Notizen lesen, durchsuchen und auf Wunsch gemäß `docs/RED_VAULT_MANAGER.md`
verlinken/aufräumen.

### Stufe M1 — ✅ UMGESETZT (2026-07-04): „RED-Datenpaket" in den Einstellungen
Einstellungen → **🤖 RED-Datenpaket**: exportiert Kalender, Schule (Fächer,
Stundenplan, Hausaufgaben, Prüfungen), Aufgaben, Gewohnheiten, Ziele, Bücher,
Einkaufsliste, Rezepte, Kontakte, Erinnerungen, Lernkarten, Sprachen, Arbeit
und Auto (+ optional per Checkbox: Finanzen, Gesundheit) als lesbare
JSON-Dateien in einen lokalen Ordner (File System Access API, Ordner wird
gemerkt; Fallback für andere Browser: Download als eine JSON-Datei). Ein
`README.md` im Paket erklärt Claude den Inhalt.
**Nie enthalten:** Passwort-Tresor, Tagebuch, Einstellungen/Sync-Zugangsdaten,
API-Keys (`redOs`). Code: `app/src/features/einstellungen/services/DatenpaketExport.ts`
+ `components/DatenpaketExport.tsx`.
**Nutzung:** Ordner z. B. neben dem Obsidian-Vault anlegen („RED-Datenpaket"),
nach Datenänderungen erneut exportieren, dann Claude Code im Ordner fragen.

### Stufe M2 — echter lokaler MCP-Server ✅ UMGESETZT (`tools/mcp/`, opt-in)
Umsetzung des RED-Max-Report-Bausteins „MCP Server + TS SDK". Ein kleiner eigener
MCP-Server (offizielles SDK `@modelcontextprotocol/sdk`), der den Export-Ordner als
**read-only Tools** anbietet: `red_list_dateien`, `red_read_datei`, `red_suche`.
Läuft nur lokal (**stdio, kein Netzwerk-Port**).
- **Dateien:** `tools/mcp/redVaultReader.mjs` (SDK-freier, eigenständig getesteter
  Kern mit Privat-Blockliste + Traversal-Schutz), `tools/mcp/red-mcp-server.mjs`
  (dünner SDK-Wrapper), `tools/mcp/README.md` (Einrichtung), `redVaultReader.test.mjs`.
- **Opt-in, nicht vendored:** das SDK wird erst per `npm install` in `tools/mcp/`
  geholt, wenn der Nutzer den Server nutzen will (RED-Prinzip „nichts auf Vorrat").
- Blockliste: `tresor·tagebuch·passwort·intima·secret·key·.env` werden NIE gelesen.

## 4. Sicherheitsregeln (nicht verhandelbar)

1. **Read-only zuerst.** Schreibzugriff auf RED-Daten durch MCP frühestens nach
   eigener Entscheidung mit ≥2 Alternativen (CLAUDE.md-Regel).
2. **Tresor bleibt tabu.** Passwörter/Tresor-Inhalte werden NIE exportiert oder
   über MCP angeboten. Der Export enthält nur unverschlüsselte Bereiche.
3. **Kein Netzwerk.** M2 läuft ausschließlich über stdio lokal; kein HTTP-Port,
   kein Cloud-Relay.
4. **Nur offizielles SDK.** Keine Community-MCP-Server für RED-Daten; fremde
   Server (GitHub, Filesystem …) nur nach Einzelprüfung gemäß `AI_STACK.md`.
5. **Export ist opt-in** und der Ordner liegt außerhalb des Repos (keine privaten
   Daten in Git).

## 5. Empfehlung

**M0 heute nutzen, M1 als nächsten kleinen App-Baustein einplanen, M2 erst bei
echtem Bedarf.** So bekommt Claude Schritt für Schritt Zugriff, ohne dass ein
einziges fremdes Paket installiert werden muss, bevor es sich lohnt.
