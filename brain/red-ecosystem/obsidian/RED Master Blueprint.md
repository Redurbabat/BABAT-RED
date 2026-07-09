# RED Master Blueprint (MOC)

> Langzeitgedächtnis-Einstieg für das Master-Blueprint. Quelle der Wahrheit:
> `docs/blueprint/BABAT_RED_MASTER_BLUEPRINT.md` · Matrix: `docs/blueprint/BABAT_RED_FEATURE_MATRIX.md`
> Roadmap: `docs/blueprint/BABAT_RED_ROADMAP.md` · Regeln: `docs/blueprint/BABAT_RED_RULES.md`

## Leitsatz
BABAT RED = **digitales Betriebssystem fürs Leben** — kein Dashboard.
Ohne KI voll funktionsfähig · KI optional · [[RED Brain]] ist das Langzeitgedächtnis.

## Hauptbereiche
- 🏗 Architektur → [[RED Architecture Roadmap]]
- 🎨 UI/UX → Matrix Bereich B (RED-Look, Widgets, A11y, adaptive UI)
- 🧩 RED Spaces → [[RED Spaces Index]]
- 🤖 RED AI → [[RED Ecosystem MOC]] · Gateway → Verifier → Ledger
- 🧠 Obsidian / [[RED Brain]] → Intelligence-Suite, Versionen, Import-Pipelines
- 🗣 RED Lexis → [[RED Lexis Roadmap]]
- 🔮 Zukunft & Innovation → Matrix Bereich G (Twin, Life GPS, AR/VR, Marketplace)

## Space-Verlinkung (Regel 7 — keine Insel)
[[RED Core]] · [[RED CEO]] · [[RED Brain]] · [[RED AI]] · [[RED Atlas]] · [[RED Health]] ·
[[RED Finance]] · [[RED Learning]] · [[RED Universe]] · [[RED Calendar]] · [[RED Goals]] ·
[[RED Habits]] · [[RED Vault]] · [[RED Files]] · [[RED Analytics]] · [[RED Projects]] ·
[[RED Automations]] · [[RED Research]] · [[RED Journal]] · [[RED Books]]

## Wissensbasis
- 🧠 [[RED Wissensbasis]] — **10.000 Einträge** (Lernkarten · Grammatik · Ecosystem ·
  Kurmancî/Deutsch-Wortschatz), reproduzierbar via `tools/knowledge/generate-knowledge.mjs`.

## Kuratierungs-Ergebnis (2026-07-09)
- ~1000 Rohideen → ~110 kuratierte Einträge mit IDs (ARCH/UI/SPC/AI/BRN/LEX/FUT).
- ~70 % existierten bereits als Module → Status ✅/🔧/🆕 in der Matrix.
- Duplikate (Universe ×3, Twin ×2, „Notiz als X" ×30) zusammengeführt.
- Lexis: KI-lastige Ideen → Future/optional; Kern ohne KI zuerst.

## Bau-Wellen
- **Welle 1 (2026-07-09, gebaut ✅):** SPC-009 RED Inventar (`projects/inventar`, Tab `inventar`) ·
  LEX-007 Challenge-Builder (`learning/challenges`, Tab `challenges`) ·
  FUT-002 Life GPS (`home/lifegps`, Tab `lifegps`)
- **Welle 2 (2026-07-09, gebaut ✅):** LEX-006 Lexis-Statistik (`learning/lexisstats`) ·
  ARCH-016 Fehler-Log (`settings/fehlerlog`) · AI-008 Prompts (`ai/prompts`)
- **Welle 3 (2026-07-09, gebaut ✅):** BRN-005 Notiz-Versionen (`brain/versionen`, Hook in
  updateNotiz, Diff via RED-Code-zeilenDiff) · ARCH-007 Modul-Flags (`settings/module`)
- **Welle 4 (2026-07-09, gebaut ✅):** SPC-016 RED Reisen (`home/reisen`, Packliste/Budget/Journal)
- **Welle 5 (2026-07-09, gebaut ✅):** SPC-013 RED Business/CRM (`projects/business`) ·
  LEX-010 Word-Galaxy (`learning/wordgalaxy`, Canvas + utils/canvas-hash) ·
  SPC-011 Mealplan→Einkaufsliste (`projects/mealplan`)
- **Welle 6 (2026-07-09, gebaut ✅):** SPC-014 Content-Plan (`projects/creator`, Tab
  `contentplan` — Tab `creator` war von ai/creator belegt!) · ARCH-012 Leistungs-Monitor
  (`settings/leistung`)
- **8h-Session Wellen 7–12 (2026-07-09, gebaut ✅):** RED-Standard-Baukasten
  (`utils/portabel.ts` + `components/standard/ModulStandard.tsx` — Export/Import/Hilfe für
  alle Module) · LEX-004 CSV · BRN-013 Export + BRN-011 Auto-MOC (`WissenWerkzeuge`) ·
  UI-007 Adaptive UI (Opt-in) + UI-012 Look-Export · SPC-012 Trading-Journal
  (`finance/journal`) · ARCH-010 Papierkorb (`settings/papierkorb`, 7 Module angeschlossen,
  bewusst statt Global-Undo) · LEX-009 Reader light (`learning/reader`, Klick-Wörterbuch)
- **Wellen 13–16 (2026-07-09, gebaut ✅):** SPC-010 Fahrtenbuch+Service-Wächter
  (`AutoFahrten`) · BRN-010 Tabelle+Kanban (`WissenAnsichten`, Frontmatter=eine Quelle) ·
  LEX-011 Immersion light (Kurmancî-Nav, Stufen 0–2) + UI-009 focus-visible ·
  [[RED Wissensbasis]] (10.000 Einträge, `tools/knowledge/`)
- **Offen (V2+/Future):** LEX-011 Immersion · BRN-009/010 · ARCH-013/014/015 · SPC-010
  Fahrtenbuch · SPC-019+ Mail/Browser/Community · FUT-005+ AR/IoT/Marketplace
