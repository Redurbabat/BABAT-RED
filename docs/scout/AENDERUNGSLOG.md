# TEAM SCOUT — Änderungslog (Durcharbeiten-Auftrag 2026-07-10)

> Auftrag des Betreibers: „ohne Stopp weiterarbeiten bis 300 neue Änderungen im
> eigenen Bereich". Zähl-Definition (ehrlich): **1 Änderung = 1 nummerierter,
> geprüfter Scout-Eintrag** (Kandidaten-Bewertung mit npm-Live-Daten, native-API-
> Bewertung, Prozess-Empfehlung, Konzept-Studie oder Datenquellen-Prüfung).
> Methodik: npm-Registry + api.npmjs.org live abgefragt am 2026-07-10;
> Stars/Lizenz-Angaben bei Nicht-npm-Quellen als Wissensstand gekennzeichnet.
> Es wurde NICHTS installiert und kein fremdes Modul geändert.

## Zählstand: **305 Änderungen** (S-001…S-305) ✅ Ziel 300 erreicht

| Bereich | IDs | Anzahl | Datei |
|---|---|---|---|
| Build, Bundle & Performance | S-001…S-022 | 22 | `dossiers/build-performance.md` |
| Storage, Offline & Robustheit | S-023…S-040 | 18 | `dossiers/storage-offline.md` |
| Learning, SRS & Lexis | S-041…S-062 | 22 | `dossiers/learning-srs.md` |
| Brain, Notizen & Wissen | S-063…S-088 | 26 | `dossiers/brain-notizen.md` |
| Finance | S-089…S-108 | 20 | `dossiers/finance.md` |
| KI lokal & RED-AI-Infrastruktur | S-109…S-128 | 20 | `dossiers/ki-lokal.md` |
| Dateien, PDF, Bilder & Scannen | S-129…S-148 | 20 | `dossiers/dateien-pdf.md` |
| Atlas, Karten & Geo | S-149…S-162 | 14 | `dossiers/atlas-geo.md` |
| Universum, 3D & Canvas | S-163…S-174 | 12 | `dossiers/universe-3d.md` |
| UI-Bausteine & native APIs | S-175…S-196 | 22 | `dossiers/ui-bausteine.md` |
| Qualität, Testing & Werkzeuge | S-197…S-216 | 20 | `dossiers/qualitaet-testing.md` |
| Kalender, Termine & Kontakte | S-217…S-228 | 12 | `dossiers/kalender-kontakte.md` |
| i18n, Intl & Utilities | S-229…S-244 | 16 | `dossiers/i18n-utils.md` |
| Konzept-Vorbilder (GPL-sicher) | S-245…S-274 | 30 | `konzept-vorbilder.md` |
| Offene Datenquellen | S-275…S-298 | 24 | `datenquellen.md` |
| Empfehlungs-Zentrale v2 | S-299…S-305 | 7 | `EMPFEHLUNGEN.md` |

## Querschnitts-Erkenntnisse der 300er-Runde

1. **Native vor Paket:** Die wertvollste Einzelentdeckung ist keine Bibliothek,
   sondern die ungenutzte Browser-Plattform: `<dialog>`, `navigator.storage.persist()`,
   Web Locks, View Transitions, `content-visibility`, `Intl.Segmenter`,
   CompressionStream — zusammen ersetzen sie ~6 potenzielle Dependencies.
2. **Die App ist paket-arm und das ist gut:** In 8 von 15 Bereichen lautet das
   ehrliche Urteil „kein Paket nötig" — der Eigenbau ist dort richtig.
3. **CH-Schiene ist unbespielt:** swissqrbill + QR-Scan + SNB-Kurse + GTFS/swisstopo
   machen RED spezifisch schweizerisch — das kann kein Konkurrenzprodukt von der Stange.
4. **Daten schlagen Code:** Tatoeba (CC-BY-Sätze) und CommonVoice-Kurmancî (CC0-Audio!)
   beheben echte Lexis-Defizite, für die es kein npm-Paket gibt.
5. **Größte Qualitätslücke:** null Unit-Tests bei 100+ deterministischen Services —
   vitest-Trio (dev-only) ist die formale Scout-Antwort auf die offene Frage im
   RED_AI_PHASE_PLAN.
