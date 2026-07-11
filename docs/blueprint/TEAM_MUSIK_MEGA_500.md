# 🎵 TEAM MUSIK — MEGA-AUFTRAG (500er-Liste, ohne Stopp)
> Für Claude Code. Revier: `src/apps/music/`. Durcharbeiten-Regel gilt VOLL: Block für Block, ohne Rückfragen, 3 Fix-Versuche dann ⛔ und weiter, bis die Liste durch ist. Nach jedem Block: Build grün + Commit. Protokoll in MUSIK-REPORT.md.

> **STATUS 2026-07-11 (Branch `claude/team-musik-mega-500-ztrarx`)** — Details in
> `docs/blueprint/MUSIK_REPORT.md` (Teil C). Kurzfassung:
> - **Block A Kern ✅** (PlayerEngine: Queue sichtbar/sortierbar/als-Nächstes, Shuffle/Repeat,
>   Mini-Player global für BEIDE Engines) · **Block B Hintergrund ✅** (eigene Bibliothek in
>   IndexedDB, HTMLAudioElement = läuft bei Bildschirm-aus, Media Session inkl. Sperrbildschirm-
>   Fortschritt/Seek, Weiter-wo-aufgehört) · **Block C YouTube ✅ (keyloser Teil)** — Link→IFrame-
>   Player regelkonform, Queue, Nur-Audio-ANSICHT, Suche/Playlist-Import fertig verdrahtet
>   (braucht `VITE_YOUTUBE_API_KEY`); ⛔ OAuth (braucht Betreiber-Client-ID) ·
>   **Block D Telegram ✅** (Now-Playing/Tages-/Wochen-Report, Fernsteuerung /play /pause /next
>   /queue /status /report via getUpdates-Polling — ehrlich: nur solange App offen; Whitelist) ·
>   **Block E Audio-KI ✅ (heuristisch)** — Live-Klassifikation Vogel/Musik/Sprache/Lärm mit
>   Konfidenz + Schwelle, Arten-TIPP (8 Arten, ehrlich als Vermutung), Spektrogramm, Aufnahme→
>   Bibliothek, Fundliste, BPM, dB-Richtwert; ⛔ echtes Arten-ML = Dependency-Entscheid
>   (TensorFlow.js, mehrere MB) · **Block F 3D ✅** (4 pseudo-3D-Modi Canvas 2D: Linien/
>   Landschaft/Tunnel+Beat-Pulse/Sternenfeld, Demo-Modus ohne Musik; bewusst kein three.js).
> - **500er-Liste, erledigt in dieser Runde:** K1 1–8/10/11/14–17/21/23/~25 · K2 26–30/36–38/
>   41/46–48 · K3 54/55/58/64–66/71–75 (Suche/Import = Key nötig) · K4 76–82/85/88–90 ·
>   K5 101–107/110/111/115/119/121/125 · K6 126–128/130/135/136/139/141/149/150 · K13 301/310 ·
>   K14 335/337 (aus Bestand) · K18 426–435/438–444/446/450 · K20 489. Viele weitere Nummern
>   stammen aus den früheren Musik-Wellen 1–4 + Gesten-W1 (MUSIK_REPORT Teil A/B). Rest = nächste Wellen.
> - **MEGA-Welle 2 ✅:** K7 151/157/162/163/171/173 (Playlists über beide Quellen) · K8 176/
>   179/180/185 (Suche/Sortierung/zuletzt/meist) · K11 275 (Überraschungs-Mix) · K13 302/309/
>   314/316/317/319 (Statistik-Tab, Monats-Wrapped + PNG, Hörziel) · K10 236/238/239 (Gym-
>   Modus mit Riesen-Buttons + Boost) · K12 283 (Metronom, Tap-Tempo) · K19 453/454 (Beat-Tap).
> - **MEGA-Welle 3 ✅:** K11 252/256/257/262/265/266/270 (lokaler DJ: Daumen, erklärbarer
>   Mix, Tageszeit-Vorschlag) · K9 216 (Ablenkungs-Warnung) · K15 357/361/375 (Akku-Sparmodus,
>   Nachtruhe, Not-Aus) · K19 452/461/463 (Intro-Quiz aus eigener Bibliothek, Vogel-Quiz,
>   Erster-Klang-Ritual).
> - **⛔-Liste (ehrlich):** YouTube-OAuth + Spotify-Login (Betreiber-Keys nötig), Arten-ML-Modell
>   (Dependency-Entscheid), YouTube-Hintergrund mobil (von YouTube gesperrt — wird NICHT umgangen),
>   Telegram-Empfang bei geschlossener App (kein Server, kein Webhook).
> Worktree: `git worktree add ../babat-musik -b team/musik`

