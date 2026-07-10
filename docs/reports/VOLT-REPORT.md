# ⚡ VOLT-REPORT — Team VOLT: Elektro-Simulator + Lernspiele + Lerninhalte

> Branch: `claude/team-volt-electrical-5ckxnl` · Session 2026-07-10
> Auftrag: 7 Blöcke (Schalt-Sim Basis → Erweiterung → Editor → Fehlersuche →
> Lernspiele → Lerninhalte → Abschluss). Liegt hier statt am Root, weil die
> RED-Constitution neue Root-Dokus verbietet (Regel 10).

## ✅ Erledigt

### Block 1 — Schalt-Simulator Basis (8 Schaltungen)
Die Vorlagen `elektro-sim-komplett.jsx` / `volt-runner-3d.jsx` lagen **nicht im
Repo** (auch `docs/simulator-konzept.md` existiert nicht) → komplette
Eigen-Implementierung, clean-room, keine Fremdcode-Übernahme.

Neues Modul **🔌 RED Schalt-Sim** (`app/src/apps/learning/schaltsim/`, Tab
`schaltsim`, Learning-Space, Gruppe „Schule & Elektro"):

- **Generische Simulations-Engine** (`services/SchaltSimEngine.ts`, ~700 Z.):
  Schaltungen sind reine DATEN (Bauteile + Drähte). Die Engine rechnet:
  Potenzial-Ausbreitung (L/N/PE/L1–L3/Trafo-Sekundär) über 0-Ohm-Kanten,
  Lasten als Widerstands-Kanten („führt Strom" = liegt auf einem Pfad zwischen
  zwei verschiedenen Potenzialen), **Kurzschluss-Erkennung** (0-Ohm-Pfad →
  LS/Sicherung löst aus), **Erdschluss → FI löst aus**, **Überlast** (Summen-
  Ampere > LS-Nennstrom), Relais-Flanken (Stromstoss/Treppenlicht/Nachlauf/
  Schütz/Zeitrelais), Zeit-Physik (Storen-Position, Boilertemperatur, PIR-
  Nachlauf), Trafo-Fixpunkt (Sekundärkreis lebt nur bei bestromter Primärseite),
  **Drehfeld-Richtung** aus der Phasenlage an U/V/W (Wende-Schaltung zeigt echt
  ↻/↺, weil K2 physisch zwei Phasen tauscht).
- **SVG-Schaltbilder** (`SchaltSymbole.tsx` + `SchaltBild.tsx`): IEC-angelehnte
  Zeichen, Aderfarben (braun/blau/grün-gelb/geschaltet), **animierter
  Stromfluss** (wandernde Strichelader, `prefers-reduced-motion` → statisch),
  Bedienung durch Antippen (Schalter/Taster/Wechsler/FI-Prüftaste/Reset),
  grosszügige Touch-Flächen für Mobile.
- 8 Basis-Schaltungen, je **eigener Screen + Aufgabe + Bedien-Steuerungen +
  Prüfungs-Infobox**: Ausschaltung (Schema 1), Wechselschaltung (Schema 3),
  Kreuzschaltung (3–6–3), Stromstoss, Treppenhaus-Automat (Zeitablauf im
  Zeitraffer), PIR-Bewegungsmelder, FI/RCD (Erdschluss-Simulation + Prüftaste),
  Sonnerie (Trafo 230→12 V).

### Block 2 — 12 weitere Schaltungen
„Haus & Wohnen": Serienschaltung (Schema 2), Boiler mit Thermostat (Regler
Solltemperatur, simulierte Wassertemperatur), Ventilator mit Nachlauf-Relais,
Dimmer (stufenlose Helligkeit), Zeitschaltuhr (simulierte Uhrzeit),
Dämmerungsschalter (Helligkeits-Regler), Mehrstellen-Schaltung (4 Taster —
„Schema 3 mit mehreren Tastern" fachlich sauber als Stromstoss-Vergleich zur
Kreuzschaltung umgesetzt), Steckdosenkreis mit FI + LS B13 (Überlast: 3
Steckdosen-Regler, >13 A → LS löst thermisch aus).
„Motoren & Gewerbe": Storenmotor (Auf/Ab-Taster, Endschalter stoppen am
Anschlag, Positions-Anzeige), Motorschutzschalter (3-polig, Überlast-Taste),
**Stern-Dreieck-Anlauf** (EIN/AUS, echte **Selbsthaltung** über Schütz-
Hilfskontakt, Zeitrelais schaltet nach 3 s Y→Δ mit Anzeige-Lampen),
**Wende-Schützschaltung** (gegenseitige **Verriegelung** über Öffner-Kontakte,
Drehrichtung aus Phasenlage). Alles CH/NIN-Rahmen, 230/400 V, 50 Hz.

