# Gerätefreigabe (Arbeitsstand 2026-09-13)

> **Ortswechsel, 2026-09-13 (Nutzer-Entscheidung):** Die Gerätekontrolle geht
> NICHT über JARVIS. Sie steht unter **Einstellungen › Geräte**
> (`app/src/apps/settings/geraete/RedGeraete.tsx`) — zusammen mit der
> dauerhaften Geräteliste aus `kernel/devices/`. Die hier beschriebene Fläche
> ist unverändert; sie wird nur dort gerendert statt im JARVIS-Panel. JARVIS
> enthält einen Verweis, keinen eigenen Bereich.
>
> Grund: zwei Geräteoberflächen nebeneinander sind zwei Türen für dieselbe
> Sache. Eine Tür.

Aktuelle Basis: `claude/babat-red-ux-redesign-iy1bs8`, Commit `0e120789a`.
Die erste Gerätefreigabe wurde als `5184a6c4d` über PR #522 übernommen.
Aufräumbranch: `codex/babat-red-ordnung`. Keine Änderung an main oder dem alten Laptop-Checkout.

## Bedienung

Einstellungen → Geräte; JARVIS enthält nur einen Verweis dorthin und ist auch mobil erreichbar.
Ein gespeicherter Gerätename aus der bestehenden DeviceRegistry gilt auch für neue
Browsersitzungen. „Umbenennen“ ändert diesen Namen; es gibt kein zweites Namensformular.
Android-Tablets und iPadOS werden bei der Geräteerkennung berücksichtigt.
Bis zu vier Gegenstellen können separat verbunden werden. Pro Gegenstelle erscheinen
Fotos, Videos und andere Dateien, Suche, Pfade, Mengen und Freigabezustand.

1. Beide Geräte öffnen dieselbe gebaute RED-Version über HTTPS im gleichen Netzwerk.
2. Auf dem ersten Gerät „Gerät verbinden“ → „Einladung erstellen“. „Code kopieren“
   kopiert nur nach einem Klick; ohne Clipboard-Zugriff wird der Code zum manuellen Kopieren markiert.
3. Auf dem zweiten Gerät den Einladungscode einfügen und eine Antwort erzeugen.
4. Antwortcode auf dem ersten Gerät einfügen und bestätigen.
5. Dateien lokal auswählen. Erst der zusätzliche Button „… für dieses Gerät freigeben“
   gibt dieser Gegenstelle Metadaten und Lesezugriff auf genau diese Auswahl.
6. Die Gegenstelle ruft eine Datei aktiv ab. Bilder/Videos haben eine Vorschau,
   andere Dateien können explizit gespeichert werden. Kein automatischer Download.
7. Bildschirm zuerst lokal über den Browser auswählen, dann separat für eine
   Gegenstelle freigeben. Nur ansehen, kein Ton, keine Aufnahme, keine OS-Steuerung.

Dateiauswahl, Bildschirm und technische Grenzen sind zunächst zugeklappt.
Zuklappen beendet keine laufende Freigabe; „Alles stoppen“ und „Trennen“ bleiben
die ausdrücklichen Stop-Aktionen. Die sechsstellige Vorbereitungskopplung bleibt
unter „Erweitert“ erhalten und wird ausdrücklich NICHT als funktionierende
Verbindung zwischen getrennten Geräten angeboten.

Codes gelten zehn Minuten und gehören nur in einen vertrauenswürdigen direkten Austausch.
Sie enthalten Netzwerk-Verbindungsdaten: niemals veröffentlichen oder protokollieren.
Gerätenamen sind selbst angegebene Bezeichnungen, KEINE verifizierten Konten.

## Architektur und Schutz

- `LocalDeviceAccess`: flüchtige File-Referenzen, explizite Browser-Auswahl,
  begrenzte Blob-Vorschau, Track-/URL-Cleanup, Schutz gegen spät abgeschlossene Bildschirmdialoge.
- `BrowserDeviceLink`: WebRTC/DTLS, eine Verbindung pro Empfänger. Kein Discovery-Scan,
  keine neuen Bibliotheken, kein Server, kein Supabase-/Auth-Umbau, kein Cloud-Upload.
- `deviceProtocol`: validierte, begrenzte Signalisierung und Nachrichten; keine
  Shell-Kommandos, kein Schreiben/Löschen, keine Maus- oder Tastatureingaben.
- Dateien werden über opaque IDs angefordert, niemals über beliebige Dateipfade.
  Pro Datei höchstens 128 MiB, 16-KiB-Blöcke, Backpressure, nur eine eingehende
  Übertragung pro Verbindung. Lokale Auswahl höchstens 20'000 Dateien.
