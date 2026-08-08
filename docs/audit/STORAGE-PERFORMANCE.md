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

## Nr. 23 — Was ein Speichervorgang kostet · **gemessen**

Werkzeug: `tools/perf/storage-benchmark.mjs` (wiederholbar). Gemessen im echten
Browser, Median aus 5 Läufen je Grösse. Die Testdatenbanken bestehen aus vielen
kleinen, gleichförmigen Objekten (Termine, Trainingssätze, Buchungen, Lernkarten,
Notizen) — so wächst die Datenbank auch in der Praxis.

| Grösse | Datensätze | `JSON.stringify` | `setItem` | **gesamt** | speicherbar? |
|---:|---:|---:|---:|---:|---|
| 0,53 MB | 2 800 | 1,7 ms | 21,1 ms | **22,8 ms** | ja |
| 1,03 MB | 5 400 | 2,9 ms | 37,8 ms | **40,7 ms** | ja |
| 2,04 MB | 10 600 | 5,9 ms | 85,7 ms | **91,6 ms** | ja |
| 5,02 MB | 26 000 | 29,5 ms | — | — | **NEIN — abgelehnt** |
| 10,02 MB | 51 800 | 31,1 ms | — | — | **NEIN — abgelehnt** |

### Zwei Schwellen

1. **Ab ~2 MB wird es spürbar.** Ein Speichervorgang dauert dort **91,6 ms** —
   deutlich über den 50 ms, ab denen eine Verzögerung wahrnehmbar wird. Und
   dieser Vorgang läuft bei **jeder** Änderung, auch beim Abhaken einer einzelnen
   Aufgabe.
2. **Ab ~5 MB ist Schluss.** `localStorage` lehnt den Schreibvorgang ganz ab
   (Quota). Das ist keine Verlangsamung mehr, sondern **Datenverlust**: Die
   Änderung ist im Arbeitsspeicher, aber nicht gespeichert.

Das Schreiben dominiert: Bei 2 MB entfallen 86 der 92 ms auf `setItem`, nur 6 ms
auf das Serialisieren. Ein schnellerer Serialisierer würde also fast nichts
bringen — das Problem ist der synchrone Vollschreibvorgang selbst.

### Ein Messfehler, der fast in die Tabelle gewandert wäre

Der erste Durchlauf zeigte bei 5 MB **5,7 ms** und bei 10 MB **14,9 ms** — also
*schneller* als bei 2 MB. Das sah nach einer erfreulichen Überraschung aus und
war ein Artefakt: Ein abgelehnter Schreibvorgang bricht sofort ab und wird
dadurch als „schnell“ gemessen. Der Fehler steckte in einem `try/catch`, das die
Ablehnung verschluckte.

Das Werkzeug zählt Ablehnungen jetzt und lässt die Zeitspalten in diesen Zeilen
**leer**, statt eine erfundene Zahl zu zeigen.

### Was daraus folgt

- Die Notwendigkeit von Phase 2 ist damit **belegt, nicht vermutet**. Bereits bei
  2 MB ist jeder Klick mit ~90 ms Verzögerung belastet.
- **Nr. 29 (Speicherplatz-Grenzen behandeln) wird dringend.** Bei ~5 MB scheitert
  das Speichern still — heute meldet der Code nur „Speicher voll“ auf der
  Konsole, für den Nutzer unsichtbar.
- **Nr. 38 (gezieltes Speichern) ist der eigentliche Hebel**, nicht ein
  schnelleres Serialisieren.

> Wiederholen mit: `node tools/perf/storage-benchmark.mjs` (Server auf Port 8952,
> Repo-Wurzel ausgeliefert).

## Nr. 24 — Schreibvorgänge je Nutzeraktion · **gemessen**

Werkzeug: `tools/perf/schreib-haeufigkeit.mjs`.

**Die gestellte Frage wurde präzisiert.** „Wie oft schreibt eine Domäne pro Tag“
hängt am Nutzungsverhalten und ist nicht objektiv messbar. Aussagekräftig ist:
**Wie viele vollständige Datenbank-Schreibvorgänge löst EINE Nutzeraktion aus?**
Ideal ist genau einer — jeder weitere schreibt dieselbe Datenbank ein zweites
Mal komplett und kostet bei 2 MB weitere ~92 ms.

| Aktion | Bereich | DB-Schreibvorgänge | je Vorgang | weitere Schlüssel |
|---|---|---:|---:|---:|
| Trade eröffnen | finance | **1** | 18,5 kB | 3 |
| Trainingssatz loggen | health | **1** | 18,6 kB | 2 |
| Notiz speichern | brain | **1** | 19,3 kB | 4 |

**Ergebnis: sauber.** Keine der geprüften Aktionen schreibt die Datenbank
mehrfach. Es gibt also kein verstecktes Mehrfachspeichern, das man vorab
einsammeln müsste — die Kosten kommen allein aus der Vollschreib-Strategie
selbst (Nr. 38).

Nebenbefund: Jede Aktion schreibt zusätzlich **2–4 weitere** Schlüssel
(Zeitstempel, Ansichtszustände, Notiz-Versionen). Die sind klein und
unproblematisch, erklären aber, warum `localStorage` mit 163 Schlüsseln belegt
ist (`docs/architecture/SPEICHER-SCHLUESSEL.md`).

Damit sind die **Schätzungen in `DATENMODELL.md` für die Spalte „Schreibt“
weiterhin Schätzungen** — sie beschreiben, wie oft ein Bereich im Alltag genutzt
wird, nicht wie teuer eine einzelne Aktion ist. Das ist als Einschränkung dort
vermerkt und für die Klassifizierung (Nr. 26) ausreichend: Entscheidend ist,
welche Listen **wachsen**, und das ist objektiv erhoben.

> Wiederholen mit: `node tools/perf/schreib-haeufigkeit.mjs`.
> Das Werkzeug meldet ausdrücklich, wenn eine Aktion **nicht** ausgeführt werden
> konnte — sonst läse man „0 Schreibvorgänge“ als gutes Ergebnis. Genau das ist
> beim ersten Lauf passiert: Der Gym-Reiter heisst „Verlauf“, nicht „Log“.
