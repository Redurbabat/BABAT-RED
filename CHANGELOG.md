# Änderungs-Historie — BABAT RED

Menschenlesbare Übersicht der Änderungen. Neueste zuerst.
Versionen ab RED 1.0 werden zusätzlich als GitHub-Release getaggt (`RED1.0`, `RED2.0` …).

---

## Prüfblocker und Startkosten — 2026-10-30

- Touch-Kit-Fehler korrigiert und lokale Änderungen gegen den gepinnten Upstream belegbar gemacht.
- Optionalen Musikplayer und Dialogcode bei Bedarf laden; Tailwind auf App-Quellen begrenzen.
- Unit-Suite und bestehende Bundlebudgets grün; Browser- und Herkunftsprüfungen ergänzt.
- Veraltete visuelle Referenz anhand unveränderten main aktualisiert; Laufzeit-Performance bleibt offen.

## Strukturkonsolidierung — 2026-10-30

- Eine aktuelle Roadmap und dokumentierte Zuständigkeiten für Navigation, Modelle und Styles.
- Statischer Feature-Katalog als gemeinsame Quelle; Strukturprüfung in CI.
- Datenmodelle nach Domänen, Wissensgraph und KI-Ansicht nach Aufgaben aufgeteilt.
- Lexis-Wortentwürfe bleiben beim Tabwechsel erhalten; CSS-Kaskade und Datenformen unverändert.
- Prüfungen und bestehende Blocker: `docs/architecture/STRUKTUR_KONSOLIDIERUNG.md`.

## RED Nexus & Shell V2 — 2026-07-13 (Branch team-codex)

- **RED Nexus:** Das Home-Dashboard ist jetzt eine filmische Mission-Control mit
  interaktiver 3D-Space-Karte, Tagesmission, Live-Signalen und direkter Navigation.
- **Echte lokale Signale:** Learning, Brain, Finance, Termine, Aufgaben und Life
  Score werden aus der bestehenden lokalen Datenbank abgeleitet; fehlende Daten
  werden ehrlich als Startzustand gezeigt.
- **Shell V2:** kompaktere globale Navigation, klare kontextabhängige Navigation,
  Lucide-Icons, lokale Statusanzeige und ein ungerahmtes Full-Width-Dashboard.
- **Mobile:** Kontexttabs sind direkt erreichbar, die Space-Navigation bleibt
  horizontal bedienbar und das Layout erzeugt keinen Seiten-Overflow.
- **Sicherheit & Leistung:** Reduced Motion und Performance-Modi bleiben erhalten;
  WebGL wird bei deaktiviertem 3D durch eine statische Darstellung ersetzt.

## 500er-Welle 36 „KI-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📚 Prompt-Bibliothek:** Nutzungszähler beim Kopieren — meistgenutzte
  Prompts steigen automatisch nach oben (nach Favoriten).
- **🦁 RED-Lexis-Schnellchips** nach jeder Antwort: „Erkläre langsamer",
  „Gib mir ein Beispiel", „Frag mich das ab".
- **🎭 Agenten-Avatare:** eigenes Emoji je Agent im Anpassen-Panel —
  wirkt konsistent überall, wo der Agent auftaucht.

## 500er-Welle 35 „Gewohnheiten & Ziele" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **⏭ Skip-Grund:** eine Gewohnheit heute bewusst überspringen (🤒 krank /
  ✈️ Reise / 🌴 frei) — die Streak bleibt fair erhalten (aktuelle UND
  Best-Streak überspringen solche Tage).
- **⏰ 20-Uhr-Streak-Check** als Opt-in: tägliche Abend-Erinnerung
  „noch Gewohnheiten offen?".
- **🗄 Ziele archivieren** mit Abschluss-Notiz (Learnings) statt löschen —
  eigenes aufklappbares Archiv.

## 500er-Welle 34 „Alltag-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📦 Inventar:** Foto-URL-Feld (nur Link, no-referrer-Vorschau) und
  🛡-Filter „mit Garantie".
- **👥 Kontakte:** „zuletzt gemeldet"-Stempel (🗨-Knopf) + 🔔 „in 30 Tagen
  ans Melden erinnern" übers Erinnerungs-System.
- **🎥 Content-Plan:** Plattform-Chips (YouTube/Instagram/…) filtern das Board.
- **🍅 Pomodoro-Zähler:** RED Fokus zeigt die heutigen Fokus-Sessions des
  Pomodoro-Timers (eigener kleiner Tageszähler, geräte-lokal).

## 500er-Welle 33 „Kalender-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **⏰ Termin-Erinnerung:** beim Speichern wählbar 15/30/60 min oder 1 Tag
  vorher — läuft übers bestehende Erinnerungs-System.
- **🗓 Wochenstart Mo/So** umschaltbar (Toolbar-Knopf, geräte-lokal) —
  Monats- und Wochenraster inkl. Kopfzeile folgen sofort.
