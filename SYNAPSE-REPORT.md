# 🧠 TEAM SYNAPSE — Report

> Revier: `app/src/apps/brain/` (+ eine Buch-Vorlage im Wissen-Service). Vanilla-App
> unangetastet. Branch `claude/team-synapse-brain-my1lw7` (kein Auto-Merge).
> Build grün · tsc/oxlint sauber · E2E + Smoke grün · mobil 390px geprüft.

---

## Kurzfassung

> **Batch (nur Branch): #49 Duplizieren · #65 Verbindungs-Statistik · #70 tote Links.**
> 📑 **#49:** Duplizieren-Button im Notiz-Kopf — Kopie mit gleichem Inhalt/Ordner,
> Titel „… (Kopie)", öffnet direkt im Editor. 🔢 **#65:** Karte in der Graph-Pflege —
> Links gesamt, Ø je Notiz, vernetzte Notizen, tote Links. 👻 **#70:** Karte listet
> [[Ziele]], zu denen keine Notiz existiert (dieselben wie die 👻-Ghost-Knoten im Graph),
> mit Hinweis zum Anlegen/Korrigieren.
> **Test:** `tools/e2e/test-batch14.mjs` 🟢 (⚠️ Lehre: Playwright-`hasText` ist
> case-insensitiv — „Tote Links" traf auch „tote Links" in der Nachbar-Karte; Selektoren
> mit eindeutigem Titel-Zusatz) · Smoke 38 Tabs grün · `sw.js` → **v155**.

> **Batch (nur Branch): #63 Sprung-Historie · #17 Knoten-Icons.**
> 🧭 **#63:** ◀/▶ im Wissen-Kopf — vor/zurück durch die zuletzt geöffneten Notizen
> (Session-intern, max 20; erscheint erst, wenn es Historie gibt). 🔤 **#17:** Schalter
> „Icons" im Graph — kleines Typ-Emoji an jedem Knoten (`UNI_TYP_ICON`, nur vordere
> Knoten, gemerkt). **Ehrlich kuratiert (existierte schon):** #6 Fokus-Modus =
> Klick-Fokus dimmt Nachbarn, #15 Partikel-Strömung = Partikel-Fasern, #16 Tiefen-Nebel
> = Tiefen-Alpha, #10 verwaiste Knoten = „verbinde-mich"-Ring (Batch 8).
> **Test:** `tools/e2e/test-batch13.mjs` (Eins→Zwei→Drei, ◀◀▶ trifft die richtigen
> Notizen; Icons gemerkt + rendert; mobil 390px) 🟢 · Smoke 38 Tabs grün · `sw.js` → **v154**.

> **Batch (nur Branch): #56 gespeicherte Suchen · #22 Traum-Modus · #25 Sound beim Verknüpfen.**
> 🔖 **#56:** aktuelle Suche/Filter als Chip merken (localStorage, max 8) — Tap wendet sie
> wieder an, ✕ löscht. 🌙 **#22:** Traum-Modus im Graph — alles driftet langsam (Bewegung
> ×0,3, Rotation ×0,45, Pulse seltener) + dunkle Nacht-Vignette; gemerkt. 🔔 **#25:**
> dezenter Erfolgston beim Verknüpfen in der Graph-Pflege — über `spieleErfolg()` aus dem
> bestehenden Sound-System (Standard AUS; E2E prüft: ohne Opt-in entsteht KEIN AudioContext).
> **Test:** `tools/e2e/test-batch12.mjs` 🟢 · Smoke 38 Tabs grün · `sw.js` → **v153**.

