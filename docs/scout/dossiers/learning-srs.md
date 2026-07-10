# Scout-Dossier: Learning, SRS & Lexis (S-041…S-062)

> Ist-Stand: EINE `sm2()`-Engine (Lernen+LEXIS) + eigener FSRS-4.5-light
> (`FsrsService.ts`, parallel-additiv) + FSRS-Felder an LexisWort (W34).
> Eigener EPUB-Leser (`epubZip.ts`/`utils/epub.ts`), TTS via SpeechSynthesis
> (`VoiceService`), Anki-TXT-Import, Whisper-Sidecar für Audio→Notiz.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-041 | **ts-fsrs** | 5.4.1 | 2026-05 | MIT | ⭐ die Referenz-Implementierung des FSRS-Schedulers (inzwischen v5/v6-Familie), vom FSRS-Team gepflegt. Eigener FsrsService bleibt — aber ts-fsrs als **Benchmark-Orakel**: gleiche Eingaben → Abweichungen der Eigenbau-Gewichte messen. Erst bei großen Abweichungen Ersatz erwägen |
| S-042 | fsrs-browser / fsrs-rs-Optimizer | — | — | BSD/MIT | 👁 trainiert die w[0..18]-Gewichte aus dem ECHTEN lernVerlauf (400 Tage!) per WASM. Nicht live npm-geprüft — vor Einbau prüfen. Das wäre der Schritt von „FSRS-Formel" zu „auf DICH optimiertes FSRS" |
| S-043 | sql.js | 1.14.1 | 2026-03 | MIT | ❌ bleibt abgelehnt (dokumentierter Entscheid W36): ~1 MB nur für .apkg-Import, TXT-Weg deckt Anki ab |
| S-044 | genanki-js | 2.0.0 | 2022-05 | **AGPL-3.0** | ❌❌ AGPL + verwaist (2022) — NIE einbetten. Für Anki-EXPORT reicht der vorhandene TXT-Weg (`exportiereAnkiTxt`, W3 500er) |
| S-045 | epubjs | 0.3.93 | 2023-09 | BSD-2 | ❌ seit 2023 still; der eigene minimale ZIP-Reader deckt den Bedarf und bleibt wartbar |
| S-046 | howler | 2.2.4 | 2023-09 | MIT | ❌ Audio-Abstraktion ohne Bedarf: SpeechSynthesis + natives `<audio>` reichen; Paket seit 2023 still |
| S-047 | wavesurfer.js | 7.12.10 | 2026-07 | BSD-3 | 👁 Wellenform-Anzeige für Diktat/Audio-Notiz (hübsch, aktiv gepflegt) — Nutzen 2: rein kosmetisch, erst wenn Audio-Features Kernnutzung werden |
| S-048 | Web Speech API (STT, nativ) | Browser | — | — | ⚠️ ehrlich: Spracherkennung DE funktioniert (Chrome, cloudgestützt!), **Kurdisch wird browserseitig nicht unterstützt**. Für KU bleibt der Whisper-Sidecar der einzige echte Weg (Whisper kann ku). Cloud-Aspekt dokumentieren, bevor man DE-Diktat anbietet |
| S-049 | canvas-confetti | 1.9.4 | 2025-10 | ISC | 👁 winzig; Konfetti bei Lern-Meilensteinen (Challenge geschafft, Prüfung bestanden). Nutzen 2, Risiko 0 — MUSS `prefers-reduced-motion` respektieren (Flag existiert im RedLook) |
| S-050 | **driver.js** | 1.6.0 | 2026-06 | MIT | ⭐ geführte Produkt-Touren (Spotlight auf Elemente): bei >60 Tabs der fehlende Baustein zum vorhandenen 3-Schritte-Onboarding (W34). Klein, aktiv, dependency-frei |
| S-051 | tinykeys | 4.0.0 | 2026-05 | MIT | ❌ fürs Training existiert die eigene `TastaturKuerzel`-Komponente (W27) — kein Bedarf; global deckt cmdk (TOP 5) |

**Prozess-/Wissens-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-052 | FSRS-Benchmark-Plan | 1) ts-fsrs dev-only installieren 2) Replay: alle `fsrsWdh`-Historien durch beide Scheduler 3) Abweichung Intervall/Retention protokollieren → Entscheid Eigenbau vs. Referenz auf Datenbasis |
| S-053 | FSRS-Versionslage | Eigenbau = FSRS-4.5-Gewichte; Upstream ist bei FSRS-5/6 (bessere Kurzzeit-Stabilität). Kein Alarm — aber dokumentiert, dass die Formel-Generation veraltet und S-041/S-042 der Anschluss sind |
| S-054 | Aussprache-Feedback | Konzept: Whisper-Sidecar transkribiert Nachsprech-Aufnahme → editDistance (`utils/text.ts` existiert!) gegen Zielwort = Aussprache-Score. KEIN neues Paket nötig — reine Komposition vorhandener Teile |
| S-055 | Karten-Bilder | Bild an Lernkarte (Gedächtnis-Anker): kein Paket nötig — IDB-Ablage-Muster (spaceMedia) + Kompression (S-135) existieren |
| S-056 | Lesetexte-Quelle | Project Gutenberg / Wikisource für DE-Lesetexte → Details Datenquellen-Dossier S-289/S-290; KU-Texte bleiben selbstverfasst (Lizenz-sauber, Niveau kontrolliert) |
| S-057 | CEFR-Wortlisten | Ehrlich: Goethe-Zertifikat-Wortlisten sind NICHT frei lizenziert — nicht kopieren. Der eigene Häufigkeits-Schätzer (W36) ist der saubere Weg; ggf. mit Universal-Dependencies-Frequenzen härten (S-293) |
| S-058 | KU-Flexionen | Ausbau-Idee: Wiktionary-Flexionstabellen (Dump läuft schon durch die Pipeline W36) statt Hand-Konjugator erweitern — Daten-, kein Paket-Thema |
| S-059 | Prüfungs-Modus | Urteil: Eigenbau ist RICHTIG (deterministisch, offline, CEFR-Schätzung ehrlich gelabelt) — kein Paket am Markt deckt „Übungsprüfung aus eigenem Wörterbuch" |
| S-060 | TTS-Qualität | SpeechSynthesis-Stimmen sind OS-abhängig (KU meist fehlend). Ehrliche Optionen: so lassen (gratis, offline) oder Piper-TTS als Sidecar (hat ku-Modelle!) — Sidecar-Katalog-Kandidat, KEIN npm-Paket |
| S-061 | Vokabel-Spiele | Urteil: kein Paket — Memory/Quiz/Galaxy laufen auf eigener Canvas-Basis (`utils/canvas.ts`), Muster etabliert |
| S-062 | **Dossier-Fazit** | Lexis braucht fast keine neuen Pakete — die Musik spielt bei DATEN (Tatoeba/CommonVoice → Datenquellen-Dossier) und beim FSRS-Anschluss (S-041/S-042). Einzige UI-Empfehlung: driver.js für Touren |
