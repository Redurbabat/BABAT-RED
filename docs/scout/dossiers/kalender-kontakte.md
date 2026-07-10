# Scout-Dossier: Kalender, Termine & Kontakte (S-217…S-228)

> Ist-Stand: Kalender-Modul mit Geburtstags-Verknüpfung, `ladeIcsHerunter`
> (eigener ICS-EXPORT, valides VCALENDAR), FinanzenBridge-Termine, Erinnerungen.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-217 | **ical.js** | 2.2.1 | 2025-08 | MPL-2.0 ⚠️ | ⭐ ICS-IMPORT (die fehlende Gegenrichtung zum vorhandenen Export): Schul-Stundenpläne, Arbeitspläne, Feiertags-Abos als .ics einlesen. MPL-2.0 = als unveränderte Dependency ok (kein Copyleft auf die App), im Lizenz-Vermerk dokumentieren. Mozilla-Herkunft, Referenz-Parser |
| S-218 | ics | 3.12.0 | 2026-04 | ISC | ❌ nur EXPORT — den kann `ladeIcsHerunter` schon; kein Bedarf |
| S-219 | **rrule** | 2.8.1 | 2023-11 | BSD-3 | 👁 RFC-5545-Serientermine („jeden 2. Dienstag"): der korrekte Weg, WENN echte Serien gewünscht sind (heute nur Finanz-Wiederkehrend mit Monats-Sperre). Fertig-stabil seit 2023; ⚠️ bekannte Zeitzonen-Fußangeln → nur mit lokalen Datums-Regeln (iso()-Prinzip) einsetzen |
| S-220 | chrono-node | 2.9.1 | 2026-05 | MIT | → als S-080 bewertet: „morgen 15 Uhr"-Quick-Add gehört SO in den Kalender wie in Notizen — DE-Locale vorher real testen |
| S-221 | vCard-Bibliotheken (vcf u. a.) | — | — | divers | ❌ vCard 3.0/4.0 für Kontakt-Export ist ~40 Zeilen Eigenbau (BEGIN:VCARD…) — Paketlage ist dünn/alt, Eigenbau ist hier ehrlich besser |

**Native/Prozess-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-222 | Contact Picker API | Nativ (Chrome/Android): Kontakte aus dem Handy-Adressbuch übernehmen statt abtippen — Feature-Detection, Desktop-Fallback manuell. 0 Dependencies |
| S-223 | Feiertage CH | KEINE API nötig: kantonale Feiertage sind eine kleine statische Tabelle (26 Kantone × ~15 Tage) — als Daten-Asset pflegbar, offline, deterministisch. Openholidaysapi.org als freie Quelle zum Erst-Befüllen |
| S-224 | Schulferien | Gleicher Weg: statische Tabelle je Kanton/Jahr (amtlich publiziert) — Kalender-Layer „Ferien" ohne Abhängigkeit |
| S-225 | ICS-Abo (Subscribe) | Wiederkehrender Import einer ICS-URL (Vereinskalender): fetch + ical.js (S-217) + Dedup über UID — als „Abo aktualisieren"-Knopf, NICHT als Daueranfrage (Local-First) |
| S-226 | Geburtstags-Logik geprüft | parseGeb liefert Jahr → Alter (W6 500er) — Scout-Urteil: Bereich solide, keine Bibliothek nötig |
| S-227 | Kalender-Ansichten | Fertig-Kalender-Komponenten (FullCalendar & Co.: teils Premium-Lizenz ⚠️) klar NEIN — eigenes Grid ist etabliert und im Wow-Look; FullCalendar-Standard-Edition wäre MIT, bringt aber massives Eigen-Styling mit |
| S-228 | **Dossier-Fazit** | ical.js für Import (S-217) ist der eine echte Paket-Kandidat; Serien (S-219) als bewusster Folge-Entscheid. Feiertage/Ferien/vCard = Daten & Eigenbau, Contact Picker nativ |