## EHRLICHER TECHNIK- & RECHTSRAHMEN (zuerst lesen, gilt immer)
- **YouTube:** NUR offizielle IFrame Player API + Data API (Playlists lesen, eingebettet abspielen). **KEIN Download, kein Audio-Rippen, kein Umgehen** — verstößt gegen YouTube-AGB und wird nicht gebaut. Hintergrund-Wiedergabe von YouTube auf Mobilgeräten ist von YouTube bewusst eingeschränkt — das können und dürfen wir nicht umgehen. Ehrliche Lösung: Hinweis anzeigen + eigene/lizenzfreie Audios für echten Hintergrund nutzen.
- **Echte Hintergrund-Wiedergabe** funktioniert sauber für EIGENE Audioquellen (lizenzfreie Sounds, eigene Aufnahmen, Fokus-Sounds) via `<audio>` + **Media Session API** (Sperrbildschirm-Steuerung, Titel/Cover). Das bauen wir voll aus.
- **Spotify:** offizielle Web API + Web Playback SDK (OAuth/PKCE). Volle Wiedergabe erfordert Premium (API-Vorgabe).
- **Telegram:** offizielle Bot API — Now-Playing senden, Steuerbefehle empfangen (/play /pause /next), tägliche Musik-Zusammenfassung. Bot-Token in Umgebungsvariablen, NIE ins Repo.
- **Vogelstimmen:** Erkennung über Mikrofon + ML-Modell im Browser (TensorFlow.js / YAMNet-Audio-Klassifikation als Basis; BirdNET nur als Konzept-Vorbild — Lizenz prüfen, keinen inkompatiblen Code einbetten). Verarbeitung 100 % lokal, keine Audio-Uploads.
- Keine Songtexte/geschützte Inhalte in die App kopieren. API-Keys nur in Env-Vars.

## ARBEITSMODUS „OHNE STOPP"
Reihenfolge: Block A (Fundament) → B (Hintergrund) → C (YouTube) → D (Telegram) → E (Vogel/Audio-KI) → F (3D) → dann 500er-Liste Kategorie für Kategorie (⭐ zuerst). Stopp nur bei: Build kaputt (fixen!), Secrets nötig (⛔ vermerken), Liste fertig.

═══════════════ FUNDAMENT-BLÖCKE ═══════════════
**A — Kern:** Provider-Abstraktion (Spotify/YouTube/Lokal), Player-UI, Warteschlange, Mini-Player global.
**B — Hintergrund:** Media Session API (Sperrbildschirm-Steuerung), eigene/lizenzfreie Audio-Bibliothek (Fokus/Natur-Sounds), Audio läuft bei Modul-Wechsel & Bildschirm aus weiter.
**C — YouTube:** OAuth, Playlists laden, IFrame-Player, Suche, Warteschlange. Ehrlicher Hinweis bei Hintergrund-Limit.
**D — Telegram:** Bot-Anbindung: Now-Playing senden, /play /pause /next /queue, Tages-Musik-Report.
**E — Audio-KI:** Mikrofon-Aufnahme (lokal), Klang-Klassifikation (Vogel/Musik/Sprache/Lärm), Vogelstimmen-Modus mit Arten-Tipp + Konfidenz, Aufnahme-Bibliothek.
**F — 3D-Visualizer:** Web Audio Analyser → R3F: 3D-Linien die zum Rhythmus tanzen, Frequenz-Landschaft, Beat-Pulse.

═══════════════ DIE 500er-LISTE ═══════════════
> 20 Kategorien × 25. ⭐-Kategorien zuerst. Jede erledigte Nr.: Haken + Commit-Referenz im Report.