- **🧠 Termin → Notiz:** ein Klick legt die Vorbereitungs-/Protokoll-Notiz
  (#termin) im Wissen-Bereich an, duplikatsicher.

## 500er-Welle 32 „Health-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **💊 Medikamente:** Vorrat-Zähler mit „reicht bis"-Datum (⚠️ ab ≤ 7 Tagen),
  −1-Einnahme- und +30-Nachfüll-Knöpfe (Schema typisiert, selbstheilend).
- **🎯 Zielgewicht → Ziel:** ein Klick legt das Gesundheitsziel im
  Ziele-Modul an (duplikatsicher).
- **⏰ Wasser-Erinnerung:** tägliche Hydration-Erinnerung per Opt-in übers
  bestehende Erinnerungs-System.

## 500er-Welle 31 „Finanzen-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **←→ Monats-Pfeile** im Monatsbericht — durch die Monate blättern statt
  nur Dropdown.
- **🛒 Kategorie-Icons** im Buchungs-Dropdown (Schlüsselwort-Zuordnung,
  eine Quelle `katIcon`).
- **📅 Heatmap-Klick:** ein Tag in der Ausgaben-Heatmap zeigt die
  Buchungen dieses Tages (Notiz · Kategorie · Betrag).
- **🚨 Budget-Ampel:** der Budget-Nav-Eintrag trägt ein Badge mit der
  Anzahl überzogener Kategorien (≥ 100 % des Monats-Budgets).

## 500er-Welle 30 „Lexis-Wortschatz" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🏷 Bulk-Aktion:** bei aktivem Filter alle Treffer auf einen Klick als
  ⭐ Favorit markieren oder gesammelt einem Thema zuordnen.
- **🕸 „Verwandt im Netz":** die Wortseite zeigt die direkten Lern-Graph-
  Nachbarn als Chips — Wort-Knoten sind ansteuerbar.
- **👀 Import-Vorschau:** CSV/Anki-Import zeigt erst die ersten 5 Zeilen,
  importiert wird erst nach Bestätigung.
- **🇬🇧 „nur EN"-Kennzeichnung:** Basis-Einträge ohne deutsche Übersetzung
  sind jetzt ehrlich markiert (Liste + Wortseite).

## 500er-Welle 29 „Brain-Notizen" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📐 Vorlagen-Galerie** im Leerzustand des Editors — 1 Klick startet eine
  Notiz aus jeder Vorlage (vorher hinter dem Vorlagen-Filter versteckt).
- **🖼 Bild per URL:** `![Alt](https://…)` rendert als Bild (kein Upload,
  no-referrer — die Ziel-Seite sieht keine Herkunft) + Toolbar-Knopf.
- **↔ Suchen & Ersetzen** in einer Notiz (wörtlich, mit Live-Trefferzahl).
- **⬇️ Einzel-Export als .md** mit Frontmatter (titel/ordner/tags/daten) —
  der Service existierte, war aber nirgends verkabelt.
- **🗑 Notiz-Papierkorb:** endgültig gelöschte Notizen sind 30 Tage im
  Papierkorb (Einstellungen) wiederherstellbar.
- **🗺 MOC-Knopf** direkt am aktiven Tag-Filter (ab 3 Notizen zum Tag).

## 500er-Welle 28 „Karten-Ausbau" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🃏 Anki-Import** für Lernkarten: Anki-TXT-Export einlesen (HTML/[sound:]/
  Cloze gesäubert, Duplikate übersprungen — gleiche Engine wie der Lexis-Import).
- **🏆 Gemeistert-Archiv:** Karten mit Stabilität/Intervall ≥ 60 Tagen wandern
  automatisch aus der aktiven Liste in ein aufklappbares Archiv.
- **🏷 Tags an Karten** (quer zu Fächern) + Tag-Filter-Chips, nachträglich editierbar.
- **💡 Bild-Emoji** als Gedächtnisanker je Karte (Formular + nachträglich), groß
  auf der Kartenvorderseite.
- **📝 Markdown light** auf der Rückseite: **fett** und „- "-Listen werden gerendert.

## 500er-Welle 27 „Schule-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🕐 Stundenplan:** der heutige Tag ist hervorgehoben („· heute") und die
  ungefähr laufende Stunde trägt einen „◀ jetzt ≈"-Marker.
- **📦 Semester-Archiv:** bei mehreren Semestern werden ältere eingeklappt
  gruppiert statt alle Fächer zu mischen — das aktuelle bleibt offen.
- **⏰ Auto-Erinnerung:** neue Prüfung → Erinnerung „Ergebnis nachtragen"
  am Folgetag 18:00 wird automatisch gesetzt.
- **📅 ICS-Export** der anstehenden Prüfungen (1 Klick in den Handy-Kalender).
- **🎨 Fach-Icons:** wählbares Emoji je Fach (beim Anlegen + im Fach-Detail),
  sichtbar in der Fächer-Liste.

## 500er-Welle 26 „Recall-Feinschliff" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🎨 Fach-Farbleiste** an der Recall-Karte — auf einen Blick, welches Fach dran ist.
- **📐 FSRS-Werte sichtbar:** Stabilität (S) und Schwierigkeit (D) je geübter Karte.
- **🔀 Zufalls-Reihenfolge** als Toggle (Session-fest gemischt).
- **🧠 Recall-Widget** nennt das Fach mit den meisten fälligen Karten.

## 500er-Welle 25 „Lexis-Training" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **✍️ Diktat milder:** Groß/Klein-Fehler zählen als richtig — mit ehrlichem
  Schreibweise-Hinweis („Nan", nicht „nan").
- **🐢 Tempo-Chips** im Hör-Quiz: 0.75× fürs genaue Hinhören, 1× normal.
- **📊 FSRS-Zähler** in der Lexis-Statistik neben dem SM-2-Fällig-Wert —
  beide Scheduler ehrlich im Vergleich.

## 500er-Welle 24 „Lern-Graph" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🧾 Kanten-Legende:** die 8 Relationen aufklappbar erklärt.
- **📊 Statistik-Karte:** Knoten, Gemeistert-% je Sprache + Kanten-Zahl.
- **🔍 Suche** findet jetzt auch Treffer in der Knoten-Beschreibung.
- **🏝 „hängend"-Filter:** Knoten ohne jede Verbindung zum Aufräumen.
- **🔁 Zyklus-Abweisung sichtbar:** eine Kreis-Voraussetzung wird mit Toast
  abgelehnt statt still ignoriert.

## 500er-Welle 23 „Dashboard" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📌 Fokus des Tages:** eine selbstgewählte Sache groß im Heute-Widget —
  morgen ist die Karte automatisch wieder frei.
- **🛡 Widget-Schutz:** ein abstürzendes Widget zeigt eine Fehlerkarte mit
  „Nochmal"-Knopf, statt das Dashboard mitzureißen.
- **🛰 Netzstatus-Chip** im Dashboard-Fuß (Online/Offline + Version).
- **⌨️ Go-Shortcuts:** „g" + d/l/f/h/k/b/s springt in Dashboard/Lexis/Finance/
  Health/Kalender/Brain/Einstellungen (nie in Eingabefeldern).

## 500er-Welle 22 „Finanzen" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🔍 Buchungs-Suche** über Text, Kategorie und Betrag direkt über der Liste.
- **⚠️ Duplikat-Warnung:** gleiche Buchung (Tag + Betrag + Text) → erster Klick
  warnt, zweiter bucht bewusst trotzdem.
- **💸 Große-Ausgabe-Wächter:** Ausgaben ab 500 CHF wollen einen zweiten Klick.
- **📈 Netto-Verlauf:** umschaltbar 6 ↔ 12 Monate.

## 500er-Welle 21 „Lexis" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🔎 Ähnliche Wörter** auf der Basis-Wortseite (Tippfehler-Nachbarn,
  Levenshtein ≤ 2) — anklickbar zum Weiterspringen.
