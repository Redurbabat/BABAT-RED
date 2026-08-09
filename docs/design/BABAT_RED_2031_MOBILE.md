# BABAT RED 2031 Mobile

Verbindliche Richtung: **Living Graphite Mobile**. Primärzustand ist warmes, sehr dunkles Graphit; der unterstützte helle Modus nutzt warmes Stein/Elfenbein statt Reinweiss. BABAT-Rot `#ef2d36` ist das globale Markensignal, Domänenfarben sind sekundär.

- Hintergründe `#070809`, `#0b0d0f`, `#111418`, `#171b20`; zentrale Variablen in `red-shell-2031.css`.
- Text `#f4f5f6`, sekundär `#a6abb2`, gedimmt `#737a83`; WCAG-AA bleibt Gate.
- 4/8-Skala, 16 Pixel mobiler Seitenrand, Cards 12 Pixel, Controls 8 Pixel, Sheets 18–22 Pixel oben.
- Systemschrift; Screen-Titel 24–28 Pixel, Section 16–18, Body 15–16, Inputs mindestens 16.
- Motion 150–250 ms, primär Opacity/Transform; Reduced Motion schaltet sie ab.
- Bottom Sheets für mobile Create/Edit/Filter-Aktionen, sichere Fokusfalle und Fokuswiederherstellung.
- Keine dekorativen Dauerschleifen, kein Neon, kein Cyberpunk, keine Marketing-Heroes im Arbeitsfluss.

Home zeigt Favoriten, Heute, maximal drei Fokusaufgaben, vier Statuswerte und einen explizit lokalen Insight. Karten sind verschiebbar, ausblendbar und wiederherstellbar. Sensible Bereiche tauchen nie automatisch auf. Der Header enthält Brand, Profil, Suche und Benachrichtigungen; es gibt keinen zweiten schwebenden Profilanker.

Die mobile Abnahme wird durch `npm run test:mobile-2031` auf 428 × 926 automatisiert. Das Gate prüft die fünf Hauptziele, alle zehn Quick-Capture-Aktionen samt direkter IndexedDB-Speicherung, Header-Profil, Notification Center, kontexttreue Zeit-Routen, Werkzeuge im Mehr-Launcher, den app-basierten Module Manager, Kernel-Diagnose, horizontalen Overflow und JavaScript-Laufzeitfehler.