## ⭐ K1 WIEDERGABE & STEUERUNG (1–25)
1 Play/Pause/Skip 2 Fortschrittsbalken springbar 3 Lautstärke 4 Shuffle 5 Repeat Track/Liste 6 Warteschlange sichtbar 7 Warteschlange sortieren (Drag) 8 „Als Nächstes" 9 Sleep-Timer 10 Wiedergabe-Tempo 11 10s vor/zurück 12 Lautstärke-Fade 13 Crossfade-Anzeige 14 A-B-Loop (Übungsstelle wiederholen) 15 Verlauf letzte 20 16 Weiter-wo-aufgehört 17 Tastatur-Shortcuts 18 Doppeltipp=Skip 19 Wisch am Cover=Skip 20 Mediengeräte-Tasten 21 Stopp-nach-Song 22 Auto-Play nächste Liste 23 Zufalls-Song-Button 24 Mono-Schalter 25 Balance L/R

## ⭐ K2 HINTERGRUND & SPERRBILDSCHIRM (26–50)
26 Media-Session Titel/Cover 27 Sperrbildschirm Play/Pause 28 Sperrbildschirm Skip 29 Läuft bei Tab-Wechsel 30 Läuft bei App-Minimieren (eigene Audios) 31 Benachrichtigungs-Player 32 Audio-Fokus-Handling (Anruf=Pause) 33 Kopfhörer-raus=Pause 34 Bluetooth-Steuerung 35 Hintergrund-Hinweis bei YouTube (ehrlich) 36 Fokus-Sounds-Bibliothek (Regen, Wald, Café — lizenzfrei) 37 Eigene MP3s importieren (lokal, Dexie) 38 Offline-Wiedergabe eigener Audios 39 Lautstärke-Ducking bei Benachrichtigung 40 Auto-Pause bei Sprachmemo 41 Wiedergabe über Modul-Wechsel 42 PWA-Shortcut „Musik" 43 Widget Now-Playing 44 Akku-Sparmodus (Visualizer aus) 45 Datensparmodus 46 Auto-Resume nach Neustart 47 Warteschlange persistent 48 Sperrbildschirm-Fortschritt 49 Fehler-Toast bei Abbruch 50 Reconnect-Logik

## ⭐ K3 YOUTUBE (51–75)
51 OAuth-Login 52 Eigene Playlists laden 53 Gespeicherte Videos 54 Suche 55 IFrame-Player sauber eingebettet 56 Qualitätswahl 57 Kapitel anzeigen 58 Zur Warteschlange 59 Kanal-Anzeige 60 Video-Info-Panel 61 Verlauf 62 Playlist→lokale Merkliste 63 Thumbnail-Grid 64 Autoplay-Toggle 65 Regionale Sperren sauber melden 66 Player-Fehler abfangen 67 Musik-Kategorie-Filter 68 Später-ansehen-Sync 69 Quoten-Limit-Handling (Data API) 70 Cache für Playlist-Metadaten 71 Link-Einfügen→abspielen 72 Zeitstempel-Sprung 73 Miniplayer für Video 74 Nur-Audio-Ansicht (Video versteckt, spielt aber regelkonform) 75 Abmelden/Token-Reset