- **🗣 Aussprache-Feld** beim Anlegen eigener Wörter.
- **📊 Sprachwähler mit Fortschritt:** „x Wörter · y sitzen" je Sprache.
- **⚠️ „Fehler melden"** auf Basis-Wortseiten → #lexis-fix-Notiz im Brain.

## 500er-Welle 20 „Universum" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **↩ Fokus-Historie:** Nach Fokus-Flügen bringt dich der Zurück-Knopf Schritt
  für Schritt zu den vorherigen Knoten (leerer Verlauf = zentrieren).
- **📸 Screenshot:** die aktuelle 3D-Ansicht als PNG speichern.
- **🖱 Doppelklick** auf einen Knoten öffnet den Bereich direkt (Fokus + Öffnen in einem).
- Dabei gefixt: die HUD-Chip-Zeile konnte unter das Suchfeld geraten (Klicks
  gingen ins Leere) — bricht jetzt um.

## 500er-Welle 19 „Schule" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🎯 Soll vs. Ist an der Fach-Kachel:** Wunschnote farbig neben dem Schnitt —
  grün wenn erreicht, rot mit Abstand („Ziel 5 (−0.50)").
- **🃏 Karten-Zähler je Fach** direkt in der Kachel.
- **✏️ Prüfung → „Jetzt üben":** startet RED Recall mit vorgewähltem Fach-Filter.
- **📓 Hausaufgaben-Badge** an „Schule & Elektro" in der Navigation (fällige, offene).

## 500er-Welle 18 „Look & Personalisierung" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🎨 Eigene Akzentfarbe** per Farbwähler (Look-Panel → Feinschliff) — gilt
  systemweit, „↺ Standard" stellt das Theme zurück.
- **🔠 Größen-Stufe 90/100/110 %** — skaliert die ganze Oberfläche.
- **🧊 „Glas reduziert"** — schaltet den Weichzeichner ab (schneller, lesbarer).
- **🆕 „Was ist neu?"-Karte** auf dem Dashboard: zeigt nach einem Update den
  jüngsten CHANGELOG-Abschnitt genau einmal, „✓ Gesehen" blendet sie aus.

## 500er-Welle 17 „Alltag" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🛒 Mengen-Stepper** in der Einkaufsliste: ± zählt die führende Zahl hoch/runter
  („2 l" → „3 l"), Einheit bleibt stehen.
- **🎒 Packlisten-Vorlagen** bei Reisen: ☀️ Sommer / ❄️ Winter / 👷 Baustelle mit
  einem Klick ergänzen — duplikatsicher.
- **💬 WhatsApp-Link** an Kontakten mit Telefonnummer (CH-Annahme: führende 0 → +41).
- **♻️ Restessen-Marker** im Mealplan — Tag als Reste-Tag markieren, ohne Rezept.
- Kuratiert als schon vorhanden: Kalender-Kategorie-Filter, ICS-Import,
  „Jetzt frei?"-Anzeige, Inventar-Gesamtwert.

## 500er-Welle 16 „⌘K-Kommandozentrale" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🕘 Zuletzt besucht zuerst:** Die Command-Palette (Ctrl/⌘+K) zeigt deine 4
  zuletzt besuchten Bereiche ganz oben.
- **＋ Echte Aktionen:** „Neue Notiz anlegen" (legt an und öffnet das Brain) und
  „Backup jetzt herunterladen" (komplette Daten als JSON) direkt aus ⌘K.
- **🔁 Letzte Suchen:** die letzten 5 Suchbegriffe als antippbare Chips.

## 500er-Welle 15 „KI & Agenten" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📋 / 🧠→ an jeder Agent-Antwort:** Antwort kopieren oder mit einem Klick als
  Notiz ins Brain (Inbox, #ki-Tag).
- **⬇️ Chat-Export:** ganzer Verlauf als Markdown-Datei.
- **⚙️ Modell-Wechsler im Chat-Kopf** — wechselt das Modell des aktiven Anbieters,
  ohne in die Einstellungen zu müssen.
- **👁 System-Prompt-Vorschau:** aufklappbar sehen, was der Agent über dich weiß
  und mit jeder Frage mitgeschickt wird (Transparenz).

## ☁️ Supabase-Auto-Sync app-weit — 2026-07-10 (Betreiber-Freigabe, Branch night-shift-1)

- **Daten gehen ab jetzt automatisch auf Supabase** — Ende-zu-Ende verschlüsselt:
  Der Cloud-Auto-Sync läuft jetzt in der **ganzen App** (vorher nur, solange die
  Einstellungen-Seite offen war). Jede Änderung — Gym-Einheit, Notiz, Buchung —
  wird gebündelt (3 s) als AES-GCM-Chiffrat in `user_backup_e2e` gesichert.
- Der Schlüssel bleibt **nur im Arbeitsspeicher** (Constitution): nach einem
  Seiten-Neuladen einmal das Backup-Passwort in Einstellungen → Cloud entsperren.
- RED Gym zeigt im Trainings-Log ehrlich an, ob der Cloud-Sync gerade aktiv ist.
- Verifiziert gegen gemockte Cloud: Upload enthält NUR Chiffrat — „Kniebeuge/60 kg"
  ist im Netzwerk-Body nicht auffindbar.

## 500er-Welle 14 „Reader" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🔊 Vorlesen:** Text absatzweise per Browser-Stimme vorlesen (Stopp-Knopf;
  ehrlicher Hinweis: für Kurmancî ist meist keine System-Stimme installiert).
- **🖍 Neue Wörter markieren:** Toggle hinterlegt unbekannte Wörter dezent —
  du siehst sofort, wo dein Wortschatz endet.
- **📉 Zu schwer?** Bei unter 40 % bekannter Wörter bietet RED per 1 Klick
  einen leichteren A1-Bibliothekstext an.
- **A1/A2/B1-Filter** für die Lese-Bibliothek und **⬇️ .md-Download** des Texts.

## 500er-Welle 13 „Brain & Notizen" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **⭐ Angeheftet:** Favoriten-Notizen stehen jetzt immer oben in der Liste.
- **☑ Checkbox-Fortschritt** (z. B. „1/3") direkt am Listeneintrag.
- **🕘 Zuletzt bearbeitet:** Schnelleinstieg mit den letzten 3 Notizen, wenn
  keine Notiz geöffnet ist.
- **✅ Aufgaben übernehmen:** offene `- [ ]`-Zeilen einer Notiz mit einem Klick
  als Aufgaben in den Fokus kopieren (Notiz bleibt unverändert).
- **📑 Inhaltsverzeichnis** ab 3 Überschriften — Klick springt zur Stelle.

## 500er-Welle 12 „Gewohnheiten & Erfolge" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📅 Wochentag-Gewohnheiten:** Beim Anlegen wählst du die aktiven Tage (z. B.
  nur Mo–Fr) — freie Tage brechen die Serie nicht und drücken keine Quote mehr
  (Streak/Best-Serie/Wochenbalken/Heute-Zählung/Dashboard alles angepasst).
- **↕ Gewohnheiten sortierbar** (Pfeile an jeder Karte).
- **⏳ „Fast erreicht"** in RED Erfolge: die 3 nächsten Abzeichen mit
  „noch X bis …"-Fortschritt.
- **ℹ️ LifeScore-Erklärkarte** in der Statistik: wie sich der Score aus den
  Bereichs-Gewichten zusammensetzt.

## 500er-Welle 11 „Health" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **💧 Wasser-Widget** auf dem Dashboard: Tagesstand + Fortschrittsbalken,
  +250/+500 ml direkt antippbar (gleiche Datenquelle wie die Gesundheit-Ansicht).
- **⚖️ Gewichts-Verlauf mit Ziellinie** in der 14-Tage-Analyse (Recharts +
  Chart-Theme; Ziellinie erweitert die Skala, statt still zu verschwinden).
- **🚶 Schrittzähler-Feld** (manuell, 1 Wert/Tag, 7-Tage-Rückblick) — bewusst
  ohne Sensor/Bluetooth.
- **🩺 „Arzt-Termin"-Notizvorlage** (#arzt) — wird auch bei Bestandsnutzern
  nachgesät (Vorlagen-Seed jetzt je Vorlage idempotent).
- Kuratiert als schon vorhanden: Schlaf mit Ein-/Aufstehzeit, Heute-Ringe im
  Health-Home, Trainings-Log (RED Gym).

## 500er-Welle 10 „Recall & Karten" — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **RED Recall:** „Heute geschafft"-Ring (aus der neuen Lern-Aktivität), Session-Limit
  (20/50/alle), „⏭ Später"-Knopf (Karte ans Session-Ende), „Schwerste Karten"-Liste
  (niedrigste FSRS-Stabilität).
- **Lernkarten:** ⇄ Vorder-/Rückseite tauschen je Karte; Duplikat-Warnung beim
  Anlegen (gleiche Vorderseite → 2. Klick bestätigt).

## Tag-Session Phase 6 — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **📡 App-Kacheln mit Live-Status:** Die „Deine Bereiche"-Kacheln auf dem
  Dashboard zeigen jetzt echte Zahlen statt statischer Texte — fällige Karten,
  Monatsbilanz, Notizen, Chats, Gewohnheiten heute, gespeicherte Orte.
- Wochenfilm mit echten Daten existierte bereits (home/wochenfilm) — kuratiert.
- **Damit sind alle 6 Phasen des RED-ARBEITSAUFTRAGs abgeschlossen.**

## Tag-Session Phase 5 — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **⚡ Ausgabe in 3 Taps:** Finance-Übersicht hat eine Schnell-Ausgabe-Karte —
  Betrag antippen, Kategorie antippen, gebucht (deine 5 meistgenutzten Kategorien
  als Chips, die Kategorie-Engine lernt mit).
- **📊 Monats-Chart:** Einnahmen vs. Ausgaben der letzten 6 Monate als
  Recharts-Balkendiagramm auf der Finance-Übersicht (gemeinsames Chart-Theme).
- Sparziele und Elektro-Rechner existierten bereits (SparzielTracker,
  Elektriker-Berechnungen) — als ✅ kuratiert statt doppelt gebaut.

## Tag-Session Phase 4 — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🃏 Karten in 2 Taps:** Learning-Übersicht hat jetzt einen „Jetzt üben"-Hero-Button
  mit Fällig-Zahl — er springt direkt in RED Recall, wo die erste fällige Karte sofort
  liegt (kein Start-Bildschirm dazwischen).
- **🔥 Lern-Heatmap** auf der Learning-Übersicht: 12 Wochen Tages-Aktivität aus
  Karten-Antworten (SM-2 + FSRS zählen jetzt mit, `redOs.lernAktivitaet` additiv),
  Quiz-Ergebnissen und dem LEXIS-Lernverlauf — nichts doppelt gespeichert.

## Tag-Session Phase 3 — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **🏋️ RED Gym: 14 → 30 Übungen** (Dips, Latzug, Face Pulls, Schrägbank, Goblet
  Squat, Beinpresse, Bulgarian Split Squat, Kettlebell Swing u. a.) — je Technik,
  typische Fehler, Profi-Tipp.
