# ROADMAP — BABAT RED

> Reihenfolge der Umsetzung. Nordstern: `VISION.md`. Ein Meilenstein nach dem anderen,
> jeder einzeln getestet, committet, deployt.

---

## 🧭 ENTSCHEIDUNGS-QUELLE — was JETZT gebaut wird  ·  Stand 2026-08-01

**Für Menschen UND KI-Agenten:** Dieser Block ist die **eine Quelle der Wahrheit**,
was als Nächstes drankommt und warum. Punkte sind referenzierbar (**R1, R2 …**) —
„mach R3". Bei Konflikt mit den Phasen weiter unten oder älteren Backlogs **gilt
dieser Block.** Entscheidungen sind bewusst getroffen: **kein Menü, ein Plan.**

**Prinzipien (bindend):** (1) **Grün vor Commit** (`tsc` + Tests + `oxlint` + Build).
(2) **Nichts Kaputtes shippen** — sonst zurücknehmen und ehrlich melden. (3) **Human-Gate**
für neue Deps / große / irreversible Änderungen / echtes Löschen. (4) **Local-first**,
keine Deps auf Vorrat. (5) Klein & nachvollziehbar committen.

### 🔴 JETZT (in dieser Reihenfolge)
- ✅ **R0 — Bereichs-Apps + Living Graphite** *(umgesetzt 2026-08-01:
  Profil dauerhaft unten rechts, Instagram-artiger Bereichswechsler mit Favoriten
  zuerst, strikte Domänen-Isolation mit vollständiger interner Navigation sowie
  warme Graphit-/Elfenbein-Shell. Vertrag: `docs/design/RED_APP_NAVIGATION.md`.)*
- ✅ **R1 — Sicherheits-Filter `dompurify`** *(erledigt 2026-07-30: war bereits umgesetzt — `app/src/utils/sanitize.ts` + alle `dangerouslySetInnerHTML`-Pfade geprüft; externe/KI-Inhalte laufen durch `sanitizeHtml`, die 2 Aussetzer sind bewusst sicher = selbstgezeichnetes SVG bzw. vorher HTML-escaped).*
- **R2 — PR #497 mergen** (Hygiene, RED-Akzent, strict TS, Classic entfernt, 1. UI-Test). Fertig & grün, bringt −57 MB Repo + RED-Branding live. **[S]**
- ✅ **R3 — Darstellungs-Schalter an die Shell binden** *(erledigt 2026-08-01:
  Living-Graphite-Tokens reagieren auf hell, dunkel und automatisch; R4 vertieft
  weiterhin die noch hartkodierten Modulflächen.)* **[S]**

### 🟡 ALS NÄCHSTES
- **R4 — Echtes Light-Theme in allen Modulen vollenden** (Shell und neue Dialoge
  sind umgesetzt; hartkodierte Altflächen einzelner Module werden schrittweise
  auf die Living-Graphite-Tokens migriert und per Screenshot geprüft). **[L]**
- 🟩 **R5 — Render-Tests ausbauen** *(begonnen 2026-07-30: vitest-`include` matcht jetzt `.tsx`; Render-Tests für `RedDomainIcon` + `RedModuleIcon`. Offen: Tests für die 3–4 größten Views mit Store-Mock.)* **[M]**
- **R6 — Atlas-Lernwelle** (Länder-Statistik, Zeit-Quiz, Ländergrenzen, Hauptstadt-Wetter, Sonnenstand). Braucht 5 `WeltService`-Funktionen → eigene, sorgfältige Welle (Regressionsrisiko). **[M]**

### 🟢 SPÄTER
- **R7 — ECHO-Wochensynthese** (Brain fasst die Woche zusammen: meistvernetzte Notizen, offene Aufgaben). KI-abhängig.
- **R8 — Doku eindampfen** (7 erledigte Team-Reports ins Archiv + alle Links reparieren; `docs/` mit 146 Dateien verschlanken).
- **R9 — Automatische Effekt-Drosselung** (schwaches Gerät / Akku / Datensparen → weniger Animation).
- **R10 — Echtes 3D für den Elektro-Simulator** (heute bewusst Canvas-2D-Pseudo-3D).

### ⛔ MACHEN WIR (VORERST) NICHT — bewusste Grenzen
Light-Theme „schnell" per Token-Flip (bewiesen unmöglich → nur R4) · schwere Deps ohne klaren Bedarf (three.js/R3F) · voll ausmodellierte Elektro-Physik (lern-korrekt vereinfacht) · Auto-Merge nach `main` (immer Human-Gate).

### 🙋 Nur DU (Betreiber) kannst freigeben
- **R1** `dompurify` (empfohlen ✅), optional `turndown` / `web-vitals` / `zod`.
- **Alt-PR #394** (RED Settings + Learning + CI) — prüfen: noch relevant → mergen, sonst schließen.

---

## 📜 Historie & Phasen (Kontext — was bereits gebaut wurde)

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
