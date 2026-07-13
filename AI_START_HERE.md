# AI_START_HERE - BABAT RED Handoff

Diese Datei ist der Einstieg fuer jede KI, die an BABAT RED weiterarbeitet.
Wenn du eine andere KI nutzt, gib ihr zuerst:

> Lies `AI_START_HERE.md`, `RED_CONSTITUTION.md`, `AGENTS.md`, `CLAUDE.md`, `docs/vision/VISION.md`, `docs/design/RED_VISUAL_STANDARD.md` und `docs/roadmap/ROADMAP.md`. Arbeite danach nach der RED Engineering Constitution und dem RED Visual Standard: nur additiv, teste alles und loesche nichts ohne Freigabe.

## 0a. RED Qualitäts-Gehirn (Standing Instructions, zuerst!)

`docs/RED_QUALITAETS_GEHIRN.md` — 10 Denkregeln + finales Gate für JEDE Abgabe
(Absicht lesen · zerlegen · verifizieren · Sicher/Wahrscheinlich/Annahme markieren ·
Selbst-Angriff · Vollständigkeit). Gilt modellunabhängig für jeden Agenten.

Installierte Design-Skills: `.agents/skills/` (taste-skill-Sammlung, via `npx skills add leonxlnx/taste-skill`).

## 0. RED Engineering Constitution (zuerst lesen!)

`RED_CONSTITUTION.md` (Repo-Root) enthaelt die 31 bindenden Arbeitsregeln
(Qualitaet vor Geschwindigkeit, Systeme statt Seiten, keine Duplikate,
keine halbfertigen Funktionen, Premium-UI, alles verbinden). Sie gilt fuer
JEDE KI und steht direkt nach den Sicherheitsregeln in Abschnitt 2.

## 1. Aktueller Grundsatz

GitHub `main` ist die aktuelle Wahrheit.
Nicht alte lokale Branches oder alte Chat-Zusammenfassungen ungeprueft ueber `main` pushen.

Aktuelle Haupt-App:
- Die RED-OS-App ist die Haupt-App.
- Die Struktur mit Spaces, Sidebar, Section-Navigation, Mobile-Navigation und Command-Palette bleibt erhalten.
- Verbesserungen sollen innerhalb dieser Struktur passieren.

## 2. Harte Sicherheitsregeln

- Keine Daten loeschen.
- Keine bestehenden Features entfernen.
- Keine Navigation gross umbauen, wenn der Nutzer es nicht ausdruecklich verlangt.
- Keine privaten Daten erfinden.
- Sensible Themen wie Bank, Steuer, Passwoerter, private Chats und Health-Daten nur auf ausdruecklichen Auftrag verarbeiten.
- Kein automatisches Senden von E-Mails, Nachrichten, Formularen oder Uploads.
- Keine API-Keys, Passwoerter oder Tokens in Code, Logs, Screenshots oder Dokumentation speichern.
- Ende-zu-Ende-Verschluesselung und Passwort-Tresor nie abschwaechen.
- Bei Unsicherheit mit `(?)` markieren.

## 3. Arbeitsweise fuer jede KI

Vor jeder Code-Aenderung:
1. `AGENTS.md` lesen.
2. `CLAUDE.md` lesen.
3. `docs/vision/VISION.md`, `docs/design/RED_VISUAL_STANDARD.md` und `docs/roadmap/ROADMAP.md` lesen.
4. Relevante Modul-Dateien lesen.
5. Kurz erklaeren, was geaendert wird.

Bei der Umsetzung:
- Kleine, modulare Aenderungen.
- Bestehende Services, Hooks und Komponenten wiederverwenden.
- Keine neuen grossen Abhaengigkeiten ohne Begruendung.
- Mockups klar als Mockup kennzeichnen.
- Datenmodelle nur erweitern, nicht brechen.

Nach der Umsetzung:
- Build/Test ausfuehren.
- Browser kurz pruefen, wenn UI betroffen ist.
- Geaenderte Dateien nennen.
- Sagen, was fertig ist und was noch Mockup ist.

## 4. Design-Regeln

Die vollstaendige und verbindliche Quelle ist `docs/design/RED_VISUAL_STANDARD.md`.
Sie gilt fuer Codex, Claude Code, Claude, Gemini, Cursor, Copilot, alle RED-Agenten
und menschliche Mitwirkende.

Kurzfassung:
- klassisches Graphit, warmes Elfenbein und sparsames Wolfram-Gold
- ruhig, filmisch, praezise und hochwertig; Inspiration statt Produktkopie
- Animation und 3D muessen Zustand, Daten oder Orientierung erklaeren
- keine globale Aurora-, Neon-, Blob- oder Effektfeuerwerk-Sprache
- `prefers-reduced-motion`, Performance, Mobile und Barrierefreiheit sind Pflicht
- angefasste Altbereiche schrittweise angleichen, keine unkontrollierte Massenmigration

## 5. Aktive Haupt-Spaces

- Dashboard
- Learning / Schule
- Finance
- Knowledge / Brain
- Documents
- Projects
- Health
- Alltag
- AI / RED Council
- Settings

Jeder neue Ausbau soll in einen dieser Spaces passen, statt neue Hauptbereiche unkontrolliert zu erfinden.

## 6. Prioritaeten

Aktuelle sinnvolle Reihenfolge:
1. Stabilitaet und Tests
2. Learning Space: Elektriker-Ausbildung, Note 6, Karteikarten, Pruefungsmodus
3. Sprachenlernen: Inhalte, Uebungen, Vokabeln, Schreiben, Sprechen
4. Knowledge / Brain: Obsidian-aehnliche Notizen, Wikilinks, Memory, Templates
5. Health OS: Dashboard, Wasser, Schlaf, Aktivitaet, Gym, Nutrition, Recovery
6. RED Council: Agenten sinnvoll mit Spaces verbinden

## 7. Was andere KIs nie tun sollen

- Nicht "alles neu machen".
- Nicht `main` mit alten Branches ueberschreiben.
- Nicht `node_modules` committen.
- Nicht geheime lokale Dateien committen.
- Nicht private Nutzerdaten in Doku schreiben.
- Nicht echte Health-, Finanz- oder Rechtsberatung behaupten.

## 8. Wenn die KI nicht sicher ist

Dann soll sie stoppen und kurz fragen:
- Soll das direkt umgesetzt werden oder erst als Plan?
- Darf diese Datei veraendert werden?
- Ist diese Information echt oder nur Annahme `(?)`?

## 9. Kurzprompt fuer neue KI-Sitzungen

```text
Du arbeitest an BABAT RED. Lies zuerst AI_START_HERE.md, RED_CONSTITUTION.md, AGENTS.md, CLAUDE.md, docs/vision/VISION.md, docs/design/RED_VISUAL_STANDARD.md und docs/roadmap/ROADMAP.md. GitHub main ist die Wahrheit. Arbeite additiv, loesche nichts, erfinde keine privaten Daten, teste nach Aenderungen und halte Design/Navigation stabil. Der klassische Graphit-Elfenbein-Gold-Stil ist der verbindliche Standard. Antworte auf Deutsch.
```