- **📈 Progressions-Chart** in der Übungs-Detailseite: geschätzter 1RM (Epley) über
  die Zeit, ab 2 geloggten Einheiten; Körpergewichts-Übungen zeigen Wiederholungen.
  Erster Recharts-Chart nach REGEL 35 — gemeinsames Theme in
  `components/standard/chartTheme.ts` (alle künftigen Charts nutzen diese Quelle).
- Supabase-Trainings-Log und 3D-Übungsansicht bewusst NICHT gebaut (A4.5 —
  Betreiber-Entscheid nötig; keine 3D-Modelle im Repo).

## Tag-Session Phase 1+2 — 2026-07-10 (Branch night-shift-1, Review ausstehend)

- **Constitution (A7):** „RED REDUR"-Bypass aufgehoben (Sicherheits-/Review-Regeln
  gelten IMMER); Tech-Standards = REGEL 35, Struktur-Gesetze = REGEL 36.
- **A2-Bibliotheken installiert** (recharts/d3/three/R3F/drei; `motion` = Framer
  Motion war schon da) — Bundle unverändert, Nutzung folgt je Modul.
- **App-Shell (Phase 2):** generische `ModulGruppe`; Home 17→5, Brain 24→5,
  Health 8→4, AI 16→5 sichtbare Nav-Einträge — alle alten Ansichten bleiben als
  Unteransichten + Direkt-Links erhalten. Finance war bereits konform.

## Nachtschicht night-shift-1 — 2026-07-09/10 (Branch, Review ausstehend)

- **Ehrlicher Life Score:** leere Kategorien zählen als 0 (vorher Fake-100);
  überall „X/7 Bereiche aktiv" (Dashboard, Widget, Detailseite, CEO-Briefing).
- **Kein hängender Spinner mehr:** globaler Lade-Timeout (8 s) → Fehlertext +
  „Neu laden"; Skeleton-Zeilen statt nur Ring.