### Block 3 — Editor (das grosse Ziel)
`SchaltEditor.tsx`: Bauteil-Palette (21 Typen: Einspeisung, Lampe, Schalter,
Taster, Wechsler, Kreuzer, Serie, Stromstoss, Treppenlicht, Schütz, FI, LS,
Sicherung, Trafo, Steckdose, Motor, Sonnerie, Dimmer, PIR, Klemme,
Fehlerstelle), Platzieren aufs Raster, **Pin-zu-Pin-Verdrahtung** mit
Aderfarben-Wahl, Werkzeuge Platzieren/Verdrahten/Bedienen/Entfernen —
**dieselbe Engine** simuliert live (geschlossene Strompfade, Kurzschluss,
Erdschluss). Speichern/Laden **lokal** in `redOs.schaltsim.eigene` (Cap 30,
Löschen nur mit Bestätigung). Falstad diente nur als gedankliches Vorbild —
kein GPL-Code, komplette Eigenentwicklung.

### Block 4 — Fehlersuche + Quiz
- **10 Fehlersuch-Aufgaben** (`data/fehlersuche.ts` + `FehlersucheView.tsx`):
  Schaltung lädt mit versteckt defektem Bauteil (`zustand.defekt` — leitet
  nicht, sieht normal aus). Ablauf wie auf der Baustelle: Störungsmeldung
  lesen → bedienen/Symptom nachvollziehen → Verdacht-Modus → Bauteil antippen →
  „ersetzen" → Anlage läuft + Lern-Erklärung. Falscher Verdacht → Hinweis.
  Deckt die klassischen Störungsbilder ab (gemeinsamer Pfad vs. einzelne
  Bedienstelle, Trafo-Quelle, Thermostat, FI-Kontaktsatz …). +25 XP je Aufgabe.
- **Schaltzeichen-Quiz** (Zeichen → Name, 18 Symbole aus dem eigenen
  SVG-Bestand, 10 Runden) + **Aderfarben-Trainer** (L1/L2/L3/N/PE ↔ Farbe,
  beide Richtungen). Bestwerte in `redOs.schaltsim`.

### Block 5 — Lernspiele (🕹 Volt Arena, Tab `voltarena`)
- **⚡ Volt Runner**: Canvas-Endless-Runner mit Fluchtpunkt-Perspektive
  (Pseudo-3D): 3 Spuren, Pylonen ausweichen, an **Quiz-Toren** die Spur mit der
  richtigen Antwort nehmen (Fragen aus dem 140er-Pool), 3 Leben, Tempo steigt.
  Steuerung: Pfeiltasten/A/D/Touch.
- **👾 Boss-Rush**: die 14 Elektro-Themen als Bosse (Canvas-Puls-Aura +
  Treffer-Animationen), je 3 richtige Antworten aus dem Themen-Pool = Boss
  besiegt, 3 Herzen für den ganzen Lauf; falsche Antwort zeigt die Erklärung.
- Beide speisen **XP ins bestehende Elektriker-Konto** (`db.elektriker.xp` —
  nichts gedoppelt); Bestwerte in `redOs.schaltsim`.

### Block 6 — Lerninhalte
- Die **140 MC-Fragen (14 Themen × 10)** existierten bereits
  (`data/elektroQuiz.ts`, Nachtschicht Block 3) — per Skript verifiziert:
  14×10, alle mit 4 Optionen, gültigem Index und Erklärung; sie fliessen
  bereits in Prüfungen (`fragenPool`) und ins SM-2-System
  (`themaKarten`/`fuegeThemaKartenHinzu` → `db.flashcards`). Nichts gedoppelt.
- **NEU: geführte Tutor-Lektion zu JEDER der 20 Schaltungen** (Was macht sie? /
  Wo im Alltag? / Prüfungsrelevanz / Merksatz) direkt in der Detail-Ansicht,
  plus Prüfungs-Infobox (4 NIN/CH-Fakten je Schaltung).
- Querverlinkung: Elektriker-Lernzentrum → Schalt-Sim + Volt Arena.

### Block 7 — Abschluss
- **E2E `tools/e2e/test-schaltsim.mjs`: 30 Checks grün**, komplett auf
  **390×844-Viewport (Mobile)** gefahren — inkl. Treppenlicht-Zeitablauf,
  FI-Auslösung, Stern-Dreieck-Selbsthaltung/Y→Δ, Wende-Verriegelung +
  Richtungsumkehr, LS-Überlast, Editor-Flow, Fehlersuche, Quiz, beide Spiele,
  0 JS-Exceptions.
