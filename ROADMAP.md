# ROADMAP — BABAT RED

> Reihenfolge der Umsetzung. Nordstern: `VISION.md`. Ein Meilenstein nach dem anderen,
> jeder einzeln getestet, committet, deployt.

## Phase 0 — Fundament gelegt ✅ (abgeschlossen)

- Alle 22 Bereiche als React/TypeScript-Module portiert (`app/`), live unter `/react/`
- Vanilla-App repariert & ergänzt (Elektriker, Finanzen-Pro wiederhergestellt; Zitat-Bug u. v. m.)
- Doku: `CLAUDE.md`, `CHANGELOG.md`, `ARCHITECTURE.md`

## Phase 1 — Design-System & Fundament ✅ (abgeschlossen)

- [x] `VISION.md` + `ROADMAP.md` (dieses Dokument)
- [x] Vanilla-App beruhigen: Aurora/Neon/3D-Effekte zurückbauen → ruhige Micro-Interaktionen
- [x] React-App: Tailwind + Design-Tokens (dunkel, ruhig, Linear/Notion-Stil)
- [x] React-App: neue Shell (Seitenleiste, Panels, Typografie), Kernbereiche im neuen Look

## Phase 2 — Kernbereiche vertiefen 🔨 (grösstenteils erledigt)

- [x] Dashboard: Widget-Raster (Kennzahlen, Termine, Hausaufgaben, Prüfungen, Produktiv-Score, Notiz, Schnellzugriff)
- [x] Finanzen (React): Kategorien-Analyse, Monatsbericht, Budget-Fortschritt, CSV-Import
- [x] Neues Modul **Dokumente** (Grundstufe): Upload (IndexedDB), Tags, Suche, Öffnen/Download
- [ ] Offen: Timeline-Widget, weitere Auswertungen


## Phase 3 — Cloud & Konten 🔨 (Grundstufe erledigt)

- [x] Cloud-Backup in der React-App: gleiches Supabase-Konto wie die Haupt-App,
  **Ende-zu-Ende verschlüsselt** (PBKDF2 250k + AES-GCM, separates Backup-Passwort),
  eigene Tabelle `user_backup_e2e` (SQL: `supabase/phase3_cloud_backup.sql`, einmalig ausführen)
- [x] Manuell sichern / aus Cloud laden + Auto-Sync-Schalter (Einstellungen → ☁️ Cloud-Backup)
- [ ] Offen: Geräteverwaltung, Registrierung direkt in der React-App

## Phase 4 — Desktop (Tauri) 🧑‍💻 braucht Nutzer-Tests

- Tauri-Grundgerüst, Offline, Dateizugriff, Auto-Update
- Claude liefert Code + Schritt-für-Schritt-Anleitung; Builds/Tests auf dem Windows-Laptop des Nutzers

## Phase 5 — KI-Schicht 🔨 (RED OS Phase 1 fertig, 2026-07-02)

- [x] **RED OS Grundausbau** (`app/`): 🧠 Wissen (Markdown, [[Wikilinks]], Backlinks,
  Tags, PARA, Suche, Daily/Weekly Notes, Vorlagen, eigener Graph), 🎒 Lernen
  (SM-2-Wiederholung, Lernplan, Quiz, Prüfungs-Countdown, Note-6-Ziel),
  🤖 RED AI (10 Agenten aus `/brain/agents`, Chat, Gedächtnis kurz/mittel/lang,
  Automationen: Daily Brain Update, Weekly Reflection, Duplikat-/Veraltet-Erkennung,
  Aufgaben aus Notizen), lokale KI über **Ollama** (Vorlagen-Modus ohne KI)
- [x] Stufe 2 (2026-07-02): Ollama-Streaming + Modell-Auswahl, Agent-zu-Agent-Übergabe,
  KI-Verdichtung des Gedächtnisses, Quiz aus Notizen, Notiz-aus-Vorlage
- [x] RED Nexus (2026-07-03): zentrale Übersicht aller Spaces + Morgen-Briefing
  vom RED CEO (echte Daten, optional KI-Verdichtung) + Cross-Space-Zusammenhänge
- [ ] Offen: Notiz-Export (.md), Karteikarten-Vorschläge vom Teacher, Agent-Aktionen in Modulen

### Alte Phase-5-Ideen (weiter gültig)

- Dokumenten-Zusammenfassung, Finanz-Analyse, Lern-Tutor, Quiz-Generator
- Über Nutzer-API-Key (Anthropic); optional lokale KI via Ollama (Anleitung)

## Phase 6 — Mobile & Erweiterungen

- Mobile-App (Technologie-Entscheidung mit Alternativen, wenn es soweit ist)
- Inventar (QR-Codes), Kleiderschrank, Scanner/OCR, Automatisierungen, Plugin-Gedanke

---

**Regel für jede Phase:** Große Entscheidungen (Framework, Struktur, Dienste) werden erst
mit ≥2 Alternativen + Empfehlung vorgelegt und vom Nutzer freigegeben.
