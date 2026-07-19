# 📚 LERNINHALT-REPORT — Inhalts-Wellen L1–L17 (2026-07-18/19)

> Nutzer-Auftrag: „arbeite an etwas ganz neues also z.B mehr komplete lernkarten,
> lerninhalte, arbeite ohne pause". Alle Wellen additiv, CH-Kontext,
> Azubi-Niveau, tabellenabhängige Werte als „Richtwert" markiert.
> Jede Welle einzeln verifiziert (tsc · oxlint · vitest · Build · E2E-Smoke)
> und einzeln committet/gepusht auf `claude/website-improvements-0ttaet`.

## Endstand nach L17

| Bereich | vorher | nachher |
|---|---|---|
| 🗂 Karten-Bibliothek | 914 Karten / 33 Pakete | **1618 Karten / 47 Pakete** (+ V2-Zusatzkatalog) |
| ⚡ Elektriker-Themen | 15 | **21** (je Erklärung/Formeln/Beispiel/Fakten/Übung) |
| ⚡ Elektro-Quiz | 164 Fragen | **254 Fragen** |
| 🛠 Elektriker-Werkzeuge | 8 | **14** |
| 📜 Elektriker-Vorschriften | 9 | **16** |
| 🔌 Schalt-Sim Schaltungen | 20 | **24** |
| 🔧 Schalt-Sim Fehlersuche | 13 | **16** |
| 📖 Kurmancî-Lesetexte | 16 | **24** |
| 🎓 Tutor-Lektionen | 9 | **17** |
| 🎭 Falsche Freunde (Lexis) | 14 | **26** |
| 🎸 Gitarren-Griffe | 10 | **25** (musiktheorie-verifiziert) |
| 🏋️ Trainingspläne | 4 | **7** |
| 🔄 Loop-Vorlagen | 5 | **8** |
| 🧭 Survival-Stationen | 8 | **14** |
| 🚀/🌊 Space/Ocean-Stationen | 11/9 | **15/13** |

## Die Wellen im Einzelnen

- **L1–L3** (2026-07-18, Commits bis `c67b1a77`): Karten-Bibliothek 914→1282 —
  Vertiefungen (Schutz, LED, PV, Smarthome, NIN-Basics, Finanz-ABC) + 9 neue
  Pakete (Motoren, Erdung, Messtechnik, Recht CH, Staatskunde CH, Bewerbung,
  Englisch-Beruf, Allgemeinwissen, Körper & Gesundheit).
- **L4** `3d4a476d`: 3 neue Elektriker-Themen (🔄 Motoren, 🌩 Erdung & Blitzschutz,
  📏 Messen & Prüfen NIN) + 30 Quiz-Fragen + Wächter-Test `elektroQuiz.test.ts`.
- **L5** `c6016657`: 6 neue Karten-Pakete (+155): 🦺 Arbeitssicherheit Baustelle,
  🧱 Werkstoffkunde, 🔐 Digitale Sicherheit, 🏦 Versicherungen & Vorsorge CH,
  🏛 Geschichte, 🌍 Umwelt & Energie.
- **L6** `b81fa174`: 116 Vertiefungs-Karten für 8 dünne Pakete (Lernen lernen,
  Deutsch-Grammatik, W&G, Chemie, Biologie, Geometrie, Verkehrskunde CH,
  Schweiz Geo & Geschichte); Merge-Mechanik `VERTIEFUNGEN`-Liste.
