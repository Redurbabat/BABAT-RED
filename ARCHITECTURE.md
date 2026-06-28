# BABAT RED — Architektur

Diese Datei erklärt, **welche Datei wofür zuständig ist** und **welche Regeln** beim
Weiterentwickeln gelten. Ziel: Auch in 5–10 Jahren noch wartbar.

> Faustregel: **Eine Änderung = eine Datei.** Wenn du für eine kleine Änderung
> mehrere Dateien anfassen musst, liegt etwas an der falschen Stelle.

---

## Die Schichten (von unten nach oben)

```
state/        Daten (Single Source of Truth)
services/     LOGIK — rechnen, validieren, speichern (KEIN DOM)
components/   wiederverwendbare UI-Bausteine (Button, Card, Charts)
pages/        RENDERN eines Bereichs (kein Rechnen)
workspace.js  Navigation zwischen den 5 Bereichen
```

**Datenfluss:** `pages` rufen `services` auf, `services` lesen/schreiben `state (DB)`.
Eine Page rechnet **nicht** selbst und greift **nicht** direkt in fremde Bereiche ein.

---

## Design-Prinzipien (das WARUM)

Nicht nur *wo* etwas liegt, sondern *warum* BABAT RED so gebaut ist:

1. **Eine Änderung bleibt lokal.** Eine Anpassung soll möglichst nur eine Datei
   betreffen. Das senkt das Risiko, an einer Stelle etwas zu reparieren und an
   einer anderen etwas zu zerstören.
2. **Daten existieren nur einmal.** Es gibt genau ein `DB`-Objekt (state). Keine
   zweite Kopie, kein „die Statistik hat eigene Zahlen". Alles liest dieselbe Quelle.
3. **UI enthält keine Geschäftslogik.** Pages rendern nur. Rechnen/Validieren/Speichern
   passiert im Service.
4. **Services geben kein HTML aus.** Ein Service kennt kein `document`, kein `innerHTML`.
   Dadurch ist er ohne Browser testbar (siehe financeService-Unittest).
5. **Komponenten sind wiederverwendbar.** Button/Card/Modal liegen in `components/ui.js`.
   Design 1× ändern → überall geändert.
6. **Lose Kopplung.** Ein Bereich verändert keinen anderen direkt. Wenn Daten eines
   anderen Bereichs gebraucht werden, läuft das über dessen Service, nicht über
   direkten Zugriff auf fremde Render-Funktionen.

---

## Verzeichnisstruktur

```
index.html              Lädt alle Scripts (Reihenfolge wichtig!)
style.css               Gesamtes CSS
sw.js                   Service Worker (Offline-Cache; CACHE-Version bei jeder Änderung erhöhen!)
manifest.json           PWA-Manifest

js/
 ├─ db.js               DB-Objekt + save()/load()  ← Single Source of Truth
 ├─ lang.js             8 Sprachen (T-Objekt, t(), applyLang)
 ├─ auth.js             Login/Supabase, unlock/lock, Session
 ├─ utils.js            Allgemeine Helfer (iso, esc, fmtDate, uid …)
 │
 ├─ components/
 │   ├─ ui.js           UI.button/card/modal/input/toast/confirm  ← Design 1× ändern → überall
 │   └─ charts.js       drawPieChart (bereichsübergreifend)
 │
 ├─ services/
 │   └─ financeService.js   Finanz-LOGIK (totals, monthCompare, byCategory, add/remove)
 │                          ← VORLAGE für weitere Services
 │
 ├─ pages/              Eigenständige Bereiche (nur Rendern + eigene Events)
 │   ├─ passwort.js     Passwort-Tresor (AES-GCM, Master-Passwort)
 │   ├─ tagebuch.js
 │   ├─ rezepte.js
 │   ├─ notfall.js
 │   ├─ kontakte.js
 │   ├─ auto.js         Auto-/Kilometer-Tracker
 │   └─ erinnerungen.js
 │
 ├─ kalender.js         Bereich Kalender (Privat)
 ├─ schule.js           Bereich Schule (Noten, Hausaufgaben, Stundenplan)
 ├─ baustelle.js        Bereich Arbeit (Stunden, Timeline)
 ├─ gesundheit.js       Bereich Gesundheit (Gewicht, Schlaf, Wasser …)
 ├─ gewohnheiten.js     Habits
 ├─ einstellungen.js    Einstellungen, Theme, Profil
 ├─ sprachen.js         Sprachen-Lernmodul
 ├─ misc.js             Sammeldatei (Home-Dashboard, Widgets, Rest)  ← wird weiter verkleinert
 ├─ pro.js              Gekapseltes "Pro"-Modul (IIFE + window-Exports): XP, QR,
 │                      Voice, Heatmap, Trend-Charts, Biometrie, Auto-Backup, KI
 ├─ workspace.js        Die 5 Bereiche + Navigation + Bereichs-Dashboards
 └─ init.js             Startpunkt (ruft initGate())
```

---

## Die 5 Bereiche (Workspaces)

Definiert in `workspace.js` → `WORKSPACES`. Jeder hat eigene Farbe + eigene Bottom-Nav.

| Bereich   | Farbe   | Funktionen |
|-----------|---------|------------|
| 🏠 Privat   | Pink   | Kalender, To-Dos, Ziele, Tagebuch, Kontakte |
| 🎓 Schule   | Blau   | Noten, Hausaufgaben, Stundenplan, Prüfungen |
| 🏗️ Arbeit  | Orange | Stunden, Statistik |
| 📚 Lernen   | Lila   | Gewohnheiten, Lernkarten, Bücher, Gesundheit, Rezepte |
| 💰 Finanzen | Grün   | Übersicht, Einkauf |

