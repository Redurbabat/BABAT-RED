# 🔧 Integrator — Verbesserungen (Tracker)

Selbständige Vertiefung der 4 integrierten Bereiche (Welt-karte · Zweitgehirn · Musik · Sprach-Pakete),
je getestet + committet. Zählung fortlaufend.

**Runde 1: 100/100 erreicht ✅** (W1–W38, Punkte 1–100).
**Runde 2: 100/100 erreicht ✅** (W39–W56, Punkte 101–200).

## Runde 2

### W39 — Welt-karte: großes Steuerpult (Brücke generisch erweitert)
Brücke `red-bridge.js` um whitelisted Generik-Befehle ergänzt (red:aktion/schalter/wahl/regler),
SW welt-karte v17→v18. RED-Wrapper: neue Steuerreihen.
101. Welt-karte: ⟲ Ansicht zurücksetzen (btnReset)
102. Welt-karte: 🚶 Spaziermodus starten/beenden (btnWalk/btnExitWalk)
103. Welt-karte: Reisemodus Boot/Fahrzeug/Drohne (btnBoat/btnVehicle/btnDrone)
104. Welt-karte: 🕑 Tageszeit-Voreinstellungen Morgen/Mittag/Abend/Nacht + ⏱ Auto (timeSlider/timeAuto)
105. Welt-karte: 🍂 Jahreszeit wählbar (Auto/Frühling/Sommer/Herbst/Winter, seasonSelect)
106. Welt-karte: 🌦 Live-Wetter an/aus (liveWeatherCb)
107. Welt-karte: 📏 Entfernung messen (btnMeasure)
108. Welt-karte: 🔊 Ort-Infos vorlesen (btnReadAloud)
109. Welt-karte: 🧩 Kultur-Quiz starten (btnCultureQuiz)
110. Welt-karte: ◐ Hoher Kontrast (Barrierefreiheit, contrastCb)
111. Welt-karte: Grafikqualität Niedrig/Mittel/Hoch (qualitySelect)
112. Welt-karte: zwei weitere Ebenen (Städte · Grenzen)

### W40 — Musik: Theorie- & Metronom-Ausbau
113. Musiktheorie: 6 weitere Skalen (Lokrisch, Harmonisch Dur, Ungarisch Moll, Doppelt-harmonisch, Neapolitanisch Moll, Ganzton) mit Charakter
114. Musiktheorie: 7 weitere Akkorde (Powerchord 5, 6, m6, add9, 9, maj9, 7sus4)
115. Musiktheorie: 🔎 Akkord-Finder — Töne anklicken → erkannter Akkord (`erkenneAkkord` + `transponiere`) + 7 Vitests
116. Metronom: Unterteilung Viertel/Achtel/Triole/Sechzehntel (Zwischen-Klicks) + Vitest
117. Metronom: italienische Tempo-Bezeichnung (Largo…Prestissimo) + ±5-BPM-Knöpfe + Vitest

### W41 — Sprach-Pakete: Schwer-Markierung, Verb-Drill, Abdeckung
118. Lernwerkzeug: „schwer"-Markierung je Sprache (`schwerSet`/`toggleSchwer`) + Vitest
119. Sprach-Karten: ✗ Nochmal markiert schwer, schwere Karten kommen zuerst + Zähler
120. Lernwerkzeug: `lernAbdeckung` (gelernt/gemerkt/schwer/%) + Vitest
121. Sprach-Pakete: Abdeckungs-Panel im Statistik-Tab (Fortschrittsbalken)
122. Verben: 🎯 Konjugations-Drill (zufällige Form, Lückentext-Hinweis, aufdecken)
123. Lernwerkzeug: `baueLueckentext` (deterministischer Lückentext) + Vitest

### W42 — Zweitgehirn: Such-Operatoren, Pins, Stichpunkte
124. HybridSuche: Such-Operatoren `tag:` `ordner:` `"Phrase"` (`parseSuchAnfrage`/`filtereNachAnfrage`) + 5 Vitests
125. Zweitgehirn: Operatoren wirken in der Suche (Filter + reiner-Operator-Modus zeigt Notizen) + Placeholder-Hinweis
126. Zweitgehirn: Suchbegriffe in Trefferausschnitten hervorheben (mehrfach, case-insensitiv)
127. Verlauf: angepinnte Lieblingsfragen (`gepinnteFragen`/`togglePin`) + 2 Vitests
128. Zweitgehirn: 📌 Pin-Reihe + „Anpinnen" an der Antwort
129. Zweitgehirn: Antwort als „Stichpunkte" (4. Detailgrad → Listen-Prompt)
130. Zweitgehirn: reiner-Operator-Suche (nur `tag:`/`ordner:` ohne Freitext liefert die gefilterten Notizen)

