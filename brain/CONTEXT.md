# CONTEXT — Wer, was, wo

## Der Nutzer
- Elektriker (Montage) in der Schweiz, Berufsschule parallel.
- Ziel: **alle Schulfächer auf Note 6** (Schweizer Skala, 6 = beste Note).
- Organisiert sein ganzes Leben in BABAT RED: Schule, Arbeit/Baustelle,
  Finanzen (CHF), Gesundheit, Gewohnheiten, Sprachen, Elektriker-Lernstoff.
- Sprache: Deutsch. Antworten immer auf Deutsch.

## Das System
- **BABAT RED** = persönliches digitales Betriebssystem, lokal-first.
- Zwei Apps: Vanilla (live, `/`) und React-Plattform (`/react/`, Zukunft).
- Daten: `localStorage` Key `meinOrganizer_v4`, Dateien in IndexedDB,
  E2E-verschlüsseltes Cloud-Backup (Supabase, nur Chiffrat).
- KI: lokale Modelle über **Ollama** (Datenschutz, keine Cloud-Pflicht).

## Aktueller Stand
- 24 Module in der React-App, RED OS Phase 1 (Wissen, Lernen, Agenten,
  Memory, Automation) im Aufbau. Siehe `ROADMAP.md` im Root.
