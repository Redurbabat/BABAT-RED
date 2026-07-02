# MEMORY — Gedächtnis-Architektur

RED OS unterteilt Erinnern in drei Schichten (gespeichert in
`DB.redOs.memory`, Teil des E2E-Backups):

## 1. Kurzzeit (Ereignis-Log)
- Was: einzelne Ereignisse („Prüfung Mathe eingetragen", „Daily Note erstellt",
  „Quiz 8/10 in NIN").
- Quelle: Automationen + Module melden über `merkeEreignis()`.
- Lebensdauer: die letzten ~200 Einträge, ältere fallen heraus —
  ABER erst nachdem die Wochen-Zusammenfassung sie verdichtet hat.

## 2. Mittelfristig (Wochen-Zusammenfassungen)
- Was: eine kompakte Zusammenfassung pro Kalenderwoche (Bilanz, Lern-
  fortschritt, erledigte Ziele, Auffälligkeiten).
- Quelle: Weekly Reflection (Automation, sonntags) — regelbasiert erzeugt,
  von lokaler KI verfeinert, wenn verfügbar.
- Lebensdauer: 26 Wochen rollierend.

## 3. Langzeit (Fakten & Präferenzen)
- Was: dauerhafte Wahrheiten („Nutzer ist Elektriker", „Ziel: Note 6",
  „bevorzugt dunkles Design", „Zahltag am 25.").
- Quelle: vom Nutzer bestätigt oder explizit angelegt; Agenten dürfen
  Fakten VORSCHLAGEN, nie still eintragen.
- Lebensdauer: unbegrenzt, editierbar.

## Kontext-Injektion
Der Orchestrator baut für jede Agenten-Anfrage einen Kontext aus:
Langzeit-Fakten (alle) + aktuelle Woche (Zusammenfassung) + die letzten
10 Kurzzeit-Ereignisse + Live-Daten des betroffenen Moduls.
