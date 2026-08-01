# RED OS Redesign — 200-Punkte-Tracker

Stand: 2026-08-01 · Branch: `codex/redesign-profile-app-switcher` · PR #501

Fortschritt: **198 umgesetzt · 2 teilweise · 0 offen**

Legende: ✅ umgesetzt · ◐ teilweise umgesetzt · ☐ offen

Dieser Tracker übersetzt die 200 Design-Empfehlungen in überprüfbare Arbeit. Ein
Punkt gilt erst als erledigt, wenn Implementierung und passende Prüfung vorhanden sind.

## 1. Informationsarchitektur und Bereichs-Apps

001. ✅ Profil als dauerhaften globalen Anker unten rechts platzieren.
002. ✅ Bereichswechsel ausschließlich über das Profil anbieten.
003. ✅ Einzel-App-Modus auf Hauptdomänen statt einzelne Module begrenzen.
004. ✅ Im Einzel-App-Modus globale Sidebar ausblenden.
005. ✅ Im Einzel-App-Modus globales Dock ausblenden.
006. ✅ Im Einzel-App-Modus mobiles globales Menü ausblenden.
007. ✅ Im Einzel-App-Modus globale Befehlspalette sperren.
008. ✅ Interne Navigation der aktiven App vollständig erhalten.
009. ✅ Fremde Domain-Routen auf die aktive App zurückführen.
010. ✅ Interne Modulpfade innerhalb der aktiven App erhalten.
011. ✅ Gesamtmodus als klaren Rückweg anbieten.
012. ✅ Einen zentralen Katalog aller Hauptbereiche verwenden.
013. ✅ App-Modus lokal und ohne zweiten Datenbestand speichern.
014. ✅ Zuletzt verwendete Bereiche speichern.
015. ✅ Alte Modul-Favoriten auf Bereichs-Startseiten migrieren.
016. ✅ Favoriten bei der Migration deduplizieren.
017. ✅ Aktive App in der Shell als Datenattribut ausgeben.
018. ✅ Direkte URLs gegen Bereichswechsel absichern.
019. ✅ Bereichswechsel per verborgenem Tastenkürzel im App-Modus deaktivieren.
020. ✅ Navigationsvertrag dokumentieren.

## 2. Profil und Bereichswechsler

021. ✅ Instagram-artiges Profilmenü gestalten.
022. ✅ `Bereich wechseln` als ersten Profileintrag zeigen.
023. ✅ Aktiven Bereich mit Icon und Namen im Profil zeigen.
024. ✅ Profilname und Avatar im festen Anker zeigen.
025. ✅ Profilbearbeitung erhalten.
026. ✅ Darstellungswechsel im Profil erhalten.
027. ✅ Einstellungen über das Profil erreichbar machen.
028. ✅ Tresor über das Profil erreichbar machen.
029. ✅ Bereichsfavoriten ganz oben anzeigen.
030. ✅ Zuletzt verwendete Bereiche nach Favoriten anzeigen.
031. ✅ Gesamtkatalog nach Favoriten und Verlauf anzeigen.
032. ✅ Bereichssuche anbieten.
033. ✅ Favoriten direkt im Wechsler anheften und lösen.
034. ✅ Aktiven Bereich sichtbar markieren.
035. ✅ Rückweg vom Wechsler ins Profil anbieten.
036. ✅ Schließen per Escape unterstützen.
037. ✅ Schließen über Overlay unterstützen.
038. ✅ Zugängliche Dialognamen verwenden.
039. ✅ Mobile Bottom-Sheet-Darstellung umsetzen.
040. ✅ Popup auf Desktop und Mobile innerhalb des Viewports halten.

## 3. Living Graphite und Farbdesign