Bereichswechsel: Profilbild **oder** Pille oben links → `openWorkspacePicker()`.

---

## Regeln für neue Änderungen

1. **Logik → in einen Service** (`services/xyzService.js`), nicht in die Page.
   Vorlage: `financeService.js`. Service hat KEIN `document.` / kein DOM.
2. **Aussehen → in die Page** (`pages/xyz.js` oder Bereichs-Datei). Page rechnet nicht.
3. **Wiederholt sich UI?** → Baustein in `components/ui.js`.
4. **Daten** leben nur in `DB` (state/db.js). Keine zweite Kopie anlegen.
5. **Neues Script** → in `index.html` einbinden **und** in `sw.js` (ASSETS) eintragen
   **und** `CACHE`-Version in `sw.js` erhöhen (sonst sehen Nutzer die alte Version).
6. **Keine Funktion doppelt definieren** — beim Laden gewinnt die letzte, die andere
   wird still überschrieben (versteckte Bugs!). Prüfen mit:
   `grep -rhoE '^(async )?function [a-zA-Z0-9_]+' js/ | sed 's/function //' | sort | uniq -d`

---

## Sicheres Verschieben von Code (bewährtes Muster)

1. Block-Grenzen + Abhängigkeiten finden.
2. Per `sed -n 'X,Yp'` zeilengenau in neue Datei kopieren (kein Whitespace-Risiko).
3. Block aus Quelle löschen (`sed 'X,Yc\Kommentar'`).
4. `node --check datei.js` (Syntax) + „jede Funktion nur 1×" prüfen.
5. Im Browser testen (alle Bereiche rendern, Konsole fehlerfrei).
6. **Erst dann** committen. Nach JEDEM Schritt muss die App laufen.

---

## Bewusst NICHT geplant (Anti-Ziele)

Damit niemand (auch nicht das zukünftige Ich) in Versuchung gerät, alles umzubauen:

- **Kein React / Vue / Framework.** BABAT RED ist bewusst Vanilla-JS. Läuft überall,
  kein Lernaufwand für Fremde, kein Versions-Ballast.
- **Kein Build-Tool / Bundler.** Dateien werden direkt per `<script>` geladen.
  Einfaches Deploy (Dateien hochladen), einfaches Debuggen.
- **Kein TypeScript** (vorerst). Würde einen Build-Schritt erzwingen.
- **Single-File-PWA-Nähe beibehalten.** Eine überschaubare Zahl klar getrennter
  Dateien — kein npm-Abhängigkeits-Dschungel.

> Wenn das Projekt sehr viel größer wird, *kann* man diese Punkte neu bewerten.
> Aber es ist eine **bewusste** Entscheidung, kein Versäumnis.

---

## Entscheidungsprotokoll (kurz halten!)

Wichtige Architektur-Entscheidungen — damit „warum habe ich das so gebaut?" beantwortbar bleibt.

```
2026-06-28  Bereichsbasierte Navigation (5 Workspaces) statt einer langen Funktionsliste.
            Grund: Übersicht, "fühlt sich an wie 5 Apps".

2026-06-28  Code aus Monolith in pages/ + components/ + services/ aufgeteilt.
            Grund: "Eine Änderung = eine Datei", Wartbarkeit.

2026-06-28  finanzen.js nutzt FinanceService statt direkter Rechnung im Render.
            Grund: Lose Kopplung, Logik ohne DOM testbar.

2026-06-28  pro.js bewusst NICHT aufgeteilt.
            Grund: Schon sauber gekapselt (IIFE + window-Exports). Umbau = Risiko ohne Nutzen.

2026-06-28  PILOT Feature-Ordner: js/finanzen/ buendelt finanzen.js + financeService.js.
            Grund: "Eine Aenderung = ein Ordner". Wenn bewaehrt -> weitere Bereiche
            (schule/, gesundheit/ ...) gleich strukturieren. services/-Layer wird dann
            durch Feature-Ordner ersetzt. Nur EIN Pilot zuerst, kein Massen-Umbau.
```

---

## Bewusst offene Punkte (kein Bug, sondern To-do)

- **`db.js` → `state/db.js`** verschieben (Ordner existiert schon, leer).
- **`misc.js`** weiter verkleinern: Kalorien/Medikamente → `gesundheit.js`,
  Schulden → `finanzen.js`, Semester/Lernzeit → `schule.js`.
- **`showBiometricLoginBtn`** existiert doppelt (misc.js nutzt `biometricId`,
  pro.js nutzt `biometricEnabled`) — doppeltes *Feature*, braucht bewusste Zusammenführung.
- Weitere Services nach Bedarf: `healthService.js`, `schoolService.js`, `workService.js`.

---

*Stand: Architektur-**Grundlage** geschaffen (Schritte 1–7, Browser-getestet nach jedem Schritt).
Architektur ist nicht „fertig" — sie entwickelt sich mit dem Projekt weiter. Diese Datei
mitpflegen: bei wichtigen Entscheidungen einen Eintrag ins Protokoll, bei erledigten
To-dos den offenen Punkt streichen.*

**Empfohlene Reihenfolge beim Weiterarbeiten:**
1. 🏗️ Architektur sauber halten  2. 🐞 Bugs beheben  3. 🎨 UI verbessern
4. ⚡ Geschwindigkeit  5. ✨ Erst danach neue Funktionen.
