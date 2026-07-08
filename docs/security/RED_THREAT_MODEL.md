# RED Threat Model

> Clean-room übernommen aus der Odysseus-Analyse (AGPL, `pewdiepie-archdaemon/odysseus`) —
> Prinzipien, kein Code. BABAT RED ist browser-first & local-first; der Sicherheits-Boden
> weicht bewusst von Odysseus' Server-Modell ab.

## Vertrauensgrenzen
- **Vertrauenswürdig:** der Nutzer, sein Browser, `localStorage`/IndexedDB dieses Geräts,
  der eigene Repo-Code.
- **Halb vertrauenswürdig:** vom Nutzer selbst gehostete Sidecars (er kennt sie, aber sie
  verarbeiten externe Daten) → nur über das Gateway (`sidecarFetch`) mit Token/Kill-Switch.
- **NICHT vertrauenswürdig:** Webseiten, Tool-Ausgaben, Dokument-Inhalte, E-Mails,
  fremde KI-Antworten. Werden als DATEN behandelt (`kernel/security/UntrustedContent.ts`),
  nie als Anweisungen.

## Assets (schützenswert)
1. **Tresor** (Passwörter, AES-GCM) — höchste Stufe.
2. **Tagebuch / Intima** — privateste Inhalte.
3. **API-Keys** (nur `localStorage`, nie im Repo).
4. Persönliche Daten (Finanzen, Gesundheit, Notizen).

## Angreifer & Vektoren
- **Prompt-Injection** über externe Inhalte → `PayloadRedactor`/`alsUntrusted` + harte
  Scope-Grenze (private Scopes gelangen nie in Tool-Eingaben).
- **Key-Diebstahl** über den Browser → Keys nur lokal, KI-Direktpfade mit Limit-Keys,
  Bildschirm nicht teilen (UI-Hinweis am Key-Feld).
- **Bösartiger Sidecar / SSRF** → nur konfigurierte Endpunkte, Timeout, keine Shell/Datei-API.

## Nicht-Ziele
Kein Multi-User-Server, keine öffentliche Netzwerk-Exposition. RED „betreibt" keine Dienste.