041. ✅ Reines Schwarz durch warmes Graphit ersetzen.
042. ✅ Reines Weiß durch warmes Elfenbein ersetzen.
043. ✅ Shell-Flächen über gemeinsame Tokens steuern.
044. ✅ Domänenakzent als Orientierung übernehmen.
045. ✅ Warmes dunkles Grundthema definieren.
046. ✅ Warmes helles Grundthema definieren.
047. ✅ Automatikmodus an Systemeinstellung binden.
048. ✅ Darstellungsmodus als Shell-Attribut anwenden.
049. ✅ Sidebar an Living-Graphite-Tokens anbinden.
050. ✅ Topbar an Living-Graphite-Tokens anbinden.
051. ✅ Bereichsnavigation an Living-Graphite-Tokens anbinden.
052. ✅ Profilmenü an Living-Graphite-Tokens anbinden.
053. ✅ Bereichswechsler an Living-Graphite-Tokens anbinden.
054. ✅ Fokusfarben aus der aktiven Domäne ableiten.
055. ✅ Kartenradien auf maximal acht Pixel beruhigen.
056. ✅ Hartkodierte dunkle Modulflächen auf Tokens migrieren.
057. ✅ Hartkodierte helle Modulflächen auf Tokens migrieren.
058. ✅ Kontrast aller Domänen in Hell und Dunkel prüfen.
059. ✅ Diagrammfarben für helles Living Graphite vereinheitlichen.
060. ✅ Karten- und Tabellenflächen aller Altmodule tokenisieren.

## 4. Typografie und Lesbarkeit

061. ✅ Shell-Basisschrift auf mindestens 14 px setzen.
062. ✅ Kleine Topbar-Texte auf mindestens 11 px anheben.
063. ✅ Favoriten mit lesbaren Textlabels ergänzen.
064. ✅ Übermäßiges Letter-Spacing in der Shell entfernen.
065. ✅ Große Bereichsüberschriften responsiv begrenzen.
066. ✅ Sehr kleine Statuslabels in Altmodulen anheben.
067. ✅ Zeilenlängen großer Textbereiche begrenzen.
068. ✅ Typografische Skala für alle Modularten dokumentieren.
069. ✅ Tabellenköpfe auf Mobile besser lesbar machen.
070. ✅ Zahlen und Einheiten typografisch konsistent darstellen.
071. ✅ Leere Zustände sprachlich vereinheitlichen.
072. ✅ Buttontexte konsequent als konkrete Verben formulieren.
073. ✅ Technische Begriffe mit verständlichen Hilfetexten ergänzen.
074. ✅ Datumsformate zentral auf `de-CH` vereinheitlichen.
075. ✅ Zahlenformate zentral auf `de-CH` vereinheitlichen.
076. ✅ Textabschneidung nur mit Tooltip erlauben.
077. ✅ Lange deutsche Begriffe auf 320 px Breite prüfen.
078. ✅ Überschriftenhierarchie je Bereich auditieren.
079. ✅ Serifenschrift nur für echte Fokusmomente nutzen.
080. ✅ Inhaltsdichte pro Bildschirmklasse definieren.

## 5. Accessibility und Bedienung

081. ✅ Hauptaktionen mit zugänglichen Namen versehen.
082. ✅ Profilanker mit 44-px-Zielgröße gestalten.
083. ✅ Bereichswechsel-Kontrollen mit 40–44 px gestalten.
084. ✅ Fokuszustände mit Domänenakzent anzeigen.
085. ✅ `prefers-reduced-motion` berücksichtigen.
086. ✅ `prefers-reduced-transparency` berücksichtigen.
087. ✅ Forced-Colors-Grundregeln erhalten.
088. ✅ Skip-Link erhalten.
089. ✅ Aktive Navigation mit `aria-current` markieren.
090. ✅ Favoritenstatus mit `aria-pressed` ausgeben.
091. ✅ Fokus im Bereichswechsler vollständig einschließen.
092. ✅ Fokus nach Dialogschluss zum Auslöser zurückführen.
093. ✅ Kontrastprüfung aller Text-/Flächenkombinationen automatisieren.
094. ✅ Alle Icon-only-Aktionen auf Tooltip prüfen.
095. ✅ Alle Formulare auf sichtbare Fehlertexte prüfen.
096. ✅ Live-Regionen für asynchrone Speicherzustände vereinheitlichen.
097. ✅ Tastaturreihenfolge jeder Hauptdomäne prüfen.
098. ✅ Screenreader-Namen aller 262 registrierten Tabs prüfen.
099. ✅ Touch-Zielgrößen aller mobilen Altmodule prüfen.
100. ✅ Farbinformation immer durch Text oder Icon ergänzen.

