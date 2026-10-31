# Synapse-PR #398 — gezielte Übernahme statt Rückbau

Basis dieser Fortsetzung: main `3cecbaf32`. Die ausdrückliche Ausnahme des
Betreibers galt für den vorherigen Push, nicht für spätere Produktänderungen.
Neue Änderungen bleiben deshalb vorerst auf dem bestehenden Arbeitsbranch.

## Zuordnung der alten Funktionen

| Ursprüngliche Funktion | Heutiger Ort / Umsetzung |
| --- | --- |
| Gespeicherte Suchen | `GespeicherteNotizSuchen`: acht lokale Filter, validierte Felder; bereits auf main und im Browser geprüft |
| Notiz-Verlauf, Besuchspaare | `useNotizVerlauf` / `NotizBesuche`; aktuelle SVG-/3D-Kanten nutzen echte Paare, kein zweites Notizregister |
| Merkzeichen und Duplizieren | `NotizAktionen`; Kopie verwendet den aktuellen Entwurf, bestehende ID und Original bleiben getrennt; bereits auf main |
| Linkziele, Verbindungsstatistik, Tagesaktivität | `NotizGraphStatistik` und vorhandene Dienste; echte Daten, archivierte vorhandene Ziele sind nicht fälschlich fehlend; bereits auf main |
| Zufällige Notiz | Jetzt `NotizWiederentdecken` und beschrifteter Kit-Button im bestehenden Notizkopf: keine Vorlagen/Archivnotizen, möglichst andere Notiz, keine Schreiboperation |
| Traum-Modus | Jetzt lokale optionale Präferenz `redOs.graphTraum`; langsamere Drift/Rotation, weniger Umgebungsimpulse und selteneres spontanes Feuern, neutrale statische Randabdunklung |
| Typ-Icon-Schalter | Jetzt zusätzlicher optionaler Overlay `redOs.graphIcons` über echte `UNI_TYP_ICON`-Daten. Bestehende Beschriftungen bleiben erhalten |
| Klang nach Verknüpfen | Jetzt bestehendes Sound-System, weiterhin standardmässig aus; nur nach bestätigtem lokalen Write. Vorschau, Ablehnen und Speicherfehler erzeugen keinen Erfolgston |
| Vorschlags-Badge | Jetzt dynamisch geladener `GraphPflegeBadge`, nicht statisch im Boot-Katalog. Zählt alle aktuell berechtigten Vorschläge statt einer versteckten Siebenerkappe |
| Notiz teilen | Jetzt `NotizTeilen` unter „Merkzeichen & Kopie“: aktueller Entwurf an vorhandene Web-Share-Schnittstelle; ohne Unterstützung bestehender Markdown-Export. Abbruch/Fehler lösen keinen heimlichen Ersatzexport aus |

## Schutz und Architektur

- Keine neue Datenbank, kein Schemawechsel, keine Cloud-Abfrage und keine neue
  Laufzeitabhängigkeit. Lokale Darstellungsschalter verwenden die alten Keys.
- Die laufende Graph-Engine liest Refs; Umschalten baut weder Kamera noch Engine
  neu auf. Pause, System-Reduced-Motion und der bestehende 3D-Aus-Modus bleiben
  vorrangig. Statische Randabdunklung liegt vor Labels und Bedienung.
- Das Badge behält höchstens einen rein lokalen Cache. Exakte Kopien der sieben
  verwendeten Notizfelder erkennen auch In-place-Änderungen; fachfremde Updates
  lösen nicht nochmals den teuren Graph-Scan aus. Ablehnungen und Neuprüfen
  invalidieren sofort, ansonsten höchstens 30 Sekunden Gültigkeit.
- Annehmen prüft die Aktualität erneut und verwendet den vorhandenen bestätigten
  Store-Write. Bei Speichermangel werden weder Kandidat noch Erfolgston übernommen.
- Touch-Kit beeinflusst native Toggle-/Button-Bedienung, Fokus, 44-Pixel-Ziele und
  Theme-Vererbung. Vendor-Snapshot und die sechs genehmigten Patches unverändert.
- Teilen arbeitet nur nach Klick mit der ausgewählten Wissen-Notiz. Kein Versand
  durch die Entwicklungsumgebung, kein Zugriff auf Tagebuch/Tresor/Intima.

## Abnahme

`tools/e2e/synapse-restports.mjs` nutzt isolierte Profile und synthetische Notizen:
390/hell, 430/dunkel, 1440/hell, 1440/dunkel mit reduzierter Bewegung sowie
428×926/hell mit normaler Bewegung. Geprüft werden aktueller Entwurf beim
Zufallssprung, Rückkehr zum Original, tatsächlicher Link nach Reload,
Opt-in-Klangaufrufe, Speichermangel, gezeichnete Canvas-Pixel, Zustandswechsel
beider Graph-Schalter, Speicherung, Tastatur und Überlauf. Die echte beim Start
erzeugte Daily Note darf ebenfalls wiederentdeckt werden; der Test erzwingt
keine erfundene Zwei-Notizen-Sammlung.

Klangaufrufe und native Share-Übergabe werden bewusst gestubbt: kein Nachweis
für Lautsprecher, das echte iOS-Share-Sheet oder Versand an eine andere App.
Der Markdown-Fallback wird als echter Download auf Inhalt geprüft.
Screenshots vor/nach den Graph-Zuständen und der tatsächlichen Controls liegen
lokal im ignorierten `tools/ios-webview-app/build/synapse-restports/`.

Der vollständige Schlusslauf bestand 4139 Tests in 394 Dateien. TypeScript,
Produktions-/Offlinebuild, vollständiger Lint (weiterhin bestehende Warnungen),
Struktur, 215 Lazy-Grenzen, unveränderte Bundlebudgets sowie der Touch-Kit-
Wächter mit 142 Dateien/sechs belegten Patches/zehn Gegenproben bestanden.
Alle fünf finalen Browserprofile bestanden einschliesslich Share-Übergabe,
Abbruch, tatsächlichem Markdown-Download und Speichermangel. Screenshots der
mobilen Controls und der wirklichen Graph-Ausgabe wurden angesehen.

Graphify konnte diesmal mit normalen Windows-Rechten starten: AST-Extraktion
von 2252 Dateien durchgelaufen, keine LLM-Anfrage. Der anschliessende Graph-
Aufbau wurde nach über zehn Minuten ohne fertiges Artefakt kontrolliert beendet;
kein aktuelles Graph-Artefakt als Nachweis verwendet. Nur der eigene Hilfsprozess
und seine leere Sperrdatei wurden bereinigt; AST-Zwischenergebnisse bleiben lokal.
Der Extraktor meldet fehlende SQL-Unterstützung und zwei partiell gelesene
Dateien; dies ist kein TypeScript-Buildfehler und wurde nicht so bezeichnet.

Der bereits belegte breite
Weltkarten-Smoke-Fehler, historische Secret-Scan und native Abnahme bleiben
offen. Nachtrag 1. November: extern über #559 auf main `78a564966` übernommen;
Produktdateien mit dem geprüften Stand identisch. #398 als ersetzt geschlossen,
Quellbranch erhalten. Dies hebt die genannten Prüfgrenzen nicht auf.