- Kopplung allein teilt nichts. Auswahländerung widerruft bestehende Dateifreigaben.
  Widerruf entfernt empfangene Listen/Blob-Vorschauen. Bereits gespeicherte Kopien
  lassen sich auf dem Empfänger nicht zurückholen; die UI weist darauf hin.
- Verlassen der Geräte-Seite, pagehide, Stoppen und Verbindungsfehler
  beenden Zugriff. Sitzungen enden spätestens nach 30 Minuten. Keine Wiederverbindung
  oder gespeicherten Dateirechte, keine zweite Datenbank.
- Die dauerhafte Registry und aktive WebRTC-Sitzungen haben unterschiedliche
  Lebenszyklen. Widerruf eines Registry-Eintrags ist kein automatisches Trennen
  einer Browsersitzung; der Bestätigungsdialog erklärt den zusätzlichen Schritt.
  Widerrufene Einträge werden nicht als online angezeigt; ungültige oder
  zukünftige Kontaktzeiten erzeugen keinen falschen Online-Status.
- Kein Zugriff auf REDs interne privaten Datenbanken oder KI-Index. Dateien werden
  nur durch den Menschen ausgewählt. Diese unmittelbare Browser-Einwilligungsoberfläche
  ist absichtlich kein vom KI-Gateway aufrufbares Werkzeug: ein Modell darf keinen
  File-Picker, Bildschirmdialog oder Freigabeknopf stellvertretend auslösen.

## Ehrliche Grenzen / offen

- Direkte LAN-Verbindung, **kein STUN/TURN/Online-Relay**. Gleicher WLAN-Name allein
  garantiert keine Erreichbarkeit (Gastnetz, Firewall, mDNS, Browser).
- Keine automatische Geräteübersicht beim blossen Öffnen von RED, kein Zugriff
  auf einen ausgeschalteten/geschlossenen Browser. Manuelle Kopplung ist erforderlich.
- Handy/Tablet: responsive Oberfläche und Datei-Picker-Fallback; kein pauschaler
  Zugriff auf alle Fotos/App-Daten. iOS-/Android-Auswahl und Hintergrundregeln gelten.
- **Windows-Begleit-App und echte Fernsteuerung fehlen.** Architekturentscheidung
  beim Nutzer angefragt. Kein ungesicherter Native-Endpunkt wird vorab installiert.
- Internet-Kopplung mit kurzlebiger Authentisierung/Relay sowie ein physischer
  Laptop↔Tablet↔Handy-Test bleiben vor einer produktiven Freigabe offen.

## Abnahme

- TypeScript und Produktionsbuild erfolgreich.
- Gesamte aktuelle Unit-Suite: 3137/3137 erfolgreich, 326 Testdateien.
- `node tools/e2e/jarvis-devices.mjs`: Desktop/Mobile, Hell/Dunkel,
  ruhiger Einstieg, gespeicherter Name, Auswahl, Filter, Vorschau, Stoppen,
  Unmount, Escape und Layout erfolgreich.
- Echter WebRTC-Dateitest in zwei isolierten Chromium-Profilen: Kopplung,
  kein implizites Teilen, blockweise Übertragung, Bytevergleich, Widerruf und
  Trennen erfolgreich. Lokale Netzwerksandbox verhindert ICE; Test ausserhalb
  dieser Sandbox mit ausschliesslich synthetischen Daten.
- Bildschirmübertragung mit laufenden synthetischen Canvas-Frames erfolgreich:
  getrennte Freigabe, Empfang mit tatsächlichen Videodimensionen und Widerruf.
  Das ersetzt keinen echten Betriebssystem-Freigabedialog oder physischen Gerätetest.
- UX-Gate erfolgreich: fünf Hauptwege, kompakte Topbar, erhaltene Deep Links,
  echte Schnellerfassung, mobile Anordnung und keine JavaScript-Fehler.
- Lint erfolgreich beendet, mit Warnungen; nicht als warnungsfrei abgenommen.
- Struktur- und statische Datei-Prüfung erfolgreich (kein dist/-Deployment geprüft).
- Vollständige E2E-Smoke-Suite nicht abgenommen: nach mehreren Minuten ohne
  Prüfergebnis kontrolliert abgebrochen. Kein Erfolg und keine konkrete
  Produktfehler-Ursache daraus ableitbar; breiter Routentest bleibt offen.
- GitHub-Abgleich: main `c40ffeb24`, CI-Lauf 34750079381 fehlgeschlagen
  (beide Jobs ohne ausgeführte Schritte, Ursache nicht verifiziert).
- Screenshots (nicht eingecheckt): `artifacts/jarvis-devices/`.

Browsergrenzen: [Dateiauswahl](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker),
[Bildschirmfreigabe](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia),
[WebRTC-Datenkanäle](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels).
