# 🎵 Team Musik + 500 neue Ideen

> Nutzer-Auftrag (PDF „TEAM MUSIK + 500 NEUE IDEEN"). **TEIL A (Musik) hat Priorität —
> zuerst bauen.** TEIL B ist Ideen-Backlog. Fortschritt in `docs/blueprint/MUSIK_REPORT.md`.
> Dieses Dokument ist die getreue Erfassung des Auftrags (Backlog, nichts wird hier gebaut).

---

## TEIL A — TEAM MUSIK (zuerst!) 🎵

Neues Modul (Auftrag nannte `src/apps/music/`; wegen Architektur-Regel 10 als
**`apps/home/music/`** umgesetzt — Nutzer-Entscheid Domäne „home"). Ziel: die beste
Musik-App im Personal OS — verbindet sich mit **Spotify & YouTube**, erkennt deine Playlists.

### ⚖️ Rechtlicher Rahmen (bindend, zuerst gelesen)

- **Spotify:** Anbindung NUR über die offizielle **Spotify Web API + Web Playback SDK** mit
  OAuth-Login (**PKCE**-Flow, kein Passwort speichern). Vollständige Wiedergabe/Steuerung
  braucht **Spotify Premium** des Nutzers — API-Vorgabe, keine Umgehung. Wir speichern
  KEINE Audiodateien, streamen nichts selbst, laden nichts herunter. Nur: Playlists lesen,
  Wiedergabe steuern, „now playing" anzeigen.
- **YouTube:** NUR die offizielle **YouTube IFrame Player API** (eingebetteter Player) +
  **YouTube Data API** (Playlists lesen). **Kein Download, kein Rip, kein Audio-Extrahieren** —
  verstößt gegen die YouTube-AGB und wird NICHT gebaut.
- API-Keys/Client-IDs kommen in **Umgebungsvariablen (Vercel)**, NIE ins Repo. Tokens nur
  im Browser (unter `redOs.music` → Datenpaket-tabu, kein Export).

### Blöcke (Reihenfolge)

**Block 1 — Fundament** ✅ (siehe MUSIK_REPORT.md)
- Music-Modul-Grundgerüst + eigene Akzentfarbe (RED-Grün `#1ed760`).
- Provider-Abstraktion: `MusicProvider`-Interface (connect, getPlaylists, play, pause, next,
  nowPlaying) mit 2 Implementierungen `SpotifyProvider`, `YouTubeProvider` — UI bleibt gleich,
  egal welche Quelle.
- Settings/Verbinden: „Mit Spotify verbinden" / „Mit YouTube verbinden" (OAuth),
  Verbindungsstatus, Trennen-Button.

**Block 2 — Spotify**
- OAuth-Login (PKCE). Nach Login: Nutzer-Playlists laden + als Liste zeigen.
- Web Playback SDK: Play/Pause/Skip, aktuelles Lied mit Cover, Fortschrittsbalken, Lautstärke.
- „Meine Playlists" durchsuchbar, Playlist öffnen → Songs → abspielen.
- Fehlerfall „kein Premium": klare Meldung + Fallback auf 30-s-Vorschau (Preview-URLs).

**Block 3 — YouTube**
- YouTube Data API: eigene Playlists/gespeicherte laden.
- IFrame-Player einbetten, Play/Pause/Skip, Titel + Thumbnail.
- Suche nach Songs/Videos, zur Warteschlange hinzufügen.

**Block 4 — Vereintes Erlebnis**
- Ein Player-UI für beide Quellen (Quelle umschaltbar).
- Globaler Mini-Player unten (läuft weiter beim Modul-Wechsel im OS).
- „Now Playing" als optionales Element auf dem Home-Dashboard.

**Block 5 — 100 Verbesserungen/Features (Backlog fürs Musik-Modul)**
Nach Block 1–4 pro Session 3–5 umsetzen. Reihenfolge nach ⭐.

- **Wiedergabe & Steuerung (1–20):** 1⭐ Globaler Mini-Player ✅ W1 (Cover folgt mit Spotify) · 2⭐ Fortschrittsbalken
  zum Springen · 3 Lautstärke-Regler ✅ W1 · 4 Shuffle · 5 Repeat (Track/Playlist) · 6 Warteschlange
  sichtbar & sortierbar · 7 „Als Nächstes"-Button · 8 Crossfade-Anzeige · 9 Sleep-Timer (stoppt nach X Min) ✅ W1 · 10 Tastatur-Shortcuts (Space=Play) ✅ W1 · 11 Medien-Tasten des Handys · 12 Doppeltipp =
  Skip · 13 Wisch-Gesten am Cover (links/rechts=Skip) · 14 Letzte 10 Songs (History) · 15 ✅ W3 „Gerade
  eben gespielt"-Liste · 16 Lautstärke-Fade beim Pausieren ✅ existiert (W1-Rampe) · 17 Auto-Play nächste Playlist ·
  18 Mono/Stereo-Toggle · 19 Wiedergabe-Geschwindigkeit (Podcasts) · 20 Mini/Maxi-Player umschalten.
- **Playlists & Bibliothek (21–40):** 21⭐ Alle Playlists beider Quellen an einem Ort · 22 durchsuchen ·
  23 Nach Stimmung filtern (Audio-Features API) · 24 Nach BPM sortieren (Gym!) · 25 „Gym-Mix"
  auto-generiert (hohe Energie/BPM) · 26 „Fokus-Mix" fürs Lernen (instrumental, ruhig) · 27
  Favoriten-Songs sammeln · 28 Playlist-Statistik (Länge, Genres) · 29 Zuletzt hinzugefügt · 30
  Cover-Galerie · 31 Song in mehrere Playlists · 32 Duplikate finden · 33 Playlist als Text
  exportieren · 34 Smart-Playlist-Regeln (lokal) · 35 „Ähnliche Songs"-Vorschlag · 36 Playlist
  teilen (Link) · 37 Offline-Merkliste · 38 Genre-Wolke · 39 Jahres-Rückblick · 40 Playlist-Ordner.
- **Lernen & Fokus-Bezug (41–55) — Alleinstellungsmerkmal:** 41⭐ Lern-Modus ✅ W1 (Klang + Timer zusammen) · 42⭐ **Musik pausiert automatisch bei der Karteikarten-Frage** ✅ W1 (Recall) ·
  43 Konzentrations-Sounds ✅ W1 (5 Klangwelten, lokal synthetisiert = lizenzfrei) · 44 Gym-Playlist startet mit
  Trainings-Log · 45 „Deep Work"-Timer mit Musik · 46 Stille-Phasen zwischen Lernblöcken ✅ W2 (Lern-Zyklus 4×Arbeit+Stille) ·
  47 Musik-Lautstärke sinkt bei Timer-Ende (Signal) ✅ W1 · 48 Lieblingssong als Belohnung nach Lernziel ·
  49 BPM-Match zum Lerntempo · 50 Kein-Text-Musik-Filter · 51 Fokus-Statistik ✅ W1 (Min/Tag + 7-Tage-Balken) · 52 „Baustellen-Radio" (Dauer-Playlist für die Arbeit) · 53 Wecker mit Lieblingssong ·
  54 Cooldown-Playlist nach Gym · 55 Musik-Streak ✅ W1.
- **Design & 3D-Visualisierung (56–75):** 56⭐ Audio-Visualizer ✅ W1 (Balken, Web Audio) · 57⭐ pulsierende Kugel ✅ W1 (Canvas-2D-3D-Look, kein three.js) · 58 Cover-Farben färben das UI ✅ W3 (heute: Klangwelt-Farben; Cover folgen mit Spotify) · 59 Vinyl-Platte dreht sich ✅ W4 (💿-Modus) · 60 Wellenform ✅ W4 (〰-Modus + Spiegelung) · 61 Partikel-Feld reagiert auf Bass ✅ W4 (✨-Modus) · 62 Ambient-Hintergrund pulsiert im Takt ✅ W3 · 63 Fullscreen-Visualizer ✅ W2 · 64 Equalizer-Anzeige ✅ W2 (10 Bänder+Peak-Hold) · 65 3D-Tunnel-Visualizer · 66 Cover als
  3D-Karte mit Tilt · 67 Beat-synchrone Glow-Effekte im ganzen OS · 68 Nacht-/Tag-Visualizer-Themes ·
  69 Minimal-Modus ✅ W4 (nur Klangwelten+Visualizer) · 70 Lyrics-Ansicht (nur offizielle API-Lyrics; kein manuelles Kopieren) ·
  71 Album-Wand · 72 Retro-Kassetten-Skin ✅ W3 (📼 Tape-Modus) · 73 Spektrum-Analyzer 3D · 74 Mikrofon-Ambient ✅ W4 (nur lokal, keine Aufnahme) · 75 Screensaver-Modus ✅ W2 (mit Uhr).
- **Automation & AI (76–90):** 76 Tageszeit-Playlist · 77 Wetter-Playlist · 78 Auto-Play zur
  Morgenroutine · 79 AI-Stimmungs-DJ · 80 Playlist aus Text-Prompt (Spotify-Recommendations) ·
  81 Auto-Pause bei Anruf/Benachrichtigung · 82 „Weitermachen wo aufgehört" · 83 Höranalyse ✅ W3 (Lieblings-Klang/Starts/Minuten/bester Tag) ·
  84 Wochenreport Musik im Wochenfilm · 85 Smart-Vorschlag beim App-Start · 86 Gym-Erkennung →
  Gym-Playlist · 87 Konzentrations-Score mit/ohne Musik · 88 Auto-Lautstärke je Tageszeit ✅ W2 (Opt-in, 21–7 Uhr) ·
  89 „Entdeckung der Woche" · 90 Playlist-Cleanup-Vorschlag.
- **Komfort & PWA (91–100):** 91 Offline-Player-UI · 92 Sperrbildschirm-Steuerung (Media Session API) ✅ W1 · 93 Auto-Reconnect · 94 Datensparmodus · 95 Mehrere Geräte (welches spielt gerade) ·
  96 Wiedergabe-Übergabe Handy↔Laptop · 97 Barrierefrei · 98 Einhand-Modus · 99 Home-Dashboard-Widget ·
  100 Quick-Action „Musik an" vom OS-Homescreen.

---

## TEIL B — 500 NEUE IDEEN (Gesamt-OS, Backlog)

Nach Team Musik: pro Session 3–5, ⭐ zuerst. Generator-Regel wie gehabt (pro Modul ableiten,
[Transfer] markieren, nie doppeln).

### ⭐ Gesten & Sensor-Steuerung (1–40) — hoch priorisiert
1⭐ Handgesten-Erkennung per Kamera (MediaPipe Hands, lokal) — Wischen = Seite wechseln · 2⭐
Handbewegung öffnet App/Menü · 3 Faust = Pause, offene Hand = Play (Musik) · 4 Daumen hoch = Karte
richtig, runter = falsch · 5 Wisch-Geste blättert Karteikarten · 6 Zwei Finger = Zoom im Schaltplan ·
7 Winken = Benachrichtigung weg · 8 Handzeichen als Schnellzugriff (V=Vault) · 9 Gesten-Kalibrierung ·
10 Nur-Gesten-Modus (freihändig, Baustelle mit Handschuhen) · 11 Kopfnicken = ja/weiter (Face-Landmarks) ·
12 Augen-Blinzeln als Bestätigung · 13 Näherungs-Sensor: Hand nah → Bildschirm wacht auf · 14
Neige-Steuerung (Handy kippen) · 15 Schüttel-Geste = Zufalls-Aktion ✅ GW1 (Zufalls-Klang, DeviceMotion) · 16 Sprachbefehle (Web Speech API) ·
17 Pfeif-Erkennung startet Musik ✅ GW1 · 18 Klatsch-Erkennung als Trigger ✅ GW1 (👏👏 = Play/Pause) · 19 Gesten-Makros · 20 Barrierefreie
Steuerung · 21 Luft-Schreiben (Finger → Text) · 22 Handrichtung steuert 3D-Kamera · 23 Pinch = greifen ·
24 Gesten-Tutorial mit Live-Feedback ✅ GW1 (zuletzt-erkannt-Chip) · 25 Datenschutz: Kamera-Verarbeitung 100 % lokal · 26
Gesten-Empfindlichkeit einstellbar · 27 Handschuh-Modus · 28 Gesten-Cheatsheet ✅ GW1 · 29 Notfall-Geste ·
30 Distanz-Steuerung (aus 1 m) · 31 Doppel-Klatsch = Theme wechseln · 32 Kopfneigung = Menü · 33
Gesten-Statistik · 34 Multi-Hand · 35 Gesten im 3D-Nexus (durch die Galaxie „greifen") · 36 Zeige-Geste =
Element auswählen · 37 Wisch nach oben = scrollen · 38 Gesten-Fallback wenn Kamera aus · 39
Kamera-Indikator (Datenschutz-Transparenz) · 40 Akku-Warnung: Gesten pausieren bei <15 %.

### ⭐ 3D-Grafik & Visualisierung (41–95)
41⭐ Schwarzes Loch (Gargantua-Style) mit Gravitationslinse als Nexus-Zentrum · 42⭐ DNA-Doppelhelix
(Wissen/Daten als rotierende DNA) · 43⭐ Baum des Wissens (jede gelernte Karte = ein Blatt, Streak =
Wachstum) · 44 Galaxie-Ansicht · 45 3D-Nexus-Graph begehbar · 46 Sonnensystem · 47 Neuronales Netz ·
48 Partikel-Strömung · 49 3D-Heatmap (Landschaft aus Bergen) · 50 Wachsende Kristalle · 51 3D-Buch
(blättert) · 52 Schwebende Inseln pro Lebensbereich · 53 Stadt wächst mit erledigten Wochen · 54
3D-Skill-Baum (RPG) · 55 Fluid-Simulation · 56 3D-Uhr/Kalender · 57 Hologramm-Karten · 58 Tiefen-Parallax ·
59 3D-Gebäude = Ziele · 60 Aurora-Hintergrund · 61 Partikel bilden Namen beim Login · 62 3D-Würfel-Menü ·
63 Wurmloch-Übergang · 64 3D-Terrain der Finanz-Bilanz · 65 Molekül-Ansicht · 66 3D-Vinyl (Musik) ·
67 Regen/Schnee (echtes Wetter) · 68 3D-Trophäen-Raum · 69 Sternbild aus Gewohnheiten · 70 3D-Globus mit
Baustellen-Orten · 71 Energiefeld pulsiert mit Life Score · 72 3D-Karten-Deck · 73 Schwebe-Text 3D ·
74 3D-Diagramme (Balken als Türme) · 75 Lava-Lampe · 76 3D-Portal-Ringe als Buttons · 77 Magnetfeld-Linien
(Elektro!) · 78 3D-Motor dreht (Elektro) · 79 Stromfluss in 3D · 80 3D-Schaltschrank begehbar · 81
Funken-Effekte bei Erfolgen · 82 3D-Maskottchen (NOVA als Hologramm) · 83 Tag/Nacht-Zyklus · 84
Gravitation: Elemente fallen · 85 3D-Zeitleiste durch den Monat fliegen · 86 Kaleidoskop-Modus · 87
3D-Netz reagiert auf Musik · 88 Wasseroberfläche mit Reflexion · 89 3D-Konfetti bei PR · 90 Nebel-Volumen ·
91 3D-Ladebildschirm · 92 Performance-Schalter: 3D aus auf schwachen Geräten · 93 Reduced-Motion
respektieren · 94 3D nur im WLAN/geladen · 95 Screenshot-Modus für 3D-Szenen.

### ⭐ Mobile-Look & UX (96–150) — hoch priorisiert
96⭐ Bottom-Sheet-Navigation · 97⭐ Alle Aktionen in Daumen-Reichweite · 98 Wisch-Zurück-Geste überall ·
99 Pull-to-Refresh · 100 Haptik bei wichtigem Tap · 101 Größere Touch-Ziele (min. 44 px) · 102
Einhand-Modus · 103 Floating-Action-Button · 104 Sticky-Header schrumpft · 105 Skeleton-Loader ·
106 Sanfte Seiten-Übergänge (Framer Motion) · 107 Tab-Bar mit aktivem Glow · 108 Swipe zwischen Modulen ·
109 Long-Press-Kontextmenüs · 110 Toast-Meldungen unten · 111 Safe-Area für Notch · 112 Dark-Mode
Standard, Auto-Nacht · 113 Große-Schrift-Modus · 114 Reduzierte Animationen bei Akkusparen · 115
Offline-Banner · 116 Ladefortschritt als dünne Leiste · 117 Wisch-Aktionen in Listen · 118 Bounce am
Listen-Ende · 119 Karten-Stapel (Tinder-Style für Lernkarten) · 120 Bottom-Tab immer sichtbar · 121
Schnell-Suche per Wisch · 122 App-Icon-Badges · 123 Home-Screen-Widgets (PWA) · 124 Splash-Screen sauber ·
125 Landscape-Modus für Simulator · 126 Doppeltipp-Aktionen · 127 Vibration bei Fehler/Erfolg · 128
Adaptive Icons je Theme · 129 Kompakt-/Komfort-Dichte · 130 Gesten-Hinweise beim ersten Mal · 131
Scroll-to-Top-Button · 132 Tab merkt Scroll-Position · 133 Inline-Bearbeitung · 134 Bestätigung per Wisch ·
135 Ladeanimation im Marken-Stil · 136 Fokus-Ringe für A11y · 137 Kontrast-Modus · 138 Farbenblind-Paletten ·
139 Text-to-Speech für Listen · 140 Schüttel = rückgängig · 141 Schnellzugriff-Leiste anpassbar · 142
Widget: nächste Lernkarte · 143 Foto direkt aus App · 144 Teilen-Sheet nativ · 145 Biometrie-Login
(WebAuthn) · 146 Auto-Fill-freundliche Formulare · 147 Weniger Taps bis zur Aktion (max 2) · 148
Übersichtlicher Ladezustand pro Karte · 149 Onboarding-Tour mobil · 150 Performance: <2 s Start.

### Learning & Elektro (151–200)
151 Prüfungs-Simulator · 152 Adaptives Lernen · 153 Sprachsteuerung fürs Abfragen · 154 Foto→Karten (OCR) ·
155 Zeichnen-Modus für Schaltungen · 156 AR-Formeln über Kamera · 157 Kollaboratives Deck · 158
Tages-Ziel-Ring · 159 Vergessenskurve · 160 Fach-Radar · 161 Lern-Podcast aus Notizen (TTS) · 162
Micro-Learning · 163 Prüfungs-Countdown-Widget · 164 Berichtsheft-Generator · 165 VDE/NIN-Nachschlage ·
166 Formel-Rechner-Sammlung · 167 Schaltzeichen-Lexikon · 168 Fehlersuche-Trainer · 169 Praxis-Szenarien ·
170 Notiz→Quiz automatisch · 171 Handschrift-Erkennung · 172 Lern-Duell live · 173 Wochen-Lernplan-Automat ·
174 Konzept-Karten · 175 Sprachlern-Modus (Kurmancî) · 176 Lückentext-Generator · 177 Eselsbrücken-KI ·
178 Lern-Heatmap 3D · 179 Streak-Schutz-Token · 180 Themen-Abhängigkeitsbaum · 181 „Erklär's einfacher" ·
182 Prüfungsangst-Modul · 183 Lernzeit-Tracker pro Fach · 184 Karten-Reife (Leitner 3D) · 185 Audio-Karten
fürs Pendeln · 186 Skill-Zertifikate · 187 Lern-Buddy-Erinnerung · 188 Notenrechner alle Abschlüsse ·
189 „Was brauche ich für Note X" · 190 Praxis-Foto-Doku · 191 Simulator-Schaltung des Tages · 192
Elektro-Trivia-Blitz · 193 Mess-Simulator · 194 kWh-Kostenrechner · 195 Drehstrom-Rechner · 196
Kabel-Assistent · 197 Normen-Favoriten · 198 Arbeitszeit-Stoppuhr · 199 Materialliste-Generator · 200
Berufsschul-Stundenplan.

### Health & Gym (201–240)
201 Trainingsplan-Builder · 202 Progressions-Charts · 203 PR-Wall 3D · 204 Volumen pro Muskel · 205
1RM-Rechner · 206 Pausen-Timer · 207 Superset-Timer · 208 Aufwärm-Rechner · 209 Deload-Erinnerung · 210
Körpermaße-Tracker · 211 Fortschrittsfotos (verschlüsselt) · 212 Wasser-Ring · 213 Schlaf-Log · 214
Kalorien/Protein · 215 Mahlzeiten-Log · 216 Ruhetag-Empfehlung · 217 Verletzungs-Log · 218
Übungs-Alternativen · 219 Gym-Playlist-Auto (→Musik-Modul!) · 220 Trainings-Heatmap · 221
Wochenvolumen-Chart · 222 Challenge-Modus · 223 Körpergewichts-Workouts · 224 Dehnroutine-Timer · 225
HealthKit-Import · 226 Schritte-Ziel · 227 Supplement-Reminder · 228 Trainings-Kalender · 229
Monats-Report · 230 Form-Check-Videos · 231 Rest-Day-Aktivität · 232 Trainingspartner-Modus · 233
Übungs-3D-Demo · 234 Gym-Tasche-Checkliste · 235 Motivations-Zitat · 236 Cardio-Log · 237
Herzfrequenz-Zonen · 238 Wochenziel-Ring · 239 Streak-Kalender · 240 Vorher/Nachher-Vergleich.

### Finance (241–280)
241 3-Tap-Erfassung · 242 Budget-Ampel · 243 Monats-Chart · 244 Sparziele mit Bild · 245
Fixkosten-Timeline · 246 Abo-Tracker · 247 „Kann ich mir X leisten" · 248 Kassenbon-Foto · 249
Notgroschen-Ring · 250 Zinseszins-Spielplatz · 251 Werkzeug-Invest-Kategorie · 252 Monatsvergleich · 253
Einnahmen-Split · 254 No-Spend-Challenge · 255 Jahresrückblick · 256 Wochenausgaben-Push · 257
Bargeld/Karte getrennt · 258 Kategorie-Wolke · 259 Wiederkehrende Buchungen · 260 CSV-Export · 261
Lohn-Netto-Rechner (Azubi) · 262 Sparquote-Anzeige · 263 Ausgaben-Prognose · 264 Spar-Streak · 265
Rundungs-Sparen · 266 Finanz-Gesundheits-Score · 267 Quittungs-Archiv · 268 Budget pro Woche · 269
Trend-Pfeile · 270 Fällige-Rechnungen-Alarm · 271 Krypto-Kurs-Widget (nur Anzeige) · 272 Paper-Trading ·
273 Vermögens-Übersicht · 274 Finanz-Ziele-Timeline · 275 Ausgaben-Kategorien-KI · 276 Monats-Sankey ·
277 Sparziel-Fortschritt 3D · 278 Kosten pro Tag · 279 Preis-Tracker (Werkzeug) · 280 Finanz-Wochenfilm.

### Brain & Notizen (281–320)
281 PARA-Struktur · 282 Inbox-Flow · 283 Wikilinks · 284 Graph-Ansicht · 285 Backlinks · 286
Sprach-Notiz→Text · 287 Foto-Notiz · 288 Markdown-Editor · 289 Tages-Template · 290 Notiz→Aufgabe · 291
Notiz→Karte · 292 Volltextsuche · 293 Tags · 294 Notiz-Versionen · 295 Pin-Notizen · 296 Archiv-Auto ·
297 Zitat-Sammlung · 298 „Vor 1 Jahr" · 299 Verschlüsselte Notizen · 300 Lesezeit · 301
Notiz-Verknüpfung · 302 Verknüpfungs-Vorschlag · 303 Wochensynthese (AI) · 304 Ideen-Inbox · 305
Checklisten in Notizen · 306 Notiz-Export PDF · 307 Skizzen-Notizen · 308 Tabellen in Notizen · 309
Notiz-Statistik · 310 Random-Notiz · 311 Cluster-Erkennung · 312 Verwaiste Notizen · 313 Notiz-Merge ·
314 Schnell-Capture (Cmd+K) · 315 Notiz-Reminder · 316 Kollaborative Notiz (Export) · 317
Notiz-Favoriten · 318 Emoji-Reaktionen · 319 Notiz-Ordner · 320 Wissens-DNA (→3D!).

### AI & Agenten (321–360)
321 Agenten-Gedächtnis einsehbar · 322 Tagesbriefing · 323 „Erklär meinen Tag" · 324 Antwort-Cache ·
325 Kosten-Zähler · 326 Ollama lokal · 327 Prompt-Bibliothek · 328 Karten-Vorschlag aus Notiz · 329
VOLT prüft Rechenweg · 330 Wochensynthese · 331 Advocatus Diaboli · 332 AI-Verlauf-Suche · 333
Offline-Stub-Antworten · 334 Token-Sparmodus · 335 Agent→App-Sprünge · 336 Stimmungs-DJ (→Musik) · 337
Auto-Kategorisierung · 338 Foto→Daten (Typenschild) · 339 Sprach-Chat mit Agent · 340
Agent-Persönlichkeit anpassen · 341 Multi-Agent-Diskussion · 342 Tagesplan-Generator · 343
Smart-Reminder · 344 Recherche-Agent (ORION) · 345 Zusammenfass-Agent · 346 Berichtsheft-Agent · 347
Trainingsplan-KI · 348 Ausgaben-Kategorisierer · 349 Prüfungsfragen-Generator · 350 Lern-Tutor-Chat · 351
Agent-Avatar 3D · 352 Wochenreport-Agent · 353 Entscheidungs-Helfer · 354 „Was-wäre-wenn"-Simulator · 355
Agent-Kosten-Budget · 356 Lokal/Cloud-Umschalter · 357 Agent-Bestätigungs-Gates · 358 Prompt-Templates ·
359 Kontext aus Nexus · 360 Agent-Trace-Log.

### Gamification (361–400)
361 Season-System · 362 Tägliche 3er-Quest · 363 Combo-Multiplikator · 364 Abzeichen-Vitrine 3D · 365
Level-Up-Screen · 366 Wochen-Boss · 367 XP-Chart · 368 Titel freischalten · 369 Freeze-Token · 370
Rückkehr-Bonus · 371 Hall of Fame · 372 Mystery-Belohnung · 373 Anti-Cheat · 374 Saison-Rückblick · 375
Konfetti-Momente · 376 Streak-Baum (→3D) · 377 Skill-Punkte · 378 Achievement-Sound · 379
Fortschritts-Ringe · 380 Wochenfilm 2.0 · 381 Boss-Rush Elektro · 382 Punkte-Animation · 383 Leaderboard
(lokal, Spiele) · 384 Quest-Kette · 385 Belohnungs-Shop (Themes) · 386 Tages-Login-Bonus · 387
Meilenstein-Feier · 388 Avatar-Anpassung · 389 Pet/Tamagotchi-Agent · 390 Stadt-Bau-Fortschritt · 391 XP
für echte Aktionen · 392 Streak-Schutz · 393 Wochen-Challenge · 394 Erfolgs-Teilbild · 395 Level-Titel
(Geselle→Meister) · 396 Combo-Feuerwerk · 397 Fortschritts-Galaxie · 398 Daily-Streak-Kalender · 399
Jahres-Wrapped groß · 400 Legenden-Modus (365 Tage).

### Automation & Flows (401–440)
401 Wenn-Dann-Regeln lokal · 402 Morgen-Routine-Flow · 403 Abend-Review-Flow · 404 Auto-Archiv · 405
Wochenplan-Generator · 406 Web-Push-Erinnerungen · 407 Auto-Backup wöchentlich · 408
Daten-Gesundheits-Check · 409 PWA-Shortcuts · 410 ICS-Kalender-Import · 411 Auto-Tagging · 412
Fokus-Zeitfenster · 413 Habit-Ketten · 414 Monatswechsel-Ritual · 415 Regel-Editor UI · 416
Standort-Trigger (Baustelle) · 417 Zeit-Trigger · 418 Batterie-Trigger · 419 Musik-Auto-Start (→Musik) ·
420 Gym-Erkennung-Flow · 421 Lern-Erinnerung smart · 422 Rechnungs-Fälligkeit-Alarm · 423
Auto-Zusammenfassung Woche · 424 Morgen-Briefing (Wetter+Karten+Termin) · 425 Feierabend-Stempel-Auto ·
426 Einkaufslisten-Sync · 427 Auto-Kategorisierung Ausgaben · 428 Sonntags-Wochenrückblick · 429
Prüfungs-Countdown-Push · 430 Trainings-Erinnerung · 431 Wasser-Erinnerung · 432 Schlaf-Erinnerung · 433
Backup-Erinnerung · 434 Streak-Rettungs-Warnung · 435 Daten-Export-Automat · 436 Report-Generator · 437
Cron-Jobs-Übersicht · 438 Flow-Vorlagen · 439 Trigger-Verkettung · 440 Automation-Log.

### Data-Viz (441–470)
441 Jahres-Heatmap · 442 Life-Balance-Radar · 443 Trend-Pfeile · 444 Korrelations-Karte · 445
Meilenstein-Timeline · 446 Aktivste-Zeiten · 447 Wachstumskurven · 448 Vergessenskurve · 449 Geld-Sankey ·
450 Monatsvergleich · 451 Rekorde-Seite · 452 Chart-Export · 453 Zähl-Animationen · 454 Stat-der-Woche ·
455 Vollständigkeits-Score · 456 3D-Datenlandschaft (→3D) · 457 Interaktive Charts · 458 Drill-Down · 459
Zeitraffer-Daten · 460 Vergleichs-Overlays · 461 Prognose-Linien · 462 Anomalie-Erkennung · 463
Wochen-Dashboard · 464 Bereichs-Spider · 465 Fortschritts-Donut · 466 Kalender-Heatmap · 467
Streak-Visualisierung · 468 Ziel-Fortschritt-Balken · 469 Live-Zähler · 470 Daten-Story-Modus.

### Fun, Sozial & Verrückt (471–500)
471 RED Arena (Wissens-Roguelike) · 472 Volt Runner 3D · 473 Boss-Rush Elektro 3D · 474 Reaktionstest ·
475 Elektro-Trivia-Blitz · 476 Snake mit Vokabeln · 477 Memory mit Karten · 478 Tages-Rätsel · 479
Kopfrechnen-Sprint · 480 Quiz-Duell (Gerät weiterreichen) · 481 Deck teilen (Datei) · 482 Quiz-Link
generieren · 483 Fortschritts-Bild · 484 Klassen-Gruppen-Deck · 485 QR-Deck-Austausch · 486 Easter Egg
(Konami→Retro) · 487 Idle-Nexus-Wachstum · 488 Musik-aus-Daten (Tone.js) · 489 Zeitraffer-Monat · 490
Schatten-Ich-Vergleich · 491 Portal-Sprünge zwischen Apps · 492 RED-Museum (erste Notizen) · 493
Karten-Kampf (HP/Angriff) · 494 Stadt-Bau aus Wochen · 495 Voice-Only-Briefing · 496 AR-Spickzettel · 497
Wetter-Theme · 498 Nexus-DNA-Kunstwerk · 499 365-Tage-Gold-UI · 500 „Warum ich das baue"-Seite.

---

## Arbeitsregel

Team Musik ZUERST komplett (Teil A Block 1–4), dann Musik-Backlog + Teil B parallel zu den anderen
Teams. Pro Session 3–5 Ideen, ⭐ zuerst: Gesten (B1–40), 3D (B41–95), Mobile (B96–150). Jede
umgesetzte Idee: Haken + Commit + Zeile im `MUSIK_REPORT.md`.

## Ehrliche Grenzen (Sicherheits-/Local-First-Boden, gilt immer)
- Kein Server, keine eigene Wiedergabe/Downloads — nur die offiziellen Spotify/YouTube-APIs.
- Spotify-Vollwiedergabe braucht Premium (API-Vorgabe). YouTube nur eingebetteter Player.
- API-Keys/Client-IDs in Vercel-Env-Vars, NIE ins Repo. Tokens unter `redOs.music` → Datenpaket-tabu.
- Gesten/Kamera (B1–40): Verarbeitung 100 % lokal (MediaPipe im Browser), nichts hochgeladen.
- 3D (B41–95): Performance-Schalter + Reduced-Motion respektieren; auf schwachen Geräten abschaltbar.