## ⭐ K4 TELEGRAM & VERBINDUNGEN (76–100)
76 Bot-Setup-Anleitung in Settings 77 Now-Playing an Telegram senden 78 /play /pause /next Befehle 79 /queue anzeigen 80 /search Titel 81 Tages-Report (was lief heute) 82 Wochen-Report 83 Song-Empfehlung an Chat senden 84 Link aus Telegram→Warteschlange 85 Fernsteuer-Modus (Handy steuert Laptop-Wiedergabe via Bot) 86 Benachrichtigung bei neuem Wochen-Mix 87 Fehler-Alerts an Telegram 88 Bot-Token sicher (Env) 89 Mehrere Chats erlauben/sperren 90 Rate-Limit beachten 91 Share-Target: an Musik-App teilen 92 Kalender-Verbindung (Fokus-Termin→Fokus-Playlist) 93 Learning-Verbindung (Karten-Session→Musik leiser) 94 Gym-Verbindung (Training start→Gym-Mix) 95 Timer-Verbindung (Pomodoro-Ende→Sound) 96 Brain-Verbindung (Notiz „Song-Idee"→Merkliste) 97 Wochenfilm-Verbindung (Musik-Kapitel) 98 System-Diagnose meldet Player-Status 99 Export Hörverlauf JSON 100 Webhook-Grundgerüst für weitere Apps

## ⭐ K5 VOGELSTIMMEN & AUDIO-KI (101–125)
101 Mikrofon-Zugriff mit klarem Consent 102 Live-Klassifikation (Vogel/Musik/Sprache/Lärm) 103 Vogel-Modus: Art-Vorschlag+Konfidenz 104 Top-3-Arten anzeigen 105 Aufnahme speichern (lokal) 106 Aufnahme-Bibliothek mit Datum/Ort(manuell) 107 Spektrogramm-Anzeige 108 „Nochmal lauschen"-Loop 109 Arten-Steckbrief (eigene Kurzinfos, keine kopierten Texte) 110 Fundliste („Lebensliste") 111 Konfidenz-Schwelle einstellbar 112 Offline-Modell (kein Upload!) 113 Modell-Lizenz dokumentieren 114 Rausch-Filter 115 Empfindlichkeit einstellbar 116 Erkennungs-Verlauf 117 Teilen der Fundliste als Bild 118 Naturgeräusch-Mixer (eigene Aufnahmen als Fokus-Sound) 119 BPM-Erkennung bei Musik 120 Tonart-Schätzung 121 Lautstärke-Messer (dB-Schätzung, Richtwert) 122 Klatsch-Trigger (Steuerung) 123 Pfeif-Erkennung=Play 124 Stimm-Befehle einfach (play/pause) 125 Datenschutz-Seite Audio (alles lokal)

## ⭐ K6 3D-VISUALIZER (126–150)
126 3D-Linien tanzen zum Rhythmus (Analyser→R3F) 127 Frequenz-Landschaft (Berge=Bässe) 128 Beat-Pulse-Kugel 129 Partikelsturm bei Drop 130 3D-Wellenform-Tunnel 131 Vinyl dreht in 3D 132 Cover als 3D-Karte 133 Bass-reaktive Kamera-Shakes (dezent) 134 Farbschema aus Cover 135 Vollbild-Visualizer 136 Visualizer-Presets (Linien/Kugel/Tunnel/Landschaft) 137 Eigene Preset-Speicher 138 FPS-adaptiv (Qualität runter bei Ruckeln) 139 reduced-motion respektieren 140 3D-Aus-Schalter 141 Mikrofon-Modus (Umgebung visualisieren) 142 Vogel-Modus-Visual (Frequenz als Federmuster) 143 Screenshot des Visualizers 144 Hintergrund-Sync mit OS-Theme 145 Dual-Ansicht (Player+3D) 146 Beat-Blitz im UI (subtil) 147 Rhythmus-Gitter 148 3D-Equalizer-Balken 149 Sternenfeld pulsiert 150 Demo-Modus ohne Musik

## K7 PLAYLISTS (151–175)
151 Alle Quellen vereint 152 Suchen/Filtern 153 Nach BPM sortieren 154 Stimmungs-Filter 155 Gym-Mix-Generator 156 Fokus-Mix-Generator 157 Favoriten 158 Playlist-Statistik 159 Zuletzt hinzugefügt 160 Cover-Galerie 161 Song→mehrere Listen 162 Duplikate finden 163 Als Text exportieren 164 Smart-Regeln lokal 165 Ähnliche Songs 166 Teilen als Link 167 Merkliste offline 168 Genre-Wolke 169 Jahres-Top 170 Ordner/Kategorien 171 Schnell-Playlist aus Auswahl 172 Playlist-Cover eigene 173 Umbenennen/Sortieren 174 Import aus Datei 175 Archiv alter Listen

## K8 BIBLIOTHEK & SUCHE (176–200)
176 Globale Musik-Suche 177 Fuzzy-Suche 178 Filter Quelle/Genre/Jahr 179 Zuletzt gespielt 180 Meistgespielt 181 Nie gespielt 182 Interpreten-Seiten 183 Alben-Ansicht 184 Titel-Info-Panel 185 Sortier-Optionen 186 Buchstaben-Sprungleiste 187 Suchverlauf 188 Sprachsuche 189 „Ich fühle mich…"-Suche 190 Tag-System eigene 191 Bewertungen 1–5 192 Notizen zu Songs 193 Erinnerung „bei Song X entdeckt" 194 Lokale Dateien-Scanner 195 Metadaten-Editor lokal 196 Fehlende-Cover-Finder 197 Bibliothek-Statistik 198 Aufräum-Vorschläge 199 Export Bibliothek 200 Import-Assistent

