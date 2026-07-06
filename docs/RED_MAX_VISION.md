# RED MAX → BABAT RED — Vision, Mapping & Roadmap

> Antwort auf die „RED Max"-Vision des Nutzers (100-Punkte-Liste + App-Grid-
> Screenshots + Konzept-Visionen). Dieses Dokument ist **ehrlich**: Es zeigt,
> was in BABAT RED **schon existiert**, was **neu gebaut** wird und in welcher
> **Reihenfolge**. Grundprinzip bleibt: additiv, lokal-first, in unserem Look,
> auf Deutsch, nichts kaputt machen.

## Kernbotschaft

RED Max ist zu ~85 % bereits gebaut — BABAT RED **ist** das persönliche
Betriebssystem, das die Vision beschreibt (RED OS Shell, 40+ Bereiche, Universum-
Graph, Realm, LEXIS, Agenten, E2E-Backup). Statt „100 Apps neu" bauen wir die
**wenigen echten Lücken** und heben bestehende Engines sichtbarer hervor.

## Die 10 Module (100 Funktionen) — Status

| Modul | Status in BABAT RED |
|-------|---------------------|
| **1 RED OS Core** (1–10) | ✅ RED OS Shell (Boot, Dock, App-Grid), RED Studio (Layout/Nav), Themes/Presets, Performance-Profile, Offline-first, E2E-Cloud-Backup. „Fenster-/Plugin-System" = bewusst nicht (Web-App, kein Fenstermanager). |
| **2 RED Lexis** (11–20) | ✅ Wörterbuch (~11k), KI-Sprachlehrer, Grammatik-Labor, Sprachbaum/Wissenskarte, Dialekte, Wortfamilien/Synonyme (Sprachlabor), Herkunft, Redewendungen/Kultur. „Aussprache-Analyse" = offen (Audio). |
| **3 RED Learning** (21–30) | ✅ Lernpfade (**RED Path**), Wissensgraph, Spaced Repetition (SM-2), Active Recall (**RED Recall**/FSRS), Boss-Prüfungen (**RED Exam** + Prüfungs-Coach), Missionen, XP/Level, Statistiken, Schwächenanalyse, Lerncoach. |
| **4 RED Brain** (31–40) | ✅ Zweites Gehirn (Wissen/Notizen), Ideen-/Wissensnetz (Graph), Backlinks, Tags, Suche. „KI-Zusammenfassungen/Entscheidungsassistent" = teils (RED AI). |
| **5 RED Realm** (41–50) | ✅ Begehbare Welt (Distrikte aus Spaces, Gebäude wachsen mit Daten, CEO-Turm). Museum/Universität = als Ausbau möglich. |
| **6 RED AI** (51–60) | ✅ RED Council mit personalisierbaren Agenten (Assistent, Architekt, Lehrer, Übersetzer, Coach, Analyst …), Cloud-KI-Panel. |
| **7 RED Projects** (61–70) | ✅ Projekte, Ziele, Kalender, Baustelle, Fortschritt. Kanban/Roadmap/Wiki = teils/Ausbau. |
| **8 RED Finance** (71–80) | ✅ Budget, Ein-/Ausgaben, Sparziele, Invest-AI, Statistiken, KI-Analyse, Import. Verträge/Rechnungen = Ausbau. |
| **9 RED Health** (81–90) | ✅ RED Health OS (Schlaf, Ernährung, Wasser, Sport, Stimmung, Ziele, Berichte, Coach). |
| **10 RED Universe** (91–100) | ✅ Globaler Wissensgraph (10 Welten), App-Verbindungen, Zeitachse, Lebenskarte, Ökosystem. |

## Screenshot-Bereiche (RED Max App-Grid) → BABAT RED

**Vorhanden (nur Anzeige/Feinschliff):** Home, RED Lexis, Learning, Brain,
Documents, Council, Projects, Journal (Tagebuch), Finance, Health, Goals (Ziele),
Calendar, Reminders, Contacts, Shopping, Recipes, Books, Vehicles (Auto), School,
Electrician, Emergency, Vault, Realm, Atlas, Automator (Autopilot), Persona
(Agenten-Config), Profile/Settings, Time Machine (Zeitkapsel), Quest (Missionen),
Explorer (Universum/App-Grid), RED Nexus (Dashboard/CEO). **Intima** = ✅ neu gebaut.

**Echte Lücken (werden gebaut, in Reihenfolge):**
1. **RED Discover** ✨ — täglich abgeleitete Entdeckungen (Wissenslücken, fällige
   Dinge, Duplikate/Zusammenhänge, Statistiken). Rein `baueEntdeckungen(db)`.
2. **RED Memory** 🧠 — „erinnern statt suchen": lokale Volltext-/Filter-Suche
   über ALLE Bereiche nach Beschreibung/Zeit/Typ (Tresor/Tagebuch tabu).
3. **RED Metro** Ⓜ — Apps als Stationen, Datenflüsse als Linien (Canvas, aus
   echten Querverbindungen; Muster Universum-Graph-Engine).
4. **RED Museum / Story / Lab als eigene Spaces** — bestehende Engines (Realm,
   Wochenfilm, Simulator) sichtbar als eigene Kacheln.

## Konzept-Visionen → schon da / Idee

| Vision | Bezug in BABAT RED |
|--------|--------------------|
| RED Cosmos / Constellation / Neural Network | ✅ Universum-Graph (10 Welten, Sterne/Kanten) |
| RED Civilization / Castle / Planet Generator | ✅ RED Realm (wachsende Welt) |
| RED Time Machine / Story | ✅ Zeitkapsel + Wochen-Film |
| RED Life Graph | ✅ Life Score + Universum-Verbindungen |
| RED Satellite / Metro / Ocean | 🔜 Metro geplant; Satellite/Ocean = Graph-Modi |
| RED DNA (Objekt-Historie) | 🔜 Idee: Detail-Historie je Objekt |
| RED Memory Engine | 🔜 RED Memory (siehe Lücken) |
| RED Dreams / Discovery / Evolution | 🔜 Discover deckt „Discovery" ab; Dreams/Evolution = KI-Ausbau |
| RED Identity | ✅ Agenten-Personalisierung |

## Architektur-Note (RED Max „Kernel/Engines/Apps")

BABAT RED bildet diese Schichten bereits ab — nur anders benannt und **lokal-first**:
Store/Schema = Kernel · Wow-Baukasten + Shell = UI Engine · Agenten/RED-AI = AI
Engine · Wissen/Graph = Knowledge Engine · Cloud-Backup = Sync Engine ·
Autopilot/Missionen = Automation Engine · Universum = Universe Engine · die
`features/*`-Ordner = Apps. Ein Server-Rewrite (Postgres/Next/Expo) ist bewusst
kein Ziel (siehe `RED_LEARNING_SPACE_NEXT.md`).

## Reihenfolge der nächsten Schritte
1. ✅ RED Intima (privat, 18+) — **erledigt** (PR #171).
2. RED Discover → 3. RED Memory → 4. RED Metro → 5. Museum/Story/Lab-Spaces.
Je Bereich ein eigener PR, additiv, verifiziert, live.