- **L7** `5d2c7f32`: 8 neue Kurmancî-Lesetexte (u. a. „Karê elektrîkê") +
  Wächter `leseBibliothek.test.ts`.
- **L8** `9c4eff5c`: 3 weitere Elektriker-Themen (💡 Beleuchtungstechnik,
  🌐 Netzwerk/UKV, 🔬 Elektronik) + 30 Quiz-Fragen.
- **L9** `07f0d7bd`: 8 reichere Tutor-Lektionen (FI, Drehstrom, Prüfungs-
  vorbereitung, Budget 50-30-20, Rücken am Bau, Kurmancî-Ezafe, Passwörter &
  2FA, Baustellen-Kommunikation) — neue Themen „Digital" und „Beruf".
- **L10** `6cf43735`: 6 Werkzeuge (Duspol, Stromzange, Installationstester,
  Einziehband, VDE-Zangen, Drehmomentschraubendreher) + 7 Vorschriften
  (Bad-Zonen, AuS, Baustellen-RCD, Spannungsfall, SPD, Selektivität,
  periodische Kontrolle).
- **L11** `0648bc05`: +30 Quiz-Fragen — die 6 neuen Elektro-Themen auf je 15.
- **L12** `8ef56090`: 2 neue Karten-Pakete: 🤖 KI & digitale Welt,
  🗣 Kommunikation & Umgangsformen (je 25).
- **L13** `b8d3fe17`: ⚛️ Physik-Vertiefung +15; 🎭 Falsche Freunde 14→26.
- **L14/L14b** `c17f6712`/`c6e9249d`: 4 neue Schalt-Sim-Schaltungen
  (🔒 Selbsthaltung — die Grundschaltung!, 🛎 Etagen-Sonnerie ODER,
  🏡 Aussenlicht UND, 🔌 Wechselschaltung + Dauer-Steckdose) + Engine-Tests
  `schaltungenWelle14.test.ts` + 3 Fehlersuch-Aufgaben (f14–f16).
  Engine unangetastet — Schaltungen sind reine Daten.
- **L15** `c9c17ec4`: 🎸 15 Gitarren-Griffe (jeder gegen die Musiktheorie
  verifiziert); 🧭 6 Survival-Stationen (CH-Notruf, Unterkühlung, Zecken,
  Hitze, Gewitter, 3er-Regel).
- **L16** `5fee5a27`: 🏋️ 3 Trainingspläne (Home, Baustellen-Ausgleich,
  Maschinen-Einstieg — Übungs-Ids wächter-validiert); 🔄 3 Loop-Vorlagen.
- **L17**: 🚀 4 Space-Stationen (Europa, Titan, Asteroidengürtel, Komet);
  🌊 4 Ocean-Stationen (Blauwal, Plankton, Pottwal, Manta) + dieser Report.

## Daten-Wächter (bleiben dauerhaft aktiv)

| Test | schützt |
|---|---|
| `flashcards/data/kartenBibliothek.test.ts` | eindeutige Paket-Ids, eindeutige Fragen je Paket, keine leeren Seiten, Mindestbestand ≥1600/≥47 |
| `elektriker/data/elektroQuiz.test.ts` | Themen-Id-Kollisionen (Spread-Merge!), 4 Antworten + gültiger Index, Duplikate, Mindestbestand ≥21/≥250 |
| `reader/data/leseBibliothek.test.ts` | Ids, Niveaus, Mindestlängen, ≥24 Texte |
| `schaltsim/data/schaltungenWelle14.test.ts` | Draht-Pin-Integrität + Engine-Verhalten der neuen Schaltungen |
| `music/data/gitarreGriffe.test.ts` (bestand) | jeder Griff klingt als sein Akkord |
| `gym/data/uebungen.test.ts` (bestand) | jede Plan-Übungs-Id existiert im Katalog |

## Muster-Lehren dieser Session

1. **Spread-Merge-Falle:** `{ ...BASIS, ...NEU }` überschreibt still bei
   Id-Kollision → der Wächter-Test prüft Kollisionen explizit.
2. **Gepinnte Katalog-Zahlen** in Tests (Schalt-Sim 20/8/8/4) brechen bei
   Inhalts-Wellen — beim Erweitern IMMER `grep` nach der alten Gesamtzahl.
3. **cwd-Drift zwischen Bash-Aufrufen:** vitest/tsc IMMER aus `app/` starten,
   sonst Phantom-Fehler (TS5083, localStorage-Test-Fails).
4. Neue Inhalte in **eigene Wellen-Dateien** (REGEL 33) + Merge am Katalog —
   hält Basis-Dateien lesbar und Diffs klein.
