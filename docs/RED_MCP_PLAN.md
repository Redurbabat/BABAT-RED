# RED MCP-Plan — Claude-Zugriff auf RED-Daten (Phase A, Konzept)

> Status: **Plan, noch keine Umsetzung.** Gehört zu `AI_STACK.md` (Eintrag „MCP").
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

### Stufe M0 — sofort möglich, null Aufwand, kein MCP
Claude Code direkt im Vault-Ordner arbeiten lassen (lesen/suchen/verlinken).
**Das deckt den Wissens-Teil bereits ab.** Kein neuer Code.

### Stufe M1 — Daten-Export als Brücke (der eigentliche nächste Schritt)
Die App bekommt (additiv, z. B. in Einstellungen) einen Export „RED-Datenpaket":
ausgewählte, **unverschlüsselte** Bereiche (Kalender, Schule, Gewohnheiten, Ziele …)
als JSON/Markdown in einen lokalen Ordner neben dem Vault.
Claude liest diese Dateien direkt — immer noch kein MCP-Server nötig.
- Auslöser: sobald regelmäßig Fragen an Nicht-Wissens-Daten gestellt werden.
- Aufwand: klein, rein additiv, keine neue Abhängigkeit.

### Stufe M2 — echter lokaler MCP-Server (nur wenn M1 nicht mehr reicht)
Ein kleiner eigener MCP-Server (TypeScript, offizielles SDK
`@modelcontextprotocol/sdk`), der den Export-Ordner als **read-only Tools**
anbietet (`kalender_lesen`, `notizen_suchen`, …). Läuft nur lokal (stdio),
kein Netzwerk-Port.
- Auslöser: strukturierte Abfragen/Suche, die mit reinen Dateien unpraktisch werden,
  oder Anbindung an Claude Desktop.
- Erst hier wird überhaupt etwas installiert (nur das offizielle Anthropic-SDK).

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