- **Voll-Regression `smoke.mjs`: 34 Tabs + 4 Kern-Flows grün** (neue Tabs
  ergänzt).
- `tsc -b` + `oxlint` sauber (nur repo-übliche Warnklassen), `react/` frisch
  gebaut, `sw.js` v91→v92, Vanilla-App unangetastet.

## ⛔ Blockiert / bewusst abgewichen (ehrlich)

- **R3F/three.js NICHT verwendet** (Auftrag Block 5 nannte R3F): wäre eine
  neue grosse Dependency gegen die Projektregel „nichts auf Vorrat
  installieren"; ALLE RED-Engines (Universum, Realm, Arena, Metro) sind
  Canvas 2D. Beide Spiele sind Canvas-Pseudo-3D — gleiche Lern-Mechanik,
  kein Bundle-Wachstum. Echtes 3D = bewusste Zukunfts-Option.
- **Vorlagen-Dateien fehlten**: `elektro-sim-komplett.jsx`,
  `volt-runner-3d.jssx`, `docs/simulator-konzept.md` waren nirgends im Repo →
  alles neu gebaut (kein Blocker, nur Mehraufwand).
- **Stern-Dreieck vereinfacht**: Das Sim-Schema zeigt Netzschütz + Steuerkreis
  + Y/Δ-Anzeige; die echten K2/K3-Hauptstromkreise mit Wicklungsumschaltung
  sind in der Lektion/Infobox erklärt (im Schaltbild wäre das Prinzipschema
  überladen). Selbsthaltung + Zeitrelais sind ECHT simuliert.
- **Dimmer-Helligkeit** wirkt vereinfacht auf Lampen im selben Stromkreis
  (keine Netzwerk-Analyse pro Zweig) — für alle Lern-Schaltungen korrekt,
  im freien Editor eine bekannte Näherung.
- **VOLT-REPORT.md liegt unter `docs/reports/`** statt am Root (Constitution
  Regel 10: keine neuen Root-Dokus).

## 🧪 Testpunkte für den Betreiber (nach Deploy: Seite HART neu laden!)

1. Learning → Schule & Elektro → **🔌 Schalt-Sim**: „Ausschaltung" öffnen,
   Schalter antippen → Lampe leuchtet, Stromfluss wandert, „✅ erkundet"-Toast.
2. **Stern-Dreieck**: EIN nur kurz antippen → Motor läuft weiter
   (Selbsthaltung!), nach 3 s wechselt Y→Δ; AUS stoppt.
3. **Wende**: RECHTS ▶ → ↻; LINKS ◀ drücken während er läuft → passiert
   NICHTS (Verriegelung); erst AUS, dann LINKS → ↺.
4. **FI-Schaltung**: Verbraucher-Regler hoch, dann ⚡-Fehlerstelle antippen →
   FI fällt; FI antippen = zurücksetzen.
5. **Editor**: Einspeisung L + Einspeisung N + Lampe platzieren, verdrahten →
   Lampe leuchtet; speichern; unter „Meine Schaltungen" wieder laden.
6. **Fehlersuche** „Kellerlicht tot": bedienen, Verdacht-Modus, Lampe antippen
   → gelöst (+25 XP).
7. **Volt Arena**: Runner starten (Handy: links/rechts tippen), ein Quiz-Tor
   nehmen; Boss-Rush: 1 Boss besiegen → XP-Toast.
8. Elektriker-Lernzentrum: neue Buttons zu Schalt-Sim/Volt Arena sichtbar.

## Vorher / Nachher

| | Vorher | Nachher |
|---|---|---|
| Simulator | 48-Zellen-Platzierraster mit Checklisten-Prüfung (kein Stromfluss) | Echte Netz-Engine, 20 interaktive Schaltungen mit animiertem Stromfluss |
| Editor | — | Palette (21 Bauteile), Pin-Verdrahtung, Live-Simulation, Speichern/Laden |
| Fehlersuche | — | 10 Störungs-Aufgaben mit Symptom→Verdacht→Beheben-Flow |
| Schaltzeichen/Aderfarben | — | 2 Trainer mit Bestwerten |
| Lernspiele | Wissens-Arena (generisch) | + Volt Runner & Boss-Rush (Elektro-spezifisch, XP) |
| Tutor-Lektionen | 14 Themen-Texte | + 20 Schaltungs-Lektionen (Was/Alltag/Prüfung/Merksatz) |
| Fragen | 140 (verifiziert) | 140, Vollständigkeit skriptgeprüft |
| E2E | — für Elektro | 30 Checks (mobil) + Smoke 34 Tabs |
