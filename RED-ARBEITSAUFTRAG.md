# 🔴 RED-ARBEITSAUFTRAG — Master-Regeln + Nachtschicht (EINE Datei)
> TEIL A = dauerhafte Regeln (gelten IMMER, in jeder Session).
> TEIL B = der heutige Einsatz: 6–7 Stunden Nachtschicht, ohne Stopp durcharbeiten.
> Startbefehl an Claude Code: „Lies RED-ARBEITSAUFTRAG.md komplett. Teil A sind deine Gesetze. Führe dann Teil B Block für Block aus."

═══════════════════════════════════════════
# TEIL A — MASTER-REGELN (dauerhaft gültig)
═══════════════════════════════════════════

## A1) DIE VISION
BABAT RED ist ein **persönliches Betriebssystem (Personal OS)**.
Kernidee: **Jeder Bereich ist eine eigene, vollwertige App** — Learning, Health, Finance, Brain, AI sind wie Apps auf einem Homescreen, nicht Tabs einer Website.
- Jede Bereichs-App: eigene Akzentfarbe, eigenes Icon, eigenes App-Home mit den 2–3 wichtigsten Aktionen oben.
- Gleiche Grundstruktur überall (ModuleShell): Header → App-Home → **max. 4 Unterseiten**.
- Home = Homescreen: App-Kacheln + Tagesübersicht, sonst nichts.

## A2) TECH-STANDARDS (verbindlich)
| Zweck | Bibliothek | Regel |
|---|---|---|
| Diagramme & Statistiken | **Recharts** | Standard für ALLE Charts. Einheitlicher Stil via gemeinsame Theme-Datei. |
| Komplexe Visualisierung | **D3.js** | NUR wenn Recharts nicht reicht (Lern-Graph, Word-Galaxy). |
| 3D | **Three.js via React Three Fiber (+drei)** | 3D-Übungen, Word-Galaxy-Sterne. |
| UI-Animationen | **Framer Motion** | Übergänge 150–300 ms, dezent. |
| Einfache Effekte | **CSS-Animationen** | Hover, Glow — kein JS für Simples. |
| 2D-Spiele | **Canvas API** | Phaser nur bei echtem Spiel-Modul. |

Installation einmalig: `npm install recharts d3 three @react-three/fiber @react-three/drei framer-motion`
Verbote: keine Chart-Eigenbauten mit divs · keine zweite Chart-Bibliothek · `prefers-reduced-motion` immer respektieren.

## A3) STRUKTUR-GESETZE (ModuleShell)
Wiederverwendbare **ModuleShell** für JEDE Bereichs-App:
`<ModuleShell name="Health" icon="❤️" accent="#FF5C7A" tabs={[…max 4…]}>`
1. **Max. 4 Unterseiten pro Bereichs-App.** Learning neu: **Heute** · **Schule & Elektro** · **Sprachen** · **Werkstatt & Statistik** (Details in Teil B, Block 3).
2. Jedes App-Home: oben 2–3 Schnell-Aktionen, darunter Wochen-Chart (Recharts), darunter letzte Einträge.
3. **Leere Zustände sind Pflicht-Design:** jede leere Ansicht zeigt EINE klare Aktion — nie nur „0" oder Spinner.
4. **Lade-Zustände:** Skeleton-Loader; nach 8 s Timeout → Fehlermeldung + Retry.
5. Ordnerstruktur: `src/modules/<bereich>/` (AppHome, tabs/, components/, data/), Gemeinsames in `src/shared/`.

Akzentfarben (zentral im Theme): Home #8B9DFF · Learning #FFB84D · Brain #FF8AE2 · Finance #7CFC9A · Health #FF5C7A · AI #5CD9FF · Elektro-Inhalte #FFD400

