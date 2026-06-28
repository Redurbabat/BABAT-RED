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

## Bewusst offene Punkte (kein Bug, sondern To-do)

- **`db.js` → `state/db.js`** verschieben (Ordner existiert schon, leer).
- **`misc.js`** weiter verkleinern: Kalorien/Medikamente → `gesundheit.js`,
  Schulden → `finanzen.js`, Semester/Lernzeit → `schule.js`.
- **`showBiometricLoginBtn`** existiert doppelt (misc.js nutzt `biometricId`,
  pro.js nutzt `biometricEnabled`) — doppeltes *Feature*, braucht bewusste Zusammenführung.
- Weitere Services nach Bedarf: `healthService.js`, `schoolService.js`, `workService.js`.

---

*Stand: Architektur-Refactoring Schritte 1–7. App lief nach jedem Schritt (Browser-getestet).*