- **⚡ Elektro:** 140 echte Prüfungsfragen (14 Themen × 10, CH/NIN-Niveau) +
  Themen-Quiz (≥7/10 = Thema absolviert) — „X/14" ist real erspielbar; Fragen
  fließen in Prüfungs-Pool und SM-2-Karten.
- **Learning aufgeräumt:** Nav zeigt Übersicht + 4 Gruppen (Heute · Schule & Elektro ·
  Sprachen · Werkstatt & Statistik); alle alten Ansichten bleiben als Unteransichten
  und Direkt-Links erhalten.
- **AI-Übersicht:** doppelte Agenten-Team-Liste entfernt.
- **Design:** Leerzustände mit klarer Aktion (Galaxy/Elektro/LifeScore),
  Seitenwechsel 420 → 240 ms.
- **Health:** 🏋️ RED Gym — 14 Übungen mit Technik/Fehler/Tipp, 1RM-Rechner (Epley),
  Pausen-Timer, lokales Trainings-Log.
- **Repo:** echte README statt „ka"; PR #3 (veralteter Vercel-Bot-Draft) geschlossen;
  PR #338/#366 zur Review vorgelegt (NIGHT-REPORT.md).

---

## RED 1.0 — 2026-07-06

Erste offiziell getaggte Version. BABAT RED ist ein deutschsprachiges,
local-first „persönliches Betriebssystem" (RED OS) mit Ende-zu-Ende-
Verschlüsselung und optionalem Cloud-Backup.

**Enthalten:**
- **RED OS Shell** — Boot-Sequenz, Dock/App-Grid, 11 Spaces, Design-Presets,
  Animation-Engine, Performance-Profile, RED Studio (Navigation selbst gestalten).
- **20+ Bereiche** — Kalender, Schule/Fächer, Elektriker-Lernbereich, Finanzen
  (inkl. Invest-AI, Analyse, CSV-Import), Gewohnheiten, Ziele, Bücher, Kontakte,
  Einkauf, Rezepte, Auto, Notfall, Tagebuch, Gesundheit (RED Health OS),
  Dokumente, Statistik u. v. m.
- **Learning Space** — Karteikarten mit SM-2, Karten-Bibliothek (505 Karten),
  Prüfungs-Coach, Auto-Karten, und **RED Recall** mit echtem FSRS-Scheduler.
- **RED LEXIS** — Sprach-Ökosystem (Kurdisch/Deutsch), Basis-Lexikon
  (~11k Einträge), Wortseiten, Alphabet, Grammatik, Wort-Scanner, Wissenskarte.
- **Knowledge/Brain** — Notizen mit Wikilinks/Backlinks, 3D-Wissensgraph
  (10 Welten), Gargantua-Ansicht, Zeitkapsel.
- **RED Atlas** — Karte, ÖV, Routen, Orte, Wetter (MapLibre).
- **RED Realm** — das OS als begehbare 2.5D-Welt.
- **RED Council / KI-Agenten** — personalisierbare Agenten, RED-AI-Panel
  (Groq/OpenRouter/DeepSeek …, API-Key nur lokal).
- **Sicherheit** — Passwort-Tresor (PBKDF2 250'000 Iter. + AES-GCM), E2E-
  verschlüsseltes Cloud-Backup, Tresor/Tagebuch für KI-Features tabu.
- **Governance** — RED Engineering Constitution (32 Regeln), Freigabe-Codewort
  `RED REDUR`, CI (tsc/lint/build + Vanilla-Syntax).

---

## 2026-07-06

### 🏁 „Sprachen“ ist vollständig in RED Lexis aufgegangen
- Deine eigenen Vokabeln aus dem alten Bereich wurden **automatisch** in
  RED Lexis übernommen (alle Sprachen — auch Englisch & Co. bleiben wählbar,
  sobald eigene Wörter da sind). Nichts ging verloren; die alten Daten
  bleiben zusätzlich gesichert.
- Der Menüpunkt „Sprachen“ ist weg; alte Links landen automatisch in RED Lexis.

### 👀 Das große Wörterbuch ist jetzt unübersehbar
- Oben im LEXIS-Kopf stehen die echten Zahlen (11'211 Kurmancî- + 10'622
  Deutsch-Einträge), und direkt unter dem Suchfeld zeigt eine Status-Karte,
  ob das Basis-Lexikon geladen ist — mit klarer Fehlermeldung und
  „Neu laden“-Knopf, falls nicht. Die Suche findet immer beides:
  dein Wörterbuch UND die 21'000+ Basis-Einträge.

### 🏛 RED Engineering Constitution v1.0 + ehrliches Voll-Audit
- Neue Datei `RED_CONSTITUTION.md` (Repo-Root): die 31 bindenden Regeln —
  gilt für JEDE KI, die an RED arbeitet; verlinkt aus AI_START_HERE/AGENTS/CLAUDE.
- `docs/RED_AUDIT_KONSTITUTION.md`: komplette ehrliche Liste, was weg sollte
  (toter Alt-Build, Duplikate, Bundle-Bremsen) — nichts wurde gelöscht,
  du entscheidest, jede Umsetzung wird ein eigener kleiner PR.

### 🇩🇪 RED Lexis spricht jetzt auch Deutsch (Migration aus „Sprachen“)
- Sprache **Deutsch** in RED Lexis aktivierbar: 58 kuratierte Wörter
  (Alltag, Beruf & Baustelle, Schule) + **📐 Grammatik-Studio** mit den
  bewährten Grammatik-Themen und Übungen (XP inklusive) — alles mit
  derselben SM-2-Lern-Engine wie Kurdisch.
- Der alte Bereich „Sprachen“ bleibt vorerst bestehen — er verschwindet
  erst, wenn du die Abschaltung freigibst.
- Aufräumen dazu: toter dist/-Ordner entfernt, Canvas-Helfer zentralisiert,
  Ökosystem lädt seine Daten jetzt erst beim Öffnen (Chunk −90 %),
  4 überholte Plan-Dokus ins Archiv.

### 📡 RED Lexis: Wort-Scanner — deine Notizen füttern deinen Lernplan
- RED erkennt kurdische Wörter in deinen Wissens-Notizen, die noch nicht in
  deinem Wörterbuch sind, und zeigt sie im Wörterbuch-Tab: „📡 In deinen
  Notizen entdeckt" — mit Fundort, „➕ lernen" und „alle übernehmen".
- Privatsphäre: gescannt werden NUR die Wissens-Notizen — Tagebuch und
  Passwort-Tresor bleiben tabu (steht auch direkt in der Karte).

### 🗺 RED Lexis: Wissenskarte — dein Wortschatz wie eine Landkarte
- Neuer Tab „🗺 Karte": deine Themen als Inseln (Größe = Wortzahl, grüner
  Ring = Lernfortschritt). Klick auf eine Insel zoomt hinein — die Wörter
  erscheinen als Sterne (grün = gelernt, gold = fällig, grau = neu,
  gedimmt = Basis-Lexikon), Klick auf einen Stern öffnet die Wortseite.

