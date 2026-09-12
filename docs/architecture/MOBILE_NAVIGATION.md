# Mobile Navigation 2031

Referenz: 428 × 926 CSS-Pixel. Die globale Leiste hat exakt fünf Ziele: **Heute, Lernen, Wissen, Körper, Mehr** (RED Quiet Shell, `app/src/app/shell/quietAreas.ts`; Desktop zeigt dieselben fünf). Sie ist 64 Pixel plus Safe Area hoch, zeigt Icon und Text und erfüllt mindestens 44 × 44 Pixel Touchfläche.

`Mehr` ist ein Bottom-Sheet-App-Launcher für Finanzen, Projekte, Dateien, Universe, KI und Werkzeuge sowie Suche, Automationen, Backup & Sync, Papierkorb, Datenschutz, Einstellungen und Diagnose. Bestehende Features bleiben innerhalb ihrer App über Sections, Favoriten, Suche und Module Manager erreichbar.

Die globale Suche öffnet mobil als Safe-Area-fähiges Fullscreen-Overlay. Ergebnisse aus der lokalen Datenplattform und der typed Registry werden nach Datentyp gruppiert; Fokusfalle, Schließen-Aktion und Fokus-Rückgabe sind Bestandteil des Shell-Vertrags.

Innerhalb einer App zeigt iPhone nicht die interne Legacy-Modulmenge, sondern die konsolidierten Abschnitte aus Registry V3. Beispiel Zeit: **Heute, Kalender, Aufgaben, Plan**. App-Favoriten stehen davor. Desktop zeigt dieselben elf Apps und eine lokale Section-Navigation statt der vollständigen Modulmenge.

Der Quick-Capture-FAB öffnet Aufgabe, Notiz, Termin, Ausgabe, Mahlzeit, Gewicht, Wasser, Workout, Foto/Dokument oder Sprachmemo. Alle zehn Erfassungsarten schreiben direkt über Kernel-Services in die strukturierte lokale Datenplattform; Dateien werden per SHA-256 dedupliziert und in OPFS beziehungsweise im IndexedDB-Blob-Fallback abgelegt. Das Profil liegt im sichtbaren App-Header: mobil in der kompakten Brand-Zeile, auf Desktop in der Topbar. Im bestehenden Einzel-App-Modus bleibt es der kontrollierte Bereichswechsel.

Das globale Notification Center ist neben dem Shell-Header erreichbar und nutzt auf iPhone eine 44-Pixel-Touchfläche. Es zeigt Reminder, Warnungen, Erfolge, KI-Vorschläge, Sync- und Systemmeldungen als zugängliches Bottom Sheet.
