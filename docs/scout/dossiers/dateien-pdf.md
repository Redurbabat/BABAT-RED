# Scout-Dossier: Dateien, PDF, Bilder & Scannen (S-129…S-148)

> Ist-Stand: Dokumente-Modul (IndexedDB), Stirling-PDF-Sidecar (OCR/Komprimieren),
> eigener EPUB-/ZIP-Leser, `utils/portabel.ts` (EINE Download/CSV/FileReader-Quelle),
> File System Access API in RED Code.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-129 | pdf-lib | 1.17.1 | 2022-05 | MIT | 👁 PDF ERZEUGEN (Lernstand-Report, Rechnung): mächtig, aber seit 2022 ohne Release. Erste Wahl ist billiger: Druck-CSS + `window.print()` → „Als PDF sichern" (S-144). swissqrbill (S-091) bringt für Rechnungen eigene PDF-Erzeugung mit |
| S-130 | **pdfjs-dist** | 6.1.200 | 2026-06 | Apache-2.0 | ⭐ PDF ANZEIGEN im Dokumente-Modul + PDF-Text für den Reader: schließt die dokumentierte ehrliche Lücke „Reader kann kein PDF". Mozilla-gepflegt, groß (~1 MB) → eigener Lazy-Chunk, lädt nur bei PDF-Öffnung |
| S-131 | **tesseract.js** | 7.0.0 | 2025-12 | Apache-2.0 | ⭐ OCR IM BROWSER (deu+eng+kur?): Fallback, wenn kein Stirling-Sidecar läuft — Beleg fotografieren → Text in Notiz/Buchung, komplett lokal. Sprachmodelle (~10–15 MB) lazy als Opt-in. Sidecar bleibt der Qualitätsweg, Browser-OCR der Immer-dabei-Weg |
| S-132 | jszip | 3.10.1 | 2025-03 | MIT ODER GPL-3 | 👁 Dual-Lizenz — MIT-Option wählbar, also KEIN GPL-Problem. Aber: eigener ZIP-Leser existiert; für ZIP-SCHREIBEN (Mehrdatei-Export) wäre fflate (S-133) die modernere Wahl |
| S-133 | fflate | 0.8.3 | 2026-05 | MIT | ⭐ winzig & schnell für ZIP-Schreiben: „Alle Dokumente als ZIP exportieren", Backup-Bündel. Ergänzt den vorhandenen Lese-Weg (DecompressionStream) um die Schreib-Richtung |
| S-134 | file-saver | 2.0.5 | 2024-11 | MIT | ❌ `downloadBlob` in utils/portabel.ts macht exakt das — Eigenbau deckt |
| S-135 | **browser-image-compression** | 2.0.2 | 2023-03 | MIT | ⭐ Handy-Fotos VOR der IDB-Ablage verkleinern (4 MB → ~300 kB): schützt das Speicherbudget des Dokumente-Moduls. Fertig-stabil (2023 = abgeschlossen, Problemraum ändert sich nicht); Alternative: eigener Canvas-Resize (~30 Zeilen) — beides legitim |
| S-136 | qrcode | 1.5.4 | 2025-11 | MIT | 👁 QR ERZEUGEN: Kontakt-vCard teilen, Einkaufsliste ans Familien-Handy. Nutzen 2–3, klein |
| S-137 | jsqr | 1.4.0 | 2025-11 | Apache-2.0 | 👁 QR LESEN (Frame-für-Frame): schlank, aber S-138 ist der komfortablere Weg |
| S-138 | **@zxing/browser** | 0.2.1 | 2026-07 | MIT | ⭐ Kamera-Scanning fertig verdrahtet (getUserMedia+Decode-Loop): der Baustein für QR-Rechnung-Scannen (S-101) und Barcode→Einkaufsliste/Inventar. Aktiv gepflegt |
| S-139 | exifr | 7.1.3 | 2022-05 | MIT | 👁 EXIF (Datum/GPS) aus Dokument-Fotos → Auto-Datierung; fertig-alt, klein. Nutzen 2 |
| S-140 | heic2any | 0.0.4 | 2023-03 | MIT | ⚠️👁 iPhone-HEIC→JPEG im Browser: einziges brauchbares Paket, aber 0.0.x + still. Erst einbauen, wenn HEIC-Uploads real nerven; vorher testen |

**Prozess-/Wissens-/Native-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-141 | Scan-Kette Handy | getUserMedia (nativ) + @zxing/browser (S-138) + Swiss-QR-Payload-Parser (Eigenbau, offene Spec) → „Rechnung scannen"-Flow; Kamera-Rechte nur on-demand |
| S-142 | Datei-Typ-Erkennung | Magic-Bytes-Prüfung für Uploads (PDF/PNG/JPEG/ZIP): 20 Zeilen Eigenbau statt `file-type`-Paket (dessen Browser-Pfad hakelig ist) — Sicherheitsgewinn fürs Dokumente-Modul |
| S-143 | Web Share API | `navigator.share({files})` nativ: Dokument/Export direkt in WhatsApp/Mail vom Handy — 0 Dependencies, Feature-Detection nötig (Desktop-Fallback: Download wie bisher) |
| S-144 | Druck-CSS-Strategie | `@media print`-Stylesheets je Report-View (Lernstand, Finanz-Monatsbericht, Rechnungen) = PDF-Erzeugung ohne jedes Paket; Empfehlung VOR pdf-lib |
| S-145 | Drag&Drop | native DnD-Events reichen fürs Dokumente-Modul (react-dropzone wäre Komfort ohne Not — 15.0.0 geprüft, MIT, aber Eigenbau ~40 Zeilen) |
| S-146 | Papierkorb für Dokumente | Prüf-Notiz: Papierkorb (W7–12) deckt localStorage-Bereiche — IDB-Dokumente beim Löschen ggf. NICHT → an Team Quality zur Prüfung |
| S-147 | Verschlüsselte Ablage | Option: Dokumente mit Tresor-Krypto chiffriert in IDB (Komposition vorhandener WebCrypto-Helfer, kein Paket) — für Ausweise/Verträge |
| S-148 | **Dossier-Fazit** | Reihenfolge: S-130 (PDF-Anzeige, echte Lücke) → S-138+S-141 (Scan-Kette, Handy-Wow) → S-135 (Bild-Kompression, Speicherschutz) → S-133 (ZIP-Export). OCR (S-131) als Opt-in-Projekt |