### 🦁 RED Lexis: KI-Hilfe jetzt auch auf Basis-Wortseiten
- „💡 Erklären", „✍️ 3 Beispielsätze" und der Satz-Check stehen jetzt auch bei
  den 11'000+ Basis-Einträgen bereit — gerade dort wertvoll, weil die meisten
  keinen Beispielsatz mitbringen. Ohne API-Key: ehrlicher Hinweis.

---

## 2026-07-05

### 📚 RED Lexis: Großes Wörterbuch — 11,211 Kurdisch- + 10,622 Deutsch-Einträge
- Echte offene Daten (FreeDict/Ferheng.org, GPL) direkt im Projekt: Suche in
  beiden Richtungen (KU→DE, DE→KU mit der/die/das), Wortseiten, 1-Klick-Übernahme
  „In mein Wörterbuch" / „Jetzt lernen".
- 🎚 Filter: Niveau, Wortart, Status (ungelernt/gelernt/fällig/heute), Favoriten,
  schwer, eigene Wörter — kombinierbar mit Suche und Themen.
- 🎛 Lernmodus: DU entscheidest Niveau, Themen, Wortarten, Richtung, Wörter/Tag,
  Wiederholungs-Deckel, Auto-Nachschub aus dem Basis-Lexikon und dein Lernziel.
- 📥 Eigene Listen importieren (CSV/TSV/JSON). Technik: Basis-Lexikon bleibt
  außerhalb deiner lokalen Datenbank — die bleibt schlank und schnell.

### 🏙 RED REALM — dein OS als begehbare Welt (MVP)
- Neuer Bereich **RED Realm** (Dashboard-Space): Distrikte = deine Spaces,
  Gebäude wachsen mit deinen echten Daten (Bibliothek = Notizen, Universität =
  RED Lexis, Fitnessstudio = Gewohnheiten, Baustellen = Ziele …).
- Avatar mit Pfeiltasten/WASD oder Tippen steuern; Gebäude betreten zeigt echte
  Einträge und springt in den Bereich; **CEO-Turm** nennt die Tagesprioritäten.
- ⚔️ Quests sind echte Missionen (Einsammeln = echtes XP), Bewohner sind deine
  Agenten, 4 Welt-Skins, Tag/Nacht nach Uhrzeit. Konzept & Roadmap: `docs/RED_REALM.md`.

### 📖 Sprachassistent heißt jetzt „RED Lexis" (vorher „Rêber AI")
- Einheitlicher offizieller Name für die Sprachplattform und ihren Assistenten:
  **RED Lexis** — in allen Screens, Karten, Überschriften, Hilfetexten,
  System-Prompts und in der Dokumentation (`docs/RED_LEXIS.md`).
- Funktionalität unverändert; bestehende Chat-Verläufe bleiben erhalten:
  die interne Agent-ID `reber` ist bewusst stabil geblieben (nur der
  Anzeigename wurde geändert und dies im Code/Doku dokumentiert).

---

## 2026-07-04

### 🏆 RED Life Score — RED Universe Stufe 1 (feature/red-life-score, wartet auf Freigabe)
- Täglicher Punktestand 0–100 aus echten lokalen Daten aller Spaces:
  Gewohnheiten, Produktivität, Lernen, Gesundheit, Finanzen, Wissen —
  oben im **Statistik**-Space mit Score-Ring, Bereichs-Balken und
  14-Tage-Verlauf. Bereiche ohne Daten zählen fair nicht mit.
- Verlauf in `DB.redOs.lifeScore` (max. 60 Tage, E2E-Backup), rein lokal,
  deterministisch. Doku: `docs/RED_LIFE_SCORE.md`.

### 🛒 Atlas: Läden-Marker auf der Live-Karte (PR #62)
- Karten-Layer „Läden": alle 14 Filialen als Ketten-farbige Marker auf der
  MapLibre-Karte; Klick öffnet dunkles Popup mit Adresse und Offen-Status.

### 🇨🇭 RED Atlas Switzerland — Läden & Kantone (PR #61)
- Neuer Atlas-Bereich **🛒 Läden**: Migros, Coop, Denner, Aldi, Lidl in Basel —
  Ketten-Filter mit Markenfarben, Suche, „jetzt offen / schliesst bald",
  Bahnhof-Filialen-Hinweis (sonntags offen), Sprung zur nächsten ÖV-Station.
- Neuer Atlas-Bereich **🇨🇭 Schweiz**: alle 26 Kantone (Hauptort, Einwohner,
  Fläche, Sprachen) mit Suche und Gesamt-Kacheln.
- Saubere Datenschicht für spätere echte Quellen (OSM/BFS):
  `data/atlasStoreData.ts`, `data/atlasSwissData.ts`, Service-Funktionen
  deterministisch. Doku: `docs/RED_ATLAS_SWITZERLAND.md`.

### 🧹 Aufräumen + Vanilla-Fix (PR #60)
- **Vanilla:** doppelte `renderLernenDashboard`-Definition in `js/workspace.js`
  entfernt (alter, nie ausgeführter Block) — `node --check` jetzt über alle
  Dateien grün. Service-Worker-Cache auf **v48**.
- **Root entrümpelt:** 6 historische KI-Blueprint-Dokus nach `docs/archiv/`
  verschoben; kaputte 0-Byte-Datei `$null` gelöscht.

### 🤖 RED-Datenpaket für Claude (PR #58, MCP-Plan M1)
- Einstellungen → **RED-Datenpaket**: exportiert Kalender, Schule, Aufgaben,
  Gewohnheiten, Ziele u. v. m. als JSON-Dateien in einen lokalen Ordner, damit
  Claude Code sie lesen kann. Nie enthalten: Tresor, Tagebuch, API-Keys;
  Finanzen/Gesundheit nur per Checkbox. Stufenplan: `docs/RED_MCP_PLAN.md`.

