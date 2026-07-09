# RED Lexis Roadmap

> Teil von [[RED Master Blueprint]] · Matrix-IDs LEX-001..016 in
> `docs/blueprint/BABAT_RED_FEATURE_MATRIX.md` · Technik: `docs/RED_LEXIS.md`, `docs/RED_LEXIS_OS.md`

## Leitidee
**Erst exzellente Sprachlern-App ohne KI-Zwang, KI nur als Zusatz.**
Nicht Duolingo nachbauen — ein **Sprach-Betriebssystem**: jede Sprache = eigener Workspace.

## Sprach-Workspace (Zielbild je Sprache)
```
Sprache (z. B. Kurmancî / Deutsch)
├── Wörterbuch (Basis-Lexikon, statisches Asset — NIE in DB importieren)
├── Vokabeln (persönliche Schicht, Listen, CSV-Import)
├── Grammatik (Studio + Übungen)
├── Bücher & Hörtexte (Reader, Klick-Wörterbuch)
├── Eigene Fehler & Lieblingswörter
├── Prüfungen (Exam-Center: Goethe/DELF/TOEFL…)
├── Statistik (Tag/Woche/Monat/Jahr, Streak)
├── Ziele & Challenges (30/60/100 Tage)
└── Notizen → [[RED Brain]]
```

## Phasen
| Phase | Inhalt | IDs | Stand |
|---|---|---|---|
| MVP | Basis-Lexikon 11k KU + 10k DE, SR (SM-2 + FSRS), Tagesplan | LEX-002/003/013 | ✅ |
| V1 | Statistik, Challenge-Builder, Vokabel-Listen/CSV, Wort-Scanner, Wissenskarte | LEX-004/006/007/012/016 | 🔧/🆕 |
| V2 | Reader, Word-Galaxy/Heatmap/Grammar-Tree, Immersion-Mode, Exam-Center | LEX-008..011 | 🆕 |
| Future | KI-Lehrer/Dialoge, Aussprache, Kamera/AR — **alles optional** | LEX-014/015 | 🔧/🆕 |

## Harte Regeln
- Zwei-Schichten: Basis-Lexikon = Asset (fetch+Cache), persönliche Schicht klein (~0,4 KB/Wort).
- EINE SR-Engine (`sm2()`) + FSRS parallel-additiv — nie doppeln.
- Kern ohne KI lauffähig; KI-Funktionen deutlich als Zusatz gekennzeichnet.
- Verknüpfung: [[RED Brain]] (Notizen/Graph) · [[RED Calendar]] (Lernblöcke) · [[RED Goals]] (Ziele).

## Immersion-Mode (V2-Konzept)
UI-Anteil in Zielsprache stufig 10 % → 100 % (Kalender, Aufgaben, Buttons, Tooltips);
rein deterministische UI-Übersetzung, Fortschritt steuert die Stufe — kein KI-Zwang.
