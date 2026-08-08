# BABAT RED — Datenmodell

Übersicht über alle Top-Level-Felder der Datenbank: **wo sie liegen, wie schnell
sie wachsen, wer sie schreibt und wie schutzbedürftig sie sind.**

> **Stand 2026-08-04.** Erhoben aus `app/src/database/schema.ts` (52 Felder in
> `DB`), `redOsState.ts`, `ConsentService.ts` und `DatenpaketExport.ts`.
> Master-Audit Nr. 6. Bei Widersprüchen zwischen dieser Tabelle und dem Code
> gilt der Code.

Diese Datei ist die **Eingangsgrösse für die Speicher-Klassifizierung**
(Master-Audit Nr. 26): Erst wenn klar ist, welches Feld wächst und wie oft es
geschrieben wird, lässt sich entscheiden, was nach IndexedDB gehört.

---

## Wie man die Spalten liest

- **Wächst** — `ja` bedeutet: eine Liste, die mit der Nutzung dauerhaft länger
  wird und nie von selbst schrumpft. Das sind die Kandidaten für IndexedDB.
- **Schreibt** — grobe Einschätzung, wie oft das Feld im Alltag geändert wird.
  `hoch` = mehrmals pro Sitzung, `mittel` = täglich, `selten` = wenige Male im
  Monat. **Diese Spalte ist geschätzt, nicht gemessen** — die Messung ist
  Master-Audit Nr. 24 und ersetzt die Schätzung danach.
- **Schutz** — `normal` · `sensibel` (nur mit Opt-in an eine KI) · `privat`
  (geht **nie** an ein Modell, in keinen Bericht, in keinen Export).

---

## Kern und Einstellungen

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `schemaVersion` | number | nein | selten | normal | — |
| `migrationLog` | Liste | langsam | selten | normal | — |
| `pwHash` / `pinHash` | string \| null | nein | selten | **privat** | settings |
| `profil` | Profil | nein | selten | normal | settings |
| `theme` | Theme | nein | selten | normal | settings |
| `settings` | Settings | nein | mittel | **privat** (enthält Sync-Zugangsdaten) | settings |

## Zeit und Aufgaben

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `kalender` | KalenderEvent[] | **ja** | hoch | normal | calendar |
| `kategorien` | Kategorie[] | kaum | selten | normal | calendar |
| `todos` | TodoEintrag[] | ja | hoch | normal | projects |
| `erinnerungen` | Erinnerung[] | ja | mittel | normal | projects |
| `ziele` | Ziel[] | ja | mittel | normal | projects |
| `gewohnheiten` | Gewohnheit[] | ja (Häkchen-Listen) | hoch | normal | projects |
| `globalTimer` | GlobalTimer | nein | hoch | normal | projects |

## Schule und Lernen

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `semester` | Semester[] | langsam | selten | normal | learning |
| `faecher` | Fach[] | ja (Noten je Fach) | mittel | normal | learning |
| `stundenplan` | StundenplanEintrag[] | nein | selten | normal | learning |
| `hausaufgaben` | HausaufgabeEintrag[] | **ja** | hoch | normal | learning |
| `pruefungen` | PruefungEintrag[] | ja | mittel | normal | learning |
| `flashcards` | Flashcard[] | **ja** | **hoch** (jede Antwort) | normal | learning |
| `sprachen` | Record<…> | ja | hoch | normal | learning |
| `buecher` | Buch[] | ja | selten | normal | projects |

## Arbeit und Baustelle

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `baustellen` | Liste | kaum | selten | normal | projects |
| `baustelle` | BaustelleEintrag[] | **ja** (je Arbeitstag) | mittel | normal | projects |
| `baustellenMaterial` | MaterialPosten[] | ja | selten | normal | projects |
| `kollegen`, `materialien` | unknown[] | ja | selten | normal | projects |
| `urlaubsTage` | UrlaubsTage | nein | selten | normal | projects |
| `autoTracking` | AutoTracking | **ja** (Fahrten) | mittel | normal | projects |
| `elektriker` | Elektriker | ja | mittel | normal | learning |

## Geld

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `finanzen` | FinanzenState | **ja** (Buchungen) | **hoch** | **sensibel** (Opt-in) | finance |
| `finanzenExtra` | FinanzenExtra | ja | mittel | **sensibel** | finance |

