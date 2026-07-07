# RED Architektur-Regeln (aus dem RED-Max-AI-OS-Konzept, local-first angepasst)

> Übernahme der „Stabilen Architekturregeln" aus dem PDF „RED Max als
> einheitliches AI-Personal-OS" — **ehrlich auf die Realität von BABAT RED
> gemappt**: BABAT RED ist local-first (localStorage + optionales E2E-Backup),
> kein Server. Gilt zusammen mit `RED_CONSTITUTION.md` und `AGENTS.md`.

## Warum KEIN Server-Rewrite

Das PDF empfiehlt Supabase/Postgres als Source-of-Truth, Auth/JWT/RLS, pgvector,
Edge Functions und Cloudflare-R2-Storage. Das ist eine **Cloud-Architektur** und
für BABAT RED bewusst **nicht** das Ziel:

- BABAT RED ist **local-first**: alle Daten liegen lokal (`localStorage`,
  Key `meinOrganizer_v4`), E2E-verschlüsseltes Backup ist optional. Ein
  Postgres/RLS-Backend bedeutet Server, Accounts, laufende Kosten, Migrationen —
  ein anderes Produkt.
- Ein solcher Umbau ist in der Bau-/Testumgebung nicht sicher umsetzbar und würde
  die **Live-App gefährden** — Verstoß gegen die Verfassung („Live-App nie kaputt
  machen"). Deshalb übernehmen wir nur die local-first-tauglichen **Prinzipien**.

## Die Regeln (ARCH-*)

| Regel | Inhalt (BABAT-RED-Fassung) |
|-------|-----------------------------|
| **ARCH-source-of-truth** | Der lokale Store (`localStorage` → `DB`) ist die Wahrheit. Supabase ist NUR optionales **E2E-Chiffrat-Backup**, nie eine Klartext-Quelle. Suche/Ableitungen (Discover, Memory, Universum) sind **sekundär**, nie die Quelle. |
| **ARCH-apps-use-facades** | Jede App liest/schreibt NUR über ihren `features/<modul>/services`-Service, nie fremde Feature-Interna direkt. Reduziert Kopplung; Umbauten brechen nicht die ganze App. |
| **ARCH-ai-is-not-truth** | KI-Antworten sind **Hilfsartefakte**. Wahr bleiben die lokalen Daten + Quelle. KI erfindet keinen Stoff, ersetzt keine Fakten. |
| **ARCH-consent-before-model** | Kein externer KI-Aufruf für **sensible** Daten (Gesundheit, Intima, Finanzen) ohne ausdrücklichen Consent. Durchgesetzt vom **RED Datenschutz-Center** (`ConsentService.darfAnKi`). |
| **ARCH-private-never-leaves** | Passwort-Tresor, Tagebuch und RED Intima verlassen das Gerät **nie** im Klartext und sind vom KI-/Datenpaket-Export ausgeschlossen (`DatenpaketExport`, `redOs`-Ausschluss). Krypto (PBKDF2/AES-GCM) wird nie abgeschwächt. |
| **ARCH-license-registry** | Jede genutzte Fremddaten-Quelle ist mit **Lizenz + Attribution + Quelle** registriert (`app/src/data/datenquellen.ts`), sichtbar im Datenschutz-Center. |
| **ARCH-id-stability** | IDs sind stabile Strings/UUIDs (`uid()`), kein UI-abhängiger Slug als Schlüssel. |
| **ARCH-schema-additiv** | Schema-Änderungen sind **nur ergänzend** und selbstheilend (`ros()`/`lex()`-Muster); alte Backups bleiben gültig; nichts wird migriert/gelöscht. |
| **ARCH-no-large-data-in-git** | Git enthält nur Code + kleine Seeds/Assets; große statische Daten (Basis-Lexikon) liegen als `public/`-Asset, nicht als importierte DB-Masse. |
| **ARCH-repo-name-agnostic** | Die Architektur hängt nicht an Repo-Namen. Ob `babat-red`, `red-max` oder `red-os` — stabil bleiben Modul-/Service-Namen und öffentliche Contracts. |

## FADP / GDPR (Schweiz/EU)

Daten zu **Gesundheit, Sexualleben oder sexueller Orientierung** sind besondere
Kategorien (GDPR Art. 9; CH: revidierte FADP). BABAT RED behandelt **Health und
Intima als höchste Schutzklasse**: lokal, standardmäßig kein externer KI-Zugriff,
ausdrücklicher, widerrufbarer Consent nötig. Details + Schalter: RED Datenschutz-
Center. Keine Werbung, keine Datennutzung für Tracking.

## Was das PDF sonst vorschlägt (bewusst später/separat)

Server-Kern (Postgres/RLS/Edge Functions), Embeddings-Pipeline (pgvector),
R2-Storage, externe Massen-Importer (Wikidata/Wiktionary/OSM/WHO ICD) — brauchen
Server/Infra, die hier nicht sicher testbar ist. Falls je gewünscht: **separat,
in eigenem Repo/Staging**, getrennt von der Live-App — nie beiläufig.