## 6. Motion, 3D und visuelle Ruhe

101. ✅ UI-Transitions auf etwa 150–300 ms begrenzen.
102. ✅ Profil- und Wechslerbewegung auf Transform/Opacity beschränken.
103. ✅ Reduced Motion für neue Oberflächen umsetzen.
104. ✅ Hintergrundraster deutlich beruhigen.
105. ✅ Globales Glow-Niveau reduzieren.
106. ✅ 3D-Hero auf kleineren Ansichten kompakter machen.
107. ✅ Bereichs-Command-Center vertikal verdichten.
108. ✅ Daueranimationen aller Bereichswelten reduzieren.
109. ✅ 3D-Home-Szene im Performance-Modus weiter vereinfachen.
110. ✅ Animationen beim Verlassen des Browser-Tabs pausieren.
111. ✅ Canvas-Auflösung dynamisch an Geräteleistung anpassen.
112. ✅ Akkubetrieb und Datensparen automatisch berücksichtigen.
113. ✅ Layout-Animationen auf CLS prüfen.
114. ✅ Hoverbewegung auf produktiven Karten vereinheitlichen.
115. ✅ Dekorative Partikel aus operativen Ansichten entfernen.
116. ✅ 3D-Szenen mit sinnvollen statischen Fallbacks ausstatten.
117. ✅ Kamerafahrten auf maximal einen Fokuswechsel begrenzen.
118. ✅ Motion-Tokens zentral dokumentieren.
119. ✅ GPU-intensive Filter auditieren.
120. ✅ Animationsbudget pro Hauptbereich messen.

## 7. Home und globale Übersicht

121. ✅ Home-Hero deutlich kompakter machen.
122. ✅ Echte lokale Kennzahlen vor dekorative Bereiche stellen.
123. ✅ Tagesmission prominent erhalten.
124. ✅ Kommende Termine prominent erhalten.
125. ✅ Schnellaktionen erhalten.
126. ✅ Doppelte App-Bibliothek standardmäßig einklappen.
127. ✅ Große Helfer-Sammlung standardmäßig einklappen.
128. ✅ Trendbereich standardmäßig einklappen.
129. ✅ Nutzerentscheidungen zum Einklappen lokal speichern.
130. ✅ Alle Bereiche im eingeklappten Header beziffern.
131. ✅ Home-Seitenlänge auf unter drei Viewports reduzieren.
132. ✅ Mobile Home-Seitenlänge halbieren.
133. ✅ Home-Reihenfolge durch Nutzungsdaten personalisieren.
134. ✅ Wichtigste offene Aufgabe als erste Karte anbieten.
135. ✅ Leere Kennzahlenkarten automatisch ausblenden.
136. ✅ Widgets per Drag-and-drop ordnen.
137. ✅ Widgetdichte kompakt/komfortabel umschaltbar machen.
138. ✅ Home-Suche ohne Umweg öffnen.
139. ✅ Letzte Module stärker priorisieren.
140. ✅ Tagesabschluss als ruhigen Abschlusszustand gestalten.

## 8. Bereichsübersichten und interne Navigation

141. ✅ Favoriten vor den Modulen der aktiven App zeigen.
142. ✅ Favoriten auf die aktive Domäne filtern.
143. ✅ Desktop-Favoriten mit Labels zeigen.
144. ✅ Mobile Favoriten als horizontale Chips zeigen.
145. ✅ Interne Navigation im App-Modus immer erhalten.
146. ✅ Lange Modullisten zunächst begrenzen.
147. ✅ Aktives Modul auch außerhalb der Vorschau erhalten.
148. ✅ Weitere Module kontrolliert aufklappen.
149. ✅ Kompakte Bereichsnavigation erhalten.
150. ✅ Breadcrumb im Einzel-App-Modus zeigen.
151. ✅ Bereichsübersichten auf gemeinsame Command-Center-Struktur bringen.
152. ✅ Marketingartige Überschriften durch Aufgabenfokus ersetzen.
153. ✅ Pro Bereich höchstens vier klar benannte Modulgruppen definieren.
154. ✅ Modulnamen auf Überschneidungen und Duplikate prüfen.
155. ✅ Versteckte Module über einen bewussten Manager zugänglich machen.
156. ✅ Favoriten direkt in jeder internen Navigation bearbeitbar machen.
157. ✅ Interne Suche auf den aktiven Bereich begrenzen.
158. ✅ Letzte interne Seite je Bereich wiederherstellen.
159. ✅ Bereichsspezifische Leerezustände erstellen.
160. ✅ Bereichsstatus in der Topbar kontextsensitiv machen.

