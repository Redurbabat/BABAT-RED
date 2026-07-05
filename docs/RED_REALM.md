# 🏙 RED REALM — Die lebende Welt von RED OS

> **RED Realm ist kein Spiel. RED Realm IST das Betriebssystem — als begehbare Welt.**
> Jede Datei ein Objekt. Jeder Ordner ein Gebäude. Jede Notiz ein Buch.
> Jeder Space ein Stadtteil. Alles verbunden.
> Master-Vision des Nutzers: 2026-07-05. Status: R0 (MVP) umgesetzt.

---

## 1. Philosophie & Kernentscheidung

**Realm ist eine ALTERNATIVE ANSICHT, kein zweites System** (Nutzer-Ergänzung —
und architektonisch die wichtigste Entscheidung):

- RED bleibt normal benutzbar (Sidebar, Bereiche, Fenster).
- **„Realm Mode"** verwandelt DIESELBEN Daten in eine begehbare Welt.
- Es gibt **keinen zweiten Datenbestand**: Realm ist eine **Projektion** über
  `DB` (localStorage `meinOrganizer_v4`) — wie der Universum-Graph, nur begehbar.
- Jede Aktion im Realm wirkt aufs echte System (Quest einsammeln = echte
  Mission, Buch öffnen = echte Notiz, Gebäude betreten = echter Bereich).
- Nichts wird umgebaut. Alles ist additiv. Realm kann jederzeit ignoriert
  werden, ohne dass RED etwas fehlt.

## 2. Architektur

```
DB (eine Quelle der Wahrheit)
 │
 ├─ Klassische Ansicht:  Spaces → Views (wie bisher)
 ├─ Universum-Graph:     baueUniversum(db)   → Knoten/Kanten   (Wissenswelt)
 └─ RED REALM:           baueRealm(db)       → Distrikte/Gebäude/Quests/Bewohner
                          │
                          └─ RedRealm.tsx (Canvas-Engine: Avatar, Kamera,
                             Kollision, Tag/Nacht, Interaktion)
```

- **`RealmService.baueRealm(db)`** ist eine reine Funktion: DB rein,
  Weltbeschreibung raus. Deterministisch (hash-seeded wie der Graph) —
  dieselben Daten ergeben immer dieselbe Stadt; neue Daten = neue Gebäude.
- **Engine**: Canvas 2D, 2.5D-Stadtansicht (Session-Prinzip: keine neuen
  Pakete, kein WebGL — dieselbe bewährte Technik wie Universum-Graph und
  Gargantua). three.js/Voxel/VR sind bewusst spätere Stufen (§6).
- **Interaktion → System**: Gebäude „betreten" = `onNavigate(tab)` bzw.
  Innenraum-Panel mit echten Einträgen; Quests = `tagesMissionen` +
  `sammleEin` (bestehendes XP-System, nichts doppelt).
- **Agenten als Bewohner**: die bestehende Agenten-Registry (`AGENTS`)
  liefert die NPCs — Chat läuft über `chatMitAgent` (gleiche Verläufe wie
  im RED-AI-Panel, stabile Agent-IDs).

## 3. Datenmodell (additiv — bewusst minimal)

Realm braucht fast NICHTS Eigenes, weil es eine Projektion ist:

```ts
// schema.ts — einziger neuer Teilbaum (optional, selbstheilend):
realm?: {
  avatarX: number; avatarY: number;   // letzte Position in Welt-Koordinaten
  skin: "city" | "cyberpunk" | "minimal" | "nacht";  // Welt-Skin
  besucht: string[];                   // betretene Gebäude (für „Neu"-Marker)
};
```

Alles andere ist abgeleitet (nie gespeichert):
- **Distrikt** = Space mit Daten `{ id, name, farbe, x, y, gebaeude[] }`
- **Gebäude** = Sammlung/Eintrag `{ id, typ, name, ico, groesse, tab, inhalte[] }`
  — Größe wächst mit der Datenmenge (mehr Notizen = größere Bibliothek)
- **Quest** = Mission/Hausaufgabe `{ id, titel, xp, erfuellt, ort }`
- **Bewohner** = Agent `{ agentId, name, emoji, distrikt }`

## 4. Welt-Abbildung (Vision → Projektion)

