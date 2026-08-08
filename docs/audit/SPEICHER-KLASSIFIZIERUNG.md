# Speicher-Klassifizierung — was bleibt, was wandert

Verbindliche Zuordnung je Datenfeld: **`localStorage` behalten** oder **nach
IndexedDB**. Grundlage für die Migrationsreihenfolge in Phase 2.

> **Stand 2026-08-04.** Master-Audit Nr. 26. Beruht auf drei erhobenen
> Grundlagen — nicht auf Vermutungen:
> - `docs/architecture/DATENMODELL.md` (Nr. 6) — welche Felder wachsen
> - `docs/architecture/SPEICHER-SCHLUESSEL.md` (Nr. 7) — 163 Schlüssel
> - `docs/audit/STORAGE-PERFORMANCE.md` (Nr. 23–25) — was das kostet

---

## Die Entscheidungsregel

Ein Feld wandert nach IndexedDB, wenn **beide** Bedingungen zutreffen:

1. Es ist eine Liste, die mit der Nutzung **dauerhaft wächst** und nie von
   selbst schrumpft.
2. Sein Wachstum ist **unbegrenzt** — es gibt keinen natürlichen Deckel.

Alles andere bleibt in `localStorage`. Dort ist der Zugriff synchron und
einfach; das ist für kleine, selten geänderte Werte ein Vorteil, kein Mangel.

**Warum diese Regel und nicht „was oft geschrieben wird“:** Nr. 24 hat gezeigt,
dass jede Aktion genau **einen** Schreibvorgang auslöst — es gibt kein
verstecktes Mehrfachschreiben einzusammeln. Teuer ist allein die **Grösse** der
Datenbank (Nr. 23: 2 MB → 92 ms, 5 MB → Ablehnung). Wer die Grösse senkt, senkt
die Kosten **jeder** Aktion, unabhängig davon, aus welchem Bereich sie kommt.

---

## Bleibt in `localStorage`

| Was | Warum |
|---|---|
| `profil`, `theme`, `settings` | klein, fest, selten geändert |
| `kategorien`, `semester`, `stundenplan`, `baustellen` | begrenzte Stammdaten |
| `urlaubsTage`, `globalTimer`, `schnellNotiz` | Einzelwerte |
| `pwHash`, `pinHash` | klein, sicherheitsrelevant — kein Grund zu wechseln |
| die 72 Oberflächen-Vorlieben (Nr. 7, Gruppe D) | gehören zum Gerät, nicht zu den Daten |

## Wandert nach IndexedDB — in dieser Reihenfolge

Die Reihenfolge ist **bewusst nach steigendem Risiko** sortiert: Das Verfahren
wird an harmlosen Daten erprobt, bevor es Unersetzliches anfasst.

| # | Feld | Wächst durch | Risiko | Warum an dieser Stelle |
|---:|---|---|---|---|
| 1 | `dokumente` | jede abgelegte Datei | gering | Die Dateiinhalte liegen **bereits** in IndexedDB — nur die Metadaten fehlen. Kleinster denkbarer Schritt, klare Ids. |
| 2 | `redOs.gym.logs` | jeden Trainingssatz | gering | Abgegrenzt, eigene Ids, gut getestet. Erster echter Dauerwachser. |
| 3 | `kalender` | jeden Termin | mittel | Grösster Wachser, braucht einen Index auf das Datum. Wiederkehrende Termine sorgfältig behandeln. |
| 4 | `finanzen.eintraege` | jede Buchung | mittel | Auswertungen müssen auf Zeiträume umgestellt werden; Summen dürfen sich **nicht** ändern. |
| 5 | `flashcards` + `redOs.lexis.*` | jede Lernantwort | mittel | Fälligkeits-Index nötig; Lernstände hängen an stabilen Ids. |
| 6 | `redOs.notizen` | jede Notiz | mittel | Verknüpfungen und Rückverweise müssen erhalten bleiben. |
| 7 | `baustelle` + `autoTracking` | jeden Arbeitstag / jede Fahrt | mittel | Rechtlich relevante Zeiten — besondere Sorgfalt beim Vergleich. |
| 8 | `tagebuch` | jeden Eintrag | **hoch** | **Privat.** Zuletzt, weil der Ausschluss von KI und Export mitwandern muss und vorher belegt sein soll, dass das Verfahren trägt. |

## Sonderfall: technische Protokolle

`letzteAktionen`, `nutzungsStats` und mehrere `redOs`-Protokolle wachsen
**unbegrenzt**, sind aber verzichtbar. Sie wandern **nicht** nach IndexedDB —
sie bekommen eine Obergrenze (Master-Audit Nr. 51). Das ist billiger und löst
das Problem vollständig.

## Sonderfall: die 51 ungesicherten Schlüssel

Die in Nr. 7 gefundenen Schlüssel mit echten Nutzerinhalten sind **kein**
Migrationsthema, sondern ein **Sicherungsthema** (Nr. 44). Sie zuerst in die
Datenbank zu holen, würde die Datenbank vergrössern — also genau das
verschlimmern, was Phase 2 behebt. Richtige Reihenfolge:

1. Erst Phase 2 (Grosse Listen raus aus `localStorage`).
2. Dann Nr. 44 entscheiden — und die betroffenen Daten gleich am **neuen**
   Zielort ablegen, nicht in der alten Haupt-Datenbank.

---

## Was diese Klassifizierung erwartbar bringt

Die acht Wanderer sind laut `DATENMODELL.md` genau die Felder, die dauerhaft
wachsen. Bleibt in `localStorage` im Wesentlichen ein fester Sockel aus
Einstellungen und Stammdaten — also ein Bestand, der **nicht** mit der Nutzung
wächst.

Damit verschiebt sich die in Nr. 23 gemessene 5-MB-Wand aus dem realistischen
Bereich heraus: Sie wird nicht mehr durch normales Weiterbenutzen erreicht.

> Ehrliche Einschränkung: Wie viel Prozent die Datenbank konkret schrumpft, lässt
> sich erst nach der ersten Migration messen — die Feldgrössen einer real
> gewachsenen Datenbank liegen mir nicht vor. Nach Schritt 1 und 2 sollte die
> Grösse erneut erhoben und hier eingetragen werden.