### ⚡ Schnellere Updates (PR #57)
- React-App: Vendor-Chunk (React/Motion) vom App-Code getrennt — nach Deploys
  lädt der Browser nur noch ~133 kB App-Code statt ~440 kB neu.

### 📋 Tech-Masterplan + Dependabot (PR #56, #59)
- Neu: `AI_STACK.md` — alle Technologien mit Prinzip „nichts auf Vorrat
  installieren"; GitNexus geprüft und bewusst vorgemerkt statt integriert.
- Dependabot aktiv: wöchentliche automatische Dependency-Update-PRs.

## 2026-07-02

### 🌉 RED Local AI Bridge — Webseite ↔ lokales Ollama
- Neuer Mini-Server in **`local-ai-bridge/`** (Node/Express): nimmt Anfragen der
  RED-Webseite entgegen (CORS-Schutz + geheimes Zugangswort) und leitet sie an
  dein lokales Ollama weiter. Kein API-Key für Ollama nötig, alles bleibt lokal.
  Endpunkte `/api/chat` (auch streamend) und `/api/tags`, Modell-Auswahl (z.B. `qwen3:8b`).
- In RED (RED AI → KI-Anbieter → Lokal): neues Feld **Bridge-Secret** — Server-
  Adresse einfach auf `http://localhost:8787` zeigen, Secret eintragen, fertig.
  Anleitung: `local-ai-bridge/README.md`. `.env.example` mitgeliefert.


### 🎓 RED Teacher: Karteikarten aus deinen Notizen
- Im Bereich **🎒 Lernen** neu: „Karten-Vorschläge vom RED Teacher". Notiz +
  Ziel-Fach wählen → **✨ Vorschläge holen**. Mit verbundener KI erzeugt der
  Teacher Frage/Antwort-Karten; ohne KI regelbasiert aus „- Begriff: Erklärung".
- Auswählen per Häkchen → als echte Lernkarten (SM-2) speichern. Nutzt die
  KI, die du unter *RED AI → KI-Anbieter* verbunden hast.


### 🧠 KI-Anbieter wählbar: Lokal (Ollama) oder Cloud (OpenAI-kompatibel)
- Unter *RED AI → KI-Anbieter* umschaltbar: **🦙 Lokal (Ollama)** oder
  **☁️ Cloud** — ein OpenAI-kompatibler Adapter deckt OpenRouter, DeepSeek,
  Qwen, GLM, LM Studio u.a. ab (Basis-URL + eigener Schlüssel + Modell).
- Streaming (Wort für Wort) für beide; „Verbindung testen" lädt die Modell-Liste.
- ⚠️ Schlüssel wird **nur lokal** gespeichert (Teil des E2E-Backups, nie im Repo).
  In einer Web-App im Browser sichtbar → am besten Key mit Limit; OpenRouter
  erlaubt Browser-Anfragen am zuverlässigsten. Ollama bleibt die private Wahl.


### 🌌 RED Nexus — Morgen-Briefing + Zusammenhänge (im RED-OS-Dashboard)
- **Briefing vom RED CEO** aus echten Daten (Termine, nächste Prüfung + fällige
  Karten, offene/überfällige Hausaufgaben, To-Dos, Monats-Bilanz, Gewohnheiten)
  mit klarer Tages-Priorität; optional „✨ vom CEO verdichten" (lokale KI).
- **🔗 Zusammenhänge:** RED verbindet die Spaces — z.B. „Prüfung in 2 Tagen —
  5 Karten fällig", „überfällige Hausaufgabe zuerst", „schwächstes Fach = Hebel
  Richtung Note 6", „Aufgaben aus Notizen übernehmen". Als abschaltbare Widgets
  ins bestehende RED-OS-Dashboard integriert.


