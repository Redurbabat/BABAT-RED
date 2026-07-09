# BABAT RED — ROADMAP

> IDs → [FEATURE_MATRIX](BABAT_RED_FEATURE_MATRIX.md). Regeln → [RULES](BABAT_RED_RULES.md).

## MVP (Kern — weitgehend ERREICHT ✅)

**Ziel:** OS-Grundgefühl, alle Kernbereiche nutzbar, ohne KI voll funktionsfähig.

| Baustein | IDs | Stand |
|---|---|---|
| Domänen/Registry/Router | ARCH-001..004, ARCH-011 | ✅ |
| Look-System + Widgets + Shell | UI-001..004 | ✅ |
| Kern-Spaces (Kalender/Ziele/Finanzen/Health/Brain) | SPC-003..007, BRN-001/002/012 | ✅ |
| Lexis-Kern (Lexikon/SR/Tagesplan) | LEX-002/003/013 | ✅ |
| E2E-Backup | ARCH-005 | ✅ |
| Universe-Graph | SPC-001 | ✅ |

**Definition of Done:** tsc/oxlint/build grün · alle Tabs rendern · ohne KI nutzbar · Vanilla unberührt.

## 6-Monats-Roadmap (V1)

**Fokus:** Verlässlichkeit + Lexis-ohne-KI + Lücken schließen.

| Quartalsschwerpunkt | IDs |
|---|---|
| RED Inventar (neuer Space) | SPC-009 |
| Lexis: Statistik + Challenge-Builder + Listen | LEX-004/006/007 |
| Notiz-Versionierung + Export | BRN-005/013/014 |
| Feature-Flags + Fehler-Log-Panel | ARCH-007/016 |
| A11y/Reduced-Motion + Animations-Stufen | UI-009, ARCH-008 |
| Undo/Redo + Papierkorb | ARCH-009/010 |

**Meilenstein M6:** V1-Release „RED 1.5" — jede Kernaktion rückgängig machbar, Lexis als vollwertige Sprachlern-App ohne KI.

## 12-Monats-Roadmap (V2)

**Fokus:** Tiefe + Verbindung + Premium-Ansichten.

| Schwerpunkt | IDs |
|---|---|
| Markets/Business/Creator-Spaces | SPC-012/013/014 |
| Notiz-Ansichten (Kanban/Tabelle/Canvas) | BRN-010 |
| Lexis: Reader + Word-Galaxy + Immersion | LEX-009/010/011 |
| Adaptive UI + Morphing | UI-007/010 |
| Life GPS + Twin-Ausbau | FUT-001/002 |
| RAG + Auto-Modellwahl + Voice | AI-009/010/011 |
| i18n + Performance-Monitor | ARCH-012/015 |

**Meilenstein M12:** „RED 2.0" — das OS fühlt sich verbunden an: jede Info kennt Kontext, Historie, Beziehungen.

## 3-Jahres-Vision

- **Ein Lebens-OS:** alle Bereiche verknüpft (RED Universe voll ausgebaut), Kontext-Engine
  zeigt automatisch alles Relevante zum aktuellen Space.
- **Lexis = Sprach-OS:** je Sprache ein Workspace mit Archiv, das über Jahre wächst.
- **KI-Schicht gereift:** Agenten-Teams über Trust-Gates, RED MAX baut kleine Features selbst
  (mit Freigabe), Ops hält Kosten transparent.
- **Sidecar-Ökosystem:** PDF/Web/Worker/Voice über selbstgehostete Dienste — RED bleibt browser-only.
- **Erste Marketplace-Schritte:** Themes/Widgets/Prompts teilbar (FUT-009 Vorstufe).

## 10-Jahres-Vision

- **BABAT RED = zentrale Schicht zwischen Nutzer, Daten, Geräten und KI** (SPC-019/020/021,
  FUT-005..010 nach Bedarf — nur was sich bewährt).
- Digital Twin als verlässlicher Berater (Simulationen mit ehrlichen Wahrscheinlichkeiten).
- Plattform-Öffnung: SDK, Plugins, Enterprise — ohne den Local-First/E2E-Boden je aufzugeben.
- **Unverhandelbar auch in 10 Jahren:** Privates bleibt lokal, KI bleibt optional,
  der Nutzer bleibt der Chef.

## Arbeitsweise
1 PR = 1 Feature · jede Welle: bauen → tsc/oxlint/build → E2E → Chronik.
Priorität bei Konflikten: Sicherheit > Datenintegrität > Funktion > Optik.


---

## Roadmap-Revision 2026-07-09 (nach PDF-Review — MVP / V2 / V3 / Future)

### MVP — ✅ ERREICHT
Alles aus den Abschnitten oben plus Wellen 1–24 (PRs #296–#316): 30+ neue Module,
Standard-Baukasten, Papierkorb/Versionen, i18n/Immersion, Wissensbasis 10k,
Heute-Zentrale, Favoriten, Auto-Backup (IDB), E2E-Suite im Repo.

### V2 — Verlässlichkeit & Tiefe (nächste Monate)
- 🔄 Auto-Backup-Ausbau: wöchentlicher Export-Reminder → Datei; Restore-Test-Knopf
- 📊 Health: Blutdruck-Verlauf + Medikamenten-Erinnerung (auf vorhandenem State)
- 🗂 Kanban: Drag&Drop (heute Buttons), Notiz-Galerie-Ansicht
- 🗣 Immersion: Modul-INHALTE schrittweise ins i18n-Wörterbuch (Lexis zuerst)
- 🧪 E2E: je neues Modul 1 Kern-Flow in tools/e2e/smoke.mjs (Regel)

### V3 — Architektur-Evolution (bei Bedarf, je eigener Entscheid)
- 💽 IndexedDB-Voll-Migration der DB (Fundament liegt: autoBackup + schemaVersion 4)
- 📅 Kalender-Two-Way-Sync via Sidecar (CalDAV-Bridge, selbst gehostet)
- 🧮 KaTeX/Mermaid in Notizen (wenn echter Bedarf — Dependency-Entscheid)
- 🔐 Scharfe CSP-Verfeinerung (connect-src-Allowlist statt https:*)

### Future — dokumentiert, bewusst nicht geplant
Multi-User/Teams/Enterprise · Mail-Client · eigener Browser · Marketplace/SDK ·
AR/VR/IoT/Wearables/Robotik · **Blockchain: geprüft und abgelehnt** (kein Problem,
das es löst — siehe docs/research/RED_LAB_pdf_analyse.md).
