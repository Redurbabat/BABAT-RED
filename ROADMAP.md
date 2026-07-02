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


## Phase 3 — Cloud & Konten

- Supabase-Sync in der React-App (Login, Geräte-Sync, Backup)
- Verschlüsselte Backups, Geräteverwaltung

## Phase 4 — Desktop (Tauri) 🧑‍💻 braucht Nutzer-Tests

- Tauri-Grundgerüst, Offline, Dateizugriff, Auto-Update
- Claude liefert Code + Schritt-für-Schritt-Anleitung; Builds/Tests auf dem Windows-Laptop des Nutzers

## Phase 5 — KI-Schicht

- Dokumenten-Zusammenfassung, Finanz-Analyse, Lern-Tutor, Quiz-Generator
- Über Nutzer-API-Key (Anthropic); optional lokale KI via Ollama (Anleitung)

## Phase 6 — Mobile & Erweiterungen

- Mobile-App (Technologie-Entscheidung mit Alternativen, wenn es soweit ist)
- Inventar (QR-Codes), Kleiderschrank, Scanner/OCR, Automatisierungen, Plugin-Gedanke

---

**Regel für jede Phase:** Große Entscheidungen (Framework, Struktur, Dienste) werden erst
mit ≥2 Alternativen + Empfehlung vorgelegt und vom Nutzer freigegeben.