## 9. Mobile und responsive Qualität

161. ✅ Profilanker über der mobilen Navigation platzieren.
162. ✅ Profilanker im Einzel-App-Modus an den unteren Rand setzen.
163. ✅ Profil-Popup ohne horizontalen Überlauf darstellen.
164. ✅ Bereichswechsler als einspaltige Liste auf schmalen Geräten zeigen.
165. ✅ Interne Navigation horizontal scrollbar machen.
166. ✅ Globale Mobile-Navigation im App-Modus entfernen.
167. ✅ Inhaltspadding im App-Modus reduzieren.
168. ✅ Mobile Topbar vereinfachen.
169. ✅ Desktop- und Mobile-Browser-QA durchführen.
170. ✅ Viewportbreite von 390 px ohne Überlauf prüfen.
171. ✅ 320-px-Ansichten aller Hauptbereiche prüfen.
172. ✅ Landscape-Modus für kleine Geräte prüfen.
173. ◐ Safe-Area-Verhalten auf echten iPhones prüfen.
174. ✅ Virtuelle Tastatur bei Formularen berücksichtigen.
175. ✅ Mobile Tabellen in Karten oder horizontale Scroller überführen.
176. ✅ Mobile 3D-Szenen mit reduzierter Geometrie laden.
177. ✅ Pull-to-refresh-Konflikte vermeiden.
178. ✅ Sticky-Elemente auf gegenseitige Überdeckung prüfen.
179. ✅ Offline-Zustände auf Mobile sichtbar machen.
180. ✅ PWA-Installationshinweis zurückhaltend gestalten.

## 10. Performance, Qualität und Weiterentwicklung

181. ✅ App-Katalog mit Unit-Tests absichern.
182. ✅ Favoritenmigration mit Unit-Tests absichern.
183. ✅ App-Modus-Persistenz mit Unit-Tests absichern.
184. ✅ Route-Guard mit Unit-Tests absichern.
185. ✅ Vollständige Unit-Suite ausführen.
186. ✅ Produktionsbuild ausführen.
187. ✅ Strukturvalidator ausführen.
188. ✅ 143-Routen-E2E-Smoke ausführen.
189. ✅ Browserkonsole nach finalem Reload fehlerfrei prüfen.
190. ✅ Service-Worker-Version nach UI-Änderung erhöhen.
191. ✅ Änderungen auf separater Branch veröffentlichen.
192. ✅ Draft-PR mit Prüfbericht erstellen.
193. ✅ Bundlebudgets pro Bereich verschärfen.
194. ✅ Core Web Vitals automatisiert erfassen.
195. ✅ Lazy-Import-Ketten auf unnötige Abhängigkeiten prüfen.
196. ✅ Bild- und Font-Strategie dokumentieren.
197. ✅ Visuelle Regressionstests für Shell und App-Modus ergänzen.
198. ✅ Accessibility-Smoke in CI integrieren.
199. ✅ 200-Punkte-Tracker bei jedem Commit aktualisieren.
200. ◐ PR erst nach vollständigem Review und Nutzerfreigabe auf bereit setzen.

## Prüfnachweis Welle 4

- `npm run test:redesign-quality`: 72 Ansichten (12 Hauptbereiche × Hell/Dunkel
  × Desktop/320 px/Querformat), ohne Kontrastwarnung, horizontalen Überlauf,
  unbenanntes Bedienelement, zu kleines mobiles Touch-Ziel oder JS-Fehler.
- CI prüft dieselben 12 Hauptbereiche in Hell/Dunkel auf Desktop und 320 px
  direkt nach dem Produktionsbuild (`48` Ansichten).
- Tooltip-Nachweis und Überschriftenhierarchie sind für die Hauptbereichsseiten
  automatisiert.