### ⚡ RED OS Stufe 2 — die Agenten werden flüssig
- **Streaming-Chat:** Agenten-Antworten erscheinen Wort für Wort (lokales Ollama, NDJSON-Stream).
- **Modell-Auswahl:** Nach „Verbindung testen" sind alle installierten Ollama-Modelle wählbar.
- **Agent-Übergabe:** Ein Gespräch mit Kontext an einen anderen Agenten weiterreichen („→ übergeben an…").
- **✨ KI-Verdichtung:** Die Wochen-Zusammenfassung im Gedächtnis kann die lokale KI in 2–3 Sätze verdichten.
- **Quiz aus Notizen:** Zeilen wie `- Begriff: Erklärung` im Wissens-Space werden zu Quiz-Fragen (mit Quellen-Hinweis).
- **Notiz aus Vorlage:** Vorlagen haben jetzt einen „📐 Neue Notiz aus Vorlage"-Knopf.

### 🧠 RED OS Phase 1 — das KI-Betriebssystem (React-App)
- **🧠 Wissen:** Obsidian-inspirierter Knowledge Space — Markdown-Notizen mit
  `[[Wikilinks]]`, Backlinks, `#tags`, PARA-Ordnern (Inbox/Projekte/Bereiche/
  Ressourcen/Archiv), Volltextsuche, Favoriten, Daily & Weekly Notes, Vorlagen
  und eigenem **Graph** (ohne Zusatzbibliothek).
- **🎒 Lernen:** Weg zur Note 6 — SM-2-Wiederholung auf den bestehenden Lernkarten,
  Wochen-Lernplan pro Fach, Quiz aus eigenen Karten, Prüfungs-Countdown mit
  Vorbereitungs-Stand, Fach-Fortschritt.
- **🤖 RED AI:** 10 Agenten (CEO, CTO, Developer, Teacher, Designer, Finance,
  Security, Research, Project Manager, QA — definiert in `/brain/agents`) mit Chat,
  **Gedächtnis** (Kurz-/Mittel-/Langzeit, Fakten verwaltbar) und **Automationen**
  (Daily Brain Update, Weekly Reflection, Duplikat-/Veraltet-Erkennung, Aufgaben
  aus Notizen → To-Do). KI läuft **lokal über Ollama** (Einrichtung in der App
  erklärt); ohne Verbindung ehrlicher Vorlagen-Modus.
- **/brain:** Klartext-Gehirn (CONTEXT, MANIFEST, MISSION, GOALS, RULES, MEMORY + Agenten).
- Design: Glas-Akzente + Motion gemäß neuer Linie (VISION.md aktualisiert).

### 🚑 Live-App: Login repariert (PR #22)
- Anmeldungen endeten auf leerer Seite (Splash-Race in `unlock()`) — behoben, SW v45.


### ☁️ Phase 3: Ende-zu-Ende-verschlüsseltes Cloud-Backup (React-App)
- Neu unter *Einstellungen → ☁️ Cloud-Backup*: Anmeldung mit dem **bestehenden Konto**
  der Haupt-App, dann werden die Daten **vor dem Hochladen verschlüsselt**
  (gleiche Krypto wie der Passwort-Tresor) — die Cloud sieht nur Datensalat.
- Manuell sichern, aus der Cloud wiederherstellen, optional automatisch bei jeder Änderung.
- ⚠️ Einmalig nötig: `supabase/phase3_cloud_backup.sql` im Supabase SQL-Editor ausführen.
- ⚠️ Backup-Passwort gut merken: ohne Passwort ist das Backup unlesbar (gewollt, E2E).

### 🧱 Phase 2 der React-App (`/react/`) — PR #19
- **Home-Dashboard** als ruhiges Widget-Raster: klickbare Kennzahlen (Termine, To-Dos,
  Habits, Ø Note, **Monats-Bilanz**), Panels für nächste Termine, **offene Hausaufgaben**
  (überfällig rot), **anstehende Prüfungen** (Countdown), Produktiv-Score mit Balken,
  Schnell-Notiz, Schnellzugriff.
- **Finanzen vertieft:** Monatsbericht mit Monats-Auswahl, Kategorien-Analyse mit
  Anteils-Balken, Budget-Fortschritt, **CSV-Import** für Kontoauszüge (erkennt ;/,/Tab,
  deutsche Datums-/Betragsformate, Vorschau vor Import).
- **Neues Modul Dokumente:** Dateien (PDF, Bilder …) lokal speichern — mit Tags, Notiz,
  Suche, Öffnen & Download. Dateien liegen in IndexedDB (bis 25 MB pro Datei).

### 🎨 Design-Umbau (PRs #16–#18)
- Neue Richtung „ruhig & minimal" in `VISION.md` + `ROADMAP.md` festgehalten.
- Live-App (`/`) beruhigt: Aurora/Neon/3D entfernt, dezente Micro-Interaktionen.
- React-App: dunkles Design-System (Tailwind-Tokens, Seitenleiste im Linear-Stil).

---

## 2026-07-01

### 🧭 Design-Pivot: ruhig & minimal (neue Richtung, siehe VISION.md)
- Entscheidung: BABAT RED bekommt einen ruhigen, minimalen Look (Linear/Notion-Stil).
- Aurora-, Neon-, Schimmer- und 3D-Effekte wurden dafür wieder entfernt.
- Geblieben sind wenige hochwertige Micro-Interaktionen (sanfter Karten-Hover,
  Button-Press, Zahlen-Einblendung) sowie alle Barrierefreiheits-Verbesserungen
  (Tastatur-Fokus, Scrollleisten, Typografie).

### ✨ Design „Wow"-Look
- Sanft bewegter Aurora-Farbschleier hinter dem Login-Screen.
- Splash-Screen mit atmendem Farbverlauf.
- Glas-Karten mit feinem Licht-Glanz, Verlauf-Buttons mit dezentem Neon-Puls.
- Fortschrittsbalken mit laufendem Licht-Schimmer.
- Ebenfalls automatisch aus bei „reduzierte Bewegung".

### 🎨 Design: 3D-Effekte & Animationen
- Karten heben sich beim Hover sanft an (3D-Tiefe durch Schatten) und erscheinen mit weichem Aufklapp-Effekt.
- Stat-Kacheln mit leichter 3D-Neigung, Buttons mit fühlbarem Druck-Effekt.
- Verlauf-Buttons mit schimmerndem, animiertem Farbverlauf.
- Eingabefelder mit leuchtendem Fokus-Ring; Pills, Nav-Icons und Fotos mit dezenten Hover-Animationen.
- Respektiert „reduzierte Bewegung" (Barrierefreiheit) — dann sind alle Effekte aus.


### 🔑 Passwort-Tresor & Formulare (PR #8)
- Login-Felder unterstützen jetzt Passwort-Manager (`autocomplete`: E-Mail, Passwort).
- Registrierung & „Passwort ändern" korrekt als neues Passwort markiert.
- API-Key-Feld und Tresor-Passwort-Feld: Browser speichert diese sensiblen Werte nicht mehr.
- `<meta name="description">` für bessere Link-Vorschau ergänzt.

### 💡 Zitat des Tages — Bug behoben + Verbesserungen (PR #7)
- **Es kamen immer die gleichen Zitate** → behoben: von 10 auf **59 Zitate** erweitert.
- **Jeden Tag ein neues Zitat** (Auswahl per Tag-des-Jahres statt Tag-des-Monats).
- **Tageszitat wird mit Datum gespeichert** und erscheint unter *Einstellungen → Zitat-Verlauf*.
- Elektriker „Tipp des Tages": 10 → 20 Tipps, ebenfalls täglich wechselnd.
- Barrierefreiheit: `alt`-Texte für 8 Bilder; Sicherheits-Fix an externem Link.

### 💶 Finanzen-Pro wiederhergestellt (PR #6)
- Die Finanz-Tabs **Import** (Bank-Auszüge PostFinance/Raiffeisen/UBS/ZKB/CSV/PDF),
  **Investitionen** (Aktien/Krypto/Gold mit Live-Kursen), **Analyse** und **Regeln**
  waren aus der Live-App verschwunden — jetzt zurück.

### ⚡ Elektriker-Bereich wiederhergestellt (PR #5)
- Der komplette Elektriker-Lernbereich (14 Theorie-Themen, 6 Rechner, Schaltungs-
  simulator, Werkzeuge, NIN-Vorschriften, Prüfungen, Statistiken) fehlte in der
  Live-App und ist wieder da (Workspace-Leiste unten: ⚡ Elektriker).

### 🧱 React-Neubau live unter `/react/` (PR #4)
- Alle 22 Bereiche als saubere React+TypeScript-Neuimplementierung, erreichbar unter
  `babat-red.vercel.app/react/`. Läuft **parallel** zur unveränderten Vanilla-App auf `/`.
- Bewusst optisch vereinfacht — Fokus lag auf Code-/Datei-Organisation.

### 📓 Doku (PR #9)
- `CLAUDE.md` (Projekt-Gedächtnis: Stand + Regeln) und dieses `CHANGELOG.md` angelegt.

---

> Hinweis: Nach jedem Deploy die Seite einmal **hart neu laden** (Cache leeren),
> damit die neuen Dateien geladen werden.
