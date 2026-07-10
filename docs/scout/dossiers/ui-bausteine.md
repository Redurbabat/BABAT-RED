# Scout-Dossier: UI-Bausteine & native Plattform-Features (S-175…S-196)

> Ist-Stand: eigener Wow-Baukasten (`components/wow/`, wow.css), ModulStandard,
> motion installiert, Mobile-First-Regel, RedLook-Effekt-Schalter.

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-175 | @floating-ui/react | 0.27.19 | 2026-03 | MIT | 👁 korrekt positionierte Tooltips/Popovers (Kollision, Flip, Mobile): sinnvoll, sobald echte Tooltips gebaut werden — heute meist `title=`-Attribute. Nutzen 3 |
| S-176 | **vaul** | 1.1.2 | 2024-12 | MIT | ⭐ Bottom-Sheets mit echter Zieh-Geste (vom sonner-Autor): DER Mobile-Baustein — Formulare/Details am Handy als Sheet statt Vollbild-Modal. Passt zur Mobile-First-Regel; klein, stabil-fertig |
| S-177 | embla-carousel-react | 8.6.0 | 2026-04 | MIT | ❌ Karussells sind kein RED-Muster (Design: ruhig) — CSS scroll-snap deckt Chips-Reihen nativ |
| S-178 | @dnd-kit/core | 6.3.1 | 2024-12 | MIT | 👁 sauberes Drag&Drop (a11y-fähig!): Kandidat für Widget-Editor-Anordnung + Kanban-Spalten (heute Klick-basiert). Nutzen 3, stabil-fertig. Erst wenn Ziehen wirklich gewünscht — Klick-Verschieben ist barrierefreier |
| S-179 | react-dropzone | 15.0.0 | 2026-02 | MIT | ❌ native DnD-Events reichen (S-145) |
| S-180 | **react-error-boundary** | 6.1.2 | 2026-05 | MIT | ⭐ winzig: Fehlergrenze UM JEDES MODUL — ein Crash in einem Space reißt nicht mehr die ganze Shell um, Fehler landet im vorhandenen Fehler-Log, Nutzer sieht „Modul neu laden". Perfekte Ergänzung zu `settings/fehlerlog` |
| S-181 | tinykeys | 4.0.0 | 2026-05 | MIT | 👁 ~700 B für globale Shortcuts (g+f = Finanzen …): NACH cmdk sinnvoll als Power-User-Schicht; vorher nicht |
| S-182 | hotkeys-js | 4.0.4 | 2026-04 | MIT | ❌ Entweder-oder mit S-181 — tinykeys ist kleiner/moderner |
| S-183 | canvas-confetti | 1.9.4 | 2025-10 | ISC | → bereits als S-049 bewertet (Learning); gilt app-weit für Meilenstein-Momente |
| S-184 | html2canvas | 1.4.1 | 2025-11 | MIT | → bereits als S-082 bewertet; Web Share (S-143) zuerst |
| S-185 | driver.js | 1.6.0 | 2026-06 | MIT | → bereits als S-050 bewertet (Touren) — Einbau-Ort wäre die Shell, deshalb hier verlinkt |

**Native Plattform-Features (0 Dependencies — die wichtigste Liste dieses Dossiers):**

| ID | API | Urteil |
|---|---|---|
| S-186 | `<dialog>`-Element | ⭐⭐ natives Modal MIT eingebautem Fokus-Management, Escape, ::backdrop, inert-Hintergrund: **relativiert die focus-trap-Empfehlung aus Runde 1** — wo Modals auf `<dialog>` umziehbar sind, braucht es GAR KEIN Paket. Ehrliche Korrektur: erst `<dialog>` prüfen, focus-trap nur für Nicht-Dialog-Fälle (Drawer) |
| S-187 | Popover API (`popover`-Attribut) | ⭐ native Popovers/Menüs mit Light-Dismiss — deckt viele @floating-ui-Fälle ohne JS |
| S-188 | View Transitions API | ⭐ butterweiche Space-Wechsel in EINER Zeile (`document.startViewTransition`) — passt exakt zum vorhandenen `effekte.uebergang`-Schalter; Feature-Detection + Fallback trivial |
| S-189 | CSS scroll-snap | ⭐ Chips-Reihen/Karten-Swipes nativ — ersetzt jedes Karussell-Paket (S-177) |
| S-190 | CSS `:has()` / Container Queries | 👁 Baseline seit 2023/24: Widget-Layouts nach Container- statt Viewport-Breite — Wissens-Notiz für den Widget-Editor |
| S-191 | `content-visibility: auto` | ⭐ CSS-only-„Virtualisierung light" für lange Karten-Stapel: EIN CSS-Property, das Offscreen-Render überspringt — die 80-%-Lösung VOR @tanstack/react-virtual (TOP 5) für moderate Listen |
| S-192 | Scroll-driven Animations (CSS) | 👁 Parallax/Reveal ohne JS-Scroll-Listener; Browser-Support noch uneben — Wiedervorlage |
| S-193 | Badging API (`navigator.setAppBadge`) | 👁 Fällige-Karten-Zahl aufs PWA-Icon (installierte App): winziger Hebel, große Präsenz — Feature-Detection nötig |

**Prozess-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-194 | Native-First-Regel | Scout-Vorschlag als Leitplanke: VOR jedem UI-Paket erst prüfen — gibt es `<dialog>`/popover/scroll-snap/View-Transitions dafür? (Dieses Dossier zeigt: 6 von 10 UI-Wünschen sind heute nativ lösbar) |
| S-195 | Komponenten-Inventar | ModulStandard/WowBits decken Kopf/Portabel/Toggle — Lücken-Liste für Team Quality: Sheet (→S-176), Tooltip (→S-187 nativ), Fehlergrenze (→S-180) |
| S-196 | **Dossier-Fazit** | Sofort lohnend: S-180 (Fehlergrenzen, winzig) + S-186/S-188 (native Modals & Übergänge, 0 Dep.) + S-191 (content-visibility). Danach vaul für Mobile-Sheets. dnd-kit/floating-ui erst bei konkretem Bedarf |