## K9 LERN-INTEGRATION (201–225)
201 Lern-Modus (Fokus-Mix+Pomodoro) 202 Auto-Pause bei Quizfrage 203 Leiser bei Karteikarten 204 Kein-Text-Filter 205 Lern-Session-Sound-Profile 206 Konzentrations-Statistik mit/ohne Musik 207 Belohnungs-Song nach Ziel 208 Prüfungs-Countdown-Playlist 209 Stille-Blöcke 210 Binaural-freundliche Auswahl (eigene Sounds) 211 Lern-Ende-Sound 212 Vokabel-Rhythmus-Modus (Wörter im Takt) 213 Elektro-Merksätze als Audio (TTS) 214 Karten-Audio-Playlist 215 Fokus-Streak 216 Ablenkungs-Warnung (zu viel Skippen) 217 Lernzeit+Musik-Report 218 Ruhe-Modus-Empfehlung 219 Musik-Verbot-Fenster (Deep Work) 220 Sanfter Start morgens 221 Lern-Playlist-Vorschlag je Fach 222 Pausen-Musik 223 Timer-Sichtbar im Player 224 „Nicht stören" koppeln 225 Abend-Wind-down

## K10 GYM-INTEGRATION (226–250)
226 Training-Start→Gym-Mix 227 BPM-Match zum Tempo 228 Satz-Pause=ruhiger Track 229 PR-Song (dein Hype-Track bei Rekord) 230 Intervall-Musik (HIIT laut/leise) 231 Warmup-Playlist 232 Cooldown-Playlist 233 Trainings-Sound-Profil 234 Musik-Log im Workout 235 Beat-Drop-Timer 236 Lautstärke-Boost-Toggle 237 Kopfhörer-Check vor Start 238 Gym-Modus-UI (riesige Buttons) 239 Schweiß-Modus (Wisch-Gesten groß) 240 Auto-Ende mit Training 241 Trainings-Playlist-Historie 242 Motivations-Sound-Schnipsel (eigene) 243 Ruhetag=Chill-Vorschlag 244 Lauf-Modus (Schrittfrequenz) 245 Volumen-Woche=Playlist-Länge 246 Superset-Signalton 247 Timer-Töne wählbar 248 Gym-Statistik mit Musik 249 Bester-Trainingssong-Ranking 250 Offline-Gym-Paket (eigene Audios)

