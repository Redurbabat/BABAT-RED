# RED Design Modes

15 Display-Modi (Daten: `brain/red-ecosystem/redDesignModes.json`). Jeder mit Beschreibung,
Vorteilen, Nachteilen, betroffenen Spaces, Performance-Hinweis und UI-Verhalten.

Alle Modi sind kontrollierte Varianten des verbindlichen
`docs/design/RED_VISUAL_STANDARD.md`. Sie dürfen dessen Struktur-, Kontrast-,
Barrierefreiheits- und Qualitätsregeln nicht aufheben.

| Modus | Kurz | Performance | UI-Verhalten |
|---|---|---|---|
| **minimal** | ruhig & reduziert | sehr schnell | flache Panels, keine Blobs |
| **premium** (Standard) | klassisch & hochwertig | gut | Graphit, Elfenbein, Gold, ruhige Motion |
| **cinematic** | filmisch, große Typo | mittel | Slides, Vignette, Glow |
| **full3d** | 3D überall | langsamer (Handy!) | 3D-Szenen, Parallax |
| **fullAnimation** | alle Micro-Animationen | mittel | Übergänge überall |
| **performance** | auf Tempo optimiert | sehr schnell | Animationen reduziert |
| **lowPower** | akkuschonend | sehr schnell | keine Autoplay-Animationen |
| **oledBlack** | tiefes Schwarz | schnell | #000 Hintergrund |
| **glass** | Glasmorphismus betont | mittel (Blur-GPU) | starker Backdrop-Blur |
| **interstellar** | Weltraum-Ästhetik | mittel | Sternenfeld, Nebel |
| **nolan** | nüchtern-kinoreif | schnell | Graphit + warmes Gold, Filmkorn dosiert |
| **apple** | klar, viel Weißraum | schnell | ruhige Typo |
| **arc** | verspielt-bunt | schnell | runde Ecken, Verläufe |
| **cyber** | Neon-Akzente | mittel | Neon-Glow (dosiert) |
| **scientific** | daten-dicht | schnell | Tabellen, Charts, Gitter |

**Regel:** `prefers-reduced-motion` und `lowPower`/`performance` überschreiben immer die
bewegungsintensiven Modi. Aurora, Neon, Full-3D und Cyber sind optionale Nutzermodi,
keine globale Baseline. Der klassische Graphit-Elfenbein-Gold-Stil bleibt Standard.
