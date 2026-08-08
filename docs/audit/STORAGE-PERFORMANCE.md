# Speicher-Leistung — Messungen

Gemessene Werte statt Schätzungen. Grundlage für die Entscheidung, welche Daten
nach IndexedDB wandern (Master-Audit Phase 2).

> **Stand 2026-08-04.** Bisher gemessen: Aufgabe **Nr. 25** (Schreiben beim
> Tippen). Offen: Nr. 23 (synthetische Datenbanken 0,5–10 MB) und Nr. 24
> (Schreibhäufigkeit je Bereich).

---

## Nr. 25 — Schreibt ein Eingabefeld pro Tastendruck? · **Nein**

**Warum das die wichtigste Einzelfrage war:** Ein Feld, das bei jedem Zeichen die
komplette Datenbank serialisiert und speichert, wäre der teuerste denkbare
Vorgang — bei einer 5-MB-Datenbank würde ein getippter Satz 40 × 5 MB schreiben.

### Ergebnis

| Messgrösse | Wert |
|---|---|
| Getippte Zeichen im Notiz-Editor | 42 |
| Datenbank-Schreibvorgänge dabei | **1** |
| Schreibvorgänge pro Zeichen | **0,02** |
| Datenmenge je Schreibvorgang | 19 kB (Demo-Datenbank) |

**Der Verdacht ist widerlegt.** Der Notiz-Editor speichert nicht pro Tastendruck.
Die Schnell-Notiz auf der Startseite ebenfalls nicht: Sie verwendet
`onBlur` statt `onChange` (`HomeView.tsx:173`) — also erst beim Verlassen des
Feldes.

### Was die Messung trotzdem bestätigt

Jeder einzelne Speichervorgang schreibt die **gesamte** Datenbank — hier 19 kB
für eine Demo-Datenbank. Bei einer real gewachsenen Datenbank ist das
entsprechend mehr. Das bleibt das eigentliche Thema und ist Master-Audit **Nr. 38**
(gezieltes Speichern statt Vollspeichern).

Nebenbei sichtbar geworden: Ein Notiz-Speichervorgang schreibt zusätzlich
`redOs.notizVersionen` — die Versionshistorie, die in **keiner** Sicherung liegt
(siehe `docs/architecture/SPEICHER-SCHLUESSEL.md`).

### Methode — und zwei Fehlversuche, die dazugehören

Gemessen im echten Browser (Playwright), indem `Storage.prototype.setItem`
umschlossen und je Schlüssel gezählt wurde; getippt mit 45 ms Verzögerung je
Zeichen in den geöffneten Notiz-Editor.

Zwei frühere Durchläufe lieferten „0 Schreibvorgänge“ — **beide waren ungültig**:

1. **Der Editor war nie offen.** Der Klick traf die Notiz nicht; es gab überhaupt
   kein Textfeld. Gemessen wurde also Tippen ins Leere.
2. **Der Zähler beobachtete den falschen Schlüssel.** Die Messung lief mit
   `?demo=1`, und der Demo-Modus schreibt nach `meinOrganizer_demo_v1` statt
   `meinOrganizer_v4`. Der Zähler sah deshalb nichts.

Erst die **Gegenprobe** hat das aufgedeckt: Wenn auch ein bewusst ausgelöstes
Speichern null Schreibvorgänge zeigt, misst nicht die App falsch, sondern das
Messgerät. Diese Gegenprobe gehört in jede Messung dieser Art — sonst wird ein
kaputtes Messgerät als „kein Problem“ gemeldet.

---

## Nr. 23 — Synthetische Datenbanken · `OFFEN`

Zu messen: `JSON.stringify`-Dauer, `localStorage.setItem`-Dauer und Gesamtgrösse
bei 0,5 / 1 / 5 / 10 MB, im Browser statt in Node. Gesucht ist die Schwelle, ab
der ein Speichervorgang länger als 50 ms dauert.

## Nr. 24 — Schreibhäufigkeit je Bereich · `OFFEN`

Zu messen: welche Domäne wie oft `update()` auslöst. Bis dahin gelten die
**Schätzungen** in `docs/architecture/DATENMODELL.md` — sie sind ausdrücklich als
solche markiert.