### W43 — Musik: Akkordfolge-Baukasten, Tonart-Erkennung, Swing
131. Klang.ts: gemeinsame Ton-Engine (Refactor — TheoriePanel nutzt sie, keine Duplikate)
132. Musik: 🎹 Akkordfolge-Baukasten (neuer Bereich) — Stufenakkorde zusammenklicken, abspielen, Schleife, Tempo
133. Musiktheorie: `erkenneTonart` (Tonart aus Akkord-Grundtönen) + 3 Vitests, im Baukasten angezeigt
134. Metronom: 🎷 Swing-Feel (`swingOffset`, verzögert die Off-Beat-Achtel) + 2 Vitests

### W44 — Sprach-Pakete: Tagesziel & Themen-Fortschritt
135. Lernwerkzeug: Tagesziel + heute-gelernt-Zähler (datumsgestempelt) + 2 Vitests
136. Sprach-Karten: 🎯 Tagesziel-Fortschrittsbalken (heute X/Ziel, „erreicht")
137. Sprach-Karten: „Kann ich" verbucht ein heute-gelerntes Wort
138. Themen: Themen-Fortschritt in % je Thema (`themaFortschritt`) + Vitest
139. Sprach-Pakete: Tagesziel im Statistik-Tab setzbar (Wörter/Tag)

### W45 — Zweitgehirn: Zusammenfassung, Zuletzt, Sortierung, Neu
140. HybridSuche: extraktive `zusammenfassung` (Satz-Scoring nach Wortfrequenz) + 3 Vitests
141. Zweitgehirn: 🕘 „Zuletzt bearbeitet"-Notizen, wenn die Suche leer ist
142. Zweitgehirn: Treffer-Sortierung Relevanz ↔ Neueste umschaltbar
143. Zweitgehirn: 🔄 Antwort neu erzeugen
144. Zweitgehirn: 📄 Suchtreffer kurz zusammenfassen (inline, aus `zusammenfassung`)

### W46 — Welt-karte: Werkzeuge (Runde 2) — SW welt-karte v18→v19
145. Welt-karte: 🧭 Route planen (btnRoute)
146. Welt-karte: 📷 Foto/Screenshot (btnPhoto)
147. Welt-karte: 📚 Quellen &amp; Daten (btnSources)
148. Welt-karte: 🎥 Kamera aus der 3. Person (btnThird, neu in Whitelist)
149. Welt-karte: 🔉 Umgebungston an/aus (soundCb)
150. Welt-karte: 🔤 Schriftgröße A− / A+ (fontRange 90–135 %)

### W47 — Musik: Griffbrett, Favoriten, Akkord-Gehörbildung
151. Musiktheorie: `noteAmBund` (Ton am Bund einer Saite) + 3 Vitests
152. Musik: 🎸 Griffbrett-Notenkarte — Skala/Akkord-Töne auf der Gitarre, Klick spielt Ton
153. MusikFavoriten.ts: Lieblings-Skalen/Akkorde (localStorage) + 3 Vitests
154. Musiktheorie/Panel: ⭐ Skala/Akkord als Favorit merken + Schnellzugriff-Reihe
155. TheoriePanel: Gehörbildung Akkord-Qualität (Dur/Moll/vermindert/übermäßig/Dom7 raten)

### W48 — Sprach-Pakete: Üben-Bereich (Hör-Quiz + Satz-Puzzle)
156. Lernwerkzeug: `baueSatzPuzzle` (Satz mischen) + 2 Vitests
157. Sprach-Pakete: neuer Tab 🎮 Üben mit Modus-Umschalter
158. Sprach-Spiele: 🎧 Hör-Quiz (TTS spielt das Wort → Bedeutung raten, Punktestand)
159. Sprach-Spiele: 🧩 Satz-Puzzle (Beispielsatz aus gemischten Wörtern zusammensetzen, Prüfung)
160. Sprach-Spiele: Original hören + Zurücksetzen + nächster Satz/Wort

### W49 — Zweitgehirn: Negation, verwandte Tags, Export
161. HybridSuche: Negations-Operator `-tag:` (Notizen ausschließen) + Vitest
162. HybridSuche: `verwandteTags` (Tag-Co-Occurrence) + Vitest
163. Zweitgehirn: „oft zusammen mit"-Tags bei Suche nach einem #tag (Klick kombiniert)
164. Zweitgehirn: Suchergebnisse als Markdown exportieren (⤓ .md)
165. Zweitgehirn: Hilfe/Placeholder nennt auch `-tag:` (Negation)

### W50 — Musik: Akkord-Transponierer, Capo, Groove-Presets
166. Musiktheorie: `transponiereAkkordText` (Akkord-Symbole transponieren) + 3 Vitests
167. Musik: 🎼 Akkord-Transponierer im Akkordfolge-Bereich (Eingabe + ± + Kopieren)
168. Musik: 🎸 Capo-Hinweis nach Transposition (Originalgriffe, klingt höher)
169. Rhythmus: Groove-Presets (Gerade/Rock/Shuffle/Walzer/Marsch/6-8 → Takt+Unterteilung+Swing)
170. Musik: Akkordfolge/Transponierer in die Zwischenablage kopieren

### W51 — Sprach-Pakete: Einstufungstest & Lern-Streak
171. Lernwerkzeug: `schaetzeNiveau` (CEFR-Einstufung aus Quiz-Antworten) + 2 Vitests
172. Sprach-Spiele: 🎓 Einstufungstest (gemischter Test → geschätztes Niveau, klar „keine Zertifizierung")
173. Lernwerkzeug: Lern-Verlauf (Datum→Anzahl, gekappt 90 Tage) + `lernStreak` + 3 Vitests
174. Sprach-Karten: 🔥 Lern-Streak-Anzeige (Tage in Folge)
175. Lernwerkzeug: `verbucheGelernt` pflegt den Verlauf für die Streak

### W52 — Zweitgehirn: verwaiste Notizen, Statistik, Vorlagen
176. HybridSuche: `verwaisteNotizen` (Notizen ohne [[Links]]) + Vitest
177. Zweitgehirn: 🔗 „Unverlinkt"-Anstupser (verwaiste Notizen, wenn Suche leer)
178. HybridSuche: `notizStatistik` (Anzahl/Tags/verwaist/Ø Wörter) + Vitest
179. Zweitgehirn: Kennzahlen in der Kopfzeile (Ø Wörter · unverlinkt)
180. Zweitgehirn: 📝 Frage-Vorlagen (4 Starter zum Vervollständigen)

### W53 — Welt-karte: Lesezeichen, zuletzt besucht, Tastatur
181. OrteService: Orts-Lesezeichen + zuletzt-besucht (localStorage) + 3 Vitests
182. Welt-karte: ★ aktuellen Such-Ort als Lesezeichen + Lesezeichen-Chips
183. Welt-karte: 🕘 zuletzt besuchte Orte als Schnellsprung
184. Welt-karte: Sprünge werden gemerkt (springeZu → merkeSprung)
185. Welt-karte: „/" fokussiert das Ort-Suchfeld (Tastatur)

### W54 — Musik: Solfège & Metronom-Feinsteuerung
186. Musiktheorie: `solfege` (bewegliches Do) + 2 Vitests
187. TheoriePanel: Solfège-Silben (Do Re Mi …) auf den Skalentönen
188. Metronom: Akzent an/aus (`metronomAkzent`) + Vitest
189. Metronom: Lautstärke-Regler (`metronomLautstaerke`, wirkt auf alle Klicks) + Vitest
190. Rhythmus: Akzent-Umschalter + Lautstärke-UI im Panel

### W55 — Sprach-Pakete: Lernblatt, Sitzungs- & Spielstatistik
191. Lernwerkzeug: `baueStudienblatt` (Markdown-Lernblatt) + Vitest
192. Sprach-Pakete: 📄 Lernblatt exportieren (gemerkte/erste 100 Wörter) im Statistik-Tab
193. Sprach-Karten: Sitzungszähler (gesehen · gelernt diese Sitzung)
194. Sprach-Spiele: Hör-Quiz-Bestwert je Sprache (🏅, localStorage)
195. Sprach-Spiele: Satz-Puzzle-Zähler (gelöste Sätze diese Sitzung)

### W56 — Zweitgehirn: Antwort-Log, Zeitachse, Verlässlichkeit (→ Runde 2 100/100 ✅)
196. Verlauf: 📜 Antwort-Log (beantwortete Fragen mit Auszug, dedupliziert) + 2 Vitests
197. Zweitgehirn: Antwort-Log wird bei jeder Antwort gepflegt + Wiederaufruf per Klick
198. HybridSuche: `notizZeitachse` (Notizen nach Monat) + Vitest
199. Zweitgehirn: 📅 Notiz-Zeitachse (Monatsbalken) im leeren Zustand
200. Zweitgehirn: ◆ Verlässlichkeits-Badge der Antwort (`verlaesslichkeit`, hoch/mittel/niedrig) + Vitest

---

**Runde 2: 100/100 erreicht ✅** (W39–W56, Punkte 101–200). Gesamt **200 Verbesserungen**.
Voll-Vitest 322/322 · E2E-Smoke 41 Tabs grün · tsc/oxlint sauber.

## Runde 3

### W57 — Musik: spielbares Klavier + Akkord-Speller
201. Musiktheorie: `tastaturZuNote` (Computertasten → Klaviernote) + 3 Vitests
202. Musik: 🎹 Klavier (neuer Bereich) — spielbares 2-Oktaven-Keyboard (Maus + Tastatur a-k/w-u)
203. Musiktheorie: `akkordToene` (Akkordsymbol → Notenmenge) + 3 Vitests
204. Klavier: Akkord-Speller (Symbol z. B. Am7 → Töne, auf der Klaviatur hervorgehoben, abspielbar)
205. Klavier: Oktav-Wahl (2–6)

### W58 — Sprach-Pakete: Memory & Tipp-Spiel
206. Lernwerkzeug: `baueMemoryKarten` (Wort↔Bedeutung-Paare, gemischt) + Vitest
207. Sprach-Spiele: 🃏 Memory (Paare finden, Züge-Zähler)
208. Lernwerkzeug: `pruefeTipp` (tolerante Antwortprüfung via editDistance) + 4 Vitests
209. Sprach-Spiele: ⌨️ Tippen (Fremdwort tippen, tolerant geprüft, TTS bei Fehler)
210. Sprach-Spiele: 5 Spiel-Modi im Üben-Bereich

### W59 — Zweitgehirn: gespeicherte Suchen, Themen-Wolke, Tastatur
211. Verlauf: gespeicherte Suchen (`gespeicherteSuchen`/`toggleSuche`) + Vitest
212. Zweitgehirn: 💾 Suche speichern + gespeicherte-Suchen-Chips
213. Zweitgehirn: „/" fokussiert das Notizsuchfeld (Tastatur)
214. HybridSuche: `themenGewichte` (gewichtete Tag-Wolke) + Vitest
215. Zweitgehirn: gewichtete Themen-Wolke (Größe = Häufigkeit) statt flacher Tag-Liste

### W60 — Welt-karte: Tipps, Weltstädte, Tastatur-Kürzel
216. KartenTipps: `tippDesTages` (rotierende Bedien-Tipps) + 2 Vitests
217. Welt-karte: 💡 Tipp des Tages + 🔀 nächster Tipp
218. Welt-karte: Weltstädte-Sprungreihe (London/Tokyo/Kairo/New York/Istanbul/Rio)
219. Welt-karte: Tastatur-Kürzel t=Tour · r=Reset · n=Nachtmodus (zusätzlich zu „/")
220. Welt-karte: Kürzel-Hinweis in der Fußzeile

### W61 — Musik: Noten-Lese-Trainer
221. Musiktheorie: `notenPosition` (Position im Notensystem, Violin/Bass) + 2 Vitests
222. Musiktheorie: `enharmonName` (C# → Db) + Vitest
223. Musik: 🎼 Noten-Lese-Trainer (neuer Bereich) — SVG-Notensystem, Notenname raten, spielt den Ton
224. Noten-Leser: Violin-/Bassschlüssel-Umschalter + Hilfslinien
225. Noten-Leser: Punktestand (richtig/gesamt)

### W62 — Sprach-Pakete: Lückentext & Wortarten-Statistik
226. Lernwerkzeug: `baueClozeSatz` (Wort im Beispielsatz verdecken) + 2 Vitests
227. Sprach-Spiele: 📝 Lücke (Cloze-Modus, tolerant geprüft via pruefeTipp)
228. Lernwerkzeug: `posVerteilung` (Wortart-Verteilung) + Vitest
229. Sprach-Pakete: Wortart-Verteilung im Statistik-Tab (Balken)
230. Sprach-Spiele: 6 Übungs-Modi

### W63 — Zweitgehirn: Lesezeit & Wissens-Snapshot
231. HybridSuche: `leseZeit` (Lesezeit-Schätzung) + Vitest
232. Zweitgehirn: ⏱ Lesezeit an den Suchtreffern
233. HybridSuche: `wissensSnapshot` (Digest: Zahlen/Zeitraum/Top-Themen) + Vitest
234. Zweitgehirn: 📸 Wissens-Snapshot als Markdown exportieren
235. Zweitgehirn: Snapshot-Button in der Kopfzeile

### W64 — Musik: Gitarrengriff-Bibliothek
236. Daten: `GITARRE_GRIFFE` (10 gängige offene Akkorde mit Fingersatz)
237. Musik: 🎸 Griff-Bibliothek (neuer Bereich) mit SVG-Griffdiagrammen
238. Griffe: X/O-Marker, Barré, Bundpunkte je Saite
239. Griffe: Klick spielt den Akkord (Töne aus noteAmBund)
240. Verifikations-Test: jeder Griff klingt als sein Akkord (11 Vitests, noteAmBund × akkordToene)

### W65 — Sprach-Pakete: Leitner-Wiederholung (Spaced Repetition)
241. Lernwerkzeug: Leitner-Boxen (`wortBox`/`leitnerPromote`/`leitnerReset`) + Vitest
242. Sprach-Karten: ✓ promotet Box, ✗ setzt auf Box 1 (Leitner-Logik)
243. Lernwerkzeug: `sortiereLeitner` (niedrige Box zuerst) + `leitnerVerteilung` + 2 Vitests
244. Sprach-Karten: Box-Anzeige (●○○○○) je Karte
245. Sprach-Pakete: Leitner-Box-Verteilung im Statistik-Tab

### W66 — Zweitgehirn: Ähnliche Notizen
246. HybridSuche: `notizAehnlichkeit` (Jaccard über Tokens + #tags) + 2 Vitests
247. HybridSuche: `findeAehnliche` (ähnlichste Notizen zu einer) + Vitest
248. Zweitgehirn: 🔍 „Ähnlich"-Knopf je Suchtreffer (klappt ähnliche Notizen auf)
249. Zweitgehirn: Ähnlichkeits-Score in % je Vorschlag
250. Zweitgehirn: Klick auf ähnliche Notiz öffnet sie in der Suche

### W67 — Musik: Stimmgerät — Kapodaster & Referenz
251. Musiktheorie: `transponierStimmung` (ganze Stimmung transponieren) + 2 Vitests
252. Stimmgerät: 🎸 Kapodaster-Offset (0–7 Bünde) — Zieltöne verschieben mit
253. Stimmgerät: ▶ Alle Saiten der Reihe nach als Referenzton
254. Stimmgerät: transponierte Stimmung fließt in die Saiten-Führung + Cent-Ziel
255. Stimmgerät: Kapo-Anzeige (aus / N. Bund)

### W68 — Sprach-Pakete: Leitner-Wiederholmodus
256. Lernwerkzeug: `leitnerBoxen` + `faelligeAnzahl` (Box 1–2) + Vitest
257. Sprach-Karten: 📦 Wiederholen-Modus (fällige/niedrige Box zuerst)
258. Sprach-Karten: fällig-Zähler am Wiederholen-Knopf
259. Sprach-Pakete: „N fällig"-Hinweis an der Leitner-Verteilung
260. Sprach-Karten: sortiereLeitner in die Karten-Reihenfolge integriert

### W69 — Zweitgehirn: dünne Themen & Index-Export
261. HybridSuche: `duenneThemen` (Tags mit nur 1 Notiz) + Vitest
262. Zweitgehirn: 🌱 dünne Themen als Ausbau-Anstupser
263. HybridSuche: `notizIndexMd` (Markdown-Index nach Ordner) + Vitest
264. Zweitgehirn: 📚 Notiz-Index als Markdown exportieren
265. Zweitgehirn: Klick auf dünnes Thema öffnet es in der Suche

### W70 — Musik: Tonart-Vorzeichen & Quintenzirkel interaktiv
266. Musiktheorie: `tonartVorzeichen` + `vorzeichenText` (♯/♭ der Tonart) + 3 Vitests
267. TheoriePanel: Vorzeichen-Anzeige in der Tonart-Zeile
268. TheoriePanel: Quintenzirkel klickbar (setzt den Grundton)
269. Musiktheorie: `skalenVergleich` (gemeinsame/eigene Töne zweier Skalen) + Vitest
270. TheoriePanel: „ggü. Dur"-Vergleich (Farbtöne der aktuellen Skala)

### W71 — Welt-karte: Ebenen-Persistenz & Lesezeichen-Export
271. OrteService: Ebenen-Zustand speichern/laden (`leseEbenen`/`speichereEbenen`) + Vitest
272. Welt-karte: Ebenen bleiben nach Modul-Wechsel erhalten (wiederhergestellt bei red:ready)
273. Welt-karte: 🚫 „alle Ebenen aus"-Sammelknopf
274. OrteService: Lesezeichen JSON-Export/Import (additiv, dedupliziert) + 2 Vitests
275. Welt-karte: ⤓/⤒ Lesezeichen exportieren & importieren

### W72 — Sprach-Pakete: Eigene Vokabeln
276. Lernwerkzeug: eigene Vokabeln CRUD (`eigeneWoerter`/`addEigenesWort`/`loescheEigenesWort`) + 2 Vitests
277. Sprach-Pakete: neuer Tab ➕ Eigene (Wort/Bedeutung/Beispiel erfassen)
278. Eigene: Liste mit Vorlesen + Löschen
279. Eigene: 🃏 Üben (eigene Wörter über KartenModus, eigener Leitner-Kanal)
280. Eigene: ⤓ CSV-Export der eigenen Wörter

### W73 — Zweitgehirn: Ordner-Verteilung & Notiz-Vorschau
281. HybridSuche: `ordnerVerteilung` (Notizen je Ordner) + Vitest
282. Zweitgehirn: 📂 Ordner-Verteilung im leeren Zustand (klickbar → filtert)
283. HybridSuche: `notizVorschau` (erste N Zeilen, ohne [[Klammern]]) + Vitest
284. Zweitgehirn: Notiz-Vorschau als Tooltip an Suchtreffern
285. Zweitgehirn: Ordner-Klick setzt den Ordner-Filter

### W74 — Musik: Metronom-Presets
286. Metronom: eigene Presets (`metronomPresets`/`speicherePreset`/`loeschePreset`/`wendePresetAn`) + Vitest
287. Rhythmus: 💾 aktuelle Einstellung als Preset speichern
288. Rhythmus: Preset-Chips laden (BPM/Takt/Unterteilung/Swing gemeinsam)
289. Rhythmus: Preset per ✕ löschen
290. Metronom: `wendePresetAn` klemmt alle Parameter + Vitest

### W75 — Sprach-Pakete: Aktivitäts-Heatmap & Gesamt-Statistik
291. Lernwerkzeug: `verlaufHeatmap` (30-Tage-Aktivität) + Vitest
292. Sprach-Pakete: 30-Tage-Lern-Heatmap im Statistik-Tab
293. Lernwerkzeug: `gesamtGelernt` (über alle Sprachen) + Vitest
294. Sprach-Pakete: „Insgesamt N Wörter über alle Sprachen gelernt"
295. Statistik: aktive-Tage-Zähler an der Heatmap

### W76 — Zweitgehirn: Frage des Tages & häufige Begriffe (→ Runde 3 100/100 ✅)
296. HybridSuche: `wortHaeufigkeit` (häufigste Begriffe, Stoppwörter raus) + Vitest
297. Zweitgehirn: 🔤 häufige Begriffe (Wort-Wolke, klickbar) im leeren Zustand
298. Verlauf: `frageDesTages` (deterministische Tagesfrage aus Tags) + 2 Vitests
299. Zweitgehirn: 🌅 Frage des Tages
300. Zweitgehirn: Klick auf häufigen Begriff sucht danach

---

**Runde 3: 100/100 erreicht ✅** (W57–W76, Punkte 201–300). Gesamt **300 Verbesserungen**.
Voll-Vitest 385/385 · E2E-Smoke 41 Tabs grün · tsc/oxlint sauber · sw.js v200.

## Erledigt

### Vor-Wellen (W1–W4)
1. Sprach-Pakete: 🔊 Aussprache (sprachbewusste TTS)
2. Sprach-Pakete: ★ Merken (Favoriten je Sprache)
3. Sprach-Pakete: „nur Gemerkt"-Filter
4. Sprach-Pakete: 🎯 Multiple-Choice-Quiz
5. Stimmgerät: Instrumenten-Stimmungen (Gitarre/Bass/Ukulele/Geige/Cello)
6. Stimmgerät: saiten-relative Cent-Führung (höher/tiefer/gestimmt)
7. Zweitgehirn: Verwandte Notizen über [[Wikilinks]]
8. Musiktheorie: diatonische Stufenakkorde (I–vii°)
9. Musiktheorie: Progression „I–V–vi–IV" abspielen
10. Zweitgehirn: null-byte-Strip ohne Control-Regex (Lint-Hygiene)

### W5 — Sprach-Pakete-Vertiefung
11. Sprach-Pakete: 📅 Wort des Tages (deterministisch pro Tag & Sprache)
12. Sprach-Pakete: Sortierung ⇅ (CEFR / A–Z)
13. Sprach-Pakete: 📋 Wort + Bedeutung kopieren
14. Sprach-Pakete: Quiz-Richtung Fremd→Deutsch / Deutsch→Fremd
15. Sprach-Pakete: Quiz-Tastatursteuerung (1–4 wählen, Enter/→ weiter)

### W6 — Musik-Vertiefung
16. Stimmgerät: 🔊 Referenzton (Saiten-Chips klickbar zum Stimmen nach Gehör)
17. Stimmgerät: A4-Quick-Presets (432/440/442 Hz)
18. Musiktheorie: ↔ relative Dur-/Molltonart-Umschalter
19. Musiktheorie: Gehörbildung — Intervalle hören & raten (13 Intervalle)

### W7 — Zweitgehirn-Vertiefung
20. Zweitgehirn: 🕘 Frage-Verlauf (letzte 8, klickbar zum Wieder-Fragen)
21. Zweitgehirn: 💡 Frage-Vorschläge (aus den häufigsten #tags)
22. Zweitgehirn: Zitat-Hervorhebung ([n] farbig im Antworttext)

### W8 — Sprach-Pakete: Karten & Lesen
23. Sprach-Pakete: 🃏 Karteikarten-Modus (umdrehen, mischen, Richtung, TTS)
24. Sprach-Pakete: Grammatik-Themen filtern/suchen
25. Sprach-Pakete: Beispielsatz vorlesen (🔊)

### W9 — Sprach-Pakete: interaktives Lesen
26. Sprach-Pakete: Wort im Lesetext antippen → Bedeutung (Wort-Index)
27. Sprach-Pakete: ganzen Lesetext vorlesen (🔊, SpeechSynthesis)
28. Sprach-Pakete: gemerkte Wörter als CSV exportieren

### W10 — Musik: ruhiger Tuner + Klaviatur
29. Stimmgerät: exponentielle Glättung + kurzes Halten (ruhigere Nadel, kein Flackern)
30. Musiktheorie: Ton-Chips klickbar (einzeln anhören)
31. Musiktheorie: Mini-Klaviatur (Skalen-/Akkordtöne hervorgehoben, klickbar)

### W11 — Welt-karte: Brücke ausgebaut
32. Welt-karte: Theme-Sync (RED-Dark → Karte per red:setTheme)
33. Welt-karte: Orts-Sprung-Chips (Hewlêr/Amed/Silêmanî/… über die Karten-Suche, neuer Brücken-Typ red:suche)

### W12 — Sprach-Pakete: Statistik
34. Sprach-Pakete: 📊 CEFR-Verteilung des Pakets (Balken)
35. Sprach-Pakete: 📊 gemerkte Wörter je Sprache (Überblick)

### W13 — Zweitgehirn: Filter & Export
36. Zweitgehirn: Ordner-Filter in der Suche (PARA: Inbox/Projekte/Bereiche/Ressourcen/Archiv)
37. Zweitgehirn: Antwort als Markdown exportieren (⤓ .md)
38. Zweitgehirn: Frage-Verlauf löschen (🗑)

### W14 — Musiktheorie: Akkordfolgen & Transponieren
39. Musiktheorie: Akkordfolgen-Bibliothek (I–IV–V · ii–V–I · Pop · 50er · vi–IV–I–V · 12-Takt-Blues, abspielbar)
40. Musiktheorie: Transponieren (±½ Halbton am Grundton)

### W15 — Sprach-Pakete: Zufall, Marker, Bestwert
41. Sprach-Pakete: 🎲 Zufalls-Wort (im Wort-Banner)
42. Sprach-Pakete: gemerkte Wörter im Lesetext hervorgehoben
43. Sprach-Pakete: 🏅 Quiz-Bestwert je Sprache (gespeichert + angezeigt)

### W16 — Quer-Gewinne
44. Welt-karte: Sprach-Schnellwahl im Rahmen (DE/KMR/CKB/EN/TR/AR/FA über die Brücke)
45. Musiktheorie: Skala rauf & runter abspielen (⤴⤵)
46. Zweitgehirn: „Neue Frage"-Reset
47. Zweitgehirn: Suchtreffer „❓ Dazu fragen" (Treffer als Frage übernehmen)

### W17 — Musiktheorie: Umkehrungen & Intervalle
48. Musiktheorie: Akkord-Umkehrungen (anzeigen + abspielen)
49. Musiktheorie: Intervall-Label (P1/g3/P5 …) an den Skalen-/Akkordtönen

### W18 — Sprach-Pakete: Highlight & Karten-Fortschritt
50. Sprach-Pakete: Suchtreffer-Hervorhebung (Wort + Bedeutung farbig markiert)
51. Sprach-Pakete: Karten „✓ Kann ich" + gelernt-Zähler (Fortschritt je Sprache)

### W19 — Zweitgehirn: Folgefragen
52. Zweitgehirn: kontextbewusste Folgefragen (↪ nutzt vorige Antwort als Kontext, Vorfrage-Begriffe fürs Retrieval)

### W20 — Quer-Batch
53. Welt-karte: 🎲 Zufälliger Ort (Sprung)
54. Sprach-Pakete: Aussprache-Tempo (🐢 langsam / 🐇 normal) für alle TTS
55. Musiktheorie: relative Tonart anzeigen (unter der Auswahl)
56. Zweitgehirn: Trefferzahl in der Suche (inkl. Ordner)

### W21 — Sprach-Pakete: Verb-Konjugationen
57. Sprach-Pakete: 🔤 Verben-Tab — 91 Verb-Paradigmen (8 Sprachen) aus PolyWorld, mit Aussprache (ETL erweitert)

### W22 — Sprach-Pakete: Themen-Wortschatz
58. Sprach-Pakete: 🗂 Themen-Tab — 105 thematische Wortsammlungen (sprachübergreifend, aus concept_id aufgelöst) mit TTS + Merken; Verben/Themen nach InhaltPanels ausgelagert (REGEL 10, <500 Zeilen)

### W23 — Zweitgehirn + Tuner
59. Zweitgehirn: Verwandt-Chips klickbar (→ dazu fragen)
60. Zweitgehirn: Notiz-Statistik im Kopf (Notizen · Tags · Ordner)
61. Stimmgerät: Ziel-Frequenz-Anzeige (Hz der nächsten Saite)

### W24 — Kulturstätten, Skalen-Charakter, Wort-Zähler
62. Welt-karte: Kulturstätten-Sprünge (Göbekli Tepe, Lalisch, Bisotun, Shanidar, Halabdscha)
63. Musiktheorie: Skalen-Charakter-Anzeige (hell/dunkel/modal …)
64. Sprach-Pakete: Wort-Zähler im Wörterbuch (X von Y)

### W25 — Quellen, Frequenz, Kategorie
65. Zweitgehirn: Quellen-Karten klickbar (→ dazu fragen)
66. Musiktheorie: Grundton-Frequenz-Anzeige (≈ Hz)
67. Sprach-Pakete: Grammatik-Kategorie-Chip

### W26 — Drone, Karten-Balken, Antwort-Kennzahlen
68. Musiktheorie: Dauerton (Drone) für den Grundton — kontinuierlicher Referenzton
69. Sprach-Pakete: Karten-Fortschrittsbalken (gelernt/gesamt)
70. Zweitgehirn: Antwort-Kennzahlen (Wörter · Quellen)

### W27 — Sprach-Pakete: Themen-basiertes Üben
71. Sprach-Pakete: 🎯 Quiz aus einem Thema starten
72. Sprach-Pakete: 🃏 Karteikarten aus einem Thema starten

### W28 — Welt-karte: Ebenen & Tour steuern
73. Welt-karte: Ebenen aus RED schalten (Stätten/Sprachen/Flüge/Handelsrouten/Kulturregion, Brücke red:layer)
74. Welt-karte: 🎬 Geführte Tour aus RED starten (Brücke red:tour)

### W29 — Sprach-Pakete: Fortschritts-Statistik
75. Sprach-Pakete: Fortschritts-Tabelle je Sprache (★ gemerkt · ✓ gelernt · 🏅 Quiz-Bestwert)

### W30 — Wortart-Filter & alle Stufenakkorde
76. Sprach-Pakete: Wortart-Filter (Nomen/Verb/Adjektiv/Adverb)
77. Musiktheorie: alle Stufenakkorde durchspielen (▶ alle)

### W31 — Zweitgehirn: Suche & Quellen
78. Zweitgehirn: Suchtreffer zeigen Ordner-Icon + Änderungsdatum
79. Zweitgehirn: Tag-Chips in der leeren Suche (Klick setzt die Suche)
80. Zweitgehirn: Quellen als [[Wikilinks]] kopieren

### W32 — Rhythmus-Bereich & Auto-Aussprache
81. Musik: 🥁 Rhythmus/Metronom als eigener sichtbarer Bereich
82. Sprach-Pakete: Karten — Auto-Aussprache beim Kartenwechsel

### W33 — Welt-karte: Zeitreise aus RED
83. Welt-karte: Zeitreise-Ebenen aus RED (Mederreich/Fürstentümer/Mahabad 1946/KRI heute, Brücke red:history); SW v16→v17

### W34 — IPA, Quiz-Balken, Arpeggio
84. Sprach-Pakete: IPA-Anzeige im Wörterbuch (wo vorhanden)
85. Sprach-Pakete: Quiz-Fortschrittsbalken
86. Musiktheorie: Arpeggio/Block-Umschalter für Akkorde

### W35 — Frage-Kontext, Bulk-Merken, Signalstärke
87. Zweitgehirn: gestellte Frage über der Antwort anzeigen
88. Sprach-Pakete: „★ alle" — alle sichtbaren (gefilterten) Wörter merken
89. Stimmgerät: Signalstärke-Balken (RMS)

### W36 — Ebenen, Skalen-Charakter, Zufallsfrage
90. Welt-karte: zwei weitere Ebenen (Autonome Region KRI · Wolken standardmässig an)
91. Musiktheorie: Tonanzahl der Skala neben dem Charakter-Namen
92. Zweitgehirn: 🎲 Zufallsfrage aus deinen Notizen-Vorschlägen

### W37 — Karten-Suche, Taktart, Karten-Tastatur, Töne kopieren
93. Welt-karte: Freitext-Suchfeld (Enter → Ortssprung über die Brücke)
94. Metronom: wählbare Taktart 2/3/4/6 (Akzent auf der 1, dynamische Taktanzeige) + Vitest
95. Sprach-Karten: Tastatursteuerung (Leertaste umdrehen · → weiter · Enter „Kann ich")
96. Musiktheorie: aktuelle Skala/Akkord-Töne in die Zwischenablage kopieren

### W38 — Nachtmodus, nur-neue, Antwortlänge, Vorlesen (→ 100 erreicht ✅)
97. Welt-karte: 🌙 Nachtmodus (dimmt den Globus per CSS-Filter, nicht-invasiv)
98. Sprach-Karten: 🆕 „nur neue" — Karten ohne bereits gelernte Wörter
99. Zweitgehirn: Antwortlänge wählbar (Kurz/Normal/Ausführlich → System-Prompt)
100. Zweitgehirn: 🔊 Antwort vorlesen (TTS, Zitatmarken entfernt)
