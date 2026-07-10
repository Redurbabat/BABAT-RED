# Scout-Dossier: Brain, Notizen & Wissen (S-063…S-088)

> Ist-Stand: eigener Markdown-Renderer mit [[Wikilinks]] (`Markdown.tsx`),
> Frontmatter-Helfer (`setzeFrontmatterFeld`), Backlinks/Tags/PARA/Graph,
> Notiz-Versionen (localStorage), BM25 (`textRelevanz.ts`), Obsidian-Vault-Sync
> (`VaultOrdnerSync`), Intelligence-Suite (MemoryRank/DNA/…) rein deterministisch.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-063 | unified (remark/rehype-Kern) | 11.0.5 | 2024-06 | MIT | 👁 das Fundament unter react-markdown; nur relevant, WENN der Renderer-Wechsel (kandidaten.md §6) je kommt — dann [[Wikilinks]] als eigenes remark-Plugin |
| S-064 | remark-gfm | 4.0.1 | 2025-02 | MIT | 👁 Tabellen/Task-Listen/Streichung — der konkrete Feature-Gewinn eines Renderer-Wechsels; als Anforderungs-Notiz festgehalten |
| S-065 | rehype-sanitize | 6.0.0 | 2023-11 | MIT | 👁 Sanitizer INNERHALB der unified-Kette; solange der Eigenbau-Renderer bleibt, ist DOMPurify (TOP 5) der richtige Schnitt |
| S-066 | **turndown** | 7.2.4 | 2026-04 | MIT | ⭐ HTML→Markdown: genau die fehlende Brücke für RED Research (Crawl4AI liefert teils HTML) und „Aus Zwischenablage einfügen" — Webseiten-Kopien würden als sauberes Markdown in Notizen landen |
| S-067 | gray-matter | 4.0.3 | 2023-07 | MIT | ❌ Frontmatter-Parsing existiert im Eigenbau und deckt den Bedarf (status/Felder) — kein Wechselgrund |
| S-068 | @tiptap/core (WYSIWYG) | 3.27.3 | 2026-07 | MIT | 👁 sehr aktiv, ABER: WYSIWYG wäre ein Architektur-Entscheid gegen „Markdown ist die Wahrheit" (Obsidian-Kompatibilität!). Nicht nebenbei — nur als bewusste Grundsatz-Entscheidung |
| S-069 | codemirror 6 | 6.0.2 | 2026-02 | MIT | 👁 der Mittelweg: Textarea bleibt Markdown, bekommt aber Syntax-Färbung/Zeilen für RED Code UND Notizen. Solide, modular — Aufwand M, Nutzen 3 (v. a. RED Code-Editor!) |
| S-070 | @uiw/react-md-editor | 4.1.1 | 2026-05 | MIT | ❌ Fertig-Editor bringt eigenes Look&Feel mit — kollidiert mit Wow-Design; lieber S-069 gezielt |
| S-071 | **mermaid** | 11.16.0 | 2026-06 | MIT | ⭐ Diagramme aus Textblöcken (\`\`\`mermaid) in Notizen: Flussdiagramme für Elektro-Schaltpläne-Skizzen, Projekt-Abläufe. GROSS (~2 MB min) → nur als lazy-Chunk, gerendert erst wenn ein mermaid-Block vorkommt |
| S-072 | **katex** | 0.17.0 | 2026-05 | MIT | ⭐ Formelsatz ($U = R \cdot I$): für den Elektriker-Lernbereich + Schule ein ECHTER Inhalts-Gewinn. Schneller als MathJax, lazy ladbar, Fonts als Assets |
| S-073 | shiki | 4.3.1 | 2026-07 | MIT | 👁 bester Syntax-Highlighter (TextMate-Grammatiken), aber schwer; für Code-Blöcke in Notizen reicht ggf. S-074 |
| S-074 | lowlight (highlight.js) | 3.3.0 | 2024-12 | MIT | 👁 leichtere Alternative zu shiki für Code-Blöcke; Entscheid erst, wenn Code-Blöcke in Notizen wirklich Kernnutzung sind |
| S-075 | yjs (CRDT) | 13.6.31 | 2026-05 | MIT | 👁 DER Baustein für konfliktfreies Multi-Gerät-Sync der Notizen (statt Last-Write-Wins im Cloud-Backup). Groß gedacht: Local-First-konform! Aber ein Architektur-Projekt, kein Nebenbei-Einbau |
| S-076 | fuzzysort | 3.1.0 | 2024-10 | MIT | ❌ Tag-/Wikilink-Autocomplete kann MiniSearch (TOP 5) mit `prefix:true` gleich mit — keine Zweit-Bibliothek |
| S-077 | compromise (NLP) | 14.15.1 | 2026-05 | MIT | ❌ Englisch-zentriert — für DE/KU-Notizen praktisch nutzlos; die deterministischen Signalwort-Analysen (Widersprüche/Muster) bleiben der ehrliche Weg |
| S-078 | wink-nlp | 2.4.0 | 2025-06 | MIT | ❌ gleiches Problem: EN-Modelle; DE-Support unzureichend |
| S-079 | stopword | 3.1.5 | 2025-06 | MIT | 👁 gepflegte DE/KU(?)-Stoppwortlisten; der WortScanner hat eine eigene DE-Liste — abgleichen statt ersetzen (Datenübernahme, MIT-sauber) |
| S-080 | **chrono-node** | 2.9.1 | 2026-05 | MIT | ⭐ natürliche Datums-Erkennung („übermorgen 14:00", „nächsten Freitag"): Quick-Add für Termine/Erinnerungen im schnell-Widget. ⚠️ DE-Locale vorhanden, aber schwächer als EN → vor Einbau mit 20 deutschen Beispielen testen |
| S-081 | @excalidraw/excalidraw | 0.18.1 | 2026-07 | MIT | 👁 komplettes Whiteboard als React-Komponente (MIT!): Skizzen/Schaltbilder direkt in RED. Groß (~1 MB+), aber sauber lazy-ladbar als eigenes Modul `brain/skizzen`. Ernsthafter Kandidat, sobald Zeichnen gewünscht ist |
| S-082 | html2canvas | 1.4.1 | 2025-11 | MIT | 👁 Dashboard/Notiz als Bild teilen; fertig-stabil, aber Nutzen 2 — Web Share API (S-146) zuerst |

**Prozess-/Wissens-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-083 | Wikilink-Autocomplete | `[[`-Tippen → Vorschlagsliste aus Notiz-Titeln: mit MiniSearch-Prefix-Index lösbar, KEIN Zusatzpaket — als Feature-Vorschlag an Team Core |
| S-084 | JSON-Canvas-Format | Obsidians Canvas-Dateiformat ist als offene MIT-Spec publiziert (jsoncanvas.org) — falls S-081 kommt: dieses Format als Speicher wählen = Obsidian-kompatibel |
| S-085 | Notiz-Verschlüsselung einzeln | „private Notiz"-Flag mit Tresor-Krypto (PBKDF2/AES-GCM existiert!) statt neuem Paket — reine Komposition, Architektur-Vorschlag |
| S-086 | Versionen-Diff | zeilenDiff (RED Code) wird schon wiederverwendet — geprüft, KEIN Bedarf an diff-match-patch o. ä. |
| S-087 | Graph-Layouts | d3-force ist mit d3 BEREITS installiert — falls der 2D-Wissensgraph je physikbasiertes Layout will: vorhandene Dependency nutzen, nichts Neues |
| S-088 | **Dossier-Fazit** | Kurzfristig: turndown (S-066) + katex (S-072) = echter Inhalts-Gewinn, klein anfangbar. Mermaid/Excalidraw als bewusste „Groß-aber-lazy"-Entscheide. NLP-Pakete klar nein — Determinismus bleibt der RED-Weg |