> **Batch (nur Branch): #48 Emoji-Reaktionen · #12 Zufalls-Notiz · #64 Aktivität je Tag.**
> 😊 **#48 Reaktionen:** EIN Emoji-Stempel je Notiz (👍 ❤️ 💡 🔥 🤔) — Schema additiv
> (`WissenNotiz.reaktion?`), Tap toggelt, erscheint auch in der Notiz-Liste.
> 🎲 **#12 Wiederentdecken:** Button im Wissen-Kopf öffnet eine zufällige (nicht
> archivierte) Notiz. 📊 **#64 Aktivität:** Karte in der Graph-Pflege — Notizen je Tag
> (30 Tage, neu + überarbeitet, lokale Tagesgrenze, reine Ableitung).
> **Test:** `tools/e2e/test-batch11.mjs` (Reaktion gespeichert + Liste + Toggle,
> Zufalls-Notiz öffnet, Aktivität zählt korrekt, mobil 390px) 🟢 · Smoke 38 Tabs grün ·
> `sw.js` → **v152**.

> **Batch (nur Branch, kein main — Nutzer-Regel): 🔔 Pflege-Badge · #9 Kantendicke · #96 Teilen.**
> 🔔 **Pflege-Badge:** der Denk-Netz-Nav-Eintrag zeigt jetzt live die Anzahl offener
> Graph-Pflege-Vorschläge (`offeneVorschlaegeGecacht`, 30-s-Cache — Badges laufen bei
> jedem Render; Cache wird beim Annehmen/Ablehnen geleert). Weiterhin NUR Vorschläge.
> 🧵 **#9 Kantendicke = wie oft zusammen geöffnet:** Sprünge Notiz→Notiz zählen als Paar
> (`merkePaar`/`lesePaare` in NotizBesuche.ts, localStorage, nie DB/Cloud, Kappe 400) —
> der Graph zeichnet die [[Link]]-Kante zwischen oft zusammen geöffneten Notizen dicker.
> 📤 **#96 Notiz teilen:** Teilen-Button an der Notiz — am Handy übers System-Menü
> (Web-Share-API), ohne Share-Unterstützung ehrlicher Fallback auf den .md-Export.
> **Test:** `tools/e2e/test-batch10.mjs` (Paar gezählt, Web-Share gestubbt + aufgerufen,
> Badge sichtbar, Graph + mobil 390px, keine Exceptions) 🟢 · Smoke 38 Tabs grün ·
> `sw.js` → **v151**.