## K11 AI-DJ & EMPFEHLUNG (251–275)
251 Stimmungs-DJ Prompt 252 Tageszeit-Vorschlag 253 Wetter-Playlist 254 Ähnlich-wie-Song 255 Wochen-Entdeckung 256 Skip-Lernen (was du überspringst) 257 Wiederhol-Lernen (was du liebst) 258 Kontext-Vorschlag (Modul-basiert) 259 Energie-Kurve des Tages 260 Anti-Ohrwurm (Abwechslung) 261 Neuheiten aus deinen Genres 262 Vergessene Favoriten 263 Saison-Mixe 264 Feiertags-Erkennung 265 Erklärbare Empfehlung („weil du X hörst") 266 Daumen hoch/runter 267 Empfehlungs-Verlauf 268 Lokal-Modell-Option 269 Kosten-Deckel für AI 270 Offline-Fallback-Regeln 271 Mix-Länge wählbar 272 Übergangs-Empfehlung (passende Keys) 273 Genre-Ausschlüsse 274 Kinder-/Clean-Filter 275 Überraschungs-Mix-Button

## K12 AUFNAHME & EIGENE SOUNDS (276–300)
276 Sprachmemo-Recorder 277 Aufnahme-Trim 278 Benennen/Tags 279 Eigene Sounds als Klingel-/Timer-Töne 280 Feld-Aufnahmen (Natur) 281 Aufnahme→Fokus-Mixer 282 Loop-Station simpel 283 Metronom 284 Stimm-Notiz→Brain-Notiz 285 Export WAV 286 Import Audio-Dateien 287 Wellenform-Editor mini 288 Lautheits-Normalisierung 289 Aufnahme-Qualität wählbar 290 Speicher-Anzeige 291 Auto-Löschen-Regel optional 292 Verschlüsselte Privat-Aufnahmen 293 Aufnahme-Widget 294 Schnell-Aufnahme-Geste 295 Hintergrund-Aufnahme-Verbot (Privacy: nur Vordergrund!) 296 Aufnahme-Hinweis sichtbar 297 Mikrofontest 298 Eingangs-Pegelanzeige 299 Windfilter-Tipp 300 Bibliothek durchsuchbar

## K13 STATISTIK & WRAPPED (301–325)
301 Heute gehört (Minuten) 302 Wochen-Chart 303 Top-Songs Monat 304 Top-Interpreten 305 Hör-Uhrzeiten-Heatmap 306 Genre-Verteilung 307 Skip-Quote 308 Längste Session 309 Streak Hörtage 310 Quellen-Split (YT/Spotify/Lokal) 311 Fokus-Musik-Anteil 312 Gym-Musik-Anteil 313 Vogel-Funde-Statistik 314 Monats-Wrapped 315 Jahres-Wrapped 316 Teilbares Wrapped-Bild 317 Vergleich Vormonat 318 Neue-Entdeckungen-Zähler 319 Hörziel setzen 320 Ruhezeit-Statistik 321 Visualizer-Nutzung 322 Beliebtester Wochentag 323 Export Statistik 324 Privacy: alles lokal 325 Statistik-Reset

## K14 MOBILE & BEDIENUNG (326–350)
326 Daumen-Zone-Layout 327 Bottom-Sheet-Player 328 Wisch hoch=Vollplayer 329 Wisch runter=Mini 330 Große Touch-Ziele 331 Einhand-Modus 332 Haptik bei Skip 333 Landscape-Visualizer 334 Schnellzugriff-Kacheln 335 Dark-Player 336 OLED-Schwarz-Modus 337 Safe-Areas 338 Gesten-Hinweise 339 Lade-Skeletons 340 Offline-Banner 341 Fehler freundlich 342 Onboarding 3 Schritte 343 Player-Themes 344 Schriftgrößen 345 Links-/Rechtshänder 346 Tablet-Layout 347 Desktop-Layout 348 Tastatur voll bedienbar 349 Screenreader-Labels 350 Kontrast-Modus

## K15 AUTOMATION (351–375)
351 Morgen-Auto-Play optional 352 Zeitplan-Playlists 353 Standort-Trigger optional 354 Kopfhörer-erkannt=Vorschlag 355 Laden=Sync 356 WLAN=Cache füllen 357 Akku<20=Sparmodus 358 Wochenmix-Generierung So 359 Regel-Editor 360 Wenn-Song-dann-Aktion 361 Stille nach 23 Uhr Regel 362 Auto-Report Telegram 363 Backup Hördaten wöchentlich 364 Playlist-Rotation 365 Auto-Archiv alter Listen 366 Geburtstags-Song 😄 367 Feiertags-Mix 368 Fokus-Fenster-Automatik 369 Gym-Zeit-Erkennung 370 Lern-Zeit-Erkennung 371 Anrufende=Fade 372 Timer-Ketten 373 Trigger-Log 374 Regeln teilen (Export) 375 Not-Aus alle Automationen

## K16 DESIGN-FEINSCHLIFF (376–400)
376 Player-Redesign nach taste-skill 377 Cover-Glow 378 Übergänge 200ms 379 Micro-Interactions 380 Ladeanimation Marke 381 Leerzustände mit Aktion 382 Icon-Konsistenz Lucide 383 Farbthemes Player 384 Typografie-Pass 385 Abstände-System 386 Fokus-Ringe 387 Toast-Design 388 Modal-Design 389 Listen-Dichte-Optionen 390 Cover-Platzhalter schön 391 Fehlerbilder freundlich 392 Skeleton überall 393 Pull-to-refresh 394 Scroll-Physik sauber 395 Kontrast geprüft 396 Farbenblind-Paletten 397 Animations-Budget 398 Design-Doku-Seite 399 Vorher/Nachher-Screens 400 Design-Review-Checkliste

## K17 TECHNIK & PERFORMANCE (401–425)
401 Lazy-Load Player 402 Code-Split Visualizer 403 Audio-Worklet wo sinnvoll 404 Analyser-Throttling 405 Speicher-Leaks prüfen 406 IndexedDB-Limits 407 Cache-Strategie 408 Fehler-Boundary Musik 409 Log-Export 410 Unit-Tests Provider 411 E2E Play-Flow 412 Offline-Tests 413 Bundle-Analyse 414 FPS-Ziel 60 415 Startzeit<2s 416 Token-Refresh sauber 417 API-Fehler-Backoff 418 Rate-Limit-Guards 419 Feature-Flags 420 Telemetrie-frei (Privacy) 421 Migrationspfad Daten 422 Versionierung Settings 423 Crash-Recovery Player 424 Health-Check Musik in RED System 425 Doku im Code

## K18 SICHERHEIT & PRIVACY (426–450)
426 OAuth-Tokens sicher (nie Repo) 427 Scopes minimal 428 Abmelden löscht Tokens 429 Mikrofon nur bei Nutzung 430 Aufnahme-Indikator immer 431 Keine Audio-Uploads 432 Lokale Verarbeitung dokumentiert 433 Privacy-Seite Musik 434 Kinder-sicherer Modus 435 Verlauf löschen 436 Inkognito-Hören (kein Log) 437 Export=Nutzerkontrolle 438 Telegram-Chat-Whitelist 439 Bot-Befehle nur Owner 440 Env-Var-Check beim Start 441 Lizenzen Dritt-Sounds dokumentiert 442 Keine Songtexte kopieren 443 Keine Downloads von Streams 444 AGB-Hinweise verlinkt 445 Sicherheits-Review-Checkliste 446 Berechtigungs-Übersicht 447 Datenminimierung 448 Lösch-Funktion vollständig 449 Audit-Log lokal 450 Jugendschutz-Hinweis Lautstärke

## K19 SPASS & EXTRAS (451–475)
451 Karaoke-Anzeige NUR eigene Texte/Notizen 452 Musik-Quiz (Intro raten aus eigenen Lieblingssongs) 453 Beat-Tap-Spiel 454 Rhythmus-Trainer 455 Luft-Gitarre-Erkennung (Gesten) 456 Tanz-Modus Visualizer 457 Freunde-Blindtest (Gerät reichen) 458 Song-Bingo eigene Listen 459 Jahrzehnte-Reise eigene Bibliothek 460 Sound-Memory 461 Vogel-Quiz (welcher Vogel?) 462 Naturklang-Bingo 463 „Erster Song des Tages"-Ritual 464 Konzert-Countdown 465 Musik-Tagebuch 466 Stimmungs-Log zu Songs 467 Cover-Puzzle 468 Playlist-Roulette 469 Freunde-Mix per Datei 470 Musik-Ziele (neue Genres) 471 Hör-Bucket-List 472 Retro-Player-Skin 473 Kassetten-Animation 474 Radio-Modus (Auto-DJ lokal) 475 Oster-Egg Sound

## K20 ABSCHLUSS & QUALITÄT (476–500)
476 Voll-Smoke-Test mobil 477 Alle Provider-Fehlerpfade testen 478 Hintergrund-Test iOS/Android dokumentieren 479 Telegram-Test-Protokoll 480 Vogel-Erkennung Feldtest-Anleitung 481 Visualizer-Geräte-Matrix 482 Performance-Report 483 Accessibility-Report 484 Privacy-Report 485 Lizenz-Report 486 Screenshots für README 487 Musik-Kapitel im Wochenfilm 488 Feature-Doku Nutzer 489 Bekannte-Grenzen-Seite (ehrlich: YouTube-Hintergrund etc.) 490 Migrations-Notizen 491 Changelog Musik 492 Version taggen 493 MUSIK-REPORT final 494 ⛔-Liste konsolidiert 495 Betreiber-Testpunkte 5 Stück 496 Demo-Daten für Vorführung 497 Reset-Funktion Musik 498 Backup Hördaten 499 Übergabe an Bauleiter vorbereiten 500 🎉 Fertig-Commit + Push team/musik

## ABSCHLUSSREGEL
Erst wenn 476–500 erledigt: pushen (kein Auto-Merge in main). MUSIK-REPORT.md: erledigt/⛔ pro Kategorie, ehrliche Grenzen dokumentiert, 5 Testpunkte für den Betreiber.
