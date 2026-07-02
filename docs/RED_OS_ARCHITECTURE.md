# RED OS — Architektur (Phase 1, 2026-07-02)

> Das KI-Betriebssystem in BABAT RED. Dieses Dokument erklärt die
> Architekturentscheidungen. Leitplanken: `/brain/RULES.md`, Vision: `VISION.md`.

## Überblick

```
/brain                          Klartext-Gehirn (Markdown, versioniert)
  CONTEXT MANIFEST MISSION GOALS RULES MEMORY .md
  agents/ CEO CTO Developer Teacher Designer Finance
          Security Research ProjectManager QA .md

app/src/features/
  wissen/    services/WissenService.ts      Notizen, Wikilinks, Backlinks, Tags,
                                            PARA, Suche, Daily/Weekly, Vorlagen,
                                            Duplikat/Veraltet, Graph + Force-Layout
             components/WissenView.tsx      3-Spalten-UI (Ordner/Tags | Liste | Editor)
             components/Markdown.tsx        eigener Mini-Markdown-Renderer
             components/GraphView.tsx       SVG-Graph (Hover, Klick, Ghost-Knoten)
  lernen/    services/LernenService.ts      SM-2, Lernplan, Quiz, Prüfungs-Vorbereitung,
                                            Note-6-Fortschritt, Statistik
             components/LernenView.tsx      Dashboard + Wiederholen- + Quiz-Modus
  agenten/   data/agents.ts                 Registry der 10 Agenten (Spiegel von /brain/agents)
             services/OllamaService.ts      lokale KI (fetch), System-Prompt-Bau,
                                            Vorlagen-Fallback — einzige Backend-Stelle
             services/MemoryService.ts      Kurz-/Mittel-/Langzeit + Kontext-Injektion
             services/AutomationService.ts  Daily Brain Update, Weekly Reflection,
                                            Aufgaben-Übernahme
             components/RedAiView.tsx       Agenten-Raster, Chat, Gedächtnis, Automatik,
                                            Ollama-Einstellungen
```

## Entscheidungen (mit Begründung)

1. **Zustand in `DB.redOs`** (localStorage-Store, ein Objekt) statt eigener Datenbank:
   nutzt den bestehenden Store, ist automatisch Teil des **E2E-Cloud-Backups**
   und des Export/Imports. Selbstheilend über `ros()`/`leseRedOs()` — alte Backups
   mit Teil-Zustand crashen nicht. Grenze: bei >1000 Notizen prüfen wir IndexedDB
   (wie Dokumente); die Service-API bleibt dabei gleich.
2. **Links/Tags werden IMMER aus dem Markdown geparst** (`[[…]]`, `#…`) statt
   doppelt gespeichert: eine Quelle der Wahrheit, keine Sync-Bugs. Backlinks und
   Graph sind reine Ableitungen.
3. **Eigener Markdown-Renderer + eigenes Force-Layout** statt Bibliotheken
   (Regel „keine unnötigen Bibliotheken"): zusammen < 300 Zeilen, kein
   Bundle-Wachstum, volle Kontrolle (Wikilink-Klicks, Checkbox-Toggle im Preview).
4. **KI = lokal (Ollama), provider-offen** (Nutzer-Entscheid): `OllamaService.ts`
   ist die EINZIGE Stelle mit Backend-Wissen — ein Anthropic/OpenAI-Adapter
   ersetzt später nur `chatMitAgent()`. Ohne erreichbares Ollama antworten Agenten
   im ehrlich gekennzeichneten **Vorlagen-Modus** (deterministisch, testbar).
   CORS-Hinweis für den Laptop: `OLLAMA_ORIGINS=* ollama serve`.
5. **Agenten doppelt definiert, bewusst:** `/brain/agents/*.md` (menschenlesbar,
   auch für externe Tools wie Claude Code) und `data/agents.ts` (typisiert für die
   App). Die MD-Dateien sind die Referenz; Regel in `/brain/README.md`.
6. **Memory dreischichtig** (siehe `brain/MEMORY.md`): Kurzzeit-Ereignisse (max 200)
   → Wochen-Zusammenfassungen (max 26, regelbasiert aus echten App-Daten) →
   Langzeit-Fakten (nur nutzerverwaltet — Agenten dürfen vorschlagen, nie still
   eintragen). `baueKontext()` injiziert alles in jeden Agenten-Prompt.
7. **Automationen regelbasiert, KI optional:** Daily Brain Update & Co. laufen
   deterministisch beim App-Start (1×/Tag, idempotent) — funktionieren also auch
   komplett offline. KI VERBESSERT später nur die Texte, ersetzt nie die Mechanik.
8. **SM-2 additiv auf `flashcards`:** vier optionale Felder statt neuem Karten-Store —
   bestehende Karten und der Lernkarten-Bereich bleiben unverändert benutzbar.
9. **Löschen = Archivieren** im Wissens-Space; endgültiges Löschen nur aus dem
   Archiv mit Bestätigung (Regel „keine Daten löschen").

## Testabdeckung (Playwright, echte UI)

21 End-to-End-Checks: Automation beim Start, Notiz→Wikilink→Backlink-Kette,
Suche, Graph, Daily Note, SM-2-Persistenz, Quiz-Durchlauf, Lernplan,
10-Agenten-Raster, Aufgaben-Übernahme, Fakten, Chat im Vorlagen-Modus UND mit
(gemocktem) Ollama, Verlaufs-Persistenz über Reload, keine Seiten-Exceptions.

## Nächste Ausbaustufen

- Ollama-Streaming (Token-für-Token im Chat), Modell-Auswahl aus `/api/tags`
- Agent-zu-Agent-Übergaben („CEO delegiert an Teacher")
- KI-Verdichtung: Wochen-Zusammenfassungen und Notiz-Verknüpfungsvorschläge vom Modell
- Quiz direkt aus Wissens-Notizen; Karteikarten-Vorschläge vom Teacher
- Wissens-Space: Notiz-Export (.md-Dateien), Template-Verwaltung im UI
