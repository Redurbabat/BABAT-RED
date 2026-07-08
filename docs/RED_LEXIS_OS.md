# RED Lexis OS — der technische Mitentwickler im Browser

> Nutzer-Vision (`RED REDUR`, „mache alles wirklich"): RED Lexis ist **kein Chatbot**, sondern
> ein **Betriebssystem für Entwicklung, Wissen und Sprache**. Umgesetzt **local-first, browser-only,
> ohne Server** — echte Datei-Arbeit über die **File System Access API** (Chromium/HTTPS): der Nutzer
> gibt EINEN Projektordner frei, RED liest/schreibt darin komplett clientseitig. Nur dieser Ordner
> ist erreichbar. Vor jedem Schreib-/Löschvorgang legt RED automatisch einen Snapshot an (Rollback +
> Papierkorb, IndexedDB). Tresor/Tagebuch/Krypto/`redOs`-Keys bleiben unberührt.

## Die drei Säulen (ein Dach)

RED Lexis OS bündelt drei bestehende Bereiche unter einem Kopf-Navigator (in **RED Code** oben):

| Säule | Bereich | Tab |
|-------|---------|-----|
| 🧰 **Code** | RED Code — Projekt lesen/bearbeiten/verstehen, Developer-KI, Agent | `redcode` (Tools) |
| 🗣 **Sprache** | RED Lexis (Kurmancî/Deutsch, SM-2/FSRS, Rêber) — **unangetastet** | `lexis` (Learning) |
| 🧠 **Wissen** | Brain — Notizen, Graph, MemoryRank, DNA, Twin | `wissen` (Brain) |

Der LEXIS-Sprachkern und der Agent `reber` bleiben **stabil** — RED Code kam additiv dazu.

## RED Code — gebaut (PRs #273–#277)

| Phase | PR | Inhalt |
|-------|----|--------|
| 1 | #273 | FS-Fundament (`FsService`), Projektbaum, Datei lesen, Volltextsuche |
| 2 | #274 | Editor, sichere CRUD, Zeilen-Diff, Versionen + Papierkorb (`BackupService`/`RedCodeOps`) |
| 3 | #275 | Code-Index (`CodeIndexService`): Symbole, Sprachen, Duplikate, verdächtige Exporte, große Dateien |
| 4 | #276 | Developer-KI (`RedCodeAiService` über `kiChat`): erklären/verbessern/refaktor/doku/tests → Diff → Anwenden |
| 5 | #277 | RED Agent (`ScanService`): TODO/FIXME, fehlende Importe, Dateien ohne Test — auf Abruf, mit Bestätigung |
| 6 | (dieser) | RED-Lexis-Dach (Kopf-Navigator) + diese Doku |

## Die 50 Wünsche → Status (✅ erledigt · 🔌 Sidecar · 🔭 Zukunft)

### Dateiverwaltung (1–10)
1. ✅ Projektordner öffnen (File System Access API)
2. ✅ Datei-Baum mit Ordnern (ignoriert `node_modules`/`.git`/`dist`/`react` …)
3. ✅ Datei öffnen & anzeigen (Text/Code)
4. ✅ Datei bearbeiten & speichern (mit Snapshot davor)
5. ✅ Neue Datei anlegen
6. ✅ Datei umbenennen / verschieben
7. ✅ Datei löschen (mit Papierkorb)
8. ✅ Automatische Backups vor jeder Änderung (Versionen, IndexedDB)
9. ✅ Rollback / Version wiederherstellen · Papierkorb wiederherstellen
10. ✅ Änderungsverlauf je Datei (Snapshot-Diff)

### Code verstehen (11–20)
11. ✅ Projektübersicht (Kennzahlen: Dateien/Zeilen/Funktionen/Klassen/Exporte)
12. ✅ Volltextsuche über das ganze Projekt
13. ✅ Symbol-Erkennung (Klassen/Funktionen/Exporte/Importe, heuristisch)
14. ✅ Sprach-Verteilung
15. ✅ Große Dateien finden (Split-Kandidaten)
16. ✅ Duplikate finden (Inhalts-Hash)
17. ✅ Verdächtige (ungenutzte) Exporte (Heuristik, klar gekennzeichnet)
18. ✅ Meistgenutzte Importe
19. 🔭 Echte AST-Analyse / Typ-Graph (aktuell Regex-Heuristik — bewusst, kein Compiler im Browser)
20. 🔭 Call-/Abhängigkeitsgraph als Visualisierung

### Sprachlernen (21–30)
21–30. ✅ **RED Lexis** deckt das ab (Kurmancî + Deutsch, Wortseiten, SM-2, FSRS-Recall, Rêber-Assistent,
Quiz/Memory, Wort-Scanner, Wissenskarte, Universum-Graph). Bündelung über den RED-Lexis-OS-Kopf.
Details: `docs/RED_LEXIS.md`.

### Projektwissen (31–40)
31–40. ✅ **Brain** deckt das ab (Notizen, [[Wikilinks]], Backlinks, Graph, MemoryRank, Knowledge DNA,
Verbindungen, Wissenslücken, Twin). Bündelung über den RED-Lexis-OS-Kopf. Details: `docs/RED_INTELLIGENCE.md`.

### Entwickler-KI (Editor-Erweiterung)
- ✅ Code erklären · verbessern (Diff) · refaktorieren · kommentieren · Tests entwerfen (über `kiChat`,
  Anbieter Claude/OpenAI/Ollama — Nutzer-Key, nur lokal). Ausgabe als Diff, Anwenden mit Backup.
- ✅ Nur Datei-Inhalt wird gesendet — an den vom Nutzer konfigurierten Anbieter. Privates nie.

### RED Agent (41–50)
41. ✅ Projekt-Scan auf Abruf
42. ✅ TODO/FIXME/HACK/XXX/BUG-Marker sammeln
43. ✅ Referenzierte-aber-fehlende Dateien finden (+ „anlegen" mit Bestätigung)
44. ✅ Quelldateien ohne Test finden
45. ✅ Große Dateien / verdächtige Exporte (aus dem Index)
46. ✅ Nichts wird ohne Bestätigung geschrieben
47. 🔭 Auto-Fix ganzer Befund-Listen (heute: Datei anlegen; Rest kuratiert über Developer-KI)
48. 🔭 Priorisierung/Scoring der Befunde
49. 🔭 **Echter Hintergrund-Daemon** — browser-unmöglich, bewusst NICHT vorgetäuscht (tab-gebunden)
50. ✅ Alle Aktionen rückholbar (Snapshot/Papierkorb)

## Bewusst browser-unmöglich → Sidecar / Zukunft (ehrlich)

Diese Wünsche brauchen einen Rechner/Server und laufen NICHT im Browser. RED **dockt an** vom Nutzer
selbst gehostete **Sidecars** an (siehe `docs/research/RED_LAB_tiefenrecherche.md`, Tab **RED Sidecars**)
oder bleiben Zukunft — sie werden nicht vorgetäuscht:

- Tests/Builds ausführen, Linter/Compiler laufen lassen → 🔌 OpenHands / eigener Runner
- `git` commit/push/branch, PRs → 🔌 OpenHands / Coolify
- Pakete installieren → 🔌 Sidecar
- Deploy / Betrieb → 🔌 Coolify
- Echter Dauer-Hintergrund-Daemon, Mehrbenutzer, Desktop/Mobile-App → 🔭 Zukunft

## Sicherheits-Boden (bindend, auch mit `RED REDUR`)

- **Kein Server.** RED betreibt nichts; es liest/schreibt nur den freigegebenen Ordner (FS Access API).
- **Nur dieser Ordner** ist erreichbar — kein Zugriff darüber hinaus.
- **Destruktiv = Bestätigung + Auto-Snapshot** (Rollback/Papierkorb, IndexedDB, rein lokal).
- **Developer-KI** sendet nur den Datei-Inhalt an den vom Nutzer konfigurierten Anbieter.
- **Tresor/Tagebuch/Intima/Krypto/`redOs`-Keys** bleiben unberührt und nie im KI-/Export-Pfad.
