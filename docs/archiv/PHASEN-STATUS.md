# 📊 PHASEN-STATUS — BABAT RED (Dauerbetrieb, siehe RED-ARBEITSAUFTRAG.md A5)

> Jede Session: erst RED-ARBEITSAUFTRAG.md + diese Datei lesen, dann beim ersten
> offenen Schritt weitermachen. ✅ fertig · 🔧 in Arbeit · ⛔ blockiert.

## Phase 1 — Fundament
| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| Life Score ehrlich (leere Kategorien = 0, „X/7 aktiv") | ✅ | 2026-07-10 | Block 1 — Service + 4 Anzeigen |
| Word-Galaxy: Timeout + Retry + Fallback | ✅ | 2026-07-10 | Block 1 — global im ViewLoader (8 s) + Leerzustand-CTA |
| Ansichten-Sweep (hängende Loader/tote Buttons) | ✅ | 2026-07-10 | 43 Tabs @390px, 0 Funde |
| Bibliotheken (A2) installieren | ✅ | 2026-07-10 | Tag-Session: recharts/d3/three/R3F/drei installiert (ungenutzt = nicht im Bundle); framer-motion = `motion` (schon da) |
| Constitution-Update (A7) | ✅ | 2026-07-10 | RED REDUR aufgehoben (REGEL 32 + CLAUDE.md 9 + AGENTS.md); Tech-Standards = REGEL 35, Struktur-Gesetze = REGEL 36; sonst nichts geändert |

## Phase 2 — App-Shell
| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| Learning 24 → Übersicht + 4 Gruppen | ✅ | 2026-07-10 | Block 3 — LernGruppe-Wrapper, nichts gelöscht |
| ModulGruppe (generische App-Shell) in components/standard | ✅ | 2026-07-10 | aus LernGruppe generalisiert (Re-Export bleibt) |
| Home 17 → Dashboard + 4 Gruppen (Rückblick/Kompass/Unterwegs/Mehr) | ✅ | 2026-07-10 | 15 neue Gruppen-Tabs, alte Tabs versteckt+gültig |
| Brain 24 → Twin + 4 Gruppen (Notizen/Denk-Netz/Analyse/Wissen & Coach) | ✅ | 2026-07-10 | |
| Health 8 → Übersicht + 3 Gruppen (Körper/Wohl & Privat/Notfall & Survival) | ✅ | 2026-07-10 | |
| AI 16 → Übersicht + 4 Gruppen (Chat & Rat/RED MAX/Autonomie/Denk-Werkzeuge) | ✅ | 2026-07-10 | |
| Finance | ✅ | 2026-07-10 | war bereits Übersicht + 4 |
| Projects 19 → Übersicht + 4 (Planung/Vorhaben/Haushalt/Routinen & Tagebuch) | ✅ | 2026-07-10 | |
| Tools 14 → Werkstätten/Tech-Labs/RED Code/Vernetzt | ✅ | 2026-07-10 | Werkstätten = Domänen-Home |
| Universe 12 → Universum/Welten/Natur | ✅ | 2026-07-10 | |
| Settings 9 → Übersicht + Look/System/Daten & Schutz | ✅ | 2026-07-10 | |
| Documents (4) | ✅ | 2026-07-10 | war bereits konform |
| Leerzustände mit Aktion überall | ✅ | 2026-07-10 | Galaxy/Elektro/LifeScore + Sweep ohne Funde |

## Phase 3 — Health/RED Gym
| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| Basis-Gym: 14 Übungen, 1RM (Epley), Pausen-Timer, lokales Log | ✅ | 2026-07-10 | Block 5 — health/gym, redOs.gym |
| 30 Übungen (16 Ausbau: Dips/Latzug/Face Pulls/Beinpresse/KB-Swing …) | ✅ | 2026-07-10 | Tag-Session — data/uebungen.ts |
| Progressions-Chart (Recharts + chartTheme, ≈1RM über Zeit) | ✅ | 2026-07-10 | GymVerlaufChart in der Übungs-Detailseite, ab 2 Logs; Körpergewichts-Übungen zeigen Wdh |
| Trainings-Log → Supabase | ✅ | 2026-07-10 | Betreiber-Freigabe („speichere ab jetzt auf Supabase") — gelöst über app-weiten E2E-Auto-Sync: Cloud-Schlüssel im RAM-Halter (cloudSchluessel.ts), Boot-Hook autoSync.ts sichert die ganze DB (Gym-Logs inkl.) verschlüsselt in die bestehende Tabelle user_backup_e2e. KEIN neues Supabase-Schema nötig; phase3_cloud_backup.sql muss 1× gelaufen sein. Nach Seiten-Neuladen 1× Backup-Passwort entsperren (Schlüssel bleibt bewusst nur im RAM) |
| 3D-Übungsansicht (Three.js/R3F) | ⛔ | 2026-07-10 | keine Übungs-3D-Modelle im Repo — Asset-/Kosten-Entscheid des Betreibers |

## Phase 4 — Learning-Inhalte
| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| 140 Elektro-MC-Fragen (14 Themen × 10) | ✅ | 2026-07-10 | Block 3 — elektroQuiz.ts + Themen-Quiz + Pool + SM-2 |
| Karten in 2 Taps (Learning → 🃏 Jetzt üben → Karte liegt vor) | ✅ | 2026-07-10 | Hero-CTA mit Fällig-Zahl auf der Learning-Übersicht → RED Recall (startet sofort) |
| Lern-Heatmap (12 Wochen, Karten + Quiz + LEXIS) | ✅ | 2026-07-10 | redOs.lernAktivitaet additiv (Kappe 400 T), Zähl-Hooks in SM-2 + FSRS; LernHeatmap auf der Übersicht |

## Phase 5 — Finance & Tools
| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| 3-Tap-Erfassung (Finance → Betrag-Chip → Kategorie-Chip → gebucht) | ✅ | 2026-07-10 | SchnellAusgabe auf der Finance-Übersicht; Top-5-Kategorien des Nutzers, KategorieEngine lernt mit |
| Monats-Charts (Recharts) | ✅ | 2026-07-10 | FinanzMonatsChart: 6 Monate Einnahmen/Ausgaben, chartTheme (REGEL 35) |
| Sparziele | ✅ | 2026-07-10 | existierte schon (SparzielTracker in FinanzenView) |
| Elektro-Rechner (volt-und-eisen.jsx) | ✅ | 2026-07-10 | existierte schon: Berechnungen.tsx (Ohm/Leistung/Spannungsfall/Kabelquerschnitt/Sicherung/Reihe-Parallel); volt-und-eisen.jsx ist nicht im Repo — Funktionsumfang ist abgedeckt |

## Phase 6 — Home & Feinschliff
| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| App-Kacheln mit Live-Status | ✅ | 2026-07-10 | spaceLiveStatus.ts: echte Zahlen (Karten fällig/Monatsbilanz/Notizen/Chats/Gewohnheiten/Orte) auf den „Deine Bereiche"-Kacheln; Fallback = bisherige Beschreibung |
| Wochenfilm mit echten Daten | ✅ | 2026-07-10 | existierte schon (home/wochenfilm — Life Score/XP/Streak/Notizen/Gewohnheiten, rein deterministisch) |

**🏁 Alle 6 Phasen des RED-ARBEITSAUFTRAGs sind abgeschlossen (2026-07-10).**
Offen bleiben nur die zwei ⛔-Betreiber-Entscheide in Phase 3 (Supabase-Log, 3D-Gym).

## Separater Ausbaupfad — RED Fitness (Phasen 0–10)

| Schritt | Status | Datum | Notiz |
|---|---|---|---|
| Phase 0 — Audit/Plan/Branch | ✅ | 2026-07-25 | `team-codec-ultra` direkt von geprüftem `origin/main`; neun Fitness-Dokumente abgeglichen |
| Phase 1 — Daten-/Migrationsgrenzen | ✅ | 2026-07-25 | DB v2, Sanitizer, immutable Reads, kanonisches Ziel, gemeinsames Backup-Envelope und Revision-Gates |
| Phase 2 — Navigation/Shell | ✅ | 2026-07-25 | zehn Lazy Views, Deep Links/History/App-Modus, Mobile-Nav, Ctrl-K und Health-Einstieg |
| Phase 2.1 — Stabilisierung | ✅ | 2026-07-25 | Cloud-CAS/Fingerprints/Locks, PWA-Lifecycle/Precache, kalter+warmer Offline-Pfad; 262 Dateien/2709 Tests, 135-Tab-E2E grün |
| Phasen 3–10 — Fachausbau | 🔧 | 2026-07-25 | offen; nächster Schritt Phase 3. Kein Merge/Deploy nach `main` ohne ausdrückliche Nutzerfreigabe |