## Körper

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `gesundheit` | Gesundheit | **ja** (Gewicht, Schlaf, Wasser, Blutdruck) | **hoch** | **sensibel** (Opt-in) | health |
| `notfallKontakte` | NotfallKontakt[] | nein | selten | sensibel | health |
| `notfallInfo` | Objekt | nein | selten | **sensibel** (Blutgruppe, Allergien) | health |
| `rezepte` | Rezept[] | ja | selten | normal | projects |
| `einkaufsliste` | EinkaufItem[] | schwankend | hoch | normal | projects |

## Privates — harte Grenze

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `passwoerter` | PasswortEintrag[] | ja | selten | **privat** — Tresor, verschlüsselt | settings |
| `tagebuch` | TagebuchEintrag[] | **ja** | mittel | **privat** | projects |

`darfAnKi()` gibt für `tresor`, `tagebuch` und `intima` **immer** `false`
zurück — unabhängig von jedem Schalter. Diese drei sind zusätzlich vom
Datenpaket-Export ausgenommen.

## Sonstiges und Technisches

| Feld | Typ | Wächst | Schreibt | Schutz | Domäne |
|---|---|---|---|---|---|
| `kontakte` | Kontakt[] | ja | selten | sensibel | projects |
| `dokumente` | DokumentMeta[] | **ja** | mittel | normal | documents |
| `atlas` | AtlasState | ja | selten | normal | home |
| `schnellNotiz` | string | nein | **hoch** (pro Tastendruck?) | normal | home |
| `zitatVerlauf`, `lieblingsZitate` | unknown[] | ja | selten | normal | home |
| `letzteAktionen` | unknown[] | **ja, unbegrenzt** | hoch | normal | — |
| `nutzungsStats` | Record<…> | **ja, unbegrenzt** | hoch | normal | — |

⚠️ `letzteAktionen` und `nutzungsStats` sind technische Protokolle **ohne
Obergrenze**. Das ist Master-Audit Nr. 51.

## `redOs` — der grosse Teilbaum

`redOs` ist optional und **selbstheilend** (`ros(db)` zum Schreiben,
`leseRedOs(db)` zum Lesen). Er enthält über 60 Unterfelder, darunter die
grössten Dauerwachser:

| Unterfeld | Wächst | Schreibt | Schutz |
|---|---|---|---|
| `notizen` | **ja** | hoch | normal (Export über Obsidian-Vault) |
| `gym.logs` | **ja** | **hoch** (jeder Satz) | sensibel |
| `fitness.*` | **ja** | hoch | sensibel |
| `trades` | ja | mittel | sensibel |
| `lexis.*` | **ja** | **hoch** (jede Antwort) | normal |
| `chats`, `memory` | ja | hoch | normal |
| `intima` | ja | selten | **privat** |
| `openaiKey`, `anthropicKey`, `ollamaSecret` | nein | selten | **privat** — API-Schlüssel |
| `zeitkapseln`, `reisen`, `kunden`, `inventar`, `projektBoard` | ja | selten | normal |

**Der gesamte `redOs`-Teilbaum ist vom Datenpaket-Export ausgenommen**, weil er
API-Schlüssel enthält.

---

## Was daraus folgt

1. **Sieben Felder sind die Hauptlast**: `kalender`, `flashcards`, `finanzen`,
   `gesundheit`, `redOs.notizen`, `redOs.gym.logs`, `redOs.lexis.*`. Sie wachsen
   dauerhaft **und** werden häufig geschrieben — und jeder einzelne Schreibvorgang
   serialisiert derzeit die **gesamte** Datenbank.
2. **`schnellNotiz` ist ein Verdachtsfall**: Wenn das Feld pro Tastendruck
   geschrieben wird, ist das der teuerste Vorgang überhaupt (Master-Audit Nr. 25).
3. **Zwei Protokolle laufen unbegrenzt** (Nr. 51).
4. **Die Schreibhäufigkeiten sind geschätzt.** Vor der Migration müssen sie
   gemessen werden (Nr. 24) — sonst wird nach Gefühl optimiert.

---

*Diese Datei mitpflegen, wenn Felder hinzukommen oder der Speicherort wechselt
(Master-Audit Nr. 52).*