> **Erweiterung (SYNAPSE-ERWEITERUNG-DATAVIEW): Graph als Dashboard + Wartungs-Agent.**
> Neuer Tab **🩺 Graph-Pflege** (`knowledge/pflege`, in der Denk-Netz-Gruppe).
> **Teil 1 — Dataview-Abfragen** (`GraphPflegeService.ts`, stützt sich auf vorhandene
> Primitive): Diese Woche · Waisen · zu lange isoliert · meistverlinkt · wiederkehrende
> Themen · wachsende Cluster · Lücken · ungelinkte Erwähnungen — jede Karte mit Zähler +
> „🕸 Im Graph zeigen" (Handoff markiert die Knoten cyan im 3D-Graph). Live-Zähler oben
> („6 Waisen · 2 wachsende Cluster · …").
> **Teil 2 — Wartungs-Agent mit HARTEN Grenzen** (der Kern): **vorschlagen statt
> umschreiben** · **markieren statt entscheiden** · **nur Graph-Pflege** · **wenige gute
> Vorschläge (Kappe 6)** · **Mensch im Kreis** (jeder Vorschlag: ✓ Annehmen / ✕ Ablehnen;
> Abgelehntes kommt nie wieder). Der Agent ändert NICHTS von selbst — erst dein Tap auf
> „Annehmen" führt die EINE konkrete Aktion aus (Link setzen / Übersichtsnotiz anlegen).
> **Teil 3 — Warnungen beachtet:** reiner Vorschlags-Modus, keine Auto-Änderungen, Schema
> simpel. **Test:** `tools/e2e/test-pflege.mjs` (Zähler, Vorschlag annehmen → Link wirklich
> eingefügt, ablehnen → gemerkt, „im Graph zeigen" → Markierung, mobil 390px) 🟢 · Smoke
> 37 Tabs grün · `sw.js` → **v142**.


Das Brain hat jetzt eine **neue Graph-Welt „Neuronal"** — ein lebendes Neuronen-Netz,
dessen **Synapsen feuern** (Lichtimpulse wandern die Kanten entlang) und dessen Neuronen
**sanft pulsieren wie ein echtes Gehirn**. Dazu die drei fest gewünschten Regler:
**Bewegungs-Intensität** (ruhig ↔ lebendig), **3D-Aus / Leistungs-Modus** für schwache
Geräte, und weiterhin voll respektiertes **`prefers-reduced-motion`**.

Block 1 (Obsidian-artige Wissensbasis) war bereits nahezu vollständig vorhanden — der
Audit ist unten dokumentiert; ergänzt wurde die fehlende **Buch-Vorlage**.

---

## Block 1 — Wissen sammeln & verknüpfen (Audit-Ergebnis)

| Feature | Status | Fundort |
|---|---|---|
| Markdown-Notizen + Live-Vorschau | ✅ existiert | `wissen/components/Markdown.tsx`, `WissenView.tsx` |
| `[[Wikilinks]]` erkennen + **Autocomplete beim Tippen** | ✅ existiert | `NotizExtras.tsx` (`NotizTextarea`, `data-e2e="wikilink-autocomplete"`) |
| Automatische Backlinks | ✅ existiert | `WissenService.backlinks()`, Anzeige `WissenView.tsx` |
| PARA-Kategorien + Inbox-Flow | ✅ existiert | `WissenService.ORDNER`, Dashboard-Schnellnotiz |
| Tags, Volltextsuche (BM25), Vorlagen | ✅ existiert | `parseTags`, `sucheNotizen`, `seedVorlagen` |
| **Obsidian-Export** (.md + [[Links]], PARA-Ordner, ZIP) | ✅ existiert | `VaultExport.ts` (eigener ZIP-Writer) |
| **Obsidian-Import** (.md zurück) + Zwei-Wege-Ordner-Sync | ✅ existiert | `VaultImport.ts`, `VaultSync.ts` (File System Access API) |
| Auto-Link-Vorschlag (erwähnte Begriffe) | ✅ existiert | `WissenView.tsx` (`EditorToolbar` → `verlinke()`) |
| Notiz-Versionen · Pin/Favorit · Papierkorb | ✅ existiert | `NotizVersionenService`, `favorit`, `inPapierkorb` |
| Wortzähler / Lesezeit | ✅ existiert | `WissenView.tsx` |
| **Buch-Vorlage** (#31) | 🆕 **NEU** | `WissenService.seedVorlagen` (idempotent nachgezogen) |
| ECHO-Wochensynthese (KI) | ⛔ offen | Chat „Frage an mein Wissen" existiert (`Denkpartner`), reine Wochen-Synthese = späterer ⭐-Posten (KI-abhängig) |

---

## Block 2 — Der lebendige Graph 🌌

### 🧠 NEU: Welt „Neuronal" (das Highlight)
- **Eigenes kortikales Layout** (`stil === "neuronal"` in `RedWissensGraph.tsx`): Hubs =
  Areale auf einer Kugelschale, Neuronen dicht darum, alle sanft auf eine **gefaltete
  Kortex-Schale** (Radius ~0,78–1,12) gezogen → echtes 3D-Netz mit Tiefe (statt der
  zwei Hemisphären der alten „Hemisphären"-Welt).
- **Synapsen feuern** (⭐#1/#3): Klick auf ein Neuron löst eine **Kaskade** aus —
  Lichtpulse wandern die Kanten entlang, Nachbarn feuern verzögert weiter
  (Wahrscheinlichkeit sinkt je Hop), begrenzt durch eine **Refraktärzeit**.
- **Spontanes Ruhe-Feuern**: im Neuronal-Modus feuern laufend zufällige Neuronen von
  selbst — das Netz „lebt". Rate skaliert mit der Bewegungs-Intensität.
- **Feuer-Blitz** je Neuron: kurzer heller Lichthof + Radius-Puls beim Feuern.
- **Ruhe-Pulsieren / Atmen** (⭐#2): jedes Neuron atmet leicht (Radius-Sinus, deterministisch phasenversetzt).
- **Neuro-Kern** statt schwarzem Loch: weich pulsierender violetter „Hirnstamm" im Zentrum.

### Bestehende Welten
- 10 Welten weiterhin da (Galaxy, Kugel, Scheibe, Baum, Hemisphären, DNA, Sonnensystem,
  Spinnennetz, Atom, Zeitachse) — **alle** profitieren jetzt vom Bewegungs-Regler und
  vom Leistungs-Modus. „Gehirn" wurde zu **„Hemisphären"** umbenannt (Icon ◑), damit
  🧠 eindeutig die Neuronal-Welt ist.

### Regler (fest gewünschter Technik-Hinweis)
- **🌊 Bewegungs-Intensität** — `🍃 ruhig (0.4)` · `🌊 normal (1.0)` · `⚡ lebendig (1.8)`:
  skaliert Orbital-Drift, Ambient-Pulse, Auto-Rotation, Band-Rotation und die Feuerrate.
  Gemerkt (`localStorage redOs.graphMotion`), live per Ref (kein Engine-Neustart).
- **🧊/▭ 3D-Aus (Leistungs-Modus)** für schwache Geräte: **orthografische** (flache)
  Projektion + alle teuren Effekte aus (Drift, Partikel-Fasern, Pulse, Auto-Rotation).
  Gemerkt (`localStorage redOs.graph3d`).
- **`prefers-reduced-motion`**: schaltet Drift/Pulse/Rotation/Feuern komplett ab (bestand, bleibt).

---

## 🧪 Testpunkte

- `app/`: `npx tsc -b` ✅ · `npx oxlint` ✅ (nur vorbestehende Markdown-Warnung) · `npm run build` ✅
- **Neuer E2E**: `tools/e2e/test-synapse.mjs` — seedt ein Notiz-Netz mit [[Wikilinks]],
  prüft: Welt „neuronal" aktiv · Neuronen auf der Kortex-Schale (12) · Bewegungs-Regler
  merkt 0.4/1.8 · Neuron-Feuern per Klick (Screenshot) · 3D-Aus gemerkt + rendert flach
  weiter · **mobil 390px** rendert · **keine JS-Exceptions**. → 🟢 komplett grün.
- **Smoke-Regression**: `tools/e2e/smoke.mjs` (jetzt inkl. `knowledge/wissensgraph`):
  35 Tabs + 5 Kern-Flows → 🟢 keine Exceptions.
- `sw.js` v127 → **v128** (gecachte Dateien geändert → Nutzer bitte **hart neu laden**).

## Vorher / Nachher
- **Vorher**: 10 Welten, Neuron-Optik + Pulse waren in ALLEN Welten gleich; kein eigener
  „Neuronal"-Modus, kein Bewegungs-Regler, kein 3D-Aus-Schalter.
- **Nachher**: dedizierte, feuernde **Neuronal-Welt** als Highlight + globaler
  **Bewegungs-Regler** + **Leistungs-/3D-Aus-Modus** → schön UND auf schwachen Geräten nutzbar.

## Bewusst NICHT gemacht (ehrlich)
- „Frage an mein Wissen"-Ausbau, weitere Block-3-⭐: nächste Sessions
  (Doc-Regel „pro Session 3–5, ⭐ zuerst").
- Kein Auto-Merge, kein Push auf `main` (Nutzer-Freigabe nötig).

### ✅ Batch: #21 Heatmap · #67 Bereich fokussieren · #98 Rückblick
- **#21 Heatmap** (Graph, „🔥 Heatmap"): oft geöffnete Notizen glühen warm. Jeder
  Notiz-Aufruf wird lokal gezählt (`NotizBesuche.ts`, localStorage — nie DB/Cloud,
  selbst-kappend), das Overlay normiert nach der höchsten Besuchszahl.
- **#67 Bereich fokussieren** (Graph, Dropdown „🧩 Alle Bereiche"): isoliert einen
  Space/Hub — nur dieser Bereich + seine Einträge bleiben sichtbar (Zentrum bleibt).
- **#98 Rückblick** (ECHO-/Denken-Bereich, „🕰 Damals notiert"): zeigt Notizen, die
  rund ein halbes / ein / zwei Jahre zurückliegen — rein aus dem Erstelldatum abgeleitet,
  erscheint nur, wenn es Treffer gibt.
- **Test:** `tools/e2e/test-batch8.mjs` — Notiz-Öffnen zählt Besuch, Heatmap-Schalter
  gemerkt, Bereich-Fokus zeigt nur den gewählten Space (6 → 13 beim Aufheben), Rückblick
  zeigt „vor einem Jahr", mobil 390px, keine Exceptions. → 🟢 grün.
  Smoke 36 Tabs grün · `sw.js` v134 → **v135**.

### ✅ Batch: #75 Frage an mein Wissen · #7 Zeitreise abspielen · #24 Vollbild
- **#75 Frage an mein Wissen** (Panel im ECHO-/Denken-Bereich): stell eine Frage, RED holt
  per **BM25-Retrieval** die relevantesten Notizen (Quellen werden IMMER gezeigt, offline)
  und ECHO **beantwortet sie ausschließlich aus deinen Notizen** (zitiert [[Titel]], sagt
  ehrlich, wenn etwas fehlt). `relevanteWissensNotizen` + `frageAnWissen` (nutzt vorhandenes
  `sucheNotizen`/BM25 + `kiChat` — nichts gedoppelt). Unterschied zum sokratischen
  Denkpartner: hier wird geantwortet, nicht (nur) gefragt.
- **#7 Zeitreise abspielen**: neben dem Cutoff-Slider ein „▶ Abspielen" — animiert das
  Wachstum deines Netzes von früh nach heute (aus bei `prefers-reduced-motion`).
- **#24 Vollbild-Graph**: „⛶ Vollbild" macht den Graph bildschirmfüllend (CSS-fixed, auch
  am Handy), ESC/„✕" schließt.
- **Test:** `tools/e2e/test-batch7.mjs` — Q&A findet die richtige Quell-Notiz, Zeitreise-
  Cutoff wächst beim Abspielen, Vollbild an/aus, mobil 390px, keine Exceptions. → 🟢 grün.
  Smoke 36 Tabs grün · `sw.js` v133 → **v134**.

### ✅ Weitere Graph-⭐ (Batch): #5 Cluster · #11 Kürzester Pfad · #13 Mini-Map
- **#5 Cluster-Färbung** (Palette „🧩 Cluster"): färbt jeden Knoten in der Farbe seines
  Bereichs/Hubs → Themen-Inseln auf einen Blick. Live per Ref, gemerkt.
- **#11 Kürzester Pfad** (Panel „🧭 Pfad"): zwei Titel eingeben → **BFS** über die Kanten
  findet den kürzesten Weg, hebt Knoten + Kanten **golden** hervor, dimmt den Rest, zeigt
  die Stationen als Text (z. B. *Obsidian → Brain → Fokus*). Fliegt zum Start. Klare
  Fehlermeldung bei unbekanntem Knoten / keiner Verbindung.
- **#13 Mini-Map** (Schalter „🗺"): kompakte Draufsicht (px/pz) unten rechts — Orientierung
  im großen Netz, Hubs größer, Pfad-Knoten golden. Auf schmalen Screens automatisch aus.
- **Test:** `tools/e2e/test-graph-pfad.mjs` — Pfad (Endpunkte + Schritte + Fehlerfall),
  Cluster-Palette gemerkt, Mini-Map gemerkt, mobil 390px, keine Exceptions. → 🟢 grün.
  Smoke 36 Tabs grün · `sw.js` v132 → **v133**.

### ✅ Nachgezogen: Block 3 #71⭐ — ECHO-Wochensynthese
„Was hab ich diese Woche gelernt?" ist jetzt gebaut (`DenkpartnerService.baueWochensynthese`
+ Panel im ECHO-/Denken-Bereich der Wissen-Ansicht):
- **Deterministisch & offline** (immer verfügbar, #85): zählt neue/überarbeitete Notizen der
  Woche, Schwerpunkte je PARA-Ordner, **neue #Themen** (die es vorher nicht gab), **neu
  verknüpfte** [[Notizen]], offene Aufgaben und die **meistvernetzten** Notizen der Woche.
- **Optional KI-Vertiefung** (`wochensyntheseKI`, ECHO-Persona über `kiChat`, geerdet auf die
  Wochen-Notizen) — ohne KI-Anbieter bleibt die deterministische Zusammenfassung stehen.
- Stützt sich auf vorhandene Wissen-Primitive (parseTags/parseWikilinks/offeneAufgaben/
  backlinks) — nichts gedoppelt. Tagebuch/Tresor bleiben außen vor (nur Wissen-Notizen).
- **Test:** `tools/e2e/test-echo-woche.mjs` — seedt Wochen-Notizen mit #Themen + [[Links]];
  prüft Zählung, neue Themen (Alt-Themen ausgeschlossen), neue Links, KI-Button, mobil 390px,
  keine Exceptions. → 🟢 grün. Smoke 36 Tabs grün · `sw.js` v131 → **v132**.

---

# 🌌 Fortsetzung: 3D-Ausbau — 40 Verbesserungen

> Nutzer-Auftrag: „20–30 Welt-Varianten, Linien selbst einstellen, mehr Ansichten,
> alles miteinander verbunden, Daten korrekt beschreiben, Ultra-3D-Look — 40 Verbesserungen."
> Umgesetzt im Wissensgraph (`RedWissensGraph.tsx` + neues `graphLayouts.ts`).

**Jetzt 25 Welten** (vorher 11). Die 14 neuen Layouts leben in einer eigenen Datei
(`graphLayouts.ts`, Regel 10) und werden additiv über einen frühen Return eingehängt —
die 11 bewährten Welten bleiben unangetastet (kein Regressionsrisiko).

### 🌍 14 neue 3D-Welten (1–14)
1. **🍩 Torus** — Donut, Einträge auf der Torus-Oberfläche, dreht sich
2. **❤️ Herz** — parametrische Herzform mit Tiefe
3. **💎 Kristall** — Diamant/Bipyramide, oben & unten zugespitzt
4. **🌪 Wirbel** — Tornado-Spirale, innen dreht schneller (Kepler-Band)
5. **🧊 Gitter** — 3D-Würfelraster
6. **🪐 Ringe** — Saturn-Ringe, je Bereich ein rotierender Ring
7. **🌊 Welle** — Sinus-Höhenfeld-Landschaft
8. **🔺 Pyramide** — Stufen bis zur Spitze
9. **⏳ Sanduhr** — zwei Kegel Spitze an Spitze
10. **🌸 Mandala** — konzentrische Blüten-Ringe
11. **💥 Urknall** — radiale Explosion aus dem Zentrum
12. **🧅 Zwiebel** — verschachtelte Kugelschalen je Bereich
13. **🌀 Spirale** — hohe Einzel-Helix
14. **💧 Fluss** — Bereichs-Säulen, Einträge strömen herab

### 🧵 Einstellbare Linien (15–23)
15. Linienstärke-Regler (0,4×–3×) · 16. Kurven-Regler (gerade ↔ stark gebogen) ·
17. Glow-Regler (0–20) · 18. Strichart **Linie** · 19. **Gestrichelt** ·
20. **Punkte** · 21. **Strahl** (dicker + leuchtend) · 22. Fluss-Partikel an/aus ·
23. „↺ Standard"-Reset. Alles gemerkt (`redOs.graphKanten`), live per Ref.

### ℹ️ Daten korrekt beschrieben (24–27)
24. `UNI_TYP_BESCHREIBUNG` für alle 17 Knoten-Typen (was er ist / wofür zuständig) ·
25. „ℹ️ Was ist was"-Panel (Legende mit Erklärung je Typ) ·
26. Hover-/Fokus-Karte zeigt jetzt die Typ-Beschreibung ·
27. Knotengröße = Anzahl Verbindungen (Grad) — wichtige Knoten sind größer.

### 🌌 Ultra-3D & Verbindungen (28–35)
28. **Ultra-3D-Schalter** (stärkere Perspektive, mehr Tiefen-Sog) · 29. verwaiste Notizen
markiert (hohler „verbinde-mich"-Ring) · 30. 🎲 Zufalls-Welt · 31. Welt-Wechsler-Grid für
alle 25 Welten mit Beschreibung · 32. „Gehirn" → „Hemisphären" umbenannt, 🧠 gehört jetzt
eindeutig der Neuronal-Welt · 33. Torus rotiert · 34. Ringe rotieren je Bereich ·
35. Wirbel: inneres Band dreht schneller. Querkanten (Wikilinks/#Tags/Themen) verbinden
weiterhin zusammengehörige Einträge über alle Bereiche.

### 💾 Persistenz & Verträglichkeit (36–40)
36. Linien-Einstellungen gemerkt · 37. Ultra-3D gemerkt · 38. Welt-Wahl gemerkt ·
39. alle Regler wirken **live ohne Engine-Neustart** (Refs) · 40. alles respektiert
`prefers-reduced-motion` und den **3D-Aus/Leistungs-Modus** (teure Effekte automatisch aus).

### 🧪 Test (3D-Ausbau)
- **`tools/e2e/test-synapse-3d.mjs`**: alle **25 Welten** rendern mit Positionen & ohne
  JS-Exception · Linien-Regler (Strahl/Fluss-aus/Reset) persistieren · Ultra-3D gemerkt ·
  Was-ist-was-Panel · **mobil 390px** · Screenshots (Herz/Torus/Kristall/Wirbel). → 🟢 grün.
- `tsc`/`oxlint`/`build` sauber · Smoke 36 Tabs grün · `sw.js` v128 → **v129**.

---

# 🔗 Direkte Obsidian-Verbindung

> Nutzer-Auftrag: „verbinde es direkt mit den Obsidian-Daten."

**Vorher:** Die Verbindung war einseitig — RED konnte `.md` in einen Ordner *schreiben*
(`synchronisiereOrdner`), aber die echten Obsidian-Dateien **nicht direkt aus dem
verbundenen Ordner lesen**; Import lief nur über einen separaten Datei-Picker.

**Neu:** Echte Zwei-Wege-Verbindung über EINEN Ordner (File System Access API, Chromium):
- **🔗 Mit Obsidian-Ordner verbinden** — Vault-Ordner einmal wählen, Handle bleibt in
  IndexedDB gemerkt (überlebt Reloads). Status-Badge „🔗 Verbunden: <Vault>".
- **⬇️ Aus Obsidian lesen** (`leseVaultOrdner` in `VaultSync.ts`): liest die echten `.md`
  **rekursiv** aus dem verbundenen Ordner (inkl. Unterordner; `.obsidian`/`.trash`
  übersprungen), importiert **duplikatsicher** — RED-Notizen werden **nie überschrieben**,
  nur neue kommen dazu (Daten-Schutz-Regel).
- **📁 Nach Obsidian schreiben** — RED-Notizen als `.md` mit `[[Links]]` in denselben Ordner
  (bestand, klarer benannt).
- Gelesene Obsidian-Notizen landen in `db.redOs.notizen` → **erscheinen sofort als Knoten
  im 3D-Graph** (jede Welt, feuernde Neuronal-Ansicht inklusive).
- Fallback ohne Chromium bzw. für Einzeldateien: `⬆️ .md-Dateien wählen` (Datei-Picker).

**Test:** `tools/e2e/test-obsidian.mjs` — stubbt die FS-API mit einem Fake-Vault (3 `.md`
mit Frontmatter + `[[Wikilinks]]`, inkl. Unterordner): verbinden → direkt lesen → 3 Notizen
in RED → **erscheinen im Graph** → zweites Lesen dupliziert nicht. → 🟢 grün.
Smoke 36 Tabs grün · `sw.js` v129 → **v130**.

---

# 📱 Überall dieselben Daten — Handy-Sync (Auto-Laden nach Entsperren)

> Nutzer-Auftrag: „ich will das es auch über Handy alles hat, gleiche Daten."
> Nutzer-Entscheid (AskUserQuestion): **Auto-Laden nach Entsperren** (empfohlen).

**Ausgangslage:** RED hat bereits eine **vollständige E2E-verschlüsselte Cloud-Sync**
(`apps/settings/cloud/`): gleiches Konto wie die Haupt-App, eigene Supabase-Tabelle mit
NUR Chiffrat, Schlüssel nur im RAM. Sie hat aber bisher nur **hochgeladen** (Auto-Upload
bei jeder Änderung) — das zweite Gerät musste den neueren Stand **manuell** „⬇️ laden".

**Neu (der fehlende Schritt für „überall gleich"):**
- **Applied-Marker** (`CloudService.ts`, `babatred_cloud_applied_v1`): merkt sich, welcher
  Cloud-Stand zuletzt auf DIESEM Gerät gilt (per Upload ODER Restore). `uploadBackup`
  gibt den `updated_at` zurück und markiert automatisch.
- **Auto-Laden nach Entsperren** (`CloudSync.tsx`): meldest du dich am Handy an und gibst
  dein Backup-Passwort ein, prüft RED, ob der **Cloud-Stand neuer** ist als der zuletzt
  hier angewendete. Wenn ja → **Sicherheits-Schnappschuss** (reversibel, IndexedDB) →
  automatisch laden → kurzer Hinweis → neu laden. So hast du auf dem Handy **dieselben
  Daten** wie am Laptop.
- **Nie stilles Überschreiben:** Ist die Cloud **nicht** neuer, passiert nichts
  (Toast „dein Gerät ist auf dem neuesten Stand"). Bei jedem Overwrite (auto ODER
  manuell „⬇️ Aus Cloud laden") wird **vorher** ein Schnappschuss angelegt
  (`sichereSnapshotJetzt` in `settings/autoBackup.ts`, Schlüssel `vor-cloud-…`,
  über die Backup-Liste wiederherstellbar).
- **Sicherheit unverändert:** nur Chiffrat in der Cloud, Schlüssel/Backup-Passwort nur im
  Arbeitsspeicher (nach Reload einmal neu entsperren — bewusst, kein Key in localStorage).

**So nutzt du es am Handy:** Einstellungen → ☁️ Cloud-Backup → anmelden (gleiches Konto)
→ Backup-Passwort → RED zieht automatisch den neuesten Stand. Am Laptop einfach den
Auto-Sync anlassen — jede Änderung geht verschlüsselt in die Cloud.

**Test:** `tools/e2e/test-cloud-sync.mjs` — Supabase per Route-Interception gemockt, ein
**gültiges Chiffrat** wird in-page mit demselben Schema (PBKDF2 250k → AES-GCM, Prüf-Präfix)
erzeugt. Phase A: Cloud neuer → **Snapshot angelegt + automatisch geladen** (LOKAL-ALT weg,
CLOUD-NEU da, Marker gesetzt). Phase B: Cloud nicht neuer → **nichts überschrieben**. → 🟢 grün.
Smoke 36 Tabs grün · `sw.js` v130 → **v131**.

⚠️ Ehrlich: Die echte Supabase-Runde ist aus der Sandbox nicht testbar (externe HTTPS
blockiert) — verifiziert ist die **Client-Logik** (neuer-als-Vergleich, Snapshot-vor-Overwrite,
Marker, Entschlüsselung) gegen ein echtes, selbst erzeugtes Chiffrat. Einmalig muss die
Tabelle `user_backup_e2e` in Supabase existieren (SQL liegt im Repo) — Supabase/Auth selbst
wurde NICHT verändert.
