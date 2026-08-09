# Legacy Removal Report

In dieser Umbauwelle wurden keine Feature-Dateien und keine Nutzerdaten gelöscht.

## Ersetzt im produktiven Hauptpfad

- Die globale Desktop-App-Liste wird aus Registry V3 statt aus der historischen Domain-Liste erzeugt.
- Die Desktop-Section-Navigation zeigt konsolidierte Product Sections statt einer Vorschau der kompletten Modulmenge.
- Der alte flache Modul-Manager wurde durch den app-basierten Module Manager 2031 ersetzt.
- Der schwebende Profilanker unten rechts wurde durch Profilzugriff im Desktop-Topbar beziehungsweise mobilen Brand-Header ersetzt.
- Globale Feature-Suche und Sichtbarkeit verwenden Registry V3 und das dreistufige Visibility-Modell.

## Bewusst behalten

- `registry/moduleRegistry.tsx`: Lazy Renderer-Zuordnung für bestehende Features.
- `registry/navigationRegistry.ts`: historisches Feature-Inventar und Badge-Kompatibilität während des Cutovers.
- `useDB()` und `meinOrganizer_v4`: autoritativ für noch nicht vollständig migrierte CRUD-Bereiche.
- alte Hash-Routen: Bookmark-Kompatibilität.

Eine spätere Entfernung ist erst nach Import-, Routing-, Registry-, Funktions- und Datennachweis erlaubt.
