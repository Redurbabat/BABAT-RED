# OS-Taxonomy (Marble) → RED Lexis Graph — Analyse & Entscheidung

> Auftrag 2026-07-09: Lern-Graph nach Vorbild `github.com/withmarbleapp/os-taxonomy`.
> Repo geprüft (README + LICENSE via raw.githubusercontent). Ergebnis: **Prinzip
> übernommen (clean-room), Daten/1:1-Kopie bewusst NICHT** — Begründung unten.

## Was Marble os-taxonomy ist

- Offene Skill-Taxonomie der Marble-Lernapp: **1.590 Micro-Topics** (englisches
  GRUNDSCHUL-Curriculum, ~4–11 Jahre; Mathe/Lesen/Schreiben) + **3.221
  Prerequisite-Kanten**, jede mit `strength: hard|soft` und **`reason`**
  (Begründung in einem Satz).
- Struktur: flache JSON/CSV-Knotenliste + Kantenliste, DAG (zyklenfrei),
  Mastery wird je Topic aus Lern-Evidenz abgeleitet.
- Lizenz: **ODbL 1.0** (Open Database License, share-alike für die Datenbank).

## Warum NICHT 1:1 kopiert

| Grund | Detail |
|---|---|
| **Inhalt passt nicht** | Englisches Kinder-Curriculum (counting, phonics) ≠ BABAT-RED-Lernwelt (Kurmancî/Deutsch, Elektriker-NIN, Erwachsenen-Kontext). 1.590 unpassende Knoten wären Ballast, kein Wissen. |
| **Lizenz-Strahlung** | ODbL ist share-alike für abgeleitete Datenbanken — eine importierte, vermischte Kopie in `redOs` würde Attributions-/SA-Pflichten in Nutzerdaten hineintragen. Prinzipien/Ideen sind dagegen frei nutzbar. |
| **Local-First-Budget** | localStorage ≈ 5 MB (Zwei-Schichten-Regel wie beim Lexikon): große Fremddaten gehören als statisches Asset dazu, nie in die DB. |
| **Eigener Auftrag** | Der Auftragstext selbst verlangt die Doku „warum es nicht 1:1 Marble kopiert" + „bestehende Lexis-Struktur erweitern statt doppeln". |

## Was übernommen wurde (das PRINZIP, clean-room — Muster Odysseus)

1. **Micro-Topics** statt grober Fächer → `LexisGraphNode` (8 Typen).
2. **Prerequisite-DAG** mit Zyklus-Schutz → `addEdge` weist Zyklen ab,
   `getLearningPath` = Kahn-Topologie.
3. **hard/soft + reason** → `strength` + Pflichtfeld `explanation` an jeder Kante.
4. **Mastery aus Evidenz** → Wort-Knoten leiten ihren Stand aus dem echten
   SRS-Training ab (`srsWdh`), nie doppelt gespeichert.
5. **Kuratierter, kleiner Start** → eigener Kurmancî-A1-Seed (15 Knoten,
   17 begründete Kanten, `data/seedKurmanci.ts`) statt Massenimport.

Kein Code, keine Datenzeile aus dem Marble-Repo wurde übernommen.

## Wie ein optionales Marble-Import-Paket SPÄTER aussähe

Muster „Basis-Lexikon" (FreeDict): Konverter in `tools/` (Marble-JSON →
`LexisGraphNode/Edge`-Asset unter `react/`), Laden per fetch nur auf Klick,
**ODbL-Attribution** in einer eigenen `LICENSE.md` neben dem Asset, Einträge
klar als `language:"en"`-Paket getrennt (keine Vermischung mit Nutzer-Knoten,
Präfix `lgn_marble_`). Nur bauen, wenn der Nutzer englische Grundschul-Inhalte
wirklich will — bis dahin: dokumentiert, nicht kopiert.
