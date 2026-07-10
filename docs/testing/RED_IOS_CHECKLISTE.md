# 📱 iOS-Safari-Test-Checkliste (500er #463)

> RED kann iOS **nicht selbst testen** (keine Apple-Geräte in der Sandbox) —
> diese Liste ist für den Betreiber am iPhone. Dauer: ~10 Minuten.
> Bei Problemen: Screenshot + Eintrag in Settings → 🩺 Fehler-Log exportieren.

## 1. Grundfunktion (Safari, https://babat-red.vercel.app)

- [ ] App lädt, Boot-Screen erscheint 1×, danach Dashboard
- [ ] Hart neu laden nach Deploy: Teilen → „Zur Startseite" ODER Safari-Einstellungen → Verlauf löschen (SW-Cache!)
- [ ] Navigation unten: alle 6 Icons in EINER Reihe, nichts abgeschnitten
- [ ] Safe-Area: unterste Leiste/Toasts nicht hinter dem Home-Indicator
- [ ] Querformat: Inhalt nutzt die Breite, kein horizontales Scrollen

## 2. PWA (Zur Startseite hinzufügen)

- [ ] Teilen → „Zum Home-Bildschirm" → Icon + Name „BABAT RED" korrekt
- [ ] Start aus dem Icon: öffnet /react/ (RED OS), NICHT die alte Vanilla-App
- [ ] Statusleiste liest sich (kein weißer Text auf weiß)

## 3. Daten & Speicher (iOS-Besonderheiten!)

- [ ] Eintrag anlegen (Notiz/Aufgabe) → App schließen → wieder öffnen → noch da
- [ ] ⚠️ iOS löscht Website-Daten nach ~7 Tagen Nichtbenutzung (ITP) —
      als PWA installiert bleibt der Speicher. **Regelmäßig JSON-Backup ziehen**
      (Dashboard-Backup-Widget oder Settings → Datenkontrolle)
- [ ] Backup-Download: JSON landet in „Dateien" (iOS fragt „Laden?")
- [ ] Backup-Import über den Datei-Wähler funktioniert

## 4. Eingabe & Medien

- [ ] Tastatur verdeckt keine aktiven Eingabefelder (Formulare scrollen mit)
- [ ] 🔊 TTS (Lexis-Wortseite): spricht — iOS braucht 1 Tipp-Geste vorher; Stimme ggf. unter Einstellungen → Bedienungshilfen → Gesprochene Inhalte laden
- [ ] 🎙 Diktat/Audio-Notiz: Mikrofon-Abfrage erscheint, Aufnahme läuft
- [ ] Kamera/Datei-Upload (Dokumente): öffnet Foto-Wähler

## 5. Grafik & Motion

- [ ] Universum-Graph: Drehen per Finger, Zoom per Pinch, Doppeltipp öffnet
- [ ] „Bewegung reduzieren" (iOS-Einstellung) an → Welten stehen still, App bleibt bedienbar
- [ ] Canvas scharf (Retina), keine verwaschenen Texte

## 6. Bekannte iOS-Grenzen (kein Bug — dokumentiert)

- Web-Push existiert erst ab iOS 16.4 und nur als installierte PWA
- `DecompressionStream` (EPUB-Import) braucht iOS ≥ 16.4
- Downloads landen immer in „Dateien", nie direkt in anderen Apps
- Kein echter Hintergrund-Sync — Cloud-Sync läuft nur bei offener App