## A4) DURCHARBEITEN-REGEL (Aufträge ohne Stopp)
1. **Erst planen, dann durchziehen:** Auftrag in nummerierte Schritte zerlegen (Plan kurz ausgeben), dann ALLE Schritte nacheinander — ohne anzuhalten.
2. **Keine unnötigen Rückfragen:** Unklar → sichere Annahme treffen, dokumentieren („Annahme: …"), weiter. Keine Bestätigung für normale Arbeitsschritte.
3. **Nicht auf halber Strecke aufgeben:** Fehler → selbst debuggen, bis zu 3 Lösungsansätze, dann als ⛔ blockiert markieren und mit dem NÄCHSTEN Schritt weiter.
4. **Fertig heißt fertig:** alle Schritte erledigt/blockiert dokumentiert · getestet (mobile!) · committet · Zusammenfassung geschrieben.
5. **AUSNAHMEN — IMMER stoppen und fragen:** Löschen von Dateien/Tabellen/Daten · Supabase-Schema/RLS/Auth · alles was Geld kostet oder Secrets berührt · Änderungen an der Constitution.

## A5) PHASEN-PLAN & DAUERBETRIEB
| Phase | Inhalt | Fertig wenn … |
|---|---|---|
| **1 — Fundament** | Bug-Fixes + Bibliotheken + Constitution-Update (A7) | Life Score korrekt, kein hängender Loader, Libs installiert |
| **2 — App-Shell** | ModuleShell + alle 6 Bereiche umstellen + Learning 8+→4 Tabs | Überall max. 4 Tabs, Leerzustände mit Aktion |
| **3 — Health/RED Gym** | 3D-Gym + Trainings-Log (Supabase) + Progressions-Charts + 30 Übungen | Training loggen läuft am Handy |
| **4 — Learning-Inhalte** | 140 Elektro-Fragen + Karten in 2 Taps + Heatmap | Alle Fragen drin |
| **5 — Finance & Tools** | 3-Tap-Erfassung + Monats-Charts + Sparziele + Elektro-Rechner (volt-und-eisen.jsx) | Ausgabe in 3 Taps |
| **6 — Home & Feinschliff** | App-Kacheln mit Live-Status + Wochenfilm mit echten Daten | Home zeigt Live-Status |

Dauerbetrieb: `PHASEN-STATUS.md` im Root führen (jeder Schritt: ✅/🔧/⛔ + Datum + 1 Zeile) · jede Session startet mit Lesen dieser Datei + PHASEN-STATUS, dann beim ersten offenen Schritt weitermachen · eine Phase komplett fertig, bevor die nächste beginnt · am Phasen-Ende: Handy-Test + Git-Tag (`phase-1`, …) + Phasen-Bericht · blockierte Punkte stoppen die Phase nicht.

## A6) SESSION-ARBEITSREGELN
1. Erst diese Datei + PHASEN-STATUS.md lesen, dann `git status` prüfen.
2. Nach jeder Aufgabe: mobil testen → einzeln committen (klare Message) → Häkchen setzen → 1 Zeile ins CHANGELOG.
3. NIEMALS: Tabellen ändern ohne Backup-Hinweis, Secrets committen, Sicherheitsregeln überspringen.
4. Session-Ende: kurze Zusammenfassung (neu / offen / was der Betreiber testen soll).

## A7) CONSTITUTION-ÄNDERUNGEN (behutsam, einmalig)
1. **ENTFERNEN:** das „RED REDUR"-Bypass-Codewort (hebelt die Schutzregeln aus — Sicherheits-/Review-Regeln gelten IMMER).
2. **ERGÄNZEN:** Tech-Standards-Tabelle (A2) als verbindlich.
3. **ERGÄNZEN:** Struktur-Gesetze (A3: max. 4 Tabs, ModuleShell, Leerzustand-Pflicht, kein Merge ohne Fehler-/Ladezustand).
4. **SONST NICHTS ÄNDERN.** Alle bestehenden Sicherheitsregeln bleiben unverändert.

═══════════════════════════════════════════
# TEIL B — NACHTSCHICHT (heutiger Einsatz, 6–7 Std.) 🌙
═══════════════════════════════════════════
> Der Betreiber schläft. Am Morgen muss die Website spürbar besser sein — stabiler, aufgeräumter, voller.
> Es gelten A4 (Durcharbeiten) + A6 (Sicherheit). Zusätzlich für diese Nacht:

## NACHT-REGELN
1. **TABU heute Nacht** (zusätzlich zu A4.5, auch wenn sinnvoll erscheinend): irgendetwas löschen — Dateien nur nach `/legacy/` verschieben. Supabase/Auth/Secrets/Constitution nicht anfassen; A7 wird NICHT heute Nacht ausgeführt, nur bei Tagsession mit Betreiber.
2. **Nach JEDEM Block:** Build muss laufen, dann committen mit `night: <Block> — <was>`. Ein kaputter Stand darf NIE der letzte Commit sein.
3. **Mobile-first** (~390px) — der Betreiber nutzt fast nur das Handy.
4. Bestehende Farb-Themes/Presets nutzen, KEIN neues Farbschema erfinden (Akzente: A3).
5. Alles in `NIGHT-REPORT.md` protokollieren: Punkt, Uhrzeit, Annahmen, Blocker.

## BLOCK 0 — SETUP & SICHERUNG (ca. 20 Min)
- [ ] `git status` + `git log`: ALLE ungepushten Änderungen committen und pushen (Stand sichern!).
- [ ] Branch `night-shift-1` von main — die ganze Nacht läuft auf diesem Branch.
- [ ] `NIGHT-REPORT.md` anlegen. Falls `PHASEN-STATUS.md` fehlt: anlegen.

## BLOCK 1 — BUG-EXTERMINATION (ca. 60 Min) 🐛
- [ ] **Life Score (Prio 1):** zeigt 100/100 obwohl 5/6 Kategorien leer. Fix: leere Kategorien fließen als 0 in den Durchschnitt ein + Untertitel „X/6 Bereiche aktiv". Überall konsistent: Home, Statistik, CEO-Briefing, Erfolge.
- [ ] **Word-Galaxy:** Spinner hängt endlos → Fehlerbehandlung + 8s-Timeout + Retry + Fallback-Text.
- [ ] Alle Ansichten systematisch durchgehen (Home, Learning, Brain, Finance, Health, AI + Unterseiten): hängende Loader, tote Buttons, Konsolen-Fehler → Liste in NIGHT-REPORT.md, fixen (max. 15 Min pro Fund, sonst ⛔ und weiter).
- [ ] Doppelte Agenten-Team-Liste auf der AI-Übersichtsseite entfernen (erscheint 2×).

## BLOCK 2 — REPO-HYGIENE (ca. 45 Min) 📦
- [ ] **README.md** schreiben (ersetzt „ka"): Was ist BABAT RED (Personal OS, local-first), Kern-Features (Learning/SM-2, AI Council, RED MAX, Finance, Health), Tech-Stack, Screenshot-Platzhalter, Setup, Verweis auf diese Datei. Max. 80 Zeilen, Deutsch.
- [ ] Die 2 offenen PRs bewerten: eindeutig veraltet → schließen mit Kommentar; unklar → NICHT mergen, in NIGHT-REPORT.md vorlegen.
- [ ] `CHANGELOG.md` mit allem aus dieser Nacht aktualisieren.

## BLOCK 3 — LEARNING WIRD VOLL (ca. 100 Min) 📚 *wichtigster Block!*
- [ ] **Elektro-Inhalte:** 14 Themen mit ECHTEN Inhalten — pro Thema: Erklärung (5–8 Sätze, Azubi-Niveau) + **10 Multiple-Choice-Fragen** (4 Optionen, 1 richtig, kurze Lösungserklärung). Themen: Ohmsches Gesetz · 5 Sicherheitsregeln · Leiterwerkstoffe & Farben · Reihen-/Parallelschaltung · Leistung & Arbeit · Spannungsfall · Querschnitte & Absicherung · Schutzklassen · IP-Schutzarten · RCD/FI · Messen · Kirchhoff · Trafo-Grundlagen · Motoren-Grundlagen. = **140 Fragen.** Fachlich korrekt (230/400V, 50Hz); keine erfundenen Normwerte — im Zweifel „Richtwert, Tabellenbuch prüfen".
- [ ] Fragen ins bestehende Quiz-/SM-2-System einbinden — „Elektrotechnik 0/14" wird real absolvierbar, Fortschritt zählt.
- [ ] **Tab-Konsolidierung:** 10+ Learning-Tabs → **4**: **Heute** (RED Path, fällige Karten, Coach) · **Schule & Elektro** (Fächer, 14 Themen, Prüfungen, Tutor) · **Sprachen** (Lexis, Reader, Word-Galaxy, Lern-Graph) · **Werkstatt & Statistik** (Kartenwerkstatt, Auto-Karten, Lernlabor, Arena). NICHTS löschen — nur als Unteransichten neu anordnen.

## BLOCK 4 — DESIGN-LEVEL-UP (ca. 90 Min) ✨
- [ ] **Leerzustände überall:** jede „0"-Ansicht bekommt EINE klare Aktion. Kein nackter Nullzustand mehr.
- [ ] **Skeleton-Loader** statt Spinner in allen Daten-Ansichten.
- [ ] **Übergänge vereinheitlichen** (Framer Motion, sonst CSS): 150–250ms, `prefers-reduced-motion` respektieren.
- [ ] **Konsistenz-Pass:** Abstände, Radien, Schriftgrößen angleichen (am Premium-Preset orientieren). Tab-Leisten: aktiver Tab immer sichtbar (Auto-Scroll).
- [ ] **Performance:** Lighthouse (mobile), die 3 größten Bremsen fixen. Ziel: spürbar schnellerer Handy-Start.

## BLOCK 5 — HEALTH BEKOMMT MUSKELN (ca. 60 Min) 💪
- [ ] Falls `eisen-3d-gym.jsx` vorhanden: als „Übungen" ins Health-Modul integrieren (eigenen Header/Nav entfernen, Health-Akzent). R3F/three bei Bedarf installieren.
- [ ] Falls NICHT vorhanden: Basis-Version bauen — mind. 14 Übungen (Name, Muskelgruppen, 4 Schritte, 3 Fehler, 1 Tipp) + 1RM-Rechner (Epley) + Pausen-Timer (60/90/120/180s). Ohne 3D ok — Inhalte vor Show.
- [ ] Trainings-Log: Übung + Gewicht + Wdh. + Sätze, lokal speichern, Verlauf. (Supabase NICHT heute Nacht.)

## BLOCK 6 — ABSCHLUSS & ÜBERGABE (ca. 30 Min) 🌅
- [ ] Smoke-Test: jede Hauptseite + die 4 neuen Learning-Tabs (mobile Viewport), keine Konsolen-Fehler.
- [ ] Finaler Build → committen → `night-shift-1` pushen. **KEIN Auto-Merge in main** — der Betreiber reviewt morgen.
- [ ] `NIGHT-REPORT.md` finalisieren: ✅ Erledigt · ⛔ Blockiert (Grund) · 💡 Vorschläge · 🧪 5 Test-Punkte für den Betreiber · Vorher/Nachher in 5 Sätzen.

## PRIORITÄT BEI ZEITNOT
**Block 1 (Bugs) > Block 3 (Elektro) > Block 4 (Design) > Block 2 > Block 5.** Lieber 4 Blöcke fertig als 6 halb.

## ZIELBILD FÜR DEN MORGEN
Ehrlicher Life Score statt Fake-100 · Learning mit 4 klaren Tabs · 140 echte Elektro-Prüfungsfragen · keine hängenden Spinner · überall handlungsfähige Leerzustände · eine README, für die man sich nicht schämt. Das ist „100 Level höher". ⚡