| RED-Bereich | Realm-Ort | Quelle (echte Daten) |
|---|---|---|
| Brain/Wissen | 📚 **Bibliothek** (Notizen = Bücher in Regalen), Archiv | `redOs.notizen` |
| Lexis | 🎓 **Universität** + Sprachlabor (Wörterbuch, Alphabet) | `redOs.lexis` |
| Learning/Schule | 🏫 **Campus** + Werkstatt (Fächer, Karten, Elektriker) | `faecher`, `flashcards` |
| Finance | 🏦 **Bank** (Kontostand, Einträge) + Börse (Invest) | `finanzen`, `redOs.invest` |
| Health | 🏥 Krankenhaus + 💪 **Fitnessstudio** (Gewohnheiten) | `gewohnheiten`, `gesundheit` |
| Atlas | 🚉 **Bahnhof** + Karte Schweiz (Orte, ÖV) | `atlas.orte` |
| Projects/Ziele | 🏗 **Baustellen** (Ziele = Bauprojekte, % = Baufortschritt) | `ziele` |
| Alltag | 🏘 Wohnviertel (Rezepte-Restaurant, Kontakte-Café, Bücher-Buchladen) | `rezepte`, `kontakte`, `buecher` |
| Universe/Graph | 🔭 **Planetarium** (Sprung in Wissenswelt & Gargantua) | Universum-Graph |
| CEO/Council | 🏙 **CEO-Turm** (höchstes Gebäude, Tagesprioritäten) | `computeHome`, Missionen |
| Dateien/Objekte | Notiz=Buch · Ziel=Baukran · Wort=Laternenschild · Karte=Hörsaal | Projektion |
| ToDos/Bugs | ⚔️ **Quests** (Missionen einsammeln = echtes XP) | `tagesMissionen`, `sammleEin` |
| Agenten | 👥 **Bewohner/NPCs** vor ihren Gebäuden, ansprechbar | `AGENTS`-Registry |

## 5. Roadmap (ehrlich kuratiert)

**R0 — MVP „Realm Mode v1" ✅ (dieser Ausbau)**
Begehbare 2.5D-Stadt (Canvas): Distrikte aus echten Spaces, Gebäude wachsen
mit Datenmenge, Avatar (WASD/Pfeile + Tipp-zum-Laufen für Handy), Gebäude
betreten → Innenraum-Panel mit echten Einträgen → Sprung in den Bereich,
CEO-Turm mit Tagesprioritäten, Quest-Log (echte Missionen, Einsammeln = XP),
Bewohner-NPCs (Agenten) mit Chat-Sprung, Tag/Nacht nach echter Uhrzeit,
4 Skins, Ambient-Animationen (Vögel, Autos, Fenster-Licht), Avatar-Position
persistent, Debug-Handle `__redRealm`, E2E-Tests.

**R1 — Lebendigkeit**: begehbare Innenräume (Raum-im-Raum statt Panel),
NPC-Bewegung/Tagesabläufe, Wetter aus Atlas-Wetterdaten, Jahreszeiten,
Quest-Marker über Gebäuden, Sound-Kulisse (Opt-in, redSound-Muster).

**R2 — Bauen & Karte**: „Bauen" = echte Objekte anlegen (neues Gebäude =
neues Projekt/Ordner), Straßen des Knowledge-Graphs (Kanten als Wege
zwischen Gebäuden), Atlas-Distrikt mit echtem OSM-Grundriss (MapLibre
existiert bereits im Projekt), GitHub-Industriegebiet (Repos/PRs/Commits
als Bauprojekte — braucht GitHub-API-Anbindung).

**R3 — Echtes 3D**: Evaluation three.js (ERSTE Abweichung von
„keine Pakete" — nur mit ausdrücklicher Freigabe, als eigener Lazy-Chunk),
First-Person-Modus, Infinite-World-Streaming, LOD/Instancing.

**R4 — Später (ehrlich)**: Raytracing, VR (WebXR), Voxel-Bauen à la
Minecraft, Physik-Engine, Sprach-NPCs mit Stimme, Multiplayer. Nicht
vorgetäuscht — dokumentierte Nordsterne.

## 6. Technik-Ehrlichkeit (CTO-Notiz)

- „GTA + Hogwarts + No Man's Sky" ist als **Gefühl** das Ziel, nicht als
  Engine-Anspruch von Tag 1. Der Weg dahin: erst die WELT-LOGIK sauber
  (Projektion, Interaktion, Lebendigkeit) mit leichter Technik — dann
  Grafik-Stufen zünden (R3). So bleibt Realm wartbar und mobil flüssig.
- Alle 16 Welt-Skins der Vision kommen stufenweise; R0 startet mit 4.
  Die Wissenswelt-Modi (Galaxy/Gehirn/DNA/Matrix …) existieren bereits im
  Universum-Graph — das Planetarium verlinkt sie, nichts wird doppelt gebaut.
- Externe Quellen (Wikipedia, GitHub, Supabase) folgen dem AI_STACK-Prinzip
  „nichts auf Vorrat": erst wenn der jeweilige Distrikt sie wirklich zeigt.

## 7. Tests

`test-realm.mjs`: Welt baut aus geseedeten Daten (Distrikte/Gebäude im
`__redRealm`-Handle), Avatar bewegt sich per Taste, Gebäude-Interaktion
öffnet Innenraum mit echten Einträgen, Buch-Klick navigiert zum Bereich,
CEO-Panel zeigt echte Prioritäten, Quest einsammeln erhöht `gamification.xp`,
Skin-Wechsel ändert Pixel-Farben, Position überlebt Reload, keine Exceptions.
