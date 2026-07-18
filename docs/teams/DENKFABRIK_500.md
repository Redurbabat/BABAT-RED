# Team „Denkfabrik" — 500 Verbesserungen (brain/ + universe/)

> Revier: **NUR** `app/src/apps/brain/` und `app/src/apps/universe/`.
> Art: **Renovierung** (reifer Bereich — polieren, Lücken schließen, Analysen schärfen & testen).
> Branch: `claude/denkfabrik-brain-universe-q8gxau`. Kein PR auf `main`.
> Regel je Welle: bauen → `cd app && npx tsc -b` + `npx oxlint src` + `npm run test:unit` alles grün → commit + push.
> Additiv, nichts entfernen. Gold-Graphit, kein Neon. Privat-Leak-Wächter: Tresor/Tagebuch/Intima nie in Ableitungen.

## Baseline (Sessionstart)
- tsc -b: grün · oxlint src: grün (nur Alt-Warnungen außerhalb des Reviers) · Vitest: **50 Dateien / 465 Tests grün**.
- Beobachtung: Fast alle Intelligence-Services in `brain/` hatten **keine Unit-Tests** → große, risikofreie Verbesserungs-Ader
  (Analysen festnageln, dabei Schärfungen finden). Editor (Markdown) bereits reich: Tabellen, Callouts, Bilder, ~~strike~~, ==mark==,
  verschachtelte Listen, Checkboxen, Code-Copy.

## Fortschritt

| Welle | Thema | Posten | Status |
|------|-------|--------|--------|
| — | Baseline & Territorien-Analyse | — | ✅ |
| 1 | Vitest für MemoryRank + Connection Finder (Analysen festgenagelt) | 1–14 | ✅ |
| 2 | Vitest für Knowledge DNA + Contradiction Finder | 15–25 | ✅ |
| 3 | Vitest für Compound Interest + Opportunity Engine + Thinking Graph | 26–36 | ✅ |
| 4 | Vitest für Missing Knowledge + Mentor + Shadow | 37–46 | ✅ |
| 5 | Vitest für Personal Wiki + Book Integration | 47–53 | ✅ |
| 6 | Vitest für Universe: Metro + Museum + Realm | 54–65 | ✅ |
| 7 | Vitest für Markdown-Renderer + toggleCheckboxInText | 66–75 | ✅ |
| 8 | Vitest für GraphInsights (Graph-Algorithmen) + graphLayouts | 76–83 | ✅ |
| 9 | Mentor ausgebaut: Widerspruchs- & Chancen-Fragen (Feature + Tests) | 84–88 | ✅ |
| 10 | Vitest für RED Memory (Privat-Leak-Wächter Tresor/Tagebuch + Suche) | 89–93 | ✅ |
| 11 | Vitest für WissenService-Kern (Editor-Fundament, 20 Tests) | 94–113 | ✅ |
| 12 | Vitest für RED Reasoning (setzeAbschnitt-Idempotenz u. a.) | 114–119 | ✅ |
| 13 | Vitest für Cognitive Twin (Flaggschiff) + Personal Manual | 120–129 | ✅ |
| 14 | Vitest für RED Nexus (Consent-Guard) + Notiz-Versionen | 130–137 | ✅ |
| 15 | Vitest für Wissen-Export (Auto-MOC) + Denkpartner-Helfer | 138–143 | ✅ |
| 16 | Vitest für Universe Digital-Twin + Graph-Workspaces | 144–150 | ✅ |
| 17 | Vitest für Graph-Pflege (Wartungs-Agent) + Notiz-Besuche | 151–158 | ✅ |
| 18 | Vitest für baueUniversum (zentrale Graph-Pipeline) + Verwandte | 159–162 | ✅ |
| 19 | Editor-Feature: blanke URLs im Fließtext automatisch verlinken | 163–166 | ✅ |
| 20 | Vitest für Vault-Export (Frontmatter-Merge, ZIP-Writer) | 167–172 | ✅ |
| 21 | Metro-Polish: Umsteige-Knoten (Feature + UI + Tests) | 173–177 | ✅ |
| 22 | Realm-Polish: Erkundungs-Fortschritt (Feature + UI + Tests) | 178–182 | ✅ |
| 23 | Vitest für Vault-Sync (konfliktsicher, In-Memory-FS-Fake) | 183–187 | ✅ |
| 24 | Vitest für RED Singularity (Aggregations-Invarianten) | 188–191 | ✅ |
| 25 | Editor-Feature: mehr Obsidian-Callout-Typen (+ dt. Aliasse) | 192–196 | ✅ |
| 26 | Korrektheit: `[[Notiz#Abschnitt]]`-Wikilinks für Backlinks/Graph sichtbar | 197–200 | ✅ |
| 27 | Vitest (Render) für Tabelle + Kanban-Status-Gruppierung + Leerzustände | 201–204 | ✅ |
| 28 | Vitest (Render) für Vorlagen-Galerie + Daily-Streak-Kalender | 205–208 | ✅ |
| 29 | Editor-Feature: Tabellen-Spalten-Ausrichtung (`:---`/`---:`/`:---:`) | 209–210 | ✅ |

