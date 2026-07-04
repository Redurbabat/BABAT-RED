# RED Design Modes

15 Display-Modi (Daten: `brain/red-ecosystem/redDesignModes.json`). Jeder mit Beschreibung,
Vorteilen, Nachteilen, betroffenen Spaces, Performance-Hinweis und UI-Verhalten.

| Modus | Kurz | Performance | UI-Verhalten |
|---|---|---|---|
| **minimal** | ruhig & reduziert | sehr schnell | flache Panels, keine Blobs |
| **premium** (Standard) | Glas + hochwertige Motion | gut | Aurora dezent, Tilt-Hover |
| **cinematic** | filmisch, große Typo | mittel | Slides, Vignette, Glow |
| **full3d** | 3D überall | langsamer (Handy!) | 3D-Szenen, Parallax |
| **fullAnimation** | alle Micro-Animationen | mittel | Übergänge überall |
| **performance** | auf Tempo optimiert | sehr schnell | Animationen reduziert |
| **lowPower** | akkuschonend | sehr schnell | keine Autoplay-Animationen |
| **oledBlack** | tiefes Schwarz | schnell | #000 Hintergrund |
| **glass** | Glasmorphismus betont | mittel (Blur-GPU) | starker Backdrop-Blur |
| **interstellar** | Weltraum-Ästhetik | mittel | Sternenfeld, Nebel |
| **nolan** | nüchtern-kinoreif | schnell | monochrom + ein Akzent |
| **apple** | klar, viel Weißraum | schnell | ruhige Typo |
| **arc** | verspielt-bunt | schnell | runde Ecken, Verläufe |
| **cyber** | Neon-Akzente | mittel | Neon-Glow (dosiert) |
| **scientific** | daten-dicht | schnell | Tabellen, Charts, Gitter |

**Regel:** `prefers-reduced-motion` und `lowPower`/`performance` überschreiben immer die
Bewegungs-intensiven Modi. Kein Neon-Kitsch als Standard (VISION.md).