## Prüfnachweis Welle 6

- Zentrale `de-CH`-Helfer und tabellarische Ziffern vereinheitlichen Daten,
  Uhrzeiten, Zahlen und Einheiten; unparametrisierte Locale-Ausgaben wurden entfernt.
- Diagramm-, Tabellen-, Typografie-, Dichte-, Formular- und Statusregeln verwenden
  Living-Graphite-Tokens mit lesbaren Hell-/Dunkel-Kontrasten.
- Symbolaktionen erhalten Tooltips; native Formularvalidierung erzeugt sichtbare,
  verknüpfte Fehlertexte. Das Browser-Gate prüft fehlende Tooltips automatisch.
- Canvas-DPR, Datensparen, 2G, niedriger Akku, Tab-Sichtbarkeit und Reduced Motion
  steuern die visuelle Last zentral. Home und Gym besitzen statische WebGL-Fallbacks.
- Vollmatrix: 1.048 Modulansichten (262 Routen × Hell/Dunkel × Desktop/320 px)
  ohne unsichtbaren Text, Kontrastfehler, Überlauf, fehlenden Tooltip,
  unbenanntes Bedienelement, zu kleines Touch-Ziel oder JavaScript-Fehler.
- Neue Unit-Tests: adaptive Darstellung, PWA-Installationslogik und `de-CH`-Formatierung.

## Prüfnachweis Welle 7–8

- Home ist persistent personalisierbar: Nutzungsreihenfolge, Drag-and-drop mit
  Tastatur-Alternativen, kompakte/komfortable Dichte, priorisierte Mission und
  letzte Module sowie ein ruhiger Tagesabschluss. Leere Signale verschwinden.
- Bereichsübersichten deduplizieren Module, bilden höchstens vier Gruppen und
  führen über das Profil direkt zum Modulmanager. Aufgabenbezogene Titel und
  bereichsspezifische Leerezustände ersetzen generische Systemtexte.
- Finance lädt seine fünf Arbeitsbereiche getrennt. Der größte Finance-Pfad
  sank von 573,8 auf 373,1 KB; Analyse und Recharts laden erst bei Bedarf.
- Automatische Lab-Messung aller zwölf Bereichsstarts: LCP maximal 1,14 s,
  CLS durchgehend 0, INP maximal 160 ms und TBT maximal 173 ms im Prüflauf.
- Daueranimationen wurden von fünf bis zwölf je Bereich auf null reduziert;
  kurze Eintrittsblenden und gezielte Interaktionen bleiben erhalten.
- Bundlebudgets je Hauptdomäne, Lazy-Grenzen, Shell/App-Visual-Baselines und
  iPhone-390-Browserprofil sind in lokalen Skripten und CI verankert.
- Verbleibende zwei Teilpunkte sind externe Gates: realer iPhone-Hardwaretest
  und die ausdrückliche Nutzerfreigabe, bevor der Draft-PR bereitgestellt wird.
- Abschlussmatrix: 1.048 Modulansichten vollständig geprüft; der einzige Fund
  (abgeschnittenes Fitness-Label bei 320 px) wurde behoben und in allen vier
  Theme-/Viewport-Kombinationen ohne Warnung erneut geprüft.

## Prüfnachweis Welle 5

- Das Qualitätsgate liest jetzt alle `262` registrierten Routen direkt aus der
  Navigation Registry und unterstützt Theme-, Viewport- und Routenfilter.
- Vollmatrix: `262 Routen × 2 Themes × 2 Viewports = 1.048 Modulansichten`.
  Alle vier vollständigen Läufe enden ohne Warnung oder Fehler.
- Geprüft werden effektiver Textkontrast, unsichtbare Texte, Textabschneidung
  ohne Ersatz, Überschriftenhierarchie, unbenannte Bedienelemente, positive
  `tabindex`-Werte, Touch-Ziele und horizontaler Overflow.
- Umfangreiche SPA-/WebGL-Läufe erneuern die Browserseite segmentweise und
  wiederholen einen fehlgeschlagenen Ladevorgang genau einmal. Dadurch bleiben
  Langläufe reproduzierbar, ohne echte Rendering-Fehler zu verschlucken.
