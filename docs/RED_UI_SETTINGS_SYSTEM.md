# RED UI Settings System

Datenmodell: `brain/red-ecosystem/redSettings.json`. Der Nutzer stellt ein, **wie RED
aussieht und sich verhält** — global oder pro Space.

## Achsen
| Setting | Optionen | Standard |
|---|---|---|
| **displayMode** | 15 Modi (minimal, premium, cinematic, full3d, fullAnimation, performance, lowPower, oledBlack, glass, interstellar, nolan, apple, arc, cyber, scientific) | premium |
| **animationLevel** | off, low, medium, high, ultra | medium |
| **threeDLevel** | off, selectedSpaces, dashboardOnly, atlasAndUniverse, fullSystem | selectedSpaces |
| **navigationMode** | sidebar, miniSidebar, appGrid, commandCenter, floatingDock, 3dGalaxy, missionControl | sidebar |
| **aiMode** | off, suggestionsOnly, dailyBriefing, activeAssistant, redCeoMode, fullAgentTeam | dailyBriefing |
| **density** | compact, normal, spacious, dashboardDense | normal |
| **accessibility** | reducedMotion, highContrast, largeText, keyboardFirst | — |
| **privacy** | localOnly, askBeforeAI, cloudAllowed, sensitiveDataProtected | sensitiveDataProtected |

## Regeln
- **`prefers-reduced-motion` gewinnt immer** — überschreibt `animationLevel`/`threeDLevel`.
- **Privacy vor Bequemlichkeit:** Tresor/Tagebuch/Keys/Health nie an externe KI ohne Opt-in.
- Jeder Modus dokumentiert (in `redDesignModes.json`): Beschreibung, Vorteile, Nachteile,
  betroffene Spaces, Performance-Hinweis, UI-Verhalten.

## Umsetzung (später, additiv)
Erweiterung der bestehenden Instagram-Einstellungen (`WowEinstellungen`) um einen
„RED-Look"-Abschnitt, der `redSettings.json` schaltbar macht; `threeDLevel`/`animationLevel`
steuern die vorhandenen Wow-/Aurora-Komponenten (Aurora, TiltCard, 3D-Views).