### Welle 29 — Details (Posten 209–210)
Editor-Komfort (651 Tests): 209. Pipe-Tabellen übernehmen jetzt die Spalten-Ausrichtung aus der Trennzeile
(`:---` links, `---:` rechts, `:---:` zentriert) — vorher ignoriert. 210. Render-Test dafür. Additiv, keine Regression an bestehenden Tabellen.

### Welle 28 — Details (Posten 205–208)
Editor-Präsentationskomponenten abgesichert (650 Tests): 205. Vorlagen-Galerie gibt bei leer nichts aus.
206. Prefix-Strip + Kappe 8. 207. Daily-Streak-Kalender: 35 Zellen + „noch keine Serie". 208. aktuelle Serie („2 Tage in Folge", fixe Zeit).
**Merke:** deutsche „…"-Anführungszeichen in Testnamen NIE mit ASCII-`"` schließen (bricht den JS-String → Parse-Fehler).

### Welle 27 — Details (Posten 201–204)
Komponenten-Render-Tests via `renderToStaticMarkup` (646 Tests): 201. Tabelle rendert Titel + Status.
202. Tabellen-Leerzustand („Keine Notizen."). 203. Kanban gruppiert nach status-Frontmatter (Default offen) mit korrekten Spalten-Zählern.
204. Notizen erscheinen in der richtigen Spalte.

### Welle 26 — Details (Posten 197–200)
Echte Korrektheits-Lücke geschlossen (644 Tests, alle Graph/Backlink/MemoryRank-Tests weiter grün → regressionsfrei):
197. parseWikilinks erkennt Abschnitts-Anker `[[Notiz#Heading]]` als Link auf die Notiz (vorher komplett verworfen → im Graph/Backlinks unsichtbar).
198. `[[Notiz#Abschnitt|Alias]]` → Titel korrekt. 199. Renderer: Klick navigiert zur Notiz (Anker abgetrennt), Anker bleibt sichtbar. 200. Tests dafür + Regression `[[A]]`/`[[B|Alias]]` unverändert.

### Welle 25 — Details (Posten 192–196)
Editor-Komfort (642 Tests): 192. Neue Callout-Typen `quote/question/success/fail/error/example/todo/abstract`.
193. Deutsche Aliasse (`zitat/frage/erfolg/fehler/beispiel`). 194. RED-Palette (Stahl/Gold neutral, Statusfarben behalten Bedeutung).
195. Test: neue Typen rendern. 196. Test: Unbekanntes fällt auf „Notiz" zurück (kein Crash).

### Welle 24 — Details (Posten 188–191)
Der „verbindende Intelligenz"-Aggregator abgesichert (640 Tests): 188. wohlgeformte Lage ohne Crash.
189. Vorschläge-Kappe 5 + prio-Sortierung. 190. immer ≥1 Vorschlag (Fallback). 191. `dringend` = Zahl dringlicher Status.

### Welle 23 — Details (Posten 183–187)
Datenintegrität des Ordner-Syncs abgesichert (636 Tests) — mit In-Memory-Fake der File System Access API:
183. fsUnterstuetzt erkennt die API. 184. erster Sync schreibt alle Dateien. 185. zweiter identischer Sync = alles unverändert.
186. **FREMDE Obsidian-Dateien werden NIE überschrieben** (Konflikt statt Datenverlust) — Datei bleibt byte-genau. 187. `erasableSyntaxOnly`-konform (keine Parameter-Properties).

### Welle 22 — Details (Posten 178–182)
Realm-Feature (632 Tests): 178. `realmFortschritt(db)` — besuchte/gesamt/Prozent der aktuellen Gebäude.
179. verwaiste Besuch-IDs zählen nicht. 180. Tests dafür. 181. UI: „🧭 X/Y Gebäude erkundet (Z %)" im Realm-Hero.
182. Funktion verdrahtet (keine tote Funktion).

### Welle 21 — Details (Posten 173–177)
Metro-Netz-Feature (630 Tests): 173. `stationLinien(tab)` — welche Linien durch eine Station laufen.
174. `umsteigeStationen()` — Knotenpunkte (Tabs auf ≥2 Linien), meistverbunden zuerst. 175. Tests dafür.
176. UI: klickbare „🔀 Umsteigen"-Chip-Reihe in RedMetro (kein Neon, gleiche wow-chip-Optik). 177. Funktion ist verdrahtet (keine tote Funktion, REGEL 7).

### Welle 20 — Details (Posten 167–172)
Obsidian-Vault-Export abgesichert (628 Tests): 167. sichererDateiname (unzulässige Zeichen, .md). 168. EIN zusammengeführtes Frontmatter (kein Doppel), Body erhalten.
169. Backlinks im Frontmatter. 170. baueVault beginnt mit README. 171. Ordner-Zuordnung (00 Inbox/01 Wissen/08 Vorlagen).
172. exportiereVault liefert eine echte ZIP-Datei (PK-Signatur `50 4b 03 04`).

### Welle 19 — Details (Posten 163–166)
Editor-Komfort (Feature, 623 Tests): 163. Blanke `https://…`-URLs im Fließtext werden automatisch klickbar (target=_blank, rel=noopener).
164. Satzzeichen am Ende gehören nicht zur URL. 165. Regression: Markdown-Links `[Text](url)` werden NICHT doppelt verlinkt.
166. Bilder `![alt](url)` weiterhin korrekt (unberührt). Kernänderung minimal im `inline`-Parser, mit Regressions-Tests abgesichert.

### Welle 18 — Details (Posten 159–162)
Die zentrale Wissenswelt-Pipeline abgesichert (620 Tests): 159. Zentrum + Space-Hubs immer da + Struktur-Kanten.
160. DB→Knoten/Kanten (Notizen/Ziele/Tags/Gewohnheiten, Notiz→Tag, Cross-Space Tag↔Ziel-Titel, keine Selbstkanten).
161. verwandteAusAnderenBereichen über gemeinsame Tags. 162. leere Liste für unbekannte Notiz-ID.

### Welle 17 — Details (Posten 151–158)
Wartungs-Agent + Heatmap abgesichert (616 Tests): 151. ungelinkte Erwähnungen. 152. meistverlinkte Notizen (grad).
153. Dashboard-Zahlen. 154. Link-Vorschlag annehmen schreibt [[Link]]. 155. Abgelehntes kommt nie wieder.
156. Besuche hochzählen. 157. leere IDs ignoriert. 158. maxBesuch für Normierung.

### Welle 16 — Details (Posten 144–150)
Digital-Twin-Objekte + Graph-Workspaces abgesichert (608 Tests): 144. Twin startet leer + deterministische Objekt-Position.
145. mehrere Objekte unterschiedlich gestreut. 146. Info/Verknüpfung/Löschen. 147. Workspaces leer. 148. speichern (id+createdAt) + laden.
149. Cap 6 (neueste vorne). 150. Löschen per id.

### Welle 15 — Details (Posten 138–143)
Export & Denkpartner-Logik abgesichert (601 Tests): 138. mocKandidaten (≥3 Notizen, keine bestehende MOC).
139. MOC mit vorhandener Notiz ausgeschlossen. 140. baueMoc mit [[Wikilinks]] nur auf getaggte Notizen.
141. paraVorschlag (projects/areas/resources + „kein Signal"). 142. Rückblick „vor einem Jahr" (heute injizierbar). 143. relevanteWissensNotizen (BM25-Retrieval).

### Welle 14 — Details (Posten 130–137)
Briefing-Datenschutz + Versionierung abgesichert (595 Tests): 130. Morgenbriefing wohlgeformt + Fazit.
131. Monats-Bilanz NUR mit Finanzen-Consent (Datenschutz-Guard). 132. verbindungen ≤6, dringliche zuerst.
133. Version sichern+lesen. 134. identische Fassungen überspringen. 135. neueste zuerst. 136. Cap 10/Notiz. 137. auflisten + löschen.

### Welle 13 — Details (Posten 120–129)
Twin & Handbuch abgesichert (587 Tests): 120. Twin-Leerzustand (ruhiger Hebel/Philosophie). 121. Ziel-Gravitation (#21) aus ausgerichteten Gewohnheiten/Notizen.
122. Risiko: Ziel ohne ausgerichtete Aktion. 123. offene Entscheidungen + Hebel-Kappe 3. 124. Handbuch-Leerzustand.
125. Kernabschnitte gebaut. 126. „So denke ich" vorhanden. 127. nur offene Ziele gelistet. 128. erledigte Ziele weggelassen. 129. Einleitung mit korrekten Zahlen.

### Welle 12 — Details (Posten 114–119)
Rückkopplungsschleife abgesichert (581 Tests): 114. setzeAbschnitt hängt an. 115. idempotente Ersetzung (kein Duplikat).
116. Abschnitt ersetzen, folgenden ## unberührt lassen. 117. Morning Brief mit Kernabschnitten + offenen Aufgaben.
118. Vault-Diagnose (Ghosts/Duplikate/Waisen). 119. neueDecision legt Decision-Notiz mit Frontmatter an.

### Welle 11 — Details (Posten 94–113)
Das Editor-Fundament abgesichert (575 Tests): parseWikilinks (Dedupe/Alias), parseTags (Zeilenanfang/Klammern/keine Überschriften/klein),
parseFrontmatter (Props↔Body), notizTyp (nur gültige Typen), setzeFrontmatterFeld (anlegen/ersetzen/ergänzen, Body erhalten),
alleTags, findeNotiz (case-insensitiv), backlinks, kalenderwoche (ISO-Woche), fuelleVorlagenVariablen ({{datum/woche/zeit}} auch groß),
findeDuplikate, offeneAufgaben, isolierteNotizen, findeVeraltete (>90 T ohne Archiv/Vorlagen, fixe Systemzeit), dailyStreakInfo (Streak-Rückwärtszählung).

### Welle 10 — Details (Posten 89–93)
Sicherheitskritischer Datenschutz-Test verankert (555 Tests): 89. Geheimwort nur in Tagebuch/Tresor → NIE gefunden (`gesamtDurchsucht` zählt sie nicht).
90. dasselbe Wort in normaler Notiz → gefunden. 91. AND-Semantik (jedes Suchwort muss vorkommen).
92. Typ-Zählung unabhängig vom aktiven Typ-Filter. 93. BM25-Ranking (relevantere Treffer vorn).

### Welle 9 — Details (Posten 84–88)
Der AI Mentor zieht jetzt aus MEHR Analysen sokratische Fragen (Feature, 550 Tests):
84. Neue Frage-Art `widerspruch` (aus dem Contradiction Finder) + Icon ⚖️.
85. Neue Frage-Art `chance` (aus der Opportunity Engine, Projekt-Combos) + Icon 💡.
86. Test: innerer Widerspruch → Nachdenk-Frage. 87. Test: Projekt-Combo → Chancen-Frage. 88. Test: neue Icons.
Zusammenspiel-Prinzip (REGEL 5/31): Mentor komponiert bestehende Primitive, doppelt nichts.

### Welle 8 — Details (Posten 76–83)
Graph-Analysekern + 3D-Layouts abgesichert (548 Tests): 76. GraphInsights: leerer Graph → fragil/Null.
77. Kanten-Mix + Waisen + Artikulationsknoten (Tarjan a–b–c). 78. Cross-Space-Kanten + Hub-Verteilung + Brücken.
79. Ghost-Zählung + getrennte Komponenten (BFS). 80. Health-Labels. 81. graphLayouts: bestehende Welten → null.
82. alle 14 neuen Welten positionieren jeden Knoten endlich. 83. Layout-Determinismus.

### Welle 7 — Details (Posten 66–75)
Komplexer, bisher untesteter Markdown-Renderer via `renderToStaticMarkup` abgesichert (540 Tests, ohne DOM-Bibliothek/JSX):
66. Überschriften-Ebenen (##→h3). 67. Checkboxen als Inputs. 68. Pipe-Tabellen mit Kopf. 69. Callout-Blöcke.
70. Wikilinks als Anker. 71. #tags + Inline (fett/kursiv/durchgestrichen). 72. Bilder per URL. 73. Checkbox umschalten.
74. ungültiger Zeilenindex unverändert. 75. nur Zielzeile geändert.
**Technik-Merke:** React-Komponenten sind ohne @testing-library testbar — `renderToStaticMarkup(createElement(...))`.
Vitest-`include` matcht nur `*.test.ts` (nicht `.tsx`) → `createElement` statt JSX nutzen.

### Welle 6 — Details (Posten 54–65)
Universe-Aggregatoren abgesichert (530 Tests): 54. Metro: 3 Linien mit Stationen.
55. Metro-Konsistenz-Wächter (jede Station hat einen Aktivitätswert). 56. Metro: Notiz-Anzahl in Brain/Realm.
57. Metro: Dashboard-Grundaktivität. 58. Museum: saubere Trophäenhalle (nur Wert>0). 59. Museum: erreichte Ziele + Punkte-Wachstum.
60. Realm: CEO-Turm/Sternwarte/Weltmaße immer da. 61. Realm: Brain-Viertel aus Notizen. 62. Realm-Zustand-Vorgaben.
63. Realm: Avatar-Rundung + Skin. 64. Realm: duplikatfreie Besuche. 65. Realm: vier Skins.

### Welle 5 — Details (Posten 47–53)
Wiki & Bücher-Netz abgesichert (518 Tests): 47. Wiki leer ohne Notizen. 48. Tag-Artikel + Definition aus ältester Notiz.
49. Titel-Artikel aus stark verlinkten Titeln. 50. minAnzahl-Schwelle. 51. BookLink leer ohne Bücher.
52. Buch↔überlappende Notizen + Themen. 53. Bücher ohne verwandte Notiz weggelassen.

### Welle 4 — Details (Posten 37–46)
Wissenslücken/Mentor/Muster abgesichert (511 Tests): 37. Lücken-Leerzustand. 38. Ghost-Links/dünne Themen/offene Fragen/Inseln.
39. verstaubt = hoher Rang + ≥90 Tage. 40. fuelleGhost legt Ghost-Notiz an. 41. Mentor: leer ohne Notizen/Ziele.
42. Mentor: Vertiefen/Lücke/Ziel-Fragen aus Anlässen. 43. Mentor-Limit. 44. Mentor-Icons. 45. Shadow: <3 Notizen → leer.
46. Shadow: Signatur-Wörter + Längen-Tendenz + Favoriten.

### Welle 3 — Details (Posten 26–36)
Drei weitere Intelligence-Analysen abgesichert (501 Tests): 26. Zins: leer ohne Notizen.
27. Zins: später vs. früher (erzeugt vs. gesamt) + Formel erzeugt×2+gesamt. 28. Zins: nur Backlink-Notizen, sortiert.
29. Chancen: leer ohne Ziele/Notizen. 30. Chancen: Ziel↔passende Notiz. 31. Chancen: Ziel↔Person.
32. Chancen: Projekt-Combo (≥2 gemeinsame Begriffe). 33. Chancen: erledigte Ziele ignoriert.
34. Gedankenkette: leer ohne Notizen. 35. Gedankenkette: chronologische Kette A→B→C. 36. Gedankenkette: Zyklus-sicher.

### Welle 2 — Details (Posten 15–25)
DNA & Widerspruch abgesichert (490 Tests): 15. DNA-Leerzustand. 16. echte Verbindungszählung + Dichte.
17. Themen-Trend jung↔alt (wachsend/abklingend). 18. Denkstil-Verteilung (Decision dominiert, Anteil).
19. Bücher/Personen nach Typ. 20. „So denkst du"-Zusammenfassung. 21. Polarität = Pos−Neg-Signalwörter.
22. Polarität 0 ohne Haltung. 23. Widerspruch: gegensätzliches Paar zum Tag + Monatsabstand.
24. haltungslose Notizen ignoriert. 25. gleichgerichtete Notizen nicht als Widerspruch.

### Welle 1 — Details (Posten 1–14)
Zwei bisher untestete Flaggschiff-Intelligence-Services abgesichert (479 statt 465 Tests):
1. MemoryRank: leeres Ergebnis ohne Notizen. 2. MemoryRank: Vorlagen ignoriert.
3. MemoryRank: oft verlinkte Hub-Notiz → Score 100 & korrekte Backlink-Zahl.
4. MemoryRank: Typ-Gewicht (Decision > Daily). 5. MemoryRank: Favorit-Bonus + Begründung.
6. MemoryRank: Frische-Zerfall (neu > alt) + Begründung. 7. MemoryRank: Themen-Heatmap aus Tags.
8. MemoryRank: Determinismus. 9. Verbindungen: <2 Notizen → leer.
10. Verbindungen: geteilter Tag = versteckte Verbindung (Stärke 100). 11. Verbindungen: bereits Verlinktes ausgeschlossen.
12. Verbindungen: Tag-Gewicht > Titel-Begriff-Gewicht. 13. Verbindungen: Limit respektiert.
14. `verbinde`: additiv genau ein [[Link]] unter ## Verwandt, idempotent.

## Ideen-Backlog
(wird laufend aus der Territorien-Analyse gefüllt und je Welle abgearbeitet)
</content>
