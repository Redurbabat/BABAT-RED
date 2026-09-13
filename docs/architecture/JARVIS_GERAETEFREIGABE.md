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

Basis: `claude/babat-red-ux-redesign-iy1bs8`, Commit `8d2f49932`.
Arbeitsbranch: `codex/jarvis-geraetefreigabe`. Keine Änderung an main oder dem alten Laptop-Checkout.

## Bedienung

JARVIS → Geräte und Freigaben. Auch mobil ist JARVIS in der Kopfzeile erreichbar.
Jedes Gerät erhält einen selbst gewählten Namen und Typ (Laptop, Tablet, Handy).
Bis zu vier Gegenstellen können separat verbunden werden. Pro Gegenstelle erscheinen
Fotos, Videos und andere Dateien, Suche, Pfade, Mengen und Freigabezustand.

1. Beide Geräte öffnen dieselbe gebaute RED-Version über HTTPS im gleichen Netzwerk.
2. Auf dem ersten Gerät „Gerät verbinden“ → „Einladung erstellen“.
3. Auf dem zweiten Gerät den Einladungscode einfügen und eine Antwort erzeugen.
4. Antwortcode auf dem ersten Gerät einfügen und bestätigen.
5. Dateien lokal auswählen. Erst der zusätzliche Button „… für dieses Gerät freigeben“
   gibt dieser Gegenstelle Metadaten und Lesezugriff auf genau diese Auswahl.
6. Die Gegenstelle ruft eine Datei aktiv ab. Bilder/Videos haben eine Vorschau,
   andere Dateien können explizit gespeichert werden. Kein automatischer Download.
7. Bildschirm zuerst lokal über den Browser auswählen, dann separat für eine
   Gegenstelle freigeben. Nur ansehen, kein Ton, keine Aufnahme, keine OS-Steuerung.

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
- Schliessen/Wechsel des Jarvis-Bereichs, pagehide, Stoppen und Verbindungsfehler
  beenden Zugriff. Sitzungen enden spätestens nach 30 Minuten. Keine Wiederverbindung
  oder gespeicherten Dateirechte, keine zweite Datenbank.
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
- Lokale Session-Tests: 10 erfolgreich; Protokolltests: 9 erfolgreich.
- Gesamte Unit-Suite vor der Peer-Erweiterung: 3110/3110 erfolgreich.
  Nach Peer-Erweiterung: komplette JARVIS-Suite 36/36 erfolgreich.
- `node tools/e2e/jarvis-devices.mjs`: Desktop/Mobile, Hell/Dunkel,
  Auswahl, Filter, Vorschau, Stoppen, Unmount, Escape und Layout erfolgreich.
- Echter WebRTC-Dateitest in zwei isolierten Chromium-Profilen: Kopplung,
  kein implizites Teilen, blockweise Übertragung, Bytevergleich, Widerruf und
  Trennen erfolgreich. Lokale Netzwerksandbox verhindert ICE; Test ausserhalb
  dieser Sandbox mit ausschliesslich synthetischen Daten.
- Erweiterter Bildschirmtest: erste synthetische Canvas-Quelle lieferte keine
  geänderten Frames; Fixture um laufende Frames ergänzt, erneute Abnahme ausstehend.
- Struktur- und statische Datei-Prüfung erfolgreich (kein dist/-Deployment geprüft).
- Vollständige E2E-Smoke-Suite läuft bei Erstellung dieses Arbeitsstands noch.
- Screenshots (nicht eingecheckt): `artifacts/jarvis-devices/`.

Browsergrenzen: [Dateiauswahl](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker),
[Bildschirmfreigabe](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia),
[WebRTC-Datenkanäle](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels).
